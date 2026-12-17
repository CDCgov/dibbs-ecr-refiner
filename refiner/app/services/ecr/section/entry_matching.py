from dataclasses import dataclass
from typing import Final, cast

from dibbs_ecr.cda import HL7_NS, HL7_XSI_NS, NamespaceMap
from lxml import etree
from lxml.etree import _Element

from app.core.exceptions import XMLParsingError
from app.core.models.configurations import NarrativeAction, UncodedAction
from app.core.models.terminology import Coding
from app.services.format import remove_element
from app.services.terminology import CONFIGURABLE_CODE_SYSTEM_OIDS, CodeSystemSets

from ..model import (
    EntryMatchRule,
    SectionRunResult,
)
from ..narrative import (
    ReconstructedNarrative,
    inline_original_text_references,
    reconstruct_narrative,
    remove_all_comments,
    replace_narrative_with_reconstruction,
    replace_narrative_with_removal_notice,
)
from .utils import (
    SDTC_NAMESPACE,
    _enrich_display_name,
    build_entry_match_comment_text,
    enrich_surviving_entries,
    insert_comment_before,
    resolve_no_match_section,
)

# NOTE:
# INTERNAL CONSTANTS
# =============================================================================
# extended namespace map that includes xsi — needed for Results match
# rules that filter on @xsi:type='CD' to distinguish coded values from
# physical-quantity values

_MATCH_NAMESPACES: Final[NamespaceMap] = HL7_XSI_NS

_UNCODED_COMMENT_TEXT: Final[str] = (
    " eCR Refiner kept uncoded: no configurable code at any match rule location"
    " (uncoded data: Keep) "
)


# NOTE:
# INTERNAL RESULT TYPE
# =============================================================================


@dataclass
class EntryMatch:
    """
    Result of matching a single entry against the match rules.

    Tracks the entry element, the specific code element that matched,
    the Coding from the configuration, and which rule produced the
    match (needed to decide between entry-level and container-level
    pruning via `rule.prune_container_xpath`, and to build the
    per-entry match provenance comment).
    """

    entry: _Element
    matched_code_element: _Element
    matched_coding: Coding
    rule: EntryMatchRule

    @property
    def retained_element(self) -> _Element:
        """
        The element whose survival keeps its container -- see `UncodedAnchor`.
        """

        return self.matched_code_element


@dataclass
class UncodedAnchor:
    """
    An uncoded entry, or uncoded container within one, kept by `uncoded="keep"`.

    Shaped so the pruner can treat it like an `EntryMatch`: `retained_element`
    is either the `<entry>` itself or the container (e.g. a Results
    component) that holds the uncoded statement, and `rule` supplies the
    container model the pruner reads. Pruning keeps any container that is,
    or contains, a retained element -- so an anchor on the container keeps
    exactly that container.
    """

    entry: _Element
    retained_element: _Element
    rule: EntryMatchRule


type RetentionAnchor = EntryMatch | UncodedAnchor


# NOTE:
# PUBLIC ENTRY POINT
# =============================================================================


