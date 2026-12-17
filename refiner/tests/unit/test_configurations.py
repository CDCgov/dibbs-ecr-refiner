import typing
from dataclasses import replace
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import AsyncMock
from uuid import UUID, uuid4

import pytest
from dibbs_ecr.rr import ReportableCondition
from fastapi import status

import app.api.v1.configurations.custom_codes.custom_codes as custom_codes_module
from app.api.v1.configurations.model import GetConfigurationsResponse
from app.api.v1.configurations.testing import _get_upload_zip
from app.core.models.configurations import (
    NarrativeAction,
    SectionAction,
)
from app.core.models.labels import (
    CODED_DATA_LABELS,
    NARRATIVE_DATA_LABELS,
)
from app.db.codes.model import DbConditionCode
from app.db.conditions.model import DbCondition
from app.db.configurations.custom_codes.model import DbCustomCode
from app.db.configurations.model import (
    DbConfiguration,
    DbConfigurationSummary,
    DbConfigurationVersion,
)
from app.services.ecr.model import RefinedDocument
from app.services.testing import InlineTestingResult
from tests.unit.conftest import create_mock_systems, get_mock_system_id_by_name


@pytest.fixture
def new_config_id():
    return UUID("33333333-3333-3333-3333-333333333333")


@pytest.fixture(autouse=True)
def mock_db_functions(
    monkeypatch,
    mock_user,
    mock_configuration,
    mock_condition,
    new_config_id,
    mock_all_systems,
):
    """
    Mock return values of the `_db` functions called by the routes.
    """

    # prepare a fake condition with codes
    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_condition_by_id_db",
        AsyncMock(return_value=mock_condition),
    )

    fake_config_summary = DbConfigurationSummary(
        id=mock_configuration.id,
        display_name=mock_configuration.display_name,
        status=mock_configuration.status,
    )

    fake_condition = DbCondition(
        id=uuid4(),
        display_name="Hypertension",
        canonical_url="http://url.com",
        version="3.0.0",
        child_rsg_snomed_codes=["11111"],
        codes=[
            DbConditionCode(
                code="11111",
                display_name="Hypertension SNOMED",
                system_id=get_mock_system_id_by_name("SNOMED"),
            ),
            DbConditionCode(
                code="22222",
                display_name="Hypertension LOINC",
                system_id=get_mock_system_id_by_name("LOINC"),
            ),
            DbConditionCode(
                code="I10",
                display_name="Essential hypertension",
                system_id=get_mock_system_id_by_name("ICD-10"),
            ),
            DbConditionCode(
                code="33333",
                display_name="Hypertension RXNORM",
                system_id=get_mock_system_id_by_name("RxNorm"),
            ),
            DbConditionCode(
                code="124124",
                display_name="Hypertension CVX",
                system_id=get_mock_system_id_by_name("CVX"),
            ),
        ],
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_conditions_by_version_db",
        AsyncMock(return_value=[fake_condition]),
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_latest_config_db",
        AsyncMock(return_value=mock_configuration),
    )

    versions_mock = [
        DbConfigurationVersion(
            id=mock_configuration.id,
            status="draft",
            version=1,
            condition_canonical_url="https://tes.tools.aimsplatform.org/api/fhir/ValueSet/123",
            created_by=mock_user.username,
            created_at=datetime.now(UTC),
            last_activated_at=None,
            last_activated_by=None,
        )
    ]

    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_configuration_versions_db",
        AsyncMock(return_value=versions_mock),
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.base.get_configurations_summary_db",
        AsyncMock(return_value=[fake_config_summary]),
    )

    # Mock is_config_valid_to_insert_db
    monkeypatch.setattr(
        "app.api.v1.configurations.base.is_config_valid_to_insert_db",
        AsyncMock(return_value=True),
    )

    # Mock insert_configuration_db
    new_config_mock = GetConfigurationsResponse(
        id=new_config_id,
        display_name="New Config",
        status="draft",
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.base.insert_configuration_db",
        AsyncMock(return_value=new_config_mock),
    )

    # mock associate_condition_codeset_with_configuration_db
    assoc_condition = mock_condition.id

    updated_config_mock = DbConfiguration(
        id=new_config_id,
        display_name="New Config",
        jurisdiction_id="JD-1",
        condition_id=mock_condition.id,
        included_conditions=[assoc_condition],
        custom_codes=[],
        section_processing=[],
        version=1,
        status="draft",
        last_activated_at=None,
        last_activated_by=None,
        created_by=mock_user.id,
        s3_url="",
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.associate_condition_codeset_with_configuration_db",
        AsyncMock(return_value=updated_config_mock),
    )

    # Mock disassociate_condition_codeset_with_configuration_db
    updated_config_mock_disassoc = AsyncMock()
    updated_config_mock_disassoc.id = new_config_id
    updated_config_mock_disassoc.included_conditions = []

    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.disassociate_condition_codeset_with_configuration_db",
        AsyncMock(return_value=updated_config_mock_disassoc),
    )

    # Mock ConfigurationLock methods
    monkeypatch.setattr(
        "app.api.v1.configurations.base.ConfigurationLock.acquire_lock",
        AsyncMock(return_value=True),
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.base.ConfigurationLock.get_lock",
        AsyncMock(return_value=None),
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.base.ConfigurationLock.release_if_owned",
        AsyncMock(return_value=None),
    )

    monkeypatch.setattr(
        "app.services.code_systems.get_code_systems_db",
        AsyncMock(return_value=mock_all_systems),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_code_system_by_id_db",
        AsyncMock(
            side_effect=lambda id, db: next(m for m in mock_all_systems if m.id == id),
        ),
    )

    yield


