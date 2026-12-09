from typing import Final

from ..model import SectionOutcome, SectionSource

# NOTE:
# OUTPUT MESSAGES
# =============================================================================
# human-readable strings emitted by the refiner into the refined document's
# narrative. these are what a jurisdiction reviewer sees when they open a
# refined eICR in a CDA stylesheet.

REFINER_OUTPUT_TITLE: Final[str] = (
    "Output from CDC eCR Refiner application by request of jurisdiction."
)

REMOVE_SECTION_MESSAGE: Final[str] = (
    "Section details have been removed as requested by jurisdiction for this condition."
)

# the removal notice is two claims, and only the first always holds. a
# narrative-only section (Chief Complaint, Reason for Visit, ...) has no coded
# entries to preserve by definition, so the second sentence is appended only
# when the section actually still carries entries -- see
# writers.replace_narrative_with_removal_notice
NARRATIVE_REMOVED_MESSAGE: Final[str] = (
    "Section narrative has been removed from this refined document as "
    "configured by jurisdiction."
)

ENTRIES_PRESERVED_SENTENCE: Final[str] = (
    " Clinical entries are preserved for machine processing."
)

REMOVE_NARRATIVE_MESSAGE: Final[str] = (
    NARRATIVE_REMOVED_MESSAGE + ENTRIES_PRESERVED_SENTENCE
)

MINIMAL_SECTION_MESSAGE: Final[str] = (
    "No clinical information matches the configured code sets for this condition."
)

# the reconstruction path's counterpart to MINIMAL_SECTION_MESSAGE. it says the
# same clinical fact and one more thing: reconstruction RAN. zero surviving
# entries has a correct derived answer -- no content -- and a reviewer asking
# "did reconstruct do anything?" needs the narrative to answer that rather than
# read like the section was skipped. CDA R2 has no empty table to say it with:
# StrucDoc.Table requires a <tbody>, which requires a <tr>, which requires a
# cell, so a rowless table is schema-invalid and a one-cell stub table would
# only be this paragraph wearing a thead that describes nothing
RECONSTRUCTED_EMPTY_MESSAGE: Final[str] = (
    "Narrative reconstructed after refinement: no clinical entries in this "
    "section matched the configured code sets for this condition."
)

# HL7 NullFlavor: a sender writing `code="OTH" codeSystem="...5.1008"` is saying
# "no code" in code-system form, so reconstruction never renders it as a code
NULL_FLAVOR_OID: Final[str] = "2.16.840.1.113883.5.1008"

# the cell a reconstructed row shows when the concept naming it carries a
# nullFlavor and the sender gave no text for it either -- most common on
# plan of treatment lab orders. a blank cell reads as a refiner bug; this
# says the gap is in the source
UNCODED_SUBJECT_PLACEHOLDER: Final[str] = "Not coded; no description provided by sender"

PROVENANCE_LABEL: Final[str] = "eCR Refiner — Jurisdiction Configuration"


# NOTE:
# TABLE HEADERS
# =============================================================================
# column headers for the per-section provenance footnote table the refiner
# writes into every section's narrative

PROVENANCE_TABLE_HEADERS: Final[list[str]] = [
    "Section (LOINC)",
    "Section Name",
    "Included",
    "Coded data",
    "Narrative data",
    "Uncoded data",
    "Config Version",
    "Source",
    "Outcome",
]


# NOTE:
# PROVENANCE SOURCE NOTES
# =============================================================================
# human-readable notes per SectionSource classification. rendered in the
# "Source" column of the per-section provenance footnote table

PROVENANCE_SOURCE_NOTES: Final[dict[SectionSource, str]] = {
    SectionSource.CONFIGURED: "Configured by jurisdiction",
    SectionSource.SYSTEM_SKIP: "System rule — always retained",
    SectionSource.UNCONFIGURED: "Not in jurisdiction configuration — retained as-is",
}


# NOTE:
# PROVENANCE OUTCOME NOTES
# =============================================================================
# human-readable notes per SectionOutcome value. rendered in the "Outcome"
# column of the per-section provenance footnote table

PROVENANCE_OUTCOME_NOTES: Final[dict[SectionOutcome, str]] = {
    SectionOutcome.REMOVED_BY_CONFIG: "Removed by configuration",
    SectionOutcome.RETAINED: "Retained as-is",
    SectionOutcome.RETAINED_NARRATIVE_REMOVED: "Retained; narrative removed",
    SectionOutcome.NARRATIVE_ONLY_RETAINED: (
        "Narrative-only section; narrative retained"
    ),
    SectionOutcome.NARRATIVE_ONLY_REMOVED: (
        "Narrative-only section; narrative removed"
    ),
    SectionOutcome.REFINED_WITH_MATCHES: "Refined; matches found",
    SectionOutcome.REFINED_NARRATIVE_REMOVED: "Refined; narrative removed",
    SectionOutcome.REFINED_NARRATIVE_RECONSTRUCTED: "Refined; narrative reconstructed",
    SectionOutcome.REFINED_NARRATIVE_RECONSTRUCTED_REDUCED: (
        "Refined; narrative reconstructed, but some entries could not be fully "
        "rebuilt and are shown in reduced form"
    ),
    # says both halves on purpose: the reconstruction succeeded AND it has
    # nothing in it. reporting only the second half is what sent a reviewer
    # looking for a broken feature in #1635
    SectionOutcome.REFINED_NARRATIVE_RECONSTRUCTED_EMPTY: (
        "Refined; narrative reconstructed successfully, but no entries matched "
        "the configuration, so the reconstruction reports no content"
    ),
    # both reconstruction fallbacks say plainly that the retained narrative is
    # the **source** narrative, written against the full entry set: it may describe
    # entries this refinement removed. a reviewer who reads "original narrative
    # retained" as "nothing was dropped here" is reading it backwards
    #
    SectionOutcome.REFINED_RECONSTRUCT_UNAVAILABLE_FALLBACK_RETAINED: (
        "Refined; reconstruction currently unavailable for this section, "
        "original narrative retained and may describe removed entries"
    ),
    SectionOutcome.REFINED_NO_MATCHES_NARRATIVE_RETAINED: (
        "Refined; no matches found, narrative retained"
    ),
    SectionOutcome.REFINED_NO_MATCHES_NARRATIVE_REMOVED: (
        "Refined; no matches found, narrative removed"
    ),
}