def process(
    section: _Element,
    code_system_sets: CodeSystemSets,
    match_rules: list[EntryMatchRule],
    namespaces: NamespaceMap,
    augmentation_timestamp: str = "",
    narrative_action: NarrativeAction = "retain",
    uncoded_action: UncodedAction = "remove",
) -> SectionRunResult:
    """
    Process a section using IG-driven entry match rules.

    This is the section-aware path. It:

    1. Strips source document comments before matching so they cannot
       interfere with candidate gathering
    2. Finds matching entries using the section's rule list
    3. Prunes non-matching entries (entry-level, container-level, or
       whole-entry preservation depending on rule configuration)
    4. Enriches displayName on all surviving code-bearing elements
    5. Injects per-entry match provenance comments above surviving
       entries — added after source comment cleanup so they survive
    6. Handles narrative `<text>` based on the `narrative` action

    No UUID swap needed — match rules only search within `<entry>`
    elements, so the section's own `<code>` is never at risk of matching.

    With `uncoded_action="keep"`, uncoded entries (see `_find_uncoded_anchors`)
    survive pruning alongside the matches and get their own provenance
    comment. They never count as matches: a section whose only survivors
    are uncoded reports `matches_found=False`, so "keep_on_match" still
    removes its narrative -- but it keeps its entries, and so does not take
    the no-match branch below.

    If no entries match, all `<entry>` children are pruned and the
    section's `<text>` is handled per the `narrative` setting:

    - "retain"           → narrative left intact
    - "remove"           → narrative replaced with the removal notice
    - "keep_on_match"    → narrative replaced with the removal notice
                         (no matches means the negative branch)
    - "reconstruct"      → reconstruction runs over the empty entry set
                         and writes a narrative saying no entries
                         matched. Nothing to rebuild from is an answer,
                         not a failure.

    The orchestrator maps the resulting `SectionRunResult` to
    `REFINED_NO_MATCHES_NARRATIVE_RETAINED`,
    `REFINED_NO_MATCHES_NARRATIVE_REMOVED`, or
    `REFINED_NARRATIVE_RECONSTRUCTED_EMPTY` — see
    `refine._interpret_run_result`.

    Returns:
        SectionRunResult reporting whether matches were found and
        what the engine did with the narrative.
    """

    try:
        # STEP 1: strip source document comments before matching.
        # this prevents source comments from interfering with candidate
        # gathering and ensures our provenance comments (injected in
        # STEP 5) are the only comments in the output.
        remove_all_comments(section)

        # STEP 2: find matching entries using the section's match rules
        matches = _find_matching_entries(
            section=section,
            code_system_sets=code_system_sets,
            match_rules=match_rules,
        )

        uncoded_anchors = (
            _find_uncoded_anchors(
                section=section,
                match_rules=match_rules,
                matches=matches,
                namespaces=_MATCH_NAMESPACES,
            )
            if uncoded_action == "keep"
            else []
        )

        if not matches and not uncoded_anchors:
            # no entries matched: prune them all and resolve the
            # narrative according to the configured setting. the
            # previous hard-coded `create_minimal_section` call (which
            # also overwrote the narrative with a stub table) has been
            # replaced by narrative-driven behavior so that
            # jurisdictions can choose to keep the original narrative
            # even when the coded entries don't survive filtering.
            #
            # nullFlavor="NI" is still applied at the section level so
            # the document satisfies CDA schematron rules that require
            # `SHALL contain at least one entry` for refinable sections.
            # the narrative remains the source of clinical information.
            if run_result := resolve_no_match_section(
                section=section,
                narrative_action=narrative_action,
                namespaces=namespaces,
                augmentation_timestamp=augmentation_timestamp,
            ):
                return run_result

            # "retain": the original narrative was never touched, so there
            # is nothing to put back
            return SectionRunResult(
                matches_found=False,
                narrative_disposition="retained",
            )

        # STEP 3: prune non-matching content
        _prune_section_by_matches(section, [*matches, *uncoded_anchors], namespaces)

        # STEP 4: enrich displayName on all surviving code-bearing elements
        enrich_surviving_entries(section, code_system_sets, namespaces)

        # STEP 5: inject match provenance comments above surviving entries
        _inject_entry_match_comments(
            section=section,
            matches=matches,
            match_rules=match_rules,
            namespaces=namespaces,
        )
        for anchor in uncoded_anchors:
            insert_comment_before(anchor.retained_element, _UNCODED_COMMENT_TEXT)

        matches_found = bool(matches)
        # "keep_on_match" reaches here without a match only when uncoded
        # entries were kept: nothing matched, so the narrative goes, but
        # entries remain, so it gets the plain removal notice rather than
        # the no-match one
        removes_narrative = narrative_action == "remove" or (
            narrative_action == "keep_on_match" and not matches_found
        )

        # STEP 6: handle narrative <text> reconstruction runs HERE,
        # after STEP 4 enrichment, because it reads displayName off the
        # surviving entries it rebuilds the table from
        match narrative_action:
            case _ if removes_narrative:
                # a kept uncoded entry is usually described only by an
                # `originalText` reference into the narrative about to go,
                # so inline those first; reconstruction inlines on its own
                inline_original_text_references(
                    section, within=[a.retained_element for a in uncoded_anchors]
                )
                replace_narrative_with_removal_notice(section, namespaces)
                return SectionRunResult(
                    matches_found=matches_found,
                    narrative_disposition="removed",
                )
            case "reconstruct":
                match reconstruct_narrative(
                    section, augmentation_timestamp=augmentation_timestamp
                ):
                    case ReconstructedNarrative() as rebuilt:
                        replace_narrative_with_reconstruction(
                            section, rebuilt.text, namespaces
                        )
                        # entries the section's reconstructor could not
                        # cover are present in reduced form; say so
                        # rather than reporting a clean rebuild
                        return SectionRunResult(
                            matches_found=matches_found,
                            narrative_disposition=(
                                "reconstructed_reduced"
                                if rebuilt.reduced_entry_count
                                else "reconstructed"
                            ),
                        )
                    # no narrative could be produced at all — in practice
                    # only when the section has no registered reconstructor,
                    # since the reduced-form sweep gives every surviving
                    # entry a row. we DID match here, so keep-on-match keeps:
                    # the original narrative stays, and the footnote says it
                    # may describe entries the refinement removed
                    case None:
                        return SectionRunResult(
                            matches_found=matches_found,
                            narrative_disposition="reconstruct_unavailable",
                        )

            case _:
                # "retain" or "keep_on_match" (matches found):
                # leave the original narrative in place
                return SectionRunResult(
                    matches_found=matches_found,
                    narrative_disposition="retained",
                )

    except etree.XPathEvalError as e:
        raise XMLParsingError(
            message="Invalid XPath expression in entry match rule",
            details={"section_details": dict(section.attrib), "error": str(e)},
        )