@pytest.mark.asyncio
async def test_associate_codeset_with_configuration(
    authed_client, mock_condition, new_config_id, monkeypatch, mock_configuration
):
    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.get_condition_by_id_db",
        AsyncMock(return_value=mock_condition),
    )

    config_id = str(new_config_id)
    payload = {"condition_id": str(mock_condition.id)}
    response = await authed_client.put(
        f"/api/v1/configurations/{config_id}/code-sets", json=payload
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data["included_conditions"]) == 1
    assert UUID(data["included_conditions"][0]) == mock_condition.id


@pytest.mark.asyncio
async def test_disassociate_codeset_with_configuration(
    authed_client, mock_condition, new_config_id, mock_configuration, monkeypatch
):
    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )

    monkeypatch.setattr(
        "app.api.v1.configurations.codesets.get_condition_by_id_db",
        AsyncMock(return_value=mock_condition),
    )

    config_id = str(new_config_id)
    payload = {"condition_id": str(mock_condition.id)}
    response = await authed_client.delete(
        f"/api/v1/configurations/{config_id}/code-sets/{payload['condition_id']}",
    )
    assert response.status_code == 200
    data = response.json()
    # After disassociation, included_conditions should be empty or not contain the removed condition
    included_conditions = data.get("included_conditions", [])
    assert isinstance(included_conditions, list)
    assert all(c.get("id") != str(mock_condition.id) for c in included_conditions)


@pytest.mark.asyncio
@pytest.mark.parametrize("code_system", create_mock_systems())
async def test_add_custom_code_to_configuration(
    authed_client, mock_configuration, monkeypatch, code_system, get_mock_system
):
    # Mock adding read of systems information to a config

    monkeypatch.setattr(
        custom_codes_module,
        "get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_code_systems_db",
        AsyncMock(return_value=[code_system]),
    )

    # Mock adding custom code to a config
    mock_custom_code_id = uuid4()
    custom_code_config_mock = replace(
        mock_configuration,
        custom_codes=[
            DbCustomCode(
                id=mock_custom_code_id,
                code="test-code",
                display_name="test-name",
                system_id=code_system.id,
                updated_at=datetime.now(UTC),
                created_at=datetime.now(UTC),
                configuration_id=mock_configuration.id,
            )
        ],
    )
    monkeypatch.setattr(
        custom_codes_module,
        "insert_custom_code_db",
        AsyncMock(return_value=custom_code_config_mock.custom_codes[0]),
    )

    config_id = str(mock_configuration.id)
    payload = {
        "code": "test-code",
        "display_name": "test-name",
        "system_id": str(code_system.id),
    }
    response = await authed_client.post(
        f"/api/v1/configurations/{config_id}/custom-codes", json=payload
    )
    assert response.status_code == 200
    data = response.json()

    assert data["code"] == "test-code"
    assert data["system_id"] == str(code_system.id)


