from dibbs_ecr.eicr.loader import load_spec

from app.api.v1.configurations.model import SectionUpdateInput
from app.api.v1.configurations.sections import _build_section_update
from app.core.models.configurations import ConfiguredSection
from app.services.configurations import (
    clone_section_processing_instructions,
    get_default_sections,
)
from app.services.ecr.policy import NARRATIVE_ONLY_SECTIONS, SECTION_PROCESSING_SKIP
from app.services.ecr.specification.entry_match_rules import entry_match_rules_for


class TestGetDefaultSections:
    def test_narrative_only_sections_default_to_retain(self):
        """
        Narrative-only sections default to action="retain" under Refiner policy.
        """
        sections = get_default_sections()
        section_map = {s.code: s for s in sections}

        for code in NARRATIVE_ONLY_SECTIONS:
            assert code in section_map, (
                f"Narrative-only section {code} not found in defaults"
            )
            assert section_map[code].action == "retain", (
                f"Narrative-only section {code} should default to 'retain', got '{section_map[code].action}'"
            )

    def test_disabled_sections_default_to_retain(self):
        """
        Tests that disabled sections (SECTION_PROCESSING_SKIP) default to action="retain".
        """
        sections = get_default_sections()
        section_map = {s.code: s for s in sections}

        for code in SECTION_PROCESSING_SKIP:
            assert code in section_map, f"Disabled section {code} not found in defaults"
            assert section_map[code].action == "retain", (
                f"Disabled section {code} should default to 'retain', got '{section_map[code].action}'"
            )

    def test_refinable_sections_default_to_refine(self):
        """
        Tests that sections with match rules and not in skip list default to action="refine".
        """
        sections = get_default_sections()
        spec = load_spec("3.1.1")

        for section in sections:
            spec_entry = spec.sections.get(section.code)
            if (
                spec_entry
                and entry_match_rules_for(spec_entry.loinc_code)
                and section.code not in SECTION_PROCESSING_SKIP
            ):
                assert section.action == "refine", (
                    f"Refinable section {section.code} should default to 'refine', got '{section.action}'"
                )

    def test_no_narrative_only_section_defaults_to_refine(self):
        """
        Tests that no narrative-only section accidentally defaults to action="refine".
        """
        sections = get_default_sections()
        spec = load_spec("3.1.1")

        for section in sections:
            spec_entry = spec.sections.get(section.code)
            if spec_entry and not entry_match_rules_for(spec_entry.loinc_code):
                assert section.action != "refine", (
                    f"Narrative-only section {section.code} must not default to 'refine'"
                )