# NOTE:
# MATCH EVALUATION
# =============================================================================


def _find_matching_entries(
    section: _Element,
    code_system_sets: CodeSystemSets,
    match_rules: list[EntryMatchRule],
) -> list[EntryMatch]:
    """
    Iterate entries in a section and evaluate match rules against each.

    Returns ALL matches within each entry (not just the first), which
    is necessary for container-level pruning — the pruner needs to know
    every matched element to decide which containers to keep.

    Rule evaluation follows structural precedence: if a rule's XPath
    finds code-bearing elements in the entry (candidates), that rule
    claims the entry regardless of whether any codes actually matched.
    Later rules are only tried if the current rule's XPath finds nothing
    at all (meaning the entry doesn't have that structure).
    """

    namespaces = _MATCH_NAMESPACES
    matches: list[EntryMatch] = []

    entries = section.findall("hl7:entry", namespaces)

    for entry in entries:
        entry_matches = _try_match_entry(
            entry, code_system_sets, match_rules, namespaces
        )
        matches.extend(entry_matches)

    return matches


def _match_codes(
    entry: _Element,
    code_system_sets: CodeSystemSets,
    rule: EntryMatchRule,
    namespaces: NamespaceMap,
    *,
    xpath: str,
    code_system_oid: str | None,
) -> tuple[list[EntryMatch], bool]:
    """
    Evaluate ONE code location of a rule against the configured code sets.

    Shared by the rule's primary `code_xpath` and its optional
    `translation_xpath` — the two differ only in where they look and
    which code system they are scoped to.

    Args:
        entry: The <entry> being evaluated.
        code_system_sets: The jurisdiction's per-system code lookup.
        rule: The rule these matches are attributed to.
        namespaces: XML namespaces for xpath evaluation.
        xpath: The code location to evaluate, relative to `entry`.
        code_system_oid: OID scoping the lookup, or None for all systems.

    Returns:
        Tuple of `(matches, candidates_found)`. `candidates_found` reports
        whether the location held any code-bearing element at all, which is
        what drives structural precedence — independent of whether any of
        those codes matched.
    """

    elements = cast(list[_Element], entry.xpath(xpath, namespaces=namespaces))
    candidates_found = any((el.get("code") or "").strip() for el in elements)

    matches: list[EntryMatch] = []
    for element in elements:
        code = (element.get("code") or "").strip()
        if not code:
            continue

        if rule.require_value_set_attr and not element.get(
            f"{{{SDTC_NAMESPACE}}}valueSet"
        ):
            continue

        coding = code_system_sets.find_match(code, code_system_oid)
        if coding is not None:
            _enrich_display_name(element, coding)
            matches.append(
                EntryMatch(
                    entry=entry,
                    matched_code_element=element,
                    matched_coding=coding,
                    rule=rule,
                )
            )

    return matches, candidates_found


