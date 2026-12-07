from __future__ import annotations

from typing import TYPE_CHECKING, Final

from lxml import etree
from lxml.etree import _Element

from app.core.models.configurations import NarrativeAction
from app.core.models.terminology import Coding

if TYPE_CHECKING:
    from app.services.terminology import CodeSystemSets


from dibbs_ecr.cda import NamespaceMap

from app.services.format import remove_element

from ..model import (
    EntryMatchRule,
    SectionRunResult,
)
from ..narrative import (
    reconstruct_narrative,
    replace_narrative_with_reconstruction,
    replace_narrative_with_removal_notice,
)
from ..specification.constants import CODE_SYSTEM_DISPLAY_NAMES

# NOTE:
# NAMESPACE CONSTANTS
# =============================================================================

SDTC_NAMESPACE: Final[str] = "urn:hl7-org:sdtc"


def code_system_label(oid: str | None) -> str:
    """
    Return a human-readable label for a code system OID.

    Falls back to the OID string for unrecognized OIDs, and returns
    "any code system" when the rule accepts any code system (oid=None)
    — a deliberate choice documented at the call site, not a missing
    value.
    """

    if oid is None:
        return "any code system"
    return CODE_SYSTEM_DISPLAY_NAMES.get(oid, oid)


# NOTE:
# DISPLAYNAME ENRICHMENT
# =============================================================================


def enrich_surviving_entries(
    section: _Element,
    code_system_sets: CodeSystemSets,
    namespaces: NamespaceMap,
    narrative_index: dict[str, str] | None = None,
) -> None:
    """
    Enrich `displayName` on all surviving code-bearing elements.

    Walks every `<entry>` in the section after pruning and sets
    `displayName` on any `<code>`, `<value>`, or `<translation>` element
    that has a `@code` attribute but no `@displayName`, trying two
    sources in order:

      1. the jurisdiction `code_system_sets`, scoped by the element's
         own `@codeSystem` — the authoritative terminology display.
      2. a fallback: the human label the sender parked in the section
         narrative and pointed at with
         `<originalText><reference value="#id"/></originalText>`. This
         recovers a display for codes the jurisdiction sets don't carry
         (a raw SNOMED value whose only readable form is the narrative
         cell it references).

    Because the enrichment lands on the structured entry itself, every
    downstream consumer benefits: the shipped coded data is more
    complete AND narrative reconstruction (which reads `@displayName`
    first) renders the label instead of a bare code.

    The narrative fallback only works while the original `<text>` is still
    readable. `entry_matching` calls this before touching the narrative,
    so it can build its own index. `generic_matching` clears `<text>`
    *before* matching, so by the time it calls here the narrative is
    gone--it captures the index up front and passes it in via
    `narrative_index`. Order of operations, not an optional extra: with
    no index and an already-cleared `<text>`, the fallback silently does
    nothing.

    This is how the refiner surfaces human-readable labels on code
    elements that the structural match rules didn't directly target
    (e.g., organizer-level codes, result values claimed by structural
    precedence) but that PHAs still need labeled for readability.

    Called by both `entry_matching.process` and
    `generic_matching.process` after pruning and before narrative
    writing.

    Args:
        section: The section element (already pruned).
        code_system_sets: Structured per-system lookup from the
            configuration.
        namespaces: XML namespaces for element search.
        narrative_index: A pre-built `ID` -> text map, for callers that
            have already cleared the section narrative. When omitted,
            one is built from the section's current <text>.
    """

    code_bearing_tags: set[str] = {
        "{urn:hl7-org:v3}code",
        "{urn:hl7-org:v3}value",
        "{urn:hl7-org:v3}translation",
    }

    if narrative_index is None:
        narrative_index = _index_narrative_display_ids(section, namespaces)

    for entry in section.findall("hl7:entry", namespaces):
        for element in entry.iter():
            if element.tag not in code_bearing_tags:
                continue

            code_val = element.get("code")
            if not code_val:
                continue

            existing = element.get("displayName")
            if existing and existing.strip():
                continue

            code_system_oid = element.get("codeSystem")
            coding = code_system_sets.find_match(code_val, code_system_oid)
            if coding is not None:
                _enrich_display_name(element, coding)

            # fall back to the narrative only if the code sets did not
            # already supply a display
            if not (element.get("displayName") or "").strip():
                display = _resolve_reference_display(
                    element, narrative_index, namespaces
                )
                if display:
                    element.set("displayName", display)


def _enrich_display_name(code_element: _Element, coding: Coding) -> None:
    """
    Set `displayName` on a code-bearing element from a Coding.

    Only sets the attribute if it is absent or empty; never overwrites
    an existing non-empty value.
    """

    existing = code_element.get("displayName")
    if existing and existing.strip():
        return

    if coding.display_name:
        code_element.set("displayName", coding.display_name)


