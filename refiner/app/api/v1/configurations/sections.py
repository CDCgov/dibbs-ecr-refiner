from dataclasses import dataclass
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.auth.middleware import get_logged_in_user
from app.api.v1.configurations.model import (
    AddSectionInput,
    DeleteSectionInput,
    SectionUpdateInput,
)
from app.core.models.configurations import (
    ConfiguredSection,
    NarrativeAction,
    SectionAction,
    SectionType,
    UncodedAction,
)
from app.core.models.labels import (
    CodedDataLabels,
    NarrativeDataLabels,
    UncodedDataLabels,
)
from app.db.configurations.db import (
    delete_custom_section_db,
    get_configuration_by_id_db,
    insert_custom_section_db,
    update_configuration_section_db,
)
from app.db.configurations.model import (
    DbConfiguration,
)
from app.db.pool import AsyncDatabaseConnection, get_db
from app.db.users.model import DbUser
from app.services.configuration_locks import ConfigurationLock
from app.services.configurations import format_section_naming
from app.services.ecr.policy import (
    NARRATIVE_ONLY_SECTIONS,
    DisabledSection,
    NarrativeOnlySection,
    ReconstructableSection,
    TriggerCodeSection,
    is_disabled_section,
    is_reconstructable_section,
    is_trigger_code_section,
    narrative_requires_refine,
    uncoded_keep_supported,
)

router = APIRouter(prefix="/{configuration_id}/sections")


@dataclass(frozen=True)
class UpdateSectionProcessingResponse:
    """
    Section with information for a custom section update.
    """

    section_updated_code: str
    # these values aren't used in the response, but include them here so
    # Orval generates them as constant enums on the frontend
    disabled_section: list[DisabledSection]
    narrative_only_section: list[NarrativeOnlySection]
    reconstructable_section: list[ReconstructableSection]
    trigger_code_section: list[TriggerCodeSection]
    narrative_data_labels: NarrativeDataLabels
    uncoded_data_labels: UncodedDataLabels
    coded_data_labels: CodedDataLabels


@router.post(
    "", response_model=str, tags=["configurations"], operation_id="addCustomSection"
)
async def insert_custom_section(
    configuration_id: UUID,
    section_input: AddSectionInput,
    user: DbUser = Depends(get_logged_in_user),
    db: AsyncDatabaseConnection = Depends(get_db),
) -> str:
    """
    Create a new custom section for a given configuration ID.

    Args:
        configuration_id (UUID): The ID of the configuration
        section_input (CustomSectionInput): Desired properties of the section
        user (DbUser): The logged-in user
        db (AsyncDatabaseConnection): The database connection
    """
    config = await _validate_configuration_or_raise(
        configuration_id=configuration_id, user=user, db=db
    )

    _raise_if_invalid_section_addition(config=config, section_input=section_input)

    updated_config = await insert_custom_section_db(
        config=config, user_id=user.id, custom_section_input=section_input, db=db
    )

    if not updated_config:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Section creation failed.",
        )

    return section_input.code


@router.delete(
    "", response_model=str, tags=["configurations"], operation_id="deleteCustomSection"
)
async def delete_custom_section(
    configuration_id: UUID,
    section_input: DeleteSectionInput,
    user: DbUser = Depends(get_logged_in_user),
    db: AsyncDatabaseConnection = Depends(get_db),
) -> str:
    """

    Delete a custom section.

    Args:
        configuration_id (UUID): ID of the configuration with custom section to delete
        section_input (DeleteCustomSectionInput): Custom section deletion input
        user (DbUser): The logged in user
        db (AsyncDatabaseConnection): The database connection

    Raises:
        HTTPException: 404 if configuration isn't found
        HTTPException: 409 if configuration isn't a draft
        HTTPException: 404 if custom section code to delete isn't found

    Returns:
        str: Deleted custom section code
    """

    config = await _validate_configuration_or_raise(
        configuration_id=configuration_id, user=user, db=db
    )

    updated_config = await delete_custom_section_db(
        config=config, user_id=user.id, custom_section_input=section_input, db=db
    )

    if not updated_config:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"A custom section with code {section_input.code} was not found.",
        )

    return section_input.code