def _apply_rule(
    entry: _Element,
    code_system_sets: CodeSystemSets,
    rule: EntryMatchRule,
    namespaces: NamespaceMap,
) -> tuple[list[EntryMatch], bool]:
    """
    Evaluate a single rule against an entry: primary codes, then translations.

    The translation location is only consulted when the rule's own primary
    location produced no match — a translation is the sender's alternate
    coding of the same concept, so matching it after the primary already
    matched would double-count one concept.

    Returns:
        Tuple of `(matches, candidates_found)` for this rule alone.
    """

    matches, candidates_found = _match_codes(
        entry,
        code_system_sets,
        rule,
        namespaces,
        xpath=rule.code_xpath,
        code_system_oid=rule.code_system_oid,
    )

    if not matches and rule.translation_xpath:
        translation_matches, translation_candidates = _match_codes(
            entry,
            code_system_sets,
            rule,
            namespaces,
            xpath=rule.translation_xpath,
            code_system_oid=rule.translation_code_system_oid,
        )
        matches.extend(translation_matches)
        candidates_found = candidates_found or translation_candidates

    return matches, candidates_found


def _precedence_key(rule: EntryMatchRule) -> str:
    """
    Return the key that decides which precedence unit a rule belongs to.

    An explicit `precedence_group` wins; otherwise the rule's own
    `code_xpath` is the key, so rules reading the identical location are
    one unit without needing to be annotated.
    """

    return rule.precedence_group or rule.code_xpath


def _group_rules_by_precedence(
    match_rules: list[EntryMatchRule],
) -> list[list[EntryMatchRule]]:
    """
    Group **consecutive** rules that describe the same statement into one unit.

    Structural precedence exists to stop a rule describing a DIFFERENT
    structure from re-claiming an entry a higher-tier rule already spoke for.
    It is NOT meant to stop the alternative codings of one statement from
    being tried. Two rules belong to the same unit when they read the same
    location (identical `code_xpath` — the diagnosis sections' reversed-code
    pairs) or when they say so (`precedence_group` — the Results rules, which
    read one Result Observation at three different locations).

    Grouping is by adjacency rather than by collecting every rule with a
    matching key document-wide: the rule lists are ordered by tier, and a
    rule separated from its twin by a rule at another location is making a
    deliberate ordering statement that regrouping would silently rewrite.

    Args:
        match_rules: The section's rules, in tier order.

    Returns:
        The rules partitioned into consecutive same-statement groups.
    """

    groups: list[list[EntryMatchRule]] = []
    for rule in match_rules:
        if groups and _precedence_key(groups[-1][0]) == _precedence_key(rule):
            groups[-1].append(rule)
        else:
            groups.append([rule])
    return groups


