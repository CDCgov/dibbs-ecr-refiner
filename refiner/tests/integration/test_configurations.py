import itertools
from unittest.mock import patch
from uuid import uuid4

import pytest
from fastapi import status
from psycopg.rows import dict_row

from app.api.v1.configurations.custom_codes.custom_codes import UpdateCustomCodeInput
from app.api.v1.configurations.custom_codes.model import AddCustomCodeInput
from app.db.code_systems.db import (
    get_code_system_by_key_db,
)
from app.db.configurations.activations.db import activate_configuration_db
from app.db.configurations.db import get_configuration_by_id_db

LOCALSTACK_BASE_URL = "http://localhost:4566/local-config-bucket/configurations/SDDH"
EXPECTED_DROWNING_CG_UUID = "c05cab96-c023-4ee2-bb7d-071fb600be7b"
EXPECTED_DROWNING_RSG_CODE = "212962007"


@pytest.mark.integration
@pytest.mark.asyncio
class TestConfigurations:
    async def test_configurations_list_has_no_duplicates(
        self,
        setup,
        authed_client,
        create_config,
        get_condition_id,
        activate_config,
        deactivate_config,
    ):
        """
        Test that configurations using the same condition only appear
        in the list returned to the client a single time.
        """
        acan_id = await get_condition_id("Acanthamoeba")
        acan_config = await create_config(acan_id)

        # active + draft
        await activate_config(acan_config["id"])
        await create_config(acan_id)

        covid_id = await get_condition_id("COVID-19")

        # draft only
        await create_config(covid_id)

        zika_id = await get_condition_id("Zika Virus Disease")
        zika_config = await create_config(zika_id)

        # inactive only
        await activate_config(zika_config["id"])
        await deactivate_config(zika_config["id"])

        response = await authed_client.get("/api/v1/configurations/")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()

        assert len(data) == 3

        # data is returned in alphabetical order by condition name
        assert data[0]["status"] == "active"  # any active is "active"
        assert data[1]["status"] == "draft"  # draft only should be "draft"
        assert data[2]["status"] == "inactive"  # inactive only should be "inactive"

    async def test_create_configuration(
        self, setup, authed_client, test_username, get_condition_id
    ):
        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK
        assert "id" in response.json()
        assert "display_name" in response.json()
        assert response.json()["display_name"] == "Drowning and Submersion"

        # Assert that associated config creation event was logged
        # as well as condition added event for condition code
        # detail count and export
        response = await authed_client.get("/api/v1/events/")
        assert response.status_code == status.HTTP_200_OK
        audit_events = response.json()["audit_events"]
        assert len(audit_events) == 2

        creation_event = audit_events[0]
        assert creation_event is not None
        assert creation_event["username"] == test_username
        assert creation_event["configuration_display_name"] == condition_name

        # Attempt to create the same config again (should fail)
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_409_CONFLICT

        # Make sure no new event was created during failure
        response = await authed_client.get("/api/v1/events/")
        assert response.status_code == status.HTTP_200_OK
        failure_audit_events = response.json()["audit_events"]
        assert len(failure_audit_events) == 2

    async def test_newly_created_configurations_always_use_latest_tes_version(
        self,
        setup,
        authed_client,
        get_condition_id,
        get_config_by_id,
        previous_tes_version,
    ):
        """
        Tests that a brand new, non-cloned configuration always uses the latest
        TES condition information available.
        """
        # Try creating a config with an outdated TES version
        condition_id = await get_condition_id("Glanders", previous_tes_version)
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        # Get the full config and ensure the app used the expected TES version
        config_id = response.json()["id"]
        config = await get_config_by_id(config_id)
        assert config["condition_id"] == str(await get_condition_id("Glanders"))

    async def test_cloned_configurations_always_use_latest_tes_version(
        self,
        setup,
        authed_client,
        get_condition_id,
        get_config_by_id,
        test_user_jurisdiction_id,
        test_user_id,
        db_pool,
        associate_codeset,
        activate_config,
        previous_tes_version,
        default_tes_version,
    ):
        """
        Tests that configurations using previous TES versions are automatically updated to use the latest condition information when cloned.
        """

        PRIMARY_CONDITION = "COVID-19"

        # Try creating a config with an outdated TES version
        old_condition_id = await get_condition_id(
            PRIMARY_CONDITION, previous_tes_version
        )

        async with (
            db_pool.get_connection() as conn,
            conn.cursor(row_factory=dict_row) as cur,
        ):
            await cur.execute(
                """
                    INSERT INTO configurations (jurisdiction_id, display_name, created_by, version)
                    VALUES (%s, %s, %s, %s)
                    RETURNING id
                    """,
                (
                    test_user_jurisdiction_id,
                    PRIMARY_CONDITION,
                    test_user_id,
                    1,
                ),
            )
            row = await cur.fetchone()
            old_config_id = row["id"]

            await cur.execute(
                """
                    INSERT INTO configurations_conditions (configuration_id, condition_id, is_primary)
                    VALUES (%s, %s, true)
                    """,
                (old_config_id, old_condition_id),
            )

        assert old_config_id is not None

        # Ensure the config is using the older version
        config = await get_config_by_id(old_config_id)
        assert config["condition_id"] == str(
            await get_condition_id(PRIMARY_CONDITION, previous_tes_version)
        )

        # Associate a couple of older code sets with the config
        config_id = config["id"]
        old_code_set_1_id = await get_condition_id("Influenza", previous_tes_version)
        await associate_codeset(config_id, old_code_set_1_id)

        old_code_set_2_id = await get_condition_id("Microtia", previous_tes_version)
        await associate_codeset(config_id, old_code_set_2_id)

        # Activate the old config
        await activate_config(config_id)

        # Create a new draft, which should auto upgrade all code set info to 6.0.0 (latest) automatically
        payload = {"condition_id": str(config["condition_id"])}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        # This config should have all verion 6.0.0 info (primary condition ID, included conditions array, etc.)
        updated_config = await get_config_by_id(response.json()["id"])
        new_code_set_1_id = await get_condition_id("Influenza", default_tes_version)
        new_code_set_2_id = await get_condition_id("Microtia", default_tes_version)

        # Check that all of the new IDs are where they should be
        assert updated_config["condition_id"] == str(
            await get_condition_id(PRIMARY_CONDITION, default_tes_version)
        )
        assert str(new_code_set_1_id) in [
            str(uc["condition_id"]) for uc in updated_config["code_sets"]
        ]
        assert str(new_code_set_2_id) in [
            str(uc["condition_id"]) for uc in updated_config["code_sets"]
        ]

        # Check that old IDs are gone
        assert str(old_code_set_1_id) not in [
            str(uc["condition_id"]) for uc in updated_config["code_sets"]
        ]
        assert str(old_code_set_2_id) not in [
            str(uc["condition_id"]) for uc in updated_config["code_sets"]
        ]

    async def test_code_set_association_fails_when_tes_version_mismatch(
        self,
        setup,
        authed_client,
        get_condition_id,
        default_tes_version,
        previous_tes_version,
    ):
        """
        Tests that a prev TES version code set cannot be associated with a configuration
        that uses a default TES version  primary condition.
        """
        # Create config using default
        condition_id = await get_condition_id("Glanders", default_tes_version)
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK
        config_id = response.json()["id"]

        # Ensure associating a code set a prev version is not allowed
        old_code_set_id = await get_condition_id("COVID-19", previous_tes_version)
        payload = {"condition_id": str(old_code_set_id)}
        response = await authed_client.put(
            f"api/v1/configurations/{config_id}/code-sets", json=payload
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        expected_error = f"Invalid association for condition with ID: {old_code_set_id}. TES version of condition ({previous_tes_version}) does not match version used by configuration ({default_tes_version})."
        assert expected_error in response.json()["detail"]

    async def test_custom_sections(self, setup, authed_client, get_condition_id):
        condition_id = await get_condition_id("Glanders")
        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        # create a new custom section
        config_id = response.json()["id"]
        original_payload = {
            "display_name": "test section name",
            "code": "section-code123",
        }
        payload = original_payload
        response = await authed_client.post(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json() == "section-code123"

        # try adding one with a duplicate name
        payload = {"display_name": "test section name", "code": "new-code"}
        response = await authed_client.post(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.json()["detail"] == "Section name is already in use."

        # try adding one with a duplicate code
        payload = {"display_name": "new name", "code": "section-code123"}
        response = await authed_client.post(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.json()["detail"] == "Section code is already in use."

        # editing the custom section with the original values should work
        payload = {
            "display_name": original_payload["display_name"],
            "current_code": original_payload["code"],
            "new_code": original_payload["code"],
        }
        response = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.json()["section_updated_code"] == payload["new_code"]

        # try editing in a new name and new code
        payload = {
            "display_name": "new name",
            "current_code": original_payload["code"],
            "new_code": "new-code",
        }

        response = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["section_updated_code"] == payload["new_code"]

        # for good measure, try editing a standard section's name and code which shouldn't work
        medications_admin_code = "29549-3"
        payload = {
            "display_name": "This should not work",
            "new_code": "This also should not work",
            "current_code": medications_admin_code,
        }
        response = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/sections", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["section_updated_code"] == medications_admin_code

        # a custom section has no entry match rules to define "uncoded" against
        response = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/sections",
            json={"current_code": "new-code", "uncoded": "keep"},
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "Uncoded" in response.json()["detail"]

    async def test_section_updates_success(
        self, setup, authed_client, get_condition_id, update_section_processing
    ):
        # helper function to get section
        def require_section_by_code(sections, code):
            section = next((s for s in sections if s["code"] == code), None)
            assert section is not None, f"Section with code {code} not found"
            return section

        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        draft_id = response.json()["id"]
        admission_diagnosis_code = "46241-6"

        response = await authed_client.get(f"/api/v1/configurations/{draft_id}")
        assert response.status_code == status.HTTP_200_OK

        # Get the admission diagnosis section
        admission_diagnosis_section = require_section_by_code(
            response.json()["section_processing"], admission_diagnosis_code
        )
        expected_section_defaults = {
            "include": True,
            "narrative": "retain",
            "action": "refine",
            "display_name": "Admission Diagnosis",
            "code": "46241-6",
            "versions": ["3.1", "3.1.1"],
            "section_type": "standard",
            "uncoded": "remove",
        }

        assert admission_diagnosis_section is not None
        assert admission_diagnosis_section == expected_section_defaults

        # refine the section but drop its narrative
        update_response = await update_section_processing(
            draft_id,
            current_code=admission_diagnosis_code,
            action="refine",
            narrative="remove",
        )

        url = f"/api/v1/configurations/{draft_id}/sections"

        # set to "retain" and exclude. uncoded "keep" is accepted on a retained
        # section and kept, so toggling back to refine restores it
        response = await authed_client.patch(
            url,
            json={
                "action": "retain",
                "current_code": admission_diagnosis_code,
                "include": False,
                "narrative": "retain",
                "uncoded": "keep",
            },
        )
        assert update_response["section_updated_code"] == admission_diagnosis_code

        # Get the updated admission diagnosis section
        response = await authed_client.get(f"/api/v1/configurations/{draft_id}")
        assert response.status_code == status.HTTP_200_OK
        admission_diagnosis_section = require_section_by_code(
            response.json()["section_processing"], admission_diagnosis_code
        )
        expected_section_updates = {
            "include": False,
            "narrative": "retain",
            "action": "retain",
            "display_name": "Admission Diagnosis",
            "code": "46241-6",
            "versions": ["3.1", "3.1.1"],
            "section_type": "standard",
            "uncoded": "keep",
        }

        assert admission_diagnosis_section is not None
        assert admission_diagnosis_section == expected_section_updates

    async def test_section_updates_failure(
        self,
        setup,
        authed_client,
        get_condition_id,
    ):
        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        draft_id = response.json()["id"]

        response = await authed_client.get(f"/api/v1/configurations/{draft_id}")
        assert response.status_code == status.HTTP_200_OK

        url = f"/api/v1/configurations/{draft_id}/sections"

        # try to update a code that doesn't exist
        nonexistent_code = "fakecode"
        response = await authed_client.patch(
            url,
            json={
                "action": "retain",
                "current_code": nonexistent_code,
                "include": False,
                "narrative": "retain",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert (
            response.json()["detail"]
            == f"Section with code {nonexistent_code} is invalid and can't be updated."
        )

        admission_diagnosis_code = "46241-6"
        # try an invalid action
        response = await authed_client.patch(
            url,
            json={
                "action": "remove",
                "current_code": admission_diagnosis_code,
                "include": False,
                "narrative": "retain",
            },
        )
        # FastAPI shouldn't allow this to work
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT

        # narrative='keep_on_match' requires action='refine'
        response = await authed_client.patch(
            url,
            json={
                "action": "retain",
                "current_code": admission_diagnosis_code,
                "include": True,
                "narrative": "keep_on_match",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "keep_on_match" in response.json()["detail"]
        assert "refine" in response.json()["detail"]

        # uncoded='keep' needs entry match rules to define "uncoded" against;
        # Chief Complaint is narrative-only and has none
        response = await authed_client.patch(
            url,
            json={"current_code": "10154-3", "uncoded": "keep"},
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "Uncoded" in response.json()["detail"]

        # narrative='reconstruct' requires action='refine'
        response = await authed_client.patch(
            url,
            json={
                "action": "retain",
                "current_code": admission_diagnosis_code,
                "include": True,
                "narrative": "reconstruct",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "reconstruct" in response.json()["detail"]

        # narrative='reconstruct' on a refinable but non-reconstructable
        # section (admission diagnosis) is rejected
        response = await authed_client.patch(
            url,
            json={
                "action": "refine",
                "current_code": admission_diagnosis_code,
                "include": True,
                "narrative": "reconstruct",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert "reconstruct" in response.json()["detail"]
        assert admission_diagnosis_code in response.json()["detail"]

        # DisabledSection (system-skipped) updates are rejected
        # regardless of payload — those codes are not configurable
        emergency_outbreak_code = "83910-0"
        response = await authed_client.patch(
            url,
            json={
                "action": "refine",
                "current_code": emergency_outbreak_code,
                "include": True,
                "narrative": "retain",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert emergency_outbreak_code in response.json()["detail"]
        assert "system-skipped" in response.json()["detail"]

        # sections that can carry a trigger code cannot be removed
        results_code = "30954-2"
        response = await authed_client.patch(
            url,
            json={
                "action": "refine",
                "current_code": results_code,
                "include": False,
                "narrative": "retain",
            },
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert results_code in response.json()["detail"]
        assert "trigger code" in response.json()["detail"]

        # ...but every other setting on that section is still configurable
        response = await authed_client.patch(
            url,
            json={
                "action": "refine",
                "current_code": results_code,
                "include": True,
                "narrative": "reconstruct",
            },
        )
        assert response.status_code == status.HTTP_200_OK

        # FastAPI rejects unknown narrative values via the Literal type
        response = await authed_client.patch(
            url,
            json={
                "action": "refine",
                "current_code": admission_diagnosis_code,
                "include": True,
                "narrative": "bogus",
            },
        )
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT

    @pytest.mark.parametrize(
        "new_code, new_system_key, new_name",
        list(
            itertools.product(
                ["VERY-FAKE-CODE-00000-WITH-UPDATE", None],
                ["snomed", "icd10"],
                ["Mock code with update", None],
            )
        ),
    )
    async def test_custom_code_editing_succeds_on_all_fields(
        self,
        setup,
        get_condition_id,
        create_config,
        add_custom_code,
        edit_custom_code,
        new_code,
        new_name,
        new_system_key,
        db_pool,
    ):
        """
        A custom code once completed can have all of its fields edited.
        """
        condition_id = await get_condition_id("Diphtheria")
        config = await create_config(condition_id)

        config_id = config["id"]
        initial_code = "VERY-FAKE-CODE-00000"
        initial_display_name = "Mock code"
        initial_system = await get_code_system_by_key_db(key="loinc", db=db_pool)
        assert initial_system

        custom_code = await add_custom_code(
            config_id,
            AddCustomCodeInput(
                code=initial_code,
                display_name=initial_display_name,
                system_id=initial_system.id,
            ),
        )

        new_system = await get_code_system_by_key_db(key=new_system_key, db=db_pool)
        assert new_system, f"Couldn't get system by key '{new_system_key}'"

        edit_payload: UpdateCustomCodeInput = UpdateCustomCodeInput(
            id=custom_code["id"],
            code=new_code if new_code else initial_code,
            display_name=new_name if new_name else initial_display_name,
            system_id=new_system.id if new_system else initial_system.id,
        )

        edit_response = await edit_custom_code(config_id, edit_payload)

        if new_code:
            assert edit_response["code"] == new_code
        else:
            assert edit_response["code"] == initial_code

        if new_system_key:
            assert edit_response["system_id"] == str(new_system.id)
        else:
            assert edit_response["system_id"] == str(initial_system.id)
        if new_name:
            assert edit_response["display_name"] == new_name
        else:
            assert edit_response["display_name"] == initial_display_name

    async def test_custom_code_validation_fails_on_conflicting_code_set_code(
        self,
        setup,
        authed_client,
        get_condition_id,
        create_config,
        associate_codeset,
        disassociate_codeset,
    ):
        """
        Custom code can't have the value of a code in an associated code set.
        """
        condition_id = await get_condition_id("Diphtheria")
        config = await create_config(condition_id)

        condition_id_to_attach = await get_condition_id("Ebstein Anomaly")
        config_id = config["id"]
        await associate_codeset(config_id, condition_id_to_attach)

        existing_code = "Q22.5"

        payload = {"current_code": None, "desired_code": existing_code}
        response = await authed_client.post(
            f"api/v1/configurations/{config_id}/custom-codes/validate", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert not response.json()["valid"]

        # Works once the code set is disassociated
        await disassociate_codeset(config_id, condition_id_to_attach)
        response = await authed_client.post(
            f"api/v1/configurations/{config_id}/custom-codes/validate", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert response.json()["valid"]

    async def test_adding_custom_code_validation_fails_on_conflicting_custom_code(
        self,
        setup,
        authed_client,
        get_condition_id,
        create_config,
        add_custom_code,
        db_pool,
    ):
        """
        A brand new custom code can't have the value of another custom code attached to the same config.
        """
        condition_id = await get_condition_id("Diphtheria")
        config = await create_config(condition_id)

        config_id = config["id"]
        same_code = "VERY-FAKE-CODE-00000"
        loinc = await get_code_system_by_key_db(key="loinc", db=db_pool)
        assert loinc
        await add_custom_code(
            config_id,
            AddCustomCodeInput(
                code=same_code,
                display_name="Mock code",
                system_id=loinc.id,
            ),
        )

        payload = {"current_code": None, "desired_code": same_code}
        response = await authed_client.post(
            f"api/v1/configurations/{config_id}/custom-codes/validate", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert not response.json()["valid"]

    async def test_editing_custom_code_validation_fails_on_conflicting_custom_code(
        self,
        setup,
        authed_client,
        get_condition_id,
        create_config,
        add_custom_code,
        db_pool,
    ):
        """
        An edited custom code can't have the value of another custom code attached to the same config.
        """
        condition_id = await get_condition_id("Diphtheria")
        config = await create_config(condition_id)

        config_id = config["id"]

        desired_code = "FAKE-DESIRED-CODE-99999"
        loinc = await get_code_system_by_key_db(key="loinc", db=db_pool)
        assert loinc

        await add_custom_code(
            config_id,
            AddCustomCodeInput(
                code=desired_code,
                display_name="Mock code",
                system_id=loinc.id,
            ),
        )

        code_to_edit = "FAKE-CODE-TO-EDIT-111"
        rxnorm = await get_code_system_by_key_db(key="rxnorm", db=db_pool)
        assert rxnorm

        await add_custom_code(
            config_id,
            AddCustomCodeInput(
                code=code_to_edit,
                display_name="edit me",
                system_id=rxnorm.id,
            ),
        )

        payload = {"current_code": code_to_edit, "desired_code": desired_code}
        response = await authed_client.post(
            f"api/v1/configurations/{config_id}/custom-codes/validate", json=payload
        )
        assert response.status_code == status.HTTP_200_OK
        assert not response.json()["valid"]

    async def test_activate_configuration(
        self,
        setup,
        authed_client,
        get_condition_id,
        get_condition_by_id,
        get_config_by_id,
        test_user_jurisdiction_id,
    ):
        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        draft_id = response.json()["id"]
        response = await authed_client.patch(
            f"/api/v1/configurations/{draft_id}/activate"
        )
        assert response.status_code == status.HTTP_200_OK

        # Mapping file and content
        mapping_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/rsg_cg_mapping.json"
        )

        mapping_file_json = mapping_file.json()
        assert EXPECTED_DROWNING_RSG_CODE in mapping_file_json
        assert (
            mapping_file_json[EXPECTED_DROWNING_RSG_CODE]["canonical_url"]
            == f"https://tes.tools.aimsplatform.org/api/fhir/ValueSet/{EXPECTED_DROWNING_CG_UUID}"
        )
        assert (
            mapping_file_json[EXPECTED_DROWNING_RSG_CODE]["name"]
            == "DrowningandSubmersion"
        )
        assert mapping_file_json[EXPECTED_DROWNING_RSG_CODE]["tes_version"] is not None

        # Activation file and content
        activation_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/1/active.json"
        )
        activation_file_json = activation_file.json()

        TOTAL_EXPECTED_CONDITION_CODE_COUNT = 484
        TOTAL_EXPECTED_SECTION_COUNT = 21
        TOTAL_EXPECTED_INCLUDED_CONDITION_RSG_CODES = (
            1  # No other conditions were included
        )

        code_system_sets = activation_file_json["code_system_sets"]

        activation_codes = {
            coding["code"]
            for codings in code_system_sets.values()
            for coding in codings
        }

        assert len(activation_codes) == TOTAL_EXPECTED_CONDITION_CODE_COUNT
        assert "codes" not in activation_file_json
        assert len(activation_file_json["sections"]) == TOTAL_EXPECTED_SECTION_COUNT
        assert (
            len(activation_file_json["included_condition_rsg_codes"])
            == TOTAL_EXPECTED_INCLUDED_CONDITION_RSG_CODES
        )
        assert (
            activation_file_json["included_condition_rsg_codes"][0]
            == EXPECTED_DROWNING_RSG_CODE
        )

        # Metadata file and content
        metadata_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/1/metadata.json"
        )
        metadata_file_json = metadata_file.json()
        condition = await get_condition_by_id(condition_id)
        draft_config = await get_config_by_id(draft_id)

        assert metadata_file_json["condition_name"] == condition["display_name"]
        assert metadata_file_json["canonical_url"] == condition["canonical_url"]
        assert metadata_file_json["tes_version"] == condition["version"]
        assert metadata_file_json["jurisdiction_id"] == test_user_jurisdiction_id
        assert metadata_file_json["configuration_version"] == draft_config["version"]
        assert len(metadata_file_json["child_rsg_snomed_codes"]) == 1
        assert (
            metadata_file_json["child_rsg_snomed_codes"][0]
            == EXPECTED_DROWNING_RSG_CODE
        )

        # Current file and content
        current_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/current.json"
        )
        assert current_file.json()["version"] == 1

        # Now create a new configuration for activation
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK
        config_data = response.json()
        initial_configuration_id = config_data["id"]
        # Use the condition_id from the payload for subsequent steps
        condition_id_to_test = payload["condition_id"]

        # Activate config
        response = await authed_client.patch(
            f"/api/v1/configurations/{initial_configuration_id}/activate"
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["configuration_id"] == initial_configuration_id
        assert data["status"] == "active"

        # Check that new files exist in S3
        activation_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/2/active.json"
        )
        activation_file_json = activation_file.json()

        current_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/current.json"
        )
        assert current_file.json()["version"] == 2

        # Create another configuration draft and try to activate it. Assert that the confirmation
        # returned matches the new draft ID.
        payload = {"condition_id": condition_id_to_test}
        new_draft_response = await authed_client.post(
            "/api/v1/configurations/", json=payload
        )
        new_draft_response_data = new_draft_response.json()
        assert new_draft_response.status_code == status.HTTP_200_OK
        assert "id" in new_draft_response_data

        new_draft_response_id = new_draft_response_data["id"]
        new_draft_activation_response = await authed_client.patch(
            f"/api/v1/configurations/{new_draft_response_id}/activate"
        )
        assert new_draft_activation_response.status_code == status.HTTP_200_OK
        new_draft_activation_data = new_draft_activation_response.json()
        assert new_draft_activation_data["configuration_id"] == new_draft_response_id
        assert new_draft_activation_data["status"] == "active"

        # check that the old configuration isn't active anymore
        validation_response = await authed_client.get(
            f"/api/v1/configurations/{initial_configuration_id}"
        )
        assert validation_response.status_code == status.HTTP_200_OK

        validation_response_data = validation_response.json()
        assert validation_response_data["id"] == initial_configuration_id
        assert validation_response_data["status"] == "inactive"

    async def test_transaction_rollback_on_activation_failure(
        self, authed_client, get_condition_id, db_pool
    ):
        """
        Verifies rollback when activation fails after deactivation.
        """
        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create v1 config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        # activate v1
        v1_config_id = response.json()["id"]
        response = await authed_client.patch(
            f"/api/v1/configurations/{v1_config_id}/activate"
        )
        assert response.status_code == status.HTTP_200_OK
        old_config_id = response.json()["configuration_id"]

        # Create v2 draft
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK
        new_config_id = response.json()["id"]

        # Patch _activate_configuration_db to fail after deactivation
        with patch(
            "app.db.configurations.activations.db._activate_configuration_db",
            return_value=None,
        ):
            result = await activate_configuration_db(
                configuration_id=new_config_id,
                activated_by_user_id=uuid4(),
                canonical_url="https://mock.com",
                jurisdiction_id="SDDH",
                s3_url="s3://bucket/key",
                db=db_pool,
            )

            assert result is None  # activation failed

            old_config = await get_configuration_by_id_db(
                id=old_config_id, jurisdiction_id="SDDH", db=db_pool
            )

            assert old_config.status == "active"  # Should remain active due to rollback

            new_config = await get_configuration_by_id_db(
                id=new_config_id, jurisdiction_id="SDDH", db=db_pool
            )
            assert new_config.status == "draft"  # Should remain as draft

    async def test_deactivate_configuration(
        self, setup, authed_client, get_condition_id
    ):
        condition_name = "Drowning and Submersion"
        condition_id = await get_condition_id(condition_name)

        # Create config
        payload = {"condition_id": str(condition_id)}
        response = await authed_client.post("/api/v1/configurations/", json=payload)
        assert response.status_code == status.HTTP_200_OK

        # Activate it
        config_id = response.json()["id"]
        response = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/activate"
        )
        assert response.status_code == status.HTTP_200_OK

        initial_configuration_id = str(config_id)

        # Deactivate config
        response = await authed_client.patch(
            f"/api/v1/configurations/{initial_configuration_id}/deactivate",
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["configuration_id"] == initial_configuration_id
        assert data["status"] == "inactive"

        mapping_file = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/rsg_cg_mapping.json"
        )

        # Drowning mapping should be removed from the file on deactivation
        mapping_file_json = mapping_file.json()
        assert EXPECTED_DROWNING_RSG_CODE not in mapping_file_json

        # Expect null version when deactivated
        current_file_resp = await authed_client.get(
            f"{LOCALSTACK_BASE_URL}/{EXPECTED_DROWNING_CG_UUID}/current.json"
        )
        assert current_file_resp.status_code == status.HTTP_200_OK

        # This is the previously activated version from the test above
        assert current_file_resp.json()["version"] is None

    async def test_clone_copies_custom_codes(
        self,
        setup,
        get_condition_id,
        create_config,
        activate_config,
        add_custom_code,
        get_config_by_id,
        authed_client,
        db_pool,
    ):
        """
        Exercises the clone path's custom-code copy.

        That `INSERT INTO custom_codes` listed its columns in a different order than
        the two inserts in `custom_codes/db.py`, so a rename applied by exact string
        match missed it -- and no clone test had ever added a custom code first, so
        the loop body never ran and every suite stayed green.
        """

        condition_id = await get_condition_id("Acanthamoeba")
        config = await create_config(condition_id)

        systems = await authed_client.get("/api/v1/code-systems/")
        assert systems.status_code == 200
        snomed = next(s for s in systems.json() if s["key"] == "snomed")

        added = await add_custom_code(
            config["id"],
            AddCustomCodeInput(
                code="clone-me", system_id=snomed["id"], display_name="Clone Me"
            ),
        )
        assert added

        # activating then re-drafting is what clones the configuration
        await activate_config(config["id"])
        response = await authed_client.post(
            "/api/v1/tes/configurations/drafts-from-active",
            json={"configuration_ids": [config["id"]]},
        )
        assert response.status_code == 200
        cloned_id = response.json()["created_configuration_ids"][0]

        cloned = await get_config_by_id(cloned_id)
        codes = [c["code"] for c in cloned["custom_codes"]]
        assert "clone-me" in codes, "the clone did not carry its custom codes over"


@pytest.mark.integration
@pytest.mark.asyncio
class TestConfigurationsExclusions:
    async def test_code_exclusions_cannot_update_non_draft_configuration(
        self,
        setup,
        authed_client,
        get_condition_id,
    ):
        """
        Configurations with a non-`draft` status cannot have their codes updated.
        """
        condition_id = await get_condition_id("Nipah Virus Infection")
        payload = {"condition_id": str(condition_id)}

        # create and activate a configuration
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        config_id = resp.json()["id"]

        resp = await authed_client.patch(f"/api/v1/configurations/{config_id}/activate")
        assert resp.status_code == status.HTTP_200_OK

        # get codes
        resp = await authed_client.get(f"/api/v1/configurations/{config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK
        codes = resp.json()["codes"]
        excludable_codes = [c for c in codes if not c["is_trigger_code"]]
        assert excludable_codes, "Expected at least one excludable code"

        # attempting to exclude codes on an active config should fail
        resp = await authed_client.post(
            f"/api/v1/configurations/{config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": [c["id"] for c in excludable_codes],
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_409_CONFLICT

        # deactivate and ensure this works for `inactive` too
        resp = await authed_client.patch(
            f"/api/v1/configurations/{config_id}/deactivate"
        )
        assert resp.status_code == status.HTTP_200_OK

        resp = await authed_client.post(
            f"/api/v1/configurations/{config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": [c["id"] for c in excludable_codes],
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_409_CONFLICT

    async def test_clone_code_exclusions_copies_valid_exclusions(
        self,
        setup,
        authed_client,
        get_condition_id,
    ):
        """
        Tests that a cloned configuration will copy the original config's
        excluded codes. Trigger codes are excluded from the exclusion
        operation and should always remain 'Included'.
        """
        # Create a draft
        condition_id = await get_condition_id("Nipah Virus Infection")
        payload = {"condition_id": str(condition_id)}
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK

        original_config_id = resp.json()["id"]

        # get codes
        resp = await authed_client.get(
            f"/api/v1/configurations/{original_config_id}/codes"
        )
        assert resp.status_code == status.HTTP_200_OK
        codes = resp.json()["codes"]

        assert all(code["status"] == "Included" for code in codes)

        excludable_codes = [c for c in codes if not c["is_trigger_code"]]
        trigger_codes = [c for c in codes if c["is_trigger_code"]]
        assert excludable_codes, "Expected at least one excludable code"
        assert trigger_codes, "Expected at least one trigger code"

        # set all excludable codes as 'excluded'
        resp = await authed_client.post(
            f"/api/v1/configurations/{original_config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": [c["id"] for c in excludable_codes],
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_200_OK

        # refetch to confirm exclusions were applied
        resp = await authed_client.get(
            f"/api/v1/configurations/{original_config_id}/codes"
        )
        assert resp.status_code == status.HTTP_200_OK
        refetched = {code["id"]: code for code in resp.json()["codes"]}

        assert all(refetched[c["id"]]["status"] == "Excluded" for c in excludable_codes)
        assert all(refetched[c["id"]]["status"] == "Included" for c in trigger_codes)

        # activate the config
        resp = await authed_client.patch(
            f"/api/v1/configurations/{original_config_id}/activate"
        )
        assert resp.status_code == status.HTTP_200_OK

        # create a new draft
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK

        new_config_id = resp.json()["id"]

        # get new draft's codes
        resp = await authed_client.get(f"/api/v1/configurations/{new_config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK

        # check that clones were created
        new_codes = {code["id"]: code for code in resp.json()["codes"]}
        assert len(new_codes) == len(codes)
        assert all(new_codes[c["id"]]["status"] == "Excluded" for c in excludable_codes)
        assert all(new_codes[c["id"]]["status"] == "Included" for c in trigger_codes)

    async def test_primary_condition_trigger_codes_cannot_be_excluded(
        self, setup, authed_client, get_condition_id, associate_codeset
    ):
        """
        Primary condition trigger codes cannot be excluded. Non-trigger codes
        (including associated condition trigger codes, which appear as
        regular codes from the API's perspective) can still be excluded.
        """
        condition_id = await get_condition_id("Nipah Virus Infection")
        payload = {"condition_id": str(condition_id)}

        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        config_id = resp.json()["id"]

        # associate a code set
        anotia_id = await get_condition_id("Anotia")
        await associate_codeset(config_id, anotia_id)

        resp = await authed_client.get(f"/api/v1/configurations/{config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK
        codes = resp.json()["codes"]

        # This should only flag Nipah trigger codes. Anotia's own trigger codes
        # are valid to exclude, because Anotia isn't the primary condition.
        primary_trigger_codes = [c for c in codes if c["is_trigger_code"]]
        excludable_codes = [c for c in codes if not c["is_trigger_code"]]

        assert primary_trigger_codes, "Expected at least one primary trigger code"
        assert excludable_codes, "Expected at least one excludable code"

        # attempting to exclude primary trigger codes should fail
        resp = await authed_client.post(
            f"/api/v1/configurations/{config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": [c["id"] for c in primary_trigger_codes],
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_400_BAD_REQUEST

        # non-primary-trigger codes can be excluded
        resp = await authed_client.post(
            f"/api/v1/configurations/{config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": [c["id"] for c in excludable_codes],
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_200_OK

        resp = await authed_client.get(f"/api/v1/configurations/{config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK
        refetched = {code["id"]: code for code in resp.json()["codes"]}

        assert all(refetched[c["id"]]["status"] == "Excluded" for c in excludable_codes)
        assert all(
            refetched[c["id"]]["status"] == "Included" for c in primary_trigger_codes
        )

    async def test_clone_code_exclusions_no_exclusions_on_source(
        self,
        setup,
        authed_client,
        get_condition_id,
    ):
        """
        If the source config has no exclusions, the clone starts fully included (no entries in table).
        """
        condition_id = await get_condition_id("Nipah Virus Infection")
        payload = {"condition_id": str(condition_id)}

        # create and activate a draft with no exclusions
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        original_config_id = resp.json()["id"]

        resp = await authed_client.patch(
            f"/api/v1/configurations/{original_config_id}/activate"
        )
        assert resp.status_code == status.HTTP_200_OK

        # create new draft
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        new_config_id = resp.json()["id"]

        # expect all codes to be included (trigger and non-trigger alike)
        resp = await authed_client.get(f"/api/v1/configurations/{new_config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK
        new_codes = resp.json()["codes"]
        assert all(code["status"] == "Included" for code in new_codes)

    async def test_clone_code_exclusions_partial_exclusions(
        self,
        setup,
        authed_client,
        get_condition_id,
    ):
        """
        Only the excluded subset of codes is carried over to the cloned config.
        Trigger codes are never excluded and should always remain 'Included'.
        """
        condition_id = await get_condition_id("Nipah Virus Infection")
        payload = {"condition_id": str(condition_id)}

        # create a draft
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        original_config_id = resp.json()["id"]

        # get codes and exclude only the first half of excludable codes
        resp = await authed_client.get(
            f"/api/v1/configurations/{original_config_id}/codes"
        )
        assert resp.status_code == status.HTTP_200_OK
        codes = resp.json()["codes"]

        excludable_codes = [c for c in codes if not c["is_trigger_code"]]
        trigger_codes = [c for c in codes if c["is_trigger_code"]]
        assert len(excludable_codes) >= 2, "Expected excludable codes to split"
        assert trigger_codes, "Expected at least one trigger code"

        half = len(excludable_codes) // 2
        excluded_ids = {code["id"] for code in excludable_codes[:half]}
        included_ids = {code["id"] for code in excludable_codes[half:]}

        resp = await authed_client.post(
            f"/api/v1/configurations/{original_config_id}/set-status?status=excluded&update_beyond_rendered_set=false",
            json={
                "code_ids": list(excluded_ids),
                "code_ids_to_skip": [],
            },
        )
        assert resp.status_code == status.HTTP_200_OK

        # activate
        resp = await authed_client.patch(
            f"/api/v1/configurations/{original_config_id}/activate"
        )
        assert resp.status_code == status.HTTP_200_OK

        # create the new cloned draft
        resp = await authed_client.post("/api/v1/configurations/", json=payload)
        assert resp.status_code == status.HTTP_200_OK
        new_config_id = resp.json()["id"]

        # check that only the excluded subset was cloned and trigger codes are always included
        resp = await authed_client.get(f"/api/v1/configurations/{new_config_id}/codes")
        assert resp.status_code == status.HTTP_200_OK
        new_codes = {code["id"]: code for code in resp.json()["codes"]}

        assert all(new_codes[id]["status"] == "Excluded" for id in excluded_ids)
        assert all(new_codes[id]["status"] == "Included" for id in included_ids)
        assert all(new_codes[c["id"]]["status"] == "Included" for c in trigger_codes)