def _index_narrative_display_ids(
    section: _Element,
    namespaces: NamespaceMap,
) -> dict[str, str]:
    """
    Map every `@ID` in the section narrative to its collapsed text.

    Built once per section so an `<originalText><reference value="#id"/>`
    on a coded entry can be resolved back to the human label the sender
    rendered in the narrative cell. Scoped to the section's own <text>
    (narrative IDs live there, not on structured entries), and returns
    {} when the section has no narrative.

    Args:
        section: The section element (original <text> still present).
        namespaces: XML namespaces for element search.

    Returns:
        An `ID` -> normalized-text mapping.
    """

    text = section.find("hl7:text", namespaces)
    if text is None:
        return {}

    index: dict[str, str] = {}
    for element in text.iter():
        node_id = element.get("ID")
        if node_id:
            index[node_id] = str(element.xpath("normalize-space(.)"))
    return index


def _resolve_reference_display(
    element: _Element,
    narrative_index: dict[str, str],
    namespaces: NamespaceMap,
) -> str | None:
    """
    Resolve a coded element's narrative-reference label, if it has one.

    Reads `originalText/reference/@value` (`#id`), strips the fragment
    marker, and looks the id up in the pre-built narrative index. Only
    the element's OWN originalText reference is followed — never the
    coarser observation-level `<text>` link, which points at the whole
    row rather than this concept's label.

    Args:
        element: A code-bearing element (<code>, <value>, <translation>).
        narrative_index: The section's `ID` -> text map.
        namespaces: XML namespaces for element search.

    Returns:
        The resolved display string, or None when there is no reference,
        it is not a fragment pointer, or the id does not resolve to
        non-empty narrative text.
    """

    reference = element.find("hl7:originalText/hl7:reference", namespaces)
    if reference is None:
        return None

    value = reference.get("value")
    if not value or not value.startswith("#"):
        return None

    return narrative_index.get(value[1:]) or None


# NOTE:
# COMMENT INJECTION — RULE-MATCHED ENTRIES (entry_matching path)
# =============================================================================


def build_entry_match_comment_text(
    entry_matches: list,  # list[EntryMatch] — typed as list to avoid circular import
    match_rules: list[EntryMatchRule],
) -> str:
    """
    Build the comment text for a rule-matched entry's match provenance.

    Used by `entry_matching._inject_entry_match_comments`. Accepts a
    list of EntryMatch objects (typed as `list` to avoid importing the
    dataclass here; callers are responsible for passing the correct type).

    - Comment format (single match):
        - eCR Refiner: rule N (TN) [xpath_tail] — element[code] "display" (CodeSystem)

    - Comment format (multiple matches):
        - eCR Refiner: rule N (TN) [xpath_tail] — element[code] "display" (CodeSystem)
        - eCR Refiner: rule N (TN) [xpath_tail] — element[code] "display" (CodeSystem)
        - ...

    Returns a string suitable for passing to etree.Comment(). Leading/trailing
    spacing is included for readability.
    """

    lines: list[str] = []

    for m in entry_matches:
        try:
            rule_index = match_rules.index(m.rule) + 1
        except ValueError:
            rule_index = 0

        xpath_tail = m.rule.code_xpath.rsplit("/", 1)[-1]
        predicate_start = xpath_tail.find("[")
        if predicate_start != -1:
            xpath_tail = xpath_tail[:predicate_start]

        tag = etree.QName(m.matched_code_element.tag).localname
        code = m.matched_coding.code
        display = m.matched_coding.display_name or ""
        sys_label = code_system_label(m.rule.code_system_oid)
        tier = m.rule.tier

        if display:
            lines.append(
                f" eCR Refiner matched: {tag}[{code}] '{display}' ({sys_label})"
                f" Entry match fired for: rule {rule_index} (T{tier}) [{xpath_tail}]"
            )
        else:
            lines.append(
                f" eCR Refiner matched: {tag}[{code}] ({sys_label})"
                f" Entry match fired for: rule {rule_index} (T{tier}) [{xpath_tail}]"
            )

    if len(lines) == 1:
        return lines[0] + " "
    else:
        return "\n" + "\n".join(f"  {line.strip()}" for line in lines) + "\n"


# NOTE:
# COMMENT INJECTION — GENERIC-MATCHED ENTRIES (generic_matching path)
# =============================================================================


def build_generic_match_comment_text(
    matched_code: str,
    matched_display: str,
    matched_tag: str,
    path_from_entry: str,
) -> str:
    """
    Build the comment text for a generic-path matched entry.

    Unlike rule-matched entries, the generic path has no rule index or
    tier — it's a flat code-value scan. The comment attributes the
    match to the generic engine and names the code and where in the
    entry it was found.

    Comment format:
        eCR Refiner: generic match — {tag}[{code}] "{display}" at {path}

    Args:
        matched_code: The code value that triggered the match.
        matched_display: Display name for the code, or empty string.
        matched_tag: Local element name (e.g. "code", "value").
        path_from_entry: Slash-separated path from the entry root to
                         the matched element (e.g. "act/observation/value").
                         Used to show where in the entry the match landed.
    """

    if matched_display:
        return (
            f" eCR Refiner: generic match — {matched_tag}[{matched_code}]"
            f' "{matched_display}" at {path_from_entry} '
        )
    else:
        return (
            f" eCR Refiner: generic match — {matched_tag}[{matched_code}]"
            f" at {path_from_entry} "
        )