def _try_match_entry(
    entry: _Element,
    code_system_sets: CodeSystemSets,
    match_rules: list[EntryMatchRule],
    namespaces: NamespaceMap,
) -> list[EntryMatch]:
    """
    Try to match a single entry against the match rules.

    Returns all matches found within the entry. A rule can contribute
    multiple matches if the entry has multiple code-bearing elements
    at the rule's xpath locations.

    Structural precedence: rules are evaluated in tier order and grouped by
    the **statement** they describe (see `_group_rules_by_precedence`). The first
    group whose xpath finds any code-bearing element claims the entry,
    regardless of whether those candidates produced actual code set matches;
    later groups are not evaluated.

    Precedence is decided per GROUP, not per rule, because a section's rules
    are frequently alternative codings of ONE statement rather than
    descriptions of different ones. The diagnosis sections pair a tier-1 rule
    with a tier-3 rule at the SAME location under the reversed code system;
    Results reads one Result Observation at three DIFFERENT locations (test
    name, local-code translation, organism value). Breaking after the first
    rule in either shape makes the rest unreachable for every entry carrying
    a code at all, silently dropping content the jurisdiction configured.

    The require_value_set_attr guard: when set on a rule, a candidate
    element is only eligible for code matching if it also carries
    sdtc:valueSet. Elements without it still count as candidates for
    structural precedence — the rule claims the entry, it just may not
    produce a match.
    """

    entry_matches: list[EntryMatch] = []

    for group in _group_rules_by_precedence(match_rules):
        candidates_found = False
        for rule in group:
            rule_matches, rule_candidates = _apply_rule(
                entry, code_system_sets, rule, namespaces
            )
            entry_matches.extend(rule_matches)
            candidates_found = candidates_found or rule_candidates

        if candidates_found:
            break

    return entry_matches


# NOTE:
# UNCODED DETECTION
# =============================================================================
# "uncoded" means the configuration had no way to judge the entry: matching
# found the places it carries its code, and none holds a code matching could
# have matched there. that is a code in a system a configuration can hold
# (`CONFIGURABLE_CODE_SYSTEM_OIDS`), at a location whose rule would look it
# up. so a nullFlavor, an NDC, a CPT code and a local code are all uncoded, and
# so is a SNOMED result value missing the `sdtc:valueSet` its rule requires --
# the refiner cannot see any of them, whatever they say. two things it is not:
# * a judgeable entry that failed to match -- that is what "refine" removes,
#   and keeping it would undo refinement
# * an entry no rule describes at all -- nothing found means a structure the
#   rules do not cover (a Medications entry holding an `<act>` rather than a
#   medication activity), not an entry without a code. keeping those would
#   keep everything unrecognised
#
# detection mirrors `_try_match_entry` rather than re-deciding: the same
# precedence groups claim the entry, and the same rule constraints decide what
# could match. so when matching learns to read a location (a translation, a
# new rule), detection follows without a change here
#
# each assumption here is one users could overturn; the uncoded data guide
# (DIBBs-eCR-Refiner-Uncoded-Data-Guide.md) lists them and what would change


def _judgeable(
    element: _Element, code_system_oid: str | None, rule: EntryMatchRule
) -> bool:
    """
    True when matching could have matched the element's code at this location.

    Mirrors the checks `_match_codes` and `CodeSystemSets.find_match` apply:
    a non-empty `@code`, the rule's `sdtc:valueSet` guard, and the location's
    code system scope. On top of that the code must be in a system a
    configuration can hold -- an unscoped location looks a code up by value
    alone, so a local code could only match a custom code by coincidence of
    spelling, and a real match there is caught before detection runs.
    """

    system = element.get("codeSystem")
    return (
        bool((element.get("code") or "").strip())
        and system in CONFIGURABLE_CODE_SYSTEM_OIDS
        and code_system_oid in (None, system)
        and not (
            rule.require_value_set_attr
            and not element.get(f"{{{SDTC_NAMESPACE}}}valueSet")
        )
    )


type _CodeLocation = tuple[_Element, bool]
"""A found code element and whether its code is judgeable there."""


