from .elements import remove_all_comments
from .footnote import append_section_provenance_footnote
from .identifiers import compact_reconstruction_references
from .reconstruction import (
    ReconstructedNarrative,
    inline_original_text_references,
    reconstruct_narrative,
)
from .writers import (
    create_minimal_section,
    replace_narrative_with_reconstruction,
    replace_narrative_with_removal_notice,
    restore_narrative,
)

__all__ = [
    "ReconstructedNarrative",
    "append_section_provenance_footnote",
    "compact_reconstruction_references",
    "create_minimal_section",
    "inline_original_text_references",
    "reconstruct_narrative",
    "remove_all_comments",
    "replace_narrative_with_reconstruction",
    "replace_narrative_with_removal_notice",
    "restore_narrative",
]
