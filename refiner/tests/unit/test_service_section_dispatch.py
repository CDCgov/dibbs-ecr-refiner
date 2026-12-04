from unittest.mock import patch

import pytest
from dibbs_ecr.eicr.loader import load_spec
from lxml import etree

from app.services.ecr.model import HL7_NS
from app.services.ecr.section import entry_matching, generic_matching, process_section
from app.services.ecr.specification.entry_match_rules import entry_match_rules_for
from app.services.terminology import CodeSystemSets


@pytest.mark.parametrize(
    ("spec_code", "code_system_sets", "expected_engine"),
    [
        pytest.param("30954-2", CodeSystemSets(), "entry", id="results-with-code-sets"),
        pytest.param("30954-2", None, "generic", id="results-without-code-sets"),
        pytest.param(
            "29299-5", CodeSystemSets(), "generic", id="section-without-rules"
        ),
        pytest.param(None, CodeSystemSets(), "generic", id="missing-specification"),
    ],
)
def test_process_section_dispatches_to_expected_engine(
    spec_code: str | None, code_system_sets: CodeSystemSets | None, expected_engine: str
) -> None:
    spec = load_spec("1.1").sections[spec_code] if spec_code is not None else None
    # A known LOINC in the XML alone should not select the entry matcher.
    section_code = spec_code or "30954-2"
    section = etree.fromstring(
        f'<section xmlns="urn:hl7-org:v3"><code code="{section_code}"/></section>'
    )
    codes_to_match = {"94533-7"}

    with (
        patch.object(entry_matching, "process", autospec=True) as entry,
        patch.object(generic_matching, "process", autospec=True) as generic,
    ):
        result = process_section(
            section=section,
            codes_to_match=codes_to_match,
            namespaces=HL7_NS,
            section_specification=spec,
            code_system_sets=code_system_sets,
        )

    if expected_engine == "entry":
        entry.assert_called_once()
        generic.assert_not_called()
        assert entry.call_args.kwargs["match_rules"] == entry_match_rules_for(
            section_code
        )
        assert result is entry.return_value
    else:
        generic.assert_called_once()
        entry.assert_not_called()
        assert generic.call_args.kwargs["codes_to_match"] == codes_to_match
        assert result is generic.return_value
