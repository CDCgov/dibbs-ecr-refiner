"""
Uncoded data handling (#1953).

Fixtures follow the shapes in the data science uncoded-frequency analysis
(2026-08-28, updated 2026-10-30), rebuilt synthetically -- no source data.
"""

from collections import defaultdict

import pytest
from dibbs_ecr.cda import HL7_NS
from lxml import etree
from lxml.etree import _Element

from app.services.ecr.model import SectionOutcome
from app.services.ecr.narrative.constants import (
    PROVENANCE_OUTCOME_NOTES,
    UNCODED_SUBJECT_PLACEHOLDER,
)
from app.services.ecr.refine import create_eicr_refinement_plan, refine_eicr
from app.services.ecr.section.entry_matching import process
from app.services.ecr.specification.entry_match_rules import entry_match_rules_for
from app.services.terminology import (
    CodeSystemKey,
    CodeSystemSets,
    Oid,
    ProcessedConfiguration,
)
from tests.unit.conftest import create_mock_systems

# NOTE:
# HELPERS
# =============================================================================

MEDICATIONS = "10160-0"
IMMUNIZATIONS = "11369-6"
RESULTS = "30954-2"
PLAN_OF_TREATMENT = "18776-5"
PROBLEMS = "11450-4"
PROCEDURES = "47519-4"
ENCOUNTERS = "46240-8"

RXNORM_OID = "2.16.840.1.113883.6.88"
CPT_OID = "2.16.840.1.113883.6.12"
SNOMED_OID = "2.16.840.1.113883.6.96"
LOINC_OID = "2.16.840.1.113883.6.1"
NULL_FLAVOR_OID = "2.16.840.1.113883.5.1008"
NDC_OID = "2.16.840.1.113883.6.69"
# a sender's own code system -- no configuration can hold it
LOCAL_OID = "1.2.840.114350.1.13.0.1.7.2.696580"

MATCHED_RXNORM = "1049502"
UNMATCHED_RXNORM = "197361"
MATCHED_LOINC = "94500-6"
UNMATCHED_LOINC = "2345-7"
UNMATCHED_SNOMED = "38341003"
MATCHED_SNOMED = "840539006"

TIMESTAMP = "20261130090000"


def _code_system_sets(codes_by_system: dict[str, list[str]]) -> CodeSystemSets:
    oid_to_system: dict[Oid, CodeSystemKey] = defaultdict()
    for system in create_mock_systems():
        oid_to_system[system.oid] = system.key

    data: dict[str, list[dict[str, str]]] = {
        key: [] for key in ("snomed", "loinc", "icd10", "rxnorm", "cvx", "other")
    }
    for system, codes in codes_by_system.items():
        data[system] = [
            {"code": code, "display": f"{system} {code}", "system": system}
            for code in codes
        ]
    return CodeSystemSets.from_dict(
        coding_by_code_system=data, oid_to_system_map=oid_to_system
    )


CODES = _code_system_sets(
    {"rxnorm": [MATCHED_RXNORM], "loinc": [MATCHED_LOINC], "snomed": [MATCHED_SNOMED]}
)


def _section(loinc: str, body: str, text: str = "<text>original</text>") -> _Element:
    return etree.fromstring(
        f"""
        <section xmlns="urn:hl7-org:v3"
                 xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <templateId root="2.16.840.1.113883.10.20.22.2.1.1"/>
          <code code="{loinc}" codeSystem="{LOINC_OID}"/>
          {text}
          {body}
        </section>
        """
    )


def _medication(code: str, entry_id: str) -> str:
    # `code` is the full <code .../> element so each test spells its own shape
    return f"""
      <entry>
        <substanceAdministration classCode="SBADM" moodCode="EVN">
          <templateId root="2.16.840.1.113883.10.20.22.4.16"/>
          <id root="{entry_id}"/>
          <statusCode code="completed"/>
          <consumable><manufacturedProduct>
            <templateId root="2.16.840.1.113883.10.20.22.4.23"/>
            <manufacturedMaterial>{code}</manufacturedMaterial>
          </manufacturedProduct></consumable>
        </substanceAdministration>
      </entry>
    """


def _coded_rxnorm(code: str) -> str:
    return f'<code code="{code}" codeSystem="{RXNORM_OID}"/>'


