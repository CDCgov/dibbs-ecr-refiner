import pytest

from dibbs_ecr.eicr import _SECTION_CATALOG
from dibbs_ecr.eicr.loader import load_spec
from dibbs_ecr.eicr.versions import _VERSION_SECTIONS, _VERSION_TRIGGERS, EicrVersion

_VERSION_1_1_SECTIONS = {
    "46240-8",  # Encounters
    "10164-2",  # History of Present Illness
    "11369-6",  # Immunizations
    "29549-3",  # Medications Administered
    "18776-5",  # Plan of Treatment
    "11450-4",  # Problem
    "29299-5",  # Reason for Visit
    "30954-2",  # Results
    "29762-2",  # Social History
}

_VERSION_3_1_SECTIONS = _VERSION_1_1_SECTIONS | {
    "10187-3",  # Review of Systems
    "10154-3",  # Chief Complaint
    "10160-0",  # Medications (home)
    "47519-4",  # Procedures
    "46241-6",  # Admission Diagnosis
    "11535-2",  # Discharge Diagnosis
    "42346-7",  # Admission Medications
    "11348-0",  # Past Medical History
    "8716-3",  # Vital Signs
    "90767-5",  # Pregnancy
    "83910-0",  # Emergency Outbreak Information
    "88085-6",  # Reportability Response Information
}

_VERSION_3_1_1_SECTIONS = _VERSION_3_1_SECTIONS


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_SECTIONS["1.1"])
def test_version_1_1_section_existance(loinc_code: str) -> None:
    assert loinc_code in _VERSION_1_1_SECTIONS
    assert _SECTION_CATALOG.get(loinc_code) is not None


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_SECTIONS["3.1"])
def test_version_3_1_section_existance(loinc_code: str) -> None:
    assert loinc_code in _VERSION_3_1_SECTIONS
    assert _SECTION_CATALOG.get(loinc_code) is not None


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_SECTIONS["3.1.1"])
def test_version_3_1_1_section_existance(loinc_code: str) -> None:
    assert loinc_code in _VERSION_3_1_1_SECTIONS
    assert _SECTION_CATALOG.get(loinc_code) is not None


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_TRIGGERS["1.1"].keys())
def test_version_1_1_trigger_section_existence(loinc_code: str) -> None:
    section_to_test = _SECTION_CATALOG.get(loinc_code)
    assert section_to_test is not None and section_to_test.has_trigger_codes


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_TRIGGERS["3.1"])
def test_version_3_1_trigger_section_existence(loinc_code: str) -> None:
    section_to_test = _SECTION_CATALOG.get(loinc_code)
    assert section_to_test is not None and section_to_test.has_trigger_codes


@pytest.mark.parametrize(("loinc_code"), argvalues=_VERSION_TRIGGERS["3.1.1"])
def test_version_3_1_1_trigger_section_existence(loinc_code: str) -> None:
    section_to_test = _SECTION_CATALOG.get(loinc_code)
    assert section_to_test is not None and section_to_test.has_trigger_codes


@pytest.mark.parametrize("version", {"blah"})
def test_unknown_version_load_falls_back_to_1_1(version: EicrVersion) -> None:
    section_specification = load_spec(version)
    assert section_specification.version == "1.1"
    assert section_specification.sections.keys() == _VERSION_1_1_SECTIONS


def test_1_1_version_load_returns_expected_sections() -> None:
    section_specification = load_spec("1.1")
    assert section_specification.version == "1.1"
    assert section_specification.sections.keys() == _VERSION_1_1_SECTIONS


def test_3_1_1_version_load_returns_expected_sections() -> None:
    section_specification = load_spec("3.1.1")
    assert section_specification.version == "3.1.1"
    assert section_specification.sections.keys() == _VERSION_3_1_1_SECTIONS


def test_3_1_version_load_returns_expected_sections() -> None:
    section_specification = load_spec("3.1")
    assert section_specification.version == "3.1"
    assert section_specification.sections.keys() == _VERSION_3_1_SECTIONS