# NOTE:
# COMMENT INSERTION HELPER
# =============================================================================


def insert_comment_before(entry: _Element, comment_text: str) -> None:
    """
    Insert an XML comment immediately before an `<entry>` element.

    Used by both matching engines after pruning to annotate surviving
    entries with match provenance. The comment is inserted as the
    previous sibling of the entry in its parent element.

    Indentation is derived from the entry's position in the tree so the
    comment aligns with the entry tag in serialized output. Callers do
    not need to manage leading whitespace in comment_text — leading and
    trailing spaces within the comment delimiters are sufficient for
    readability.

    Args:
        entry: The `<entry>` element to annotate.
        comment_text: Text for the comment node. Passed directly to
                      etree.Comment(). Include a leading and trailing
                      space for readability within the comment delimiters.
    """

    comment = etree.Comment(comment_text)
    parent = entry.getparent()
    if parent is not None:
        idx = list(parent).index(entry)
        # carry the same leading whitespace as the entry itself so the
        # comment aligns with it in the serialized output:
        # * the entry's indentation lives on the tail of its previous sibling
        #   (or on parent.text if it is the first child)
        if idx == 0:
            indent = parent.text or ""
        else:
            indent = list(parent)[idx - 1].tail or ""
        comment.tail = indent
        parent.insert(idx, comment)


# NOTE:
# THE NO-MATCH RESOLUTION, SHARED BY BOTH ENGINES
# =============================================================================
# what happens when nothing matched is a **policy** decision, not a mechanical
# one, and it is the same decision whichever engine did the matching. it lived
# in both engines as parallel copies and drifted twice--once when "reconstruct"
# stopped retaining the original narrative, and again when the reconstruct
# branch was split out--so it lives here now, in one place, and the parity test
# between the engines guards the seam rather than the duplication
#
# only the **negative** branches are shared; "retain" is genuinely per-engine:
# `generic_matching` cleared `<text>` before searching and has to put it back,
# `entry_matching` never touched it. folding that in would need a flag, and the
# flag would put the difference right back


def resolve_no_match_section(
    section: _Element,
    narrative_action: NarrativeAction,
    namespaces: NamespaceMap,
    augmentation_timestamp: str,
) -> SectionRunResult | None:
    """
    Prune a section that matched nothing and settle its narrative.

    Removes every `<entry>` and marks the section `nullFlavor="NI"` — the
    narrative becomes the section's only clinical content, and the null
    flavor is what keeps the document satisfying the CDA schematron rule
    that refinable sections SHALL contain at least one entry.

    Then resolves the narrative for every action except `"retain"`:

    - `"reconstruct"` reconstructs. Zero surviving entries is not a failed
      reconstruction; it is one whose correct derived answer is "no
      content", and saying so in the reconstruction's own voice is what
      lets the provenance footnote report that the feature ran. Reporting
      only "narrative removed" is what read as a broken feature to the PHA
      reviewer in #1635. A section with no registered reconstructor falls
      through to the removal notice--policy coerces that combination away
      before it reaches here, so it is defensive.
    - `"remove"` and `"keep_on_match"` both write the removal notice:
      "remove" unconditionally, "keep_on_match" because there was no match.
      Neither may hand back the original narrative — every entry was just
      pruned, and that narrative still describes all of them in full
      clinical prose, so keeping it would return exactly the content the
      jurisdiction's configuration excluded, with the structured entries
      stripped so a receiver cannot process it either. `removal_reason` is
      `"no_match"` for the same reason: the notice must **not** tell a
      reader the coded data is still here.

    Args:
        section: The section being refined. Mutated in place.
        narrative_action: The jurisdiction's configured narrative setting.
        namespaces: HL7 namespace map for element search.
        augmentation_timestamp: The run's HL7 V3 time value, passed to
            reconstruction so minted row IDs share the run's stamp.

    Returns:
        The `SectionRunResult` to return, or None for `"retain"` — the
        one case the caller must finish itself, because restoring the
        original narrative differs between the engines.
    """

    for entry in section.findall("hl7:entry", namespaces):
        remove_element(entry)
    section.attrib["nullFlavor"] = "NI"

    if narrative_action == "reconstruct":
        if rebuilt := reconstruct_narrative(
            section, augmentation_timestamp=augmentation_timestamp
        ):
            replace_narrative_with_reconstruction(section, rebuilt.text, namespaces)
            return SectionRunResult(
                matches_found=False,
                narrative_disposition="reconstructed_empty",
            )
        replace_narrative_with_removal_notice(
            section, namespaces, removal_reason="no_match"
        )
        return SectionRunResult(matches_found=False, narrative_disposition="removed")

    if narrative_action in ("remove", "keep_on_match"):
        replace_narrative_with_removal_notice(
            section, namespaces, removal_reason="no_match"
        )
        return SectionRunResult(matches_found=False, narrative_disposition="removed")

    return None