def _claimed_code_locations(
    entry: _Element,
    match_rules: list[EntryMatchRule],
    namespaces: NamespaceMap,
) -> list[_CodeLocation]:
    """
    The code locations matching judged this entry by.

    Walks the precedence groups the way `_try_match_entry` does: the first
    group whose code or translation locations hold any `@code` claims the
    entry, and only its locations count. When no group claims, every location
    found holds no code at all, and all of them are returned.
    """

    found: list[_CodeLocation] = []
    for group in _group_rules_by_precedence(match_rules):
        locations = [
            (element, _judgeable(element, code_system_oid, rule))
            for rule in group
            for xpath, code_system_oid in (
                (rule.code_xpath, rule.code_system_oid),
                (rule.translation_xpath, rule.translation_code_system_oid),
            )
            if xpath
            for element in cast(
                list[_Element], entry.xpath(xpath, namespaces=namespaces)
            )
        ]
        if any((element.get("code") or "").strip() for element, _ in locations):
            return locations
        found.extend(locations)
    return found


def _container_scope(
    entry: _Element,
    match_rules: list[EntryMatchRule],
    namespaces: NamespaceMap,
) -> tuple[EntryMatchRule, list[_Element]] | None:
    """
    Find the containers an entry is judged by, if its rules prune containers.

    The first rule whose `prune_container_xpath` finds containers in the entry
    wins, mirroring the pruner, which reads one container model per entry.
    Containers the rule's guard exempts are shared context (the Results
    specimen procedure) rather than statements, so they are left out -- the
    pruner keeps them alongside whatever survives.

    Returns:
        The rule and its statement containers, or None when the entry is
        judged as a whole.
    """

    for rule in match_rules:
        if rule.preserve_whole_entry or not rule.prune_container_xpath:
            continue
        containers = cast(
            list[_Element],
            entry.xpath(rule.prune_container_xpath, namespaces=namespaces),
        )
        if guard := rule.prune_container_guard_xpath:
            containers = [
                c for c in containers if c.xpath(guard, namespaces=namespaces)
            ]
        if containers:
            return rule, containers
    return None


def _is_uncoded(locations: list[_CodeLocation]) -> bool:
    """
    True when code locations were found and none is judgeable.
    """

    return bool(locations) and not any(judgeable for _, judgeable in locations)


def _is_within(element: _Element, container: _Element) -> bool:
    """
    True when the element is the container or sits inside it.
    """

    return element is container or any(a is container for a in element.iterancestors())


# the CDA clinical statements a code location can belong to
_CLINICAL_STATEMENT_TAGS: Final[frozenset[str]] = frozenset(
    f"{{{HL7_NS['hl7']}}}{name}"
    for name in (
        "act",
        "encounter",
        "observation",
        "organizer",
        "procedure",
        "substanceAdministration",
        "supply",
    )
)


def _owning_statement(element: _Element) -> _Element | None:
    """
    The nearest clinical statement above a code location.
    """

    return next(
        (a for a in element.iterancestors() if a.tag in _CLINICAL_STATEMENT_TAGS),
        None,
    )


def _has_uncoded_statement(locations: list[_CodeLocation]) -> bool:
    """
    True when any clinical statement among the code locations is uncoded.

    Grouping by statement keeps one statement's code locations together -- a
    result with an unknown test `<code>` but a SNOMED organism `<value>` is
    one judgeable statement, not an uncoded one beside a coded one.
    """

    # keyed by the element, not its `id` -- nothing else holds the proxy
    # `_owning_statement` returns, so lxml frees it and the next statement's
    # proxy can reuse the address; a dict key keeps it alive
    by_statement: dict[_Element | None, list[_CodeLocation]] = {}
    for location in locations:
        by_statement.setdefault(_owning_statement(location[0]), []).append(location)
    return any(_is_uncoded(group) for group in by_statement.values())


