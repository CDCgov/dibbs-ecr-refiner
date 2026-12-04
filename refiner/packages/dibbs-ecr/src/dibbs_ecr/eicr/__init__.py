from __future__ import annotations

from dataclasses import dataclass, field
from typing import Final

from dibbs_ecr.eicr.versions import (
    _VERSION_3X_TRIGGERS,
    TriggerCode,
)

# NOTE:
# VERSION MAPPING
# =============================================================================
# map of templateId extensions to their semantic version strings.
# the extensions are dated according to the eICR Implementation Guide
# release schedule and identify which version of the IG a document
# conforms to


@dataclass(frozen=True)
class SectionSpecification:
    """
    Represents the static rules for a specific section in the eICR specification.
    """

    loinc_code: str
    display_name: str
    template_id: str
    trigger_codes: list[TriggerCode] = field(default_factory=list)

    @property
    def trigger_oids(self) -> set[str]:
        """
        Returns a set of all trigger code OIDs for O(1) lookup.
        """

        return {tc.oid for tc in self.trigger_codes}

    @property
    def has_trigger_codes(self) -> bool:
        """
        Can this section carry an eICR trigger code template?

        Returns `True` when the IG defines at least one trigger code
        template for the section in this specification's version.
        """

        return len(self.trigger_codes) > 0


@dataclass(frozen=True)
class EICRSpecification:
    """
    Represents the full static specification for a specific eICR version.
    """

    version: str
    sections: dict[str, SectionSpecification]


# NOTE:
# SECTION CATALOG
# =============================================================================

# All trigger code references use the Version 3X trigger codes, even for sections that have
# codes defined for 1.1 as well, since version 3 codes are a superset of the version
# 1.1 codes.

_SECTION_CATALOG: Final[dict[str, SectionSpecification]] = {
    # sections present in all versions (1.1, 3.1, 3.1.1)
    "46240-8": SectionSpecification(
        loinc_code="46240-8",
        display_name="Encounters Section",
        template_id="2.16.840.1.113883.10.20.22.2.22.1:2015-08-01",
        trigger_codes=_VERSION_3X_TRIGGERS["46240-8"],
    ),
    "10164-2": SectionSpecification(
        loinc_code="10164-2",
        display_name="History of Present Illness Section",
        template_id="1.3.6.1.4.1.19376.1.5.3.1.3.4",
    ),
    "11369-6": SectionSpecification(
        loinc_code="11369-6",
        display_name="Immunizations Section",
        template_id="2.16.840.1.113883.10.20.22.2.2.1:2015-08-01",
        trigger_codes=_VERSION_3X_TRIGGERS["11369-6"],
    ),
    "29549-3": SectionSpecification(
        loinc_code="29549-3",
        display_name="Medications Administered Section",
        template_id="2.16.840.1.113883.10.20.22.2.38:2014-06-09",
        trigger_codes=_VERSION_3X_TRIGGERS["29549-3"],
    ),
    "18776-5": SectionSpecification(
        loinc_code="18776-5",
        display_name="Plan of Treatment Section",
        template_id="2.16.840.1.113883.10.20.22.2.10:2014-06-09",
        trigger_codes=_VERSION_3X_TRIGGERS["18776-5"],
    ),
    "11450-4": SectionSpecification(
        loinc_code="11450-4",
        display_name="Problem Section",
        template_id="2.16.840.1.113883.10.20.22.2.5.1:2015-08-01",
        trigger_codes=_VERSION_3X_TRIGGERS["11450-4"],
    ),
    "29299-5": SectionSpecification(
        loinc_code="29299-5",
        display_name="Reason for Visit Section",
        template_id="2.16.840.1.113883.10.20.22.2.12",
    ),
    "30954-2": SectionSpecification(
        loinc_code="30954-2",
        display_name="Results Section",
        template_id="2.16.840.1.113883.10.20.22.2.3.1:2015-08-01",
        trigger_codes=_VERSION_3X_TRIGGERS["30954-2"],
    ),
    "29762-2": SectionSpecification(
        loinc_code="29762-2",
        display_name="Social History Section",
        template_id="2.16.840.1.113883.10.20.22.2.17:2015-08-01",
    ),
    # sections added in 3.1+
    "10187-3": SectionSpecification(
        loinc_code="10187-3",
        display_name="Review of Systems Section",
        template_id="1.3.6.1.4.1.19376.1.5.3.1.3.18",
    ),
    "10154-3": SectionSpecification(
        loinc_code="10154-3",
        display_name="Chief Complaint Section",
        template_id="1.3.6.1.4.1.19376.1.5.3.1.1.13.2.1",
    ),
    "10160-0": SectionSpecification(
        loinc_code="10160-0",
        display_name="Medications Section",
        template_id="2.16.840.1.113883.10.20.22.2.1.1:2014-06-09",
        trigger_codes=_VERSION_3X_TRIGGERS["10160-0"],
    ),
    "47519-4": SectionSpecification(
        loinc_code="47519-4",
        display_name="Procedures Section",
        template_id="2.16.840.1.113883.10.20.22.2.7.1:2014-06-09",
        trigger_codes=_VERSION_3X_TRIGGERS["47519-4"],
    ),
    "46241-6": SectionSpecification(
        loinc_code="46241-6",
        display_name="Admission Diagnosis Section",
        template_id="2.16.840.1.113883.10.20.22.2.43:2015-08-01",
    ),
    "11535-2": SectionSpecification(
        loinc_code="11535-2",
        display_name="Discharge Diagnosis Section",
        template_id="2.16.840.1.113883.10.20.22.2.24:2015-08-01",
    ),
    "42346-7": SectionSpecification(
        loinc_code="42346-7",
        display_name="Admission Medications Section",
        template_id="2.16.840.1.113883.10.20.22.2.44:2015-08-01",
        trigger_codes=_VERSION_3X_TRIGGERS["42346-7"],
    ),
    "11348-0": SectionSpecification(
        loinc_code="11348-0",
        display_name="Past Medical History Section",
        template_id="2.16.840.1.113883.10.20.22.2.20:2015-08-01",
    ),
    "8716-3": SectionSpecification(
        loinc_code="8716-3",
        display_name="Vital Signs Section",
        template_id="2.16.840.1.113883.10.20.22.2.4.1:2015-08-01",
    ),
    "90767-5": SectionSpecification(
        loinc_code="90767-5",
        display_name="Pregnancy Section",
        template_id="2.16.840.1.113883.10.20.22.2.80:2018-04-01",
    ),
    "83910-0": SectionSpecification(
        loinc_code="83910-0",
        display_name="Emergency Outbreak Information Section",
        template_id="2.16.840.1.113883.10.20.15.2.2.4:2021-01-01",
    ),
    "88085-6": SectionSpecification(
        loinc_code="88085-6",
        display_name="Reportability Response Information Section",
        template_id="2.16.840.1.113883.10.20.15.2.2.5:2021-01-01",
    ),
}


__all__ = [
    "_SECTION_CATALOG",
    "EICRSpecification",
    "SectionSpecification",
    "TriggerCode",
]