@router.patch(
    "",
    response_model=UpdateSectionProcessingResponse,
    tags=["configurations"],
    operation_id="updateSection",
)
async def update_section(
    configuration_id: UUID,
    section_input: SectionUpdateInput,
    user: DbUser = Depends(get_logged_in_user),
    db: AsyncDatabaseConnection = Depends(get_db),
) -> UpdateSectionProcessingResponse:
    """
    Update a section entry for a configuration.

    Args:
        configuration_id (UUID): ID of the configuration to update
        section_input (SectionUpdateInput): Updated section info
        user (DbUser): The logged-in user
        db (AsyncDatabaseConnection): Database connection

    Raises:
        HTTPException: 400 if the code is not valid, code is in use,
            name is in use, the section is system-skipped
            (`DisabledSection`) and therefore not configurable, the
            narrative/action combination is unsupported (e.g.
            narrative="reconstruct" or "keep_on_match" with
            action="retain"), narrative "reconstruct" targets a
            section without a registered reconstructor, or the
            section can carry a trigger code and was sent with
            include=False, or uncoded="keep" targets a section without
            entry match rules
        HTTPException: 404 if configuration isn't found
        HTTPException: 409 if configuration is not a draft and therefore not editable
        HTTPException: 500 if section processing can't be updated

    Returns:
        UpdateSectionProcessingResponse: The message to show the user
    """

    config = await _validate_configuration_or_raise(
        configuration_id=configuration_id,
        user=user,
        db=db,
    )

    prev_section = _validate_section_exists_or_raise(
        code=section_input.current_code,
        sections=config.section_processing,
    )

    _raise_if_section_not_configurable(code=prev_section.code)

    _raise_if_invalid_section_update(
        existing_section=prev_section,
        all_sections=config.section_processing,
        desired_name=section_input.display_name,
        desired_code=section_input.new_code,
    )

    section_update = _build_section_update(
        prev_section=prev_section,
        section_input=section_input,
    )

    _raise_if_invalid_narrative_action_combo(
        narrative=section_update.narrative,
        action=section_update.action,
    )

    _raise_if_reconstruct_unsupported(
        narrative=section_update.narrative,
        code=section_update.code,
    )

    _raise_if_section_not_removable(
        include=section_update.include,
        code=section_update.code,
    )

    _raise_if_uncoded_keep_unsupported(
        uncoded=section_update.uncoded,
        code=section_update.code,
        section_type=section_update.section_type,
    )

    try:
        updated_config = await update_configuration_section_db(
            config=config,
            current_code=prev_section.code,
            section_update=section_update,
            user_id=user.id,
            db=db,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provided section is not valid.",
        ) from exc

    if not updated_config:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update configuration.",
        )

    return UpdateSectionProcessingResponse(
        section_updated_code=section_update.code,
        narrative_only_section=list(NarrativeOnlySection),
        disabled_section=list(DisabledSection),
        reconstructable_section=list(ReconstructableSection),
        trigger_code_section=list(TriggerCodeSection),
        narrative_data_labels=NarrativeDataLabels(),
        coded_data_labels=CodedDataLabels(),
        uncoded_data_labels=UncodedDataLabels(),
    )


def _raise_if_invalid_section_fields(
    sections: list[ConfiguredSection],
    desired_name: str | None,
    desired_code: str | None,
):
    """
    Raises an exception if the desired name or desired code are invalid.

    Args:
        sections (list[ConfiguredSection]): The list of sections to check against
        desired_name (str | None): The desired name to use
        desired_code (str | None): The desired code to use

    Raises:
        HTTPException: 400 if name is in use
        HTTPException: 400 if code is in use
    """
    if desired_name is not None and not _is_valid_name(
        desired_name=desired_name,
        sections=sections,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Section name is already in use.",
        )

    if desired_code is not None and not _is_valid_code(
        desired_code=desired_code,
        sections=sections,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Section code is already in use.",
        )


def _raise_if_invalid_section_addition(
    config: DbConfiguration, section_input: AddSectionInput
) -> None:
    """
    Raises an exception if any properties of a section addition are not valid.

    Args:
        config (DbConfiguration): The configuration
        section_input (CustomSectionInput): The section addition input
    """
    _raise_if_invalid_section_fields(
        sections=config.section_processing,
        desired_name=section_input.display_name,
        desired_code=section_input.code,
    )


def _raise_if_invalid_section_update(
    existing_section: ConfiguredSection,
    all_sections: list[ConfiguredSection],
    desired_name: str | None,
    desired_code: str | None,
) -> None:
    """
    Raises an exception if any properties of an update are not valid.

    Args:
        existing_section (ConfiguredSection): The existing section to update
        all_sections (list[ConfiguredSection]): All sections associated with a config
        desired_name (str | None): The desired name to update to
        desired_code (str | None): the desired code to update to
    """
    other_sections = [s for s in all_sections if s.code != existing_section.code]

    _raise_if_invalid_section_fields(
        sections=other_sections,
        desired_name=desired_name,
        desired_code=desired_code,
    )


# Predicates and shared rules live in `ecr.policy` so the API
# validators, the clone path, and any future data backfill apply the
# same rules without drift. See `narrative_requires_refine`,
# `is_disabled_section`, and `is_reconstructable_section`.