def _uncoded_rxnorm(reference: str = "#med1") -> str:
    # the report's Medications Section example: nullFlavor, originalText by ref
    return f"""
      <code codeSystem="{RXNORM_OID}" nullFlavor="NI">
        <originalText><reference value="{reference}"/></originalText>
      </code>
    """


def _entry_ids(section: _Element) -> list[str]:
    return [
        str(root)
        for root in section.xpath("hl7:entry/*/hl7:id/@root", namespaces=HL7_NS)
    ]


def _run(section: _Element, loinc: str, **kwargs):
    return process(
        section=section,
        code_system_sets=CODES,
        match_rules=entry_match_rules_for(loinc),
        namespaces=HL7_NS,
        augmentation_timestamp=TIMESTAMP,
        **kwargs,
    )


def _text(section: _Element) -> str:
    return etree.tostring(section.find("hl7:text", HL7_NS), encoding="unicode")


# NOTE:
# WHAT COUNTS AS UNCODED
# =============================================================================


def test_remove_is_the_default_and_drops_uncoded_entries() -> None:
    section = _section(
        MEDICATIONS,
        _medication(_coded_rxnorm(MATCHED_RXNORM), "matched")
        + _medication(_uncoded_rxnorm(), "uncoded"),
    )

    _run(section, MEDICATIONS)

    assert _entry_ids(section) == ["matched"]


def test_keep_retains_uncoded_entries_but_still_refines_coded_ones() -> None:
    section = _section(
        MEDICATIONS,
        _medication(_coded_rxnorm(MATCHED_RXNORM), "matched")
        + _medication(_coded_rxnorm(UNMATCHED_RXNORM), "unmatched")
        + _medication(_uncoded_rxnorm(), "uncoded"),
    )

    result = _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == ["matched", "uncoded"]
    assert result.matches_found is True