def _find_uncoded_anchors(
    section: _Element,
    match_rules: list[EntryMatchRule],
    matches: list[EntryMatch],
    namespaces: NamespaceMap,
) -> list[UncodedAnchor]:
    """
    Find the uncoded entries, and uncoded containers within entries, to keep.

    An entry whose rules prune at container level is judged per container,
    and a container is kept when **any** statement in it is uncoded -- an
    Encounter Diagnosis act holding one unmatched SNOMED diagnosis and one
    uncoded one is kept whole. Every other entry is judged whole, and is
    uncoded only when **none** of its code locations is judgeable.

    Args:
        section: The section being refined.
        match_rules: The section's entry match rules.
        matches: The section's matches; whatever they keep is not uncoded.
        namespaces: Namespace map for the rule xpaths.

    Returns:
        One anchor per uncoded entry or container, in document order.
    """

    # a match on a code detection cannot judge -- a custom code under "Other",
    # looked up by value alone -- still wins, and must not be marked uncoded
    matched = [m.matched_code_element for m in matches]
    anchors: list[UncodedAnchor] = []

    for entry in section.findall("hl7:entry", namespaces):
        found = _claimed_code_locations(entry, match_rules, namespaces)
        if not found:
            continue

        match _container_scope(entry, match_rules, namespaces):
            case None:
                # ASSUMPTION: a whole entry speaks with one voice, so a Plan of
                # Treatment order with no code but a judgeable Indication was
                # judged through the Indication and is not uncoded. if users
                # read the order on its own, this becomes the per-statement
                # check below
                if _is_uncoded(found) and not any(
                    _is_within(el, entry) for el in matched
                ):
                    anchors.append(
                        # no rule prunes containers in this entry, so the
                        # pruner's container pass skips it and any rule stands
                        # in here
                        UncodedAnchor(
                            entry=entry, retained_element=entry, rule=match_rules[0]
                        )
                    )
            case (rule, containers):
                for container in containers:
                    if any(_is_within(el, container) for el in matched):
                        continue
                    inside = [
                        location
                        for location in found
                        if _is_within(location[0], container)
                    ]
                    # ASSUMPTION: lean toward keeping. a container cannot be
                    # split, so keeping its uncoded statement keeps any
                    # unmatched judgeable sibling too. if users would rather
                    # lose the uncoded statement than see the sibling, this
                    # becomes `_is_uncoded(inside)`
                    if _has_uncoded_statement(inside):
                        anchors.append(
                            UncodedAnchor(
                                entry=entry, retained_element=container, rule=rule
                            )
                        )

    return anchors


# NOTE:
# MATCH PROVENANCE COMMENT INJECTION
# =============================================================================


def _inject_entry_match_comments(
    section: _Element,
    matches: list[EntryMatch],
    match_rules: list[EntryMatchRule],
    namespaces: NamespaceMap,
) -> None:
    """
    Insert XML comments above each surviving `<entry>` describing what drove its retention.

    Delegates comment text building to `utils.build_entry_match_comment_text`
    and insertion to `utils.insert_comment_before`.
    """

    entry_id_to_matches: dict[int, list[EntryMatch]] = {}
    for m in matches:
        eid = id(m.entry)
        if eid not in entry_id_to_matches:
            entry_id_to_matches[eid] = []
        entry_id_to_matches[eid].append(m)

    for entry in section.findall("hl7:entry", namespaces):
        entry_matches = entry_id_to_matches.get(id(entry))
        if not entry_matches:
            continue

        comment_text = build_entry_match_comment_text(entry_matches, match_rules)
        insert_comment_before(entry, comment_text)


# NOTE:
# PRUNING
# =============================================================================


def _prune_section_by_matches(
    section: _Element,
    matches: list[RetentionAnchor],
    namespaces: NamespaceMap,
) -> None:
    """
    Remove non-matching content from a section based on match results.

    `matches` may include `UncodedAnchor`s: each is retained exactly like a
    match on its `retained_element`.

    Three pruning strategies selected per matched rule:

    1. preserve_whole_entry=True — matched entry kept completely intact.
       Used for medications, immunizations, procedures, and social history
       structured entries where entryRelationship chains carry clinically
       essential context (reaction observations, performer details, etc.).

    2. prune_container_xpath set — non-matching containers within matched
       entries are removed. Used for Results and Vital Signs where each
       panel sub-observation should be independently evaluated. A rule may
       also carry prune_container_guard_xpath to exempt sibling containers
       that are shared, entry-scoped context (e.g. the Results Specimen
       Collection Procedure) from pruning.

    3. Default — unmatched entries removed, matched entries kept whole.
    """

    all_entries = section.findall("hl7:entry", namespaces)
    matched_entries = {id(m.entry) for m in matches}

    has_container_pruning = any(
        m.rule.prune_container_xpath for m in matches if not m.rule.preserve_whole_entry
    )

    if has_container_pruning:
        _prune_at_container_level(matches, all_entries, namespaces)
    else:
        for entry in all_entries:
            if id(entry) not in matched_entries:
                remove_element(entry)