@pytest.mark.asyncio
async def test_delete_custom_code_from_configuration(
    authed_client, mock_configuration, monkeypatch, get_mock_system
):
    custom_code_id = uuid4()

    custom_code_to_delete = DbCustomCode(
        id=custom_code_id,
        display_name="delete me",
        code="deleted soon",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
        configuration_id=mock_configuration.id,
        system_id=get_mock_system("snomed").id,
    )

    original_config = replace(
        mock_configuration,
        custom_codes=[custom_code_to_delete],
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_configuration_by_id_db",
        AsyncMock(return_value=original_config),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "delete_custom_codes_db",
        AsyncMock(return_value=[custom_code_to_delete]),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_custom_code_by_id_db",
        AsyncMock(return_value=custom_code_to_delete),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_code_systems_db",
        AsyncMock(return_value=[get_mock_system("snomed")]),
    )

    config_id = str(original_config.id)

    response = await authed_client.delete(
        f"/api/v1/configurations/{config_id}/custom-codes/{custom_code_id}"
    )
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == str(custom_code_to_delete.id)
    assert data["system_display_name"] == "SNOMED"


@pytest.mark.asyncio
async def test_edit_custom_code_from_configuration(
    authed_client,
    monkeypatch,
    mock_configuration,
    mock_condition,
    mock_user,
    get_mock_system,
):
    # Mock editing a custom code from a config
    custom_code_id = uuid4()
    custom_code_edit_mock = replace(
        mock_configuration,
        custom_codes=[
            DbCustomCode(
                id=custom_code_id,
                code="test-code",
                display_name="updated-name",
                system_id=get_mock_system("snomed").id,
                updated_at=datetime.now(UTC),
                created_at=datetime.now(UTC),
                configuration_id=mock_configuration.id,
            )
        ],
    )

    monkeypatch.setattr(
        custom_codes_module,
        "edit_custom_code_db",
        AsyncMock(return_value=custom_code_edit_mock.custom_codes[0]),
    )

    config_id = str(mock_configuration.id)
    # explicitly monkeypatch to ensure the code to edit is present
    mock_config = DbConfiguration(
        id=UUID(config_id),
        display_name="test config",
        jurisdiction_id="SDDH",
        condition_id=mock_condition.id,
        included_conditions=[],
        custom_codes=[
            DbCustomCode(
                id=custom_code_id,
                code="test-code",
                display_name="test-name",
                system_id=get_mock_system("loinc").id,
                updated_at=datetime.now(UTC),
                created_at=datetime.now(UTC),
                configuration_id=mock_configuration.id,
            )
        ],
        section_processing=[],
        version=1,
        status="draft",
        last_activated_at=None,
        last_activated_by=None,
        created_by=mock_user.id,
        s3_url="",
    )
    monkeypatch.setattr(
        custom_codes_module,
        "get_configuration_by_id_db",
        AsyncMock(return_value=mock_config),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_custom_code_by_id_db",
        AsyncMock(return_value=mock_config.custom_codes[0]),
    )

    monkeypatch.setattr(
        custom_codes_module,
        "get_code_systems_db",
        AsyncMock(return_value=[get_mock_system("snomed"), get_mock_system("loinc")]),
    )

    payload = {
        "id": str(custom_code_id),
        "display_name": "updated-name",
        "code": "test-code",
        "system_id": str(get_mock_system("snomed").id),
    }

    response = await authed_client.put(
        f"/api/v1/configurations/{config_id}/custom-codes", json=payload
    )

    assert response.status_code == 200
    data = response.json()
    assert data["code"] == "test-code"
    assert data["system_id"] == str(get_mock_system("snomed").id)
    assert data["display_name"] == "updated-name"