def test_a_code_from_the_null_flavor_code_system_is_not_a_code() -> None:
    section = _section(
        MEDICATIONS,
        _medication(f'<code code="OTH" codeSystem="{NULL_FLAVOR_OID}"/>', "oth"),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == ["oth"]


def test_an_ndc_only_medication_is_uncoded() -> None:
    # the report's Immunizations example: OTH primary, NDC translation. no
    # configuration can hold an NDC, so refinement could never judge this
    section = _section(
        MEDICATIONS,
        _medication(
            f"""
            <code nullFlavor="OTH">
              <translation code="70461-122-04" codeSystem="{NDC_OID}"/>
            </code>
            """,
            "ndc-only",
        ),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == ["ndc-only"]


def test_a_local_code_is_uncoded() -> None:
    section = _section(
        MEDICATIONS,
        _medication(f'<code code="12345" codeSystem="{LOCAL_OID}"/>', "local")
        + _medication('<code code="12345"/>', "no-system"),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == ["local", "no-system"]


def _procedure(code: str, entry_id: str) -> str:
    return f"""
      <entry><procedure classCode="PROC" moodCode="EVN">
        <templateId root="2.16.840.1.113883.10.20.22.4.14"/>
        <id root="{entry_id}"/>
        {code}
        <statusCode code="completed"/>
      </procedure></entry>
    """


def test_a_translation_no_rule_reads_is_not_judged() -> None:
    # Procedures' rules have no `translation_xpath`, so matching never reads
    # these -- whatever code they hold, the configuration could not judge it.
    # the translation matching issue would make the SNOMED one judgeable
    section = _section(
        PROCEDURES,
        _procedure(
            f"""
            <code nullFlavor="OTH">
              <translation code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>
            </code>
            """,
            "snomed-translation",
        )
        + _procedure(
            f"""
            <code nullFlavor="OTH">
              <translation code="87635" codeSystem="{CPT_OID}"/>
            </code>
            """,
            "cpt-translation",
        )
        + _procedure('<code nullFlavor="UNK"/>', "uncoded"),
    )

    _run(section, PROCEDURES, uncoded_action="keep")

    assert _entry_ids(section) == ["snomed-translation", "cpt-translation", "uncoded"]


def test_a_judgeable_translation_judges_a_null_flavored_primary() -> None:
    # case B: the rule reads this translation, so the configuration said no
    section = _section(
        MEDICATIONS,
        _medication(
            f"""
            <code nullFlavor="OTH">
              <translation code="{UNMATCHED_RXNORM}" codeSystem="{RXNORM_OID}"/>
            </code>
            """,
            "rxnorm-translation",
        ),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == []


def test_a_judgeable_translation_judges_a_local_primary() -> None:
    # case E: the RxNorm translation is read by the rule, so it was judged
    section = _section(
        MEDICATIONS,
        _medication(
            f"""
            <code code="12345" codeSystem="{LOCAL_OID}">
              <translation code="{UNMATCHED_RXNORM}" codeSystem="{RXNORM_OID}"/>
            </code>
            """,
            "local-with-rxnorm",
        ),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == []


def test_a_match_on_the_code_alone_is_not_also_uncoded() -> None:
    # Medications looks codes up by value, so a local code spelled like a
    # configured one matches -- and a match is never "kept uncoded"
    section = _section(
        MEDICATIONS,
        _medication(
            f'<code code="{MATCHED_RXNORM}" codeSystem="{LOCAL_OID}"/>', "by-value"
        ),
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    comments = [
        c.text for c in section.iter() if isinstance(c, etree._Comment) and c.text
    ]
    assert _entry_ids(section) == ["by-value"]
    assert not any("kept uncoded" in text for text in comments)


def _planned_lab(indication: str, order_code: str = '<code nullFlavor="UNK"/>') -> str:
    return f"""
      <entry><observation classCode="OBS" moodCode="RQO">
        <templateId root="2.16.840.1.113883.10.20.22.4.44"/>
        <id root="order"/>
        {order_code}
        <entryRelationship typeCode="RSON"><observation classCode="OBS" moodCode="EVN">
          <templateId root="2.16.840.1.113883.10.20.22.4.19"/>
          <code code="404684003" codeSystem="{SNOMED_OID}"/>
          {indication}
        </observation></entryRelationship>
      </observation></entry>
    """


def test_a_judgeable_indication_speaks_for_an_uncoded_order() -> None:
    section = _section(
        PLAN_OF_TREATMENT,
        _planned_lab(
            f'<value xsi:type="CD" code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>'
        ),
    )

    _run(section, PLAN_OF_TREATMENT, uncoded_action="keep")

    assert _entry_ids(section) == []


@pytest.mark.parametrize(
    ("uncoded_action", "expected"), [("keep", ["order"]), ("remove", [])]
)
def test_a_locally_coded_order_is_judged_by_its_own_code(
    uncoded_action: str, expected: list[str]
) -> None:
    # the order's local code claims it before the Indication rule runs, so
    # matching never reads the configured Indication -- and detection follows
    section = _section(
        PLAN_OF_TREATMENT,
        _planned_lab(
            f'<value xsi:type="CD" code="{MATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>',
            order_code=f'<code code="LAB123" codeSystem="{LOCAL_OID}"/>',
        ),
    )

    _run(section, PLAN_OF_TREATMENT, uncoded_action=uncoded_action)

    assert _entry_ids(section) == expected


def test_an_order_with_a_local_indication_is_uncoded() -> None:
    section = _section(
        PLAN_OF_TREATMENT,
        _planned_lab(f'<value xsi:type="CD" code="flu" codeSystem="{LOCAL_OID}"/>'),
    )

    _run(section, PLAN_OF_TREATMENT, uncoded_action="keep")

    assert _entry_ids(section) == ["order"]


def test_an_entry_no_rule_describes_is_not_uncoded() -> None:
    # no manufacturedMaterial at all: a structure the rules do not cover,
    # which is different from an entry that has no code
    section = _section(
        MEDICATIONS,
        """
        <entry><act classCode="ACT" moodCode="EVN">
          <id root="unrecognised"/>
          <code nullFlavor="UNK"/>
        </act></entry>
        """,
    )

    _run(section, MEDICATIONS, uncoded_action="keep")

    assert _entry_ids(section) == []


# NOTE:
# CONTAINER-LEVEL SECTIONS
# =============================================================================


def _result_component(code: str, value: str = '<value xsi:type="ST">pos</value>'):
    return f"""
      <component><observation classCode="OBS" moodCode="EVN">
        <templateId root="2.16.840.1.113883.10.20.22.4.2"/>
        {code}
        <statusCode code="completed"/>
        {value}
      </observation></component>
    """


def _results_entry(*components: str) -> str:
    return f"""
      <entry><organizer classCode="BATTERY" moodCode="EVN">
        <templateId root="2.16.840.1.113883.10.20.22.4.1"/>
        <code code="24356-8" codeSystem="{LOINC_OID}"/>
        <statusCode code="completed"/>
        {"".join(components)}
      </organizer></entry>
    """


def _result_codes(section: _Element) -> list[str]:
    return [
        str(code)
        for code in section.xpath(
            ".//hl7:component/hl7:observation/hl7:code/@code", namespaces=HL7_NS
        )
    ]


def test_an_uncoded_result_survives_beside_a_matched_sibling() -> None:
    section = _section(
        RESULTS,
        _results_entry(
            _result_component(
                f'<code code="{MATCHED_LOINC}" codeSystem="{LOINC_OID}"/>'
            ),
            _result_component(
                f'<code code="{UNMATCHED_LOINC}" codeSystem="{LOINC_OID}"/>'
            ),
            _result_component('<code nullFlavor="UNK"/>'),
        ),
    )

    _run(section, RESULTS, uncoded_action="keep")

    # the unmatched coded component is pruned; the uncoded one is not
    assert _result_codes(section) == [MATCHED_LOINC]
    assert len(section.findall(".//hl7:component/hl7:observation", HL7_NS)) == 2


def test_a_free_text_value_on_a_coded_test_is_not_uncoded() -> None:
    # the report counts a lab with an ST value as uncoded. the refiner
    # matches on the test's LOINC, so it is coded here -- and unmatched
    section = _section(
        RESULTS,
        _results_entry(
            _result_component(
                f'<code code="{UNMATCHED_LOINC}" codeSystem="{LOINC_OID}"/>'
            )
        ),
    )

    _run(section, RESULTS, uncoded_action="keep")

    assert section.findall("hl7:entry", HL7_NS) == []


def _problem(value: str) -> str:
    return f"""
      <entryRelationship typeCode="SUBJ"><observation classCode="OBS" moodCode="EVN">
        <templateId root="2.16.840.1.113883.10.20.22.4.4"/>
        <code code="55607006" codeSystem="{SNOMED_OID}"/>
        {value}
      </observation></entryRelationship>
    """


def test_an_uncoded_problem_survives_beside_a_coded_unmatched_one() -> None:
    section = _section(
        PROBLEMS,
        f"""
        <entry><act classCode="ACT" moodCode="EVN">
          <templateId root="2.16.840.1.113883.10.20.22.4.3"/>
          <id root="concern"/>
          <code code="CONC" codeSystem="2.16.840.1.113883.5.6"/>
          {_problem(f'<value xsi:type="CD" code="38341003" codeSystem="{SNOMED_OID}"/>')}
          {_problem('<value xsi:type="CD" nullFlavor="OTH"/>')}
        </act></entry>
        """,
    )

    _run(section, PROBLEMS, uncoded_action="keep")

    values = section.findall(
        ".//hl7:entryRelationship/hl7:observation/hl7:value", HL7_NS
    )
    assert [v.get("nullFlavor") for v in values] == ["OTH"]


def _encounter_with_diagnoses(*values: str) -> str:
    observations = "".join(
        f"""
        <entryRelationship typeCode="SUBJ"><observation classCode="OBS" moodCode="EVN">
          <templateId root="2.16.840.1.113883.10.20.22.4.4"/>
          <code code="282291009" codeSystem="{SNOMED_OID}"/>
          {value}
        </observation></entryRelationship>
        """
        for value in values
    )
    return f"""
      <entry><encounter classCode="ENC" moodCode="EVN">
        <templateId root="2.16.840.1.113883.10.20.22.4.49"/>
        <id root="encounter"/>
        <code code="99213" codeSystem="{CPT_OID}"/>
        <entryRelationship typeCode="COMP"><act classCode="ACT" moodCode="EVN">
          <templateId root="2.16.840.1.113883.10.20.22.4.80"/>
          <code code="29308-4" codeSystem="{LOINC_OID}"/>
          {observations}
        </act></entryRelationship>
      </encounter></entry>
    """


def _diagnosis_values(section: _Element) -> list[str | None]:
    return [
        value.get("code") or value.get("nullFlavor")
        for value in section.findall(
            ".//hl7:act/hl7:entryRelationship/hl7:observation/hl7:value", HL7_NS
        )
    ]


@pytest.mark.parametrize(
    ("uncoded_action", "expected"),
    [("keep", [UNMATCHED_SNOMED, "OTH"]), ("remove", [])],
)
def test_an_uncoded_diagnosis_keeps_its_encounter_diagnosis_act(
    uncoded_action: str, expected: list[str]
) -> None:
    # the act is one container, so keeping its uncoded diagnosis keeps the
    # unmatched SNOMED one beside it
    section = _section(
        ENCOUNTERS,
        _encounter_with_diagnoses(
            f'<value xsi:type="CD" code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>',
            '<value xsi:type="CD" nullFlavor="OTH"/>',
        ),
    )

    _run(section, ENCOUNTERS, uncoded_action=uncoded_action)

    assert _diagnosis_values(section) == expected


_CODED_DIAGNOSIS = (
    f'<value xsi:type="CD" code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>'
)
_UNCODED_DIAGNOSIS = '<value xsi:type="CD" nullFlavor="OTH"/>'


@pytest.mark.parametrize(
    ("diagnoses", "expected"),
    [
        ([_CODED_DIAGNOSIS] * 3, []),
        ([_CODED_DIAGNOSIS] * 4, []),
        (
            [_CODED_DIAGNOSIS] * 3 + [_UNCODED_DIAGNOSIS],
            [UNMATCHED_SNOMED] * 3 + ["OTH"],
        ),
        (
            [_CODED_DIAGNOSIS, _UNCODED_DIAGNOSIS, _CODED_DIAGNOSIS],
            [UNMATCHED_SNOMED, "OTH", UNMATCHED_SNOMED],
        ),
    ],
)
def test_each_diagnosis_in_an_act_is_judged_on_its_own(
    diagnoses: list[str], expected: list[str]
) -> None:
    # with two statements the grouping can't go wrong by accident; three and
    # four catch a grouping that merges distinct statements
    section = _section(ENCOUNTERS, _encounter_with_diagnoses(*diagnoses))

    _run(section, ENCOUNTERS, uncoded_action="keep")

    assert _diagnosis_values(section) == expected


@pytest.mark.parametrize(
    "value",
    [
        # SNOMED, but without the `sdtc:valueSet` the value rule requires
        f'<value xsi:type="CD" code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"/>',
        # an empty `sdtc:valueSet` is the same as none -- matching skips it too
        (
            f'<value xsi:type="CD" code="{UNMATCHED_SNOMED}" codeSystem="{SNOMED_OID}"'
            ' sdtc:valueSet="" xmlns:sdtc="urn:hl7-org:sdtc"/>'
        ),
        # a LOINC answer code, where the value rule reads only SNOMED
        (
            f'<value xsi:type="CD" code="LA11882-0" codeSystem="{LOINC_OID}"'
            ' sdtc:valueSet="2.16.840.1.114222.4.11.1" xmlns:sdtc="urn:hl7-org:sdtc"/>'
        ),
    ],
)
def test_a_result_no_rule_could_match_is_uncoded(value: str) -> None:
    section = _section(
        RESULTS,
        _results_entry(
            _result_component(
                f'<code code="LAB123" codeSystem="{LOCAL_OID}"/>', value=value
            )
        ),
    )

    _run(section, RESULTS, uncoded_action="keep")

    assert len(section.findall(".//hl7:component/hl7:observation", HL7_NS)) == 1


def test_a_result_is_judged_through_its_organism_value() -> None:
    # unknown test code, but a SNOMED organism -- one statement, and judgeable
    section = _section(
        RESULTS,
        _results_entry(
            _result_component(
                '<code nullFlavor="UNK"/>',
                value=f"""<value xsi:type="CD" code="{UNMATCHED_SNOMED}"
                    codeSystem="{SNOMED_OID}" sdtc:valueSet="2.16.840.1.114222.4.11.1"
                    xmlns:sdtc="urn:hl7-org:sdtc"/>""",
            )
        ),
    )

    _run(section, RESULTS, uncoded_action="keep")

    assert section.findall("hl7:entry", HL7_NS) == []


# NOTE:
# NO MATCHES, ONLY UNCODED SURVIVORS
# =============================================================================


def test_only_uncoded_survivors_keep_the_section_out_of_the_no_match_branch() -> None:
    section = _section(MEDICATIONS, _medication(_uncoded_rxnorm(), "uncoded"))

    result = _run(section, MEDICATIONS, uncoded_action="keep")

    assert result.matches_found is False
    assert result.narrative_disposition == "retained"
    assert _entry_ids(section) == ["uncoded"]
    # entries survived, so the section must not claim it has none
    assert section.get("nullFlavor") is None


def test_keep_on_match_removes_the_narrative_when_only_uncoded_survive() -> None:
    section = _section(
        MEDICATIONS,
        _medication(_uncoded_rxnorm(), "uncoded"),
        text='<text><content ID="med1">sodium chloride 0.9 % syringe</content></text>',
    )

    result = _run(
        section,
        MEDICATIONS,
        uncoded_action="keep",
        narrative_action="keep_on_match",
    )

    assert result.narrative_disposition == "removed"
    assert _entry_ids(section) == ["uncoded"]
    # the entry's only description lived in the narrative just removed; it
    # must have been inlined first, or "keep" kept something unidentifiable
    original_text = section.find(".//hl7:originalText", HL7_NS)
    assert original_text is not None
    assert "sodium chloride 0.9 % syringe" in "".join(original_text.itertext())
    assert "preserved" in _text(section)


def test_remove_narrative_inlines_only_the_kept_uncoded_entries() -> None:
    matched = f"""
      <code code="{MATCHED_RXNORM}" codeSystem="{RXNORM_OID}">
        <originalText><reference value="#med2"/></originalText>
      </code>
    """
    section = _section(
        MEDICATIONS,
        _medication(matched, "matched") + _medication(_uncoded_rxnorm(), "uncoded"),
        text=(
            '<text><content ID="med1">renal vitamins</content>'
            '<content ID="med2">matched label</content></text>'
        ),
    )

    _run(section, MEDICATIONS, uncoded_action="keep", narrative_action="remove")

    references = section.findall(".//hl7:originalText/hl7:reference", HL7_NS)
    # the matched entry keeps its code, so it is left as it always was
    assert [ref.get("value") for ref in references] == ["#med2"]


# NOTE:
# RECONSTRUCTION
# =============================================================================


def test_reconstruction_names_an_uncoded_entry_from_its_narrative_reference() -> None:
    section = _section(
        MEDICATIONS,
        _medication(_uncoded_rxnorm(), "uncoded"),
        text='<text><content ID="med1">metoprolol succinate-XL 75 mg</content></text>',
    )

    result = _run(
        section,
        MEDICATIONS,
        uncoded_action="keep",
        narrative_action="reconstruct",
    )

    assert result.narrative_disposition == "reconstructed"
    assert result.matches_found is False
    assert "metoprolol succinate-XL 75 mg" in _text(section)


def test_reconstruction_placeholds_an_uncoded_entry_with_no_text() -> None:
    # the report's PoT Planned Procedure example: UNK, no narrative link
    section = _section(
        PLAN_OF_TREATMENT,
        """
        <entry><procedure classCode="PROC" moodCode="RQO">
          <templateId root="2.16.840.1.113883.10.20.22.4.41"/>
          <id root="planned"/>
          <statusCode code="active"/>
          <code nullFlavor="UNK"/>
        </procedure></entry>
        """,
    )

    _run(
        section,
        PLAN_OF_TREATMENT,
        uncoded_action="keep",
        narrative_action="reconstruct",
    )

    assert UNCODED_SUBJECT_PLACEHOLDER in _text(section)


def test_provenance_comment_marks_the_kept_uncoded_entry() -> None:
    section = _section(MEDICATIONS, _medication(_uncoded_rxnorm(), "uncoded"))

    _run(section, MEDICATIONS, uncoded_action="keep")

    comments = [
        c.text for c in section.iter() if isinstance(c, etree._Comment) and c.text
    ]
    assert any("kept uncoded" in text for text in comments)


# NOTE:
# ACTIVE CONFIGURATION → REFINED DOCUMENT
# =============================================================================


def _eicr(section_body: str, loinc: str = MEDICATIONS) -> _Element:
    # 3.1.1: Medications is reconstructable only there
    return etree.fromstring(
        f"""
        <ClinicalDocument xmlns="urn:hl7-org:v3"
                          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <templateId root="2.16.840.1.113883.10.20.15.2" extension="2021-01-01"/>
          <component><structuredBody><component>
            <section>
              <code code="{loinc}" codeSystem="{LOINC_OID}"/>
              <text>original</text>
              {section_body}
            </section>
          </component></structuredBody></component>
        </ClinicalDocument>
        """
    )


def _active_configuration(**section_overrides) -> ProcessedConfiguration:
    section = {
        "code": MEDICATIONS,
        "name": "Medications",
        "action": "refine",
        "narrative": "retain",
        "include": True,
        "uncoded": "remove",
    } | section_overrides
    return ProcessedConfiguration.from_dict(
        {
            "sections": [section],
            "included_condition_rsg_codes": [],
            "code_system_sets": {
                "rxnorm": [
                    {"code": MATCHED_RXNORM, "display": "x", "system": RXNORM_OID}
                ]
            },
        }
    )


def _refine(
    configuration: ProcessedConfiguration,
    eicr_root: _Element,
    loinc: str = MEDICATIONS,
) -> _Element:
    plan = create_eicr_refinement_plan(
        processed_configuration=configuration,
        eicr_root=eicr_root,
        augmentation_timestamp=TIMESTAMP,
        config_version=1,
    )
    refine_eicr(eicr_root=eicr_root, plan=plan)
    return eicr_root.xpath(
        f".//hl7:section[hl7:code[@code='{loinc}']]", namespaces=HL7_NS
    )[0]


def _footnote_cells(section: _Element) -> dict[str, str]:
    headers = section.xpath(".//hl7:footnote//hl7:th/text()", namespaces=HL7_NS)
    cells = section.xpath(".//hl7:footnote//hl7:td", namespaces=HL7_NS)
    return {str(h): "".join(c.itertext()) for h, c in zip(headers, cells, strict=True)}


def test_remove_drops_uncoded_entries_as_refinement_always_has() -> None:
    section = _refine(
        _active_configuration(), _eicr(_medication(_uncoded_rxnorm(), "uncoded"))
    )

    assert _entry_ids(section) == []
    assert _footnote_cells(section)["Uncoded data"] == "Remove"


def test_keep_reaches_the_refined_document_and_its_footnote() -> None:
    section = _refine(
        _active_configuration(uncoded="keep"),
        _eicr(
            _medication(_coded_rxnorm(MATCHED_RXNORM), "matched")
            + _medication(_uncoded_rxnorm(), "uncoded")
            + _medication(_uncoded_rxnorm(), "uncoded-2")
        ),
    )

    assert _entry_ids(section) == ["matched", "uncoded", "uncoded-2"]
    cells = _footnote_cells(section)
    assert cells["Uncoded data"] == "Keep"
    assert (
        cells["Outcome"]
        == PROVENANCE_OUTCOME_NOTES[SectionOutcome.REFINED_WITH_MATCHES]
    )


def test_a_retained_section_shows_no_uncoded_setting() -> None:
    section = _refine(
        _active_configuration(action="retain", uncoded="keep"),
        _eicr(_medication(_uncoded_rxnorm(), "uncoded")),
    )

    assert _entry_ids(section) == ["uncoded"]
    assert _footnote_cells(section)["Uncoded data"] == "—"


def test_a_section_without_match_rules_shows_no_uncoded_setting() -> None:
    # a custom section goes through the generic engine, where uncoded has no
    # definition -- the footnote says so instead of claiming "Remove"
    custom = "99999-9"
    section = _refine(
        _active_configuration(code=custom, name="Custom"),
        _eicr(_medication(_coded_rxnorm(MATCHED_RXNORM), "matched"), loinc=custom),
        loinc=custom,
    )

    assert _footnote_cells(section)["Uncoded data"] == "—"


def test_no_matches_with_reconstruction_reports_a_reconstruction() -> None:
    section = _refine(
        _active_configuration(uncoded="keep", narrative="reconstruct"),
        _eicr(_medication(_uncoded_rxnorm(), "uncoded")),
    )

    assert (
        _footnote_cells(section)["Outcome"]
        == PROVENANCE_OUTCOME_NOTES[SectionOutcome.REFINED_NARRATIVE_RECONSTRUCTED]
    )


def test_a_null_flavor_system_code_placeholds_rather_than_rendering_oth() -> None:
    section = _section(
        MEDICATIONS,
        _medication(f'<code code="OTH" codeSystem="{NULL_FLAVOR_OID}"/>', "oth"),
    )

    _run(
        section,
        MEDICATIONS,
        uncoded_action="keep",
        narrative_action="reconstruct",
    )

    rendered = _text(section)
    assert UNCODED_SUBJECT_PLACEHOLDER in rendered
    assert ">OTH<" not in rendered