def _prune_at_container_level(
    matches: list[RetentionAnchor],
    all_entries: list[_Element],
    namespaces: NamespaceMap,
) -> None:
    """
    Prune at the container level within matched entries.

    Cases:
    1. No match — remove entry entirely.
    2. Matched with preserve_whole_entry=True — keep intact, skip pruning.
    3. Matched with prune_container_xpath — remove non-matching containers,
       except containers exempted by prune_container_guard_xpath (shared,
       organizer-scoped context such as the Specimen Collection Procedure).
    4. Matched, no prune_container_xpath, preserve_whole_entry=False — keep whole.

    Invariant: a matched entry is never removed. An entry whose containers were
    all pruned away is deleted; an entry that never had containers at
    prune_container_xpath is kept, since the rule's container model simply does
    not describe it.
    """

    matched_entry_ids = {id(m.entry) for m in matches}
    matched_code_element_ids = {id(m.retained_element) for m in matches}

    entry_to_matches: dict[int, list[RetentionAnchor]] = {}
    for m in matches:
        entry_id = id(m.entry)
        if entry_id not in entry_to_matches:
            entry_to_matches[entry_id] = []
        entry_to_matches[entry_id].append(m)

    for entry in all_entries:
        entry_id = id(entry)

        if entry_id not in matched_entry_ids:
            remove_element(entry)
            continue

        entry_matches = entry_to_matches.get(entry_id, [])

        # WHOLE-ENTRY PRESERVATION:
        # if any match on this entry used preserve_whole_entry=True,
        # skip all intra-entry pruning
        if any(em.rule.preserve_whole_entry for em in entry_matches):
            continue

        prune_xpath: str | None = None
        guard_xpath: str | None = None
        for em in entry_matches:
            if em.rule.prune_container_xpath:
                prune_xpath = em.rule.prune_container_xpath
                guard_xpath = em.rule.prune_container_guard_xpath
                break

        if not prune_xpath:
            continue

        containers = cast(
            list[_Element],
            entry.xpath(prune_xpath, namespaces=namespaces),
        )
        had_containers = bool(containers)

        for container in containers:
            # a container the guard does not select is shared,
            # organizer-scoped context (e.g. the specimen collection
            # procedure) — retain it alongside any surviving sibling rather
            # than pruning it as non-matching
            if guard_xpath and not container.xpath(guard_xpath, namespaces=namespaces):
                continue

            if not _container_has_matched_descendant(
                container, matched_code_element_ids
            ):
                remove_element(container)

        # only an entry we actually pruned down to nothing is empty; an entry
        # that never had containers at this path (a Result Observation sitting
        # directly under <entry> with no organizer, or a Problems act whose
        # entryRelationship carries a non-SUBJ typeCode) still holds the match
        # that retained it. without this guard a MATCHED entry is deleted
        if had_containers:
            remaining = entry.xpath(prune_xpath, namespaces=namespaces)
            if isinstance(remaining, list) and len(remaining) == 0:
                remove_element(entry)


def _container_has_matched_descendant(
    container: _Element,
    matched_element_ids: set[int],
) -> bool:
    """
    Check if a container or any descendant is a matched code element.
    """

    if id(container) in matched_element_ids:
        return True
    for descendant in container.iter():
        if id(descendant) in matched_element_ids:
            return True
    return False