def _raise_if_section_not_configurable(code: str) -> None:
    """
    Reject updates targeting a system-skipped section.

    `DisabledSection` LOINC codes are always retained intact at
    refinement time (see `SECTION_PROCESSING_SKIP`). Persisting any
    jurisdiction-supplied include/action/narrative for them is
    misleading — the engine ignores those values. Rejecting up front
    keeps the configuration honest.

    Args:
        code: The section's LOINC code.

    Raises:
        HTTPException: 400 when `code` is in `DisabledSection`.
    """

    if is_disabled_section(code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(f"Section '{code}' is system-skipped and cannot be configured."),
        )


def _raise_if_invalid_narrative_action_combo(
    narrative: NarrativeAction,
    action: SectionAction,
) -> None:
    """
    Reject narrative/action combinations the refiner cannot execute.

    The UI prevents these combinations at authoring time, but the API
    must also enforce them so direct callers (or a stale client) can't
    persist a section the refinement engine has no semantics for.

    Invalid pairings:
        narrative="reconstruct", action="retain"
            Reconstruction rebuilds <text> from refined entries; with
            action="retain" there are no refined entries to build from.

        narrative="keep_on_match", action="retain"
            "Keep on match" decides narrative disposition from the
            matching outcome; with action="retain" matching never runs.

    Args:
        narrative: The configured narrative action.
        action: The configured coded-data action.

    Raises:
        HTTPException: 400 when the combination is invalid.
    """

    if narrative_requires_refine(narrative) and action != "refine":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Narrative '{narrative}' requires coded data action 'refine'; "
                f"got action '{action}'."
            ),
        )


def _raise_if_reconstruct_unsupported(
    narrative: NarrativeAction,
    code: str,
) -> None:
    """
    Reject narrative="reconstruct" on sections without a reconstructor.

    Narrative reconstruction rebuilds <text> from refined entries via
    a section-specific reconstructor registered in
    `ecr/narrative/reconstruction/`. Only `ReconstructableSection`
    codes have one; other LOINC codes would silently fall back at
    runtime to retaining the original narrative. Up-front rejection
    keeps configurations honest — a jurisdiction can't save a setting
    whose declared intent the engine can't honor.

    Args:
        narrative: The configured narrative action.
        code: The section's LOINC code.

    Raises:
        HTTPException: 400 when narrative="reconstruct" targets a
            section that isn't in ReconstructableSection.
    """

    if narrative == "reconstruct" and not is_reconstructable_section(code):
        # NOTE: detail mirrors the existing combo-validator pattern
        # (human-readable sentence). if clients later need the list
        # of supported codes for UX (e.g., to surface them in an
        # error message), include `RECONSTRUCTABLE_SECTIONS` in the
        # detail string here.
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(f"Narrative 'reconstruct' is not supported for section '{code}'."),
        )


def _raise_if_uncoded_keep_unsupported(
    uncoded: UncodedAction,
    code: str,
    section_type: SectionType,
) -> None:
    """
    Reject `uncoded="keep"` on a section that has no match rules to define it.

    `"keep"` with `action="retain"` is accepted: retain keeps every entry, so
    the setting is honoured, and keeping it stored means toggling back to
    Refine restores the jurisdiction's choice -- see `ecr.policy.normalize_uncoded`.

    Args:
        uncoded: The configured uncoded action.
        code: The section's LOINC code.
        section_type: Whether the section is standard or custom.

    Raises:
        HTTPException: 400 when "keep" targets a custom, narrative-only, or
            disabled section.
    """

    if uncoded == "keep" and not uncoded_keep_supported(code, section_type):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(f"Uncoded data 'keep' is not supported for section '{code}'."),
        )


def _raise_if_section_not_removable(include: bool, code: str) -> None:
    """
    Reject `include=False` on a section that can carry a trigger code.

    `TriggerCodeSection` LOINC codes are the sections the eICR IG
    defines trigger code templates for. Removing one strips every
    `<entry>` it holds, so a configuration that removed them all would
    emit a document with no trigger codes and fail Schematron
    validation. The UI greys out the include toggle for these
    sections; this validator makes the same guarantee for direct API
    callers and stale clients.

    Only removal is rejected. Coded data action and every narrative
    setting remain the jurisdiction's choice.

    Args:
        include: The requested include flag.
        code: The section's LOINC code.

    Raises:
        HTTPException: 400 when `include` is False and `code` is in
            `TriggerCodeSection`.
    """

    if not include and is_trigger_code_section(code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Section '{code}' can carry a trigger code and cannot be removed."
            ),
        )