@pytest.mark.asyncio
async def test_inline_example_file_success(
    authed_client, monkeypatch, mock_configuration, mock_condition, test_app
):
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.get_condition_by_id_db",
        AsyncMock(return_value=mock_condition),
    )

    async def mock_s3_upload(*args, **kwargs):
        return "5dae47a7-2d5c-405d-b16d-3d2d1320c79d_refined_ecr.zip"

    test_app.dependency_overrides[_get_upload_zip] = lambda: mock_s3_upload

    monkeypatch.setattr(
        "app.services.xslt._transform_xml_to_html",
        lambda *args, **kwargs: b"<html>test</html>",
    )

    # the route now calls `inline_testing`
    mock_result = InlineTestingResult(
        original_eicr_doc_id="mock-doc-id",
        refined_document=RefinedDocument(
            reportable_condition=ReportableCondition(
                code="12345",
                display_name="Condition A",
            ),
            refined_eicr="<xml>refined eicr for Condition A</xml>",
            refined_rr="<xml>refined rr for Condition A</xml>",
            eicr_size_reduction_percentage=40,
        ),
        configuration_does_not_match_conditions=None,
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.inline_testing",
        AsyncMock(return_value=mock_result),
    )

    payload = {"id": str(mock_configuration.id)}

    # it tests the fallback mechanism where the API uses the default sample file;
    # we just send the data payload
    response = await authed_client.post(
        "/api/v1/configurations/test",
        data=payload,
    )

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["condition"]["code"] == "12345"
    assert response.json()["condition"]["display_name"] == "Condition A"
    assert (
        response.json()["condition"]["refined_eicr"].strip()
        == "<xml>refined eicr for Condition A</xml>"
    )

    test_app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_inline_allow_custom_zip(
    covid_influenza_v1_1_zip_path: Path,
    authed_client,
    monkeypatch,
    mock_configuration,
    mock_condition,
    test_app,
):
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.get_configuration_by_id_db",
        AsyncMock(return_value=mock_configuration),
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.get_condition_by_id_db",
        AsyncMock(return_value=mock_condition),
    )

    async def mock_s3_upload(*args, **kwargs):
        return "5dae47a7-2d5c-405d-b16d-3d2d1320c79d_refined_ecr.zip"

    test_app.dependency_overrides[_get_upload_zip] = lambda: mock_s3_upload

    monkeypatch.setattr(
        "app.services.xslt._transform_xml_to_html",
        lambda *args, **kwargs: b"<html>test</html>",
    )

    # the route now calls `inline_testing`
    mock_result = InlineTestingResult(
        original_eicr_doc_id="mock-doc-id",
        refined_document=RefinedDocument(
            reportable_condition=ReportableCondition(
                code="840539006", display_name="COVID-19"
            ),
            refined_eicr="<xml>COVID-19 refined eICR doc</xml>",
            refined_rr="<xml>COVID-19 refined RR doc</xml>",
            eicr_size_reduction_percentage=40,
        ),
        configuration_does_not_match_conditions=None,
    )
    monkeypatch.setattr(
        "app.api.v1.configurations.testing.inline_testing",
        AsyncMock(return_value=mock_result),
    )

    payload = {"id": str(mock_configuration.id)}

    uploaded_file = covid_influenza_v1_1_zip_path
    with open(uploaded_file, "rb") as file_data:
        response = await authed_client.post(
            "/api/v1/configurations/test",
            files={
                "uploaded_file": (
                    "mon_mothma_covid_influenza_1.1.zip",
                    file_data,
                    "application/zip",
                )
            },
            data=payload,
        )

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["condition"]["code"] == "840539006"
    assert response.json()["condition"]["display_name"] == "COVID-19"
    assert (
        response.json()["condition"]["refined_eicr"].strip()
        == "<xml>COVID-19 refined eICR doc</xml>"
    )

    test_app.dependency_overrides.clear()


def test_all_coded_data_actions_have_labels():
    """
    All defined section coded data actions must have an associated label.
    """
    assert set(CODED_DATA_LABELS) == _get_literal_values(SectionAction), (
        f"Missing labels: {_get_literal_values(SectionAction) - set(CODED_DATA_LABELS)}"
    )


def test_all_narrative_actions_have_labels():
    """
    All defined section narrative actions must have an associated label.
    """
    assert set(NARRATIVE_DATA_LABELS) == _get_literal_values(NarrativeAction), (
        f"Missing labels: {_get_literal_values(NarrativeAction) - set(NARRATIVE_DATA_LABELS)}"
    )


def _get_literal_values(t) -> set[str]:
    """
    Helper to get a set of Literal values.
    """
    return set(typing.get_args(t.__value__))