class TestCloneSectionProcessingInstructions:
    def test_clone_preserves_narrative_only_retain_action(self):
        """
        Tests that cloning preserves action="retain" for narrative-only sections,
        even if the source had action="refine".
        """
        narrative_only_code = NARRATIVE_ONLY_SECTIONS[0]

        clone_from = [
            ConfiguredSection(
                code=narrative_only_code,
                display_name="Test Section",
                action="refine",
                include=True,
                narrative="retain",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        clone_to = [
            ConfiguredSection(
                code=narrative_only_code,
                display_name="Test Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert len(result) == 1
        assert result[0].code == narrative_only_code
        assert result[0].action == "retain", (
            f"Narrative-only section should remain 'retain' after cloning, got '{result[0].action}'"
        )

    def test_clone_preserves_refine_action_for_refinable_sections(self):
        """
        Tests that cloning preserves action="refine" for sections with match rules.
        """
        refinable_code = "11450-4"

        clone_from = [
            ConfiguredSection(
                code=refinable_code,
                display_name="Problem Section",
                action="refine",
                include=True,
                narrative="remove",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        clone_to = [
            ConfiguredSection(
                code=refinable_code,
                display_name="Problem Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert len(result) == 1
        assert result[0].code == refinable_code
        assert result[0].action == "refine", (
            f"Refinable section should keep 'refine' action after cloning, got '{result[0].action}'"
        )

    def test_clone_handles_custom_sections(self):
        """
        Tests that custom sections are copied directly from clone_from.
        """
        custom_code = "custom-123"

        clone_from = [
            ConfiguredSection(
                code=custom_code,
                display_name="Custom Section",
                action="refine",
                include=True,
                narrative="remove",
                versions=[],
                section_type="custom",
                uncoded="remove",
            )
        ]

        clone_to = []

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert len(result) == 1
        assert result[0].code == custom_code
        assert result[0].section_type == "custom"
        assert result[0].action == "refine"

    def test_clone_mixed_sections(self):
        """
        Tests cloning with a mix of narrative-only, refinable, and custom sections.
        """
        narrative_code = NARRATIVE_ONLY_SECTIONS[0]
        # Social History carries no trigger codes, so include=False survives
        # the clone — see TestCloneTriggerCodeSections for the other case
        refinable_code = "29762-2"
        custom_code = "custom-456"

        clone_from = [
            ConfiguredSection(
                code=narrative_code,
                display_name="Narrative Section",
                action="refine",
                include=True,
                narrative="retain",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            ),
            ConfiguredSection(
                code=refinable_code,
                display_name="Social History Section",
                action="refine",
                include=False,
                narrative="remove",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            ),
            ConfiguredSection(
                code=custom_code,
                display_name="Custom Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=[],
                section_type="custom",
                uncoded="remove",
            ),
        ]

        clone_to = [
            ConfiguredSection(
                code=narrative_code,
                display_name="Narrative Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=["3.1.1"],
                section_type="standard",
                uncoded="remove",
            ),
            ConfiguredSection(
                code=refinable_code,
                display_name="Social History Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=["3.1.1"],
                section_type="standard",
                uncoded="remove",
            ),
        ]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert len(result) == 3

        result_map = {s.code: s for s in result}

        assert result_map[narrative_code].action == "retain"
        assert result_map[refinable_code].action == "refine"
        assert result_map[refinable_code].include is False
        assert result_map[custom_code].section_type == "custom"


class TestCloneTriggerCodeSections:
    def test_clone_coerces_trigger_section_include_to_true(self):
        """
        A source configuration authored before the trigger-code policy
        landed can hold include=False on a section that carries trigger
        codes. Cloning must not carry that removal forward.
        """

        trigger_code = "30954-2"  # Results

        clone_from = [
            ConfiguredSection(
                code=trigger_code,
                display_name="Results Section",
                action="refine",
                include=False,
                narrative="remove",
                versions=["1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        clone_to = [
            ConfiguredSection(
                code=trigger_code,
                display_name="Results Section",
                action="retain",
                include=True,
                narrative="retain",
                versions=["3.1.1"],
                section_type="standard",
                uncoded="remove",
            )
        ]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert result[0].include is True

        # only removal is forced; the jurisdiction's other choices clone through
        assert result[0].action == "refine"
        assert result[0].narrative == "remove"


class TestBuildSectionUpdateNormalization:
    def test_narrative_only_standard_section_normalized_to_retain(self):
        """
        Tests that standard sections with narrative-only codes are normalized to action="retain"
        even when action="refine" is requested (handles legacy DB rows).
        """
        narrative_code = NARRATIVE_ONLY_SECTIONS[0]

        prev_section = ConfiguredSection(
            code=narrative_code,
            display_name="Chief Complaint",
            action="refine",  # Legacy value from before narrative refinement PR
            include=True,
            narrative="retain",
            versions=["1.1"],
            section_type="standard",
            uncoded="remove",
        )

        section_input = SectionUpdateInput(
            current_code=narrative_code,
            action="refine",  # Attempting to set to refine
        )

        result = _build_section_update(prev_section, section_input)

        assert result.code == narrative_code
        assert result.action == "retain", (
            f"Narrative-only standard section should be normalized to 'retain', got '{result.action}'"
        )
        assert result.section_type == "standard"

    def test_narrative_only_custom_section_not_normalized(self):
        """
        Tests that custom sections with narrative-only codes are NOT normalized,
        allowing them to keep their requested action.
        """
        narrative_code = NARRATIVE_ONLY_SECTIONS[0]

        prev_section = ConfiguredSection(
            code=narrative_code,
            display_name="Custom Narrative Section",
            action="refine",
            include=True,
            narrative="retain",
            versions=[],
            section_type="custom",
            uncoded="remove",
        )

        section_input = SectionUpdateInput(
            current_code=narrative_code,
            action="refine",
        )

        result = _build_section_update(prev_section, section_input)

        assert result.code == narrative_code
        assert result.action == "refine", (
            f"Custom section should keep 'refine' action, got '{result.action}'"
        )
        assert result.section_type == "custom"

    def test_refinable_standard_section_keeps_refine_action(self):
        """
        Tests that standard sections with match rules keep action="refine" when requested.
        """
        refinable_code = "11450-4"  # Problem Section

        prev_section = ConfiguredSection(
            code=refinable_code,
            display_name="Problem Section",
            action="retain",
            include=True,
            narrative="remove",
            versions=["1.1"],
            section_type="standard",
            uncoded="remove",
        )

        section_input = SectionUpdateInput(
            current_code=refinable_code,
            action="refine",
        )

        result = _build_section_update(prev_section, section_input)

        assert result.code == refinable_code
        assert result.action == "refine", (
            f"Refinable standard section should keep 'refine' action, got '{result.action}'"
        )
        assert result.section_type == "standard"


class TestCloneSectionNarrativeNormalization:
    """
    Clone path coerces stale (action, narrative) combinations to a
    safe baseline rather than propagating them into a fresh draft.
    Mirrors the API validators in
    `api/v1/configurations/sections.py`.
    """

    def _make_section(
        self,
        code: str,
        action: str,
        narrative: str,
        section_type: str = "standard",
    ) -> ConfiguredSection:
        return ConfiguredSection(
            code=code,
            display_name=f"Section {code}",
            action=action,  # type: ignore[arg-type]
            include=True,
            narrative=narrative,  # type: ignore[arg-type]
            versions=["1.1"],
            section_type=section_type,  # type: ignore[arg-type]
            uncoded="remove",
        )

    def test_clone_coerces_keep_on_match_on_retain_to_retain(self, caplog):
        """
        Stale narrative='keep_on_match' on a retain section gets
        coerced to 'retain' and emits a warning.
        """

        code = "11450-4"
        clone_from = [self._make_section(code, "retain", "keep_on_match")]
        clone_to = [self._make_section(code, "retain", "retain")]

        import logging

        caplog.set_level(logging.WARNING)
        result = clone_section_processing_instructions(
            clone_from=clone_from,
            clone_to=clone_to,
            logger=logging.getLogger("refiner"),
        )

        assert len(result) == 1
        assert result[0].narrative == "retain"
        assert any("keep_on_match" in rec.message for rec in caplog.records), (
            "expected a coercion warning mentioning 'keep_on_match'"
        )

    def test_clone_coerces_reconstruct_on_non_reconstructable_to_retain(self, caplog):
        """
        Stale narrative='reconstruct' on a non-reconstructable section
        (29762-2 Social History) gets coerced to 'retain'.
        """

        code = "29762-2"
        clone_from = [self._make_section(code, "refine", "reconstruct")]
        clone_to = [self._make_section(code, "refine", "retain")]

        import logging

        caplog.set_level(logging.WARNING)
        result = clone_section_processing_instructions(
            clone_from=clone_from,
            clone_to=clone_to,
            logger=logging.getLogger("refiner"),
        )

        assert len(result) == 1
        assert result[0].narrative == "retain"
        assert any("reconstruct" in rec.message for rec in caplog.records)

    def test_clone_preserves_valid_reconstruct_on_results(self):
        """
        narrative='reconstruct' + action='refine' on Results (30954-2)
        is valid and passes through normalization untouched.
        """

        code = "30954-2"
        clone_from = [self._make_section(code, "refine", "reconstruct")]
        clone_to = [self._make_section(code, "refine", "retain")]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert len(result) == 1
        assert result[0].action == "refine"
        assert result[0].narrative == "reconstruct"

    def test_clone_without_logger_still_normalizes(self):
        """
        Logger is optional. Coercion still runs even when no logger is
        provided.
        """

        code = "11450-4"
        clone_from = [self._make_section(code, "retain", "reconstruct")]
        clone_to = [self._make_section(code, "retain", "retain")]

        result = clone_section_processing_instructions(clone_from, clone_to)

        assert result[0].narrative == "retain"


class TestUncodedThroughCloneAndUpdate:
    """
    The uncoded setting (#1953) survives a clone and a partial update, and is
    coerced where it cannot be honoured.
    """

    @staticmethod
    def _section(code: str, uncoded: str, action: str = "refine") -> ConfiguredSection:
        return ConfiguredSection(
            code=code,
            display_name=f"Section {code}",
            action=action,  # type: ignore[arg-type]
            include=True,
            narrative="retain",
            versions=["3.1.1"],
            section_type="standard",
            uncoded=uncoded,  # type: ignore[arg-type]
        )

    def test_clone_carries_keep_forward(self):
        result = clone_section_processing_instructions(
            clone_from=[self._section("10160-0", "keep")],
            clone_to=[self._section("10160-0", "remove")],
        )

        assert result[0].uncoded == "keep"

    def test_clone_keeps_keep_on_a_retained_section(self):
        # retain honours keep trivially, and toggling back to refine should
        # restore the jurisdiction's choice rather than reset it
        result = clone_section_processing_instructions(
            clone_from=[self._section("10160-0", "keep", action="retain")],
            clone_to=[self._section("10160-0", "remove")],
        )

        assert result[0].uncoded == "keep"

    def test_clone_coerces_keep_on_a_narrative_only_section(self, caplog):
        import logging

        caplog.set_level(logging.WARNING)
        code = NARRATIVE_ONLY_SECTIONS[0]
        result = clone_section_processing_instructions(
            clone_from=[self._section(code, "keep", action="retain")],
            clone_to=[self._section(code, "remove", action="retain")],
            logger=logging.getLogger("test"),
        )

        assert result[0].uncoded == "remove"
        assert any("uncoded" in r.message for r in caplog.records)

    def test_partial_update_leaves_uncoded_alone(self):
        prev = self._section("10160-0", "keep")
        update = _build_section_update(
            prev_section=prev,
            section_input=SectionUpdateInput(
                current_code="10160-0", narrative="remove"
            ),
        )

        assert update.uncoded == "keep"

    def test_update_sets_uncoded(self):
        prev = self._section("10160-0", "remove")
        update = _build_section_update(
            prev_section=prev,
            section_input=SectionUpdateInput(current_code="10160-0", uncoded="keep"),
        )

        assert update.uncoded == "keep"