def _value_or_default[T](new_value: T | None, old_value: T) -> T:
    """
    Helper function to use the new value if available, otherwise fall back to the old value.
    """
    return new_value if new_value is not None else old_value


def _build_section_update(
    prev_section: ConfiguredSection,
    section_input: SectionUpdateInput,
) -> ConfiguredSection:
    """
    Builds a section update object when given the existing section and the properties to modify.

    Args:
        prev_section (ConfiguredSection): The existing section to modify
        section_input (SectionUpdateInput): The object containing section properties to update

    Returns:
        ConfiguredSection: The modified section
    """
    include = _value_or_default(section_input.include, prev_section.include)
    narrative = _value_or_default(section_input.narrative, prev_section.narrative)
    action = _value_or_default(section_input.action, prev_section.action)
    uncoded = _value_or_default(section_input.uncoded, prev_section.uncoded)
    section_type: SectionType

    if prev_section.section_type == "custom":
        code = _value_or_default(section_input.new_code, prev_section.code)
        display_name = _value_or_default(
            section_input.display_name, prev_section.display_name
        )
        section_type = "custom"
    else:
        # a standard section's code and display name cannot be changed
        code = prev_section.code
        display_name = prev_section.display_name
        section_type = "standard"
        if code in NARRATIVE_ONLY_SECTIONS:
            action = "retain"

    return ConfiguredSection(
        code=code,
        display_name=display_name,
        action=action,
        narrative=narrative,
        include=include,
        versions=prev_section.versions,
        section_type=section_type,
        uncoded=uncoded,
    )


def _validate_section_exists_or_raise(
    code: str, sections: list[ConfiguredSection]
) -> ConfiguredSection:
    """
    Raises an exception if a section in the list doesn't match the code. Otherwise returns the matched section.

    Args:
        code (str): The section's code to match on
        sections (list[ConfiguredSection]): The list of sections

    Raises:
        HTTPException: 400 if no matching section was found

    Returns:
        ConfiguredSection: The section with the matching code
    """
    section = next((s for s in sections if s.code == code), None)

    if not section:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Section with code {code} is invalid and can't be updated.",
        )

    return section


async def _validate_configuration_or_raise(
    configuration_id: UUID, user: DbUser, db: AsyncDatabaseConnection
) -> DbConfiguration:
    """
    Checks that a configuration is able to be modified. Either returns the configuration or raises an exception.

    Args:
        configuration_id (UUID): The ID of the configuration to validate
        user (DbUser): The logged in user
        db (AsyncDatabaseConnection): The database connection

    Raises:
        HTTPException: 404 if configuration can't be found
        HTTPException: 409 if the configuration is not a draft

    Returns:
        DbConfiguration: The validated configuration
    """
    config = await get_configuration_by_id_db(
        id=configuration_id, jurisdiction_id=user.jurisdiction_id, db=db
    )

    if not config:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Configuration not found."
        )

    if config.status != "draft":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Trying to update a non-draft configuration",
        )

    await ConfigurationLock.raise_if_locked_by_other(
        configuration_id,
        user.id,
        username=user.username,
        email=user.email,
        db=db,
    )

    return config


def _is_valid_code(desired_code: str, sections: list[ConfiguredSection]) -> bool:
    """
    Returns True if the desired name has not already been used by another section in the list.

    Args:
        desired_code (str): The desired code of the custom section
        sections (list[ConfiguredSection]): A list of sections to check the codes of

    Returns:
        bool: True if the desired code is allowed, else False
    """
    existing_codes = [s.code for s in sections]
    return desired_code not in existing_codes


def _is_valid_name(desired_name: str, sections: list[ConfiguredSection]) -> bool:
    """
    Returns True if the desired name has not already been used by another section in the list.

    Args:
        desired_name (str): The desired name of the custom section
        sections (list[ConfiguredSection]): A list of sections to check the names of

    Returns:
        bool: True if the desired name is allowed, else False
    """
    # the name the user is attempting to use (lowercase)
    desired_name = desired_name.lower()

    # all standard section names as they are (lowercase)
    standard_section_names = [
        s.display_name.lower() for s in sections if s.section_type == "standard"
    ]

    # all standard section names with "section" removed at the end (lowecase)
    standard_section_names_formatted = [
        format_section_naming(s).display_name.lower()
        for s in sections
        if s.section_type == "standard"
    ]

    # all custom names in use
    custom_names_in_use = [
        s.display_name.lower() for s in sections if s.section_type == "custom"
    ]

    # all of the above make up a list of names that cannot be used
    invalid_names = (
        standard_section_names + standard_section_names_formatted + custom_names_in_use
    )

    return desired_name not in invalid_names
