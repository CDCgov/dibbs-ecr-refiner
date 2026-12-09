# eCR Refiner — Uncoded Data Guide

This document explains what the refiner treats as "uncoded" data, why a jurisdiction might want to keep it, and where the line sits between what refinement can and cannot judge. If an entry is kept or removed under the uncoded setting and you want to know why, or you're changing what counts as uncoded, start here.

> [!IMPORTANT]
> **The refiner can only judge what a configuration can hold.** A configuration speaks through codes, and today it can hold codes in five systems: LOINC, SNOMED CT, RxNorm, CVX and ICD-10-CM (plus custom codes filed under "Other"). An entry whose code is in none of them -- a nullFlavor, an NDC, a CPT code, a sender's local code -- is invisible to refinement. Refine removes it whatever it says, because there was nothing the configuration could have matched. The uncoded setting exists for exactly that data.

## Why keep uncoded data at all

Healthcare organizations sometimes send data that is only partly expressed: a medication whose code is `nullFlavor="UNK"` with the drug named only in the narrative, a lab order with a local code, an immunization coded only in NDC. The data science uncoded-frequency analysis (2026-08-28, updated 2026-10-30) measured how often this happens; it is not rare.

A configuration removes all of it _a priori_. That is usually right -- most PHAs will never miss it -- but the data **may** be relevant, and the refiner cannot tell. So each refined section has an `uncoded` setting:

- **Remove** (default): refinement behaves as it always has
- **Keep**: entries the configuration had no way to judge are kept alongside the matches

Keep is an opt-in safety net for careful PHAs who worry about what they might miss. It is not a way around refinement: an entry the configuration _could_ judge, and didn't match, is still removed.

## The rule

> Keep keeps what the configuration had no way to judge.

Matching always runs first, so anything a configuration matches is kept regardless of this setting. The cases below are for entries that matched nothing:

| | Primary code | Translation | Could the configuration judge it? | Under Keep |
|---|---|---|---|---|
| A | nullFlavor | none | no | kept |
| B | nullFlavor | SNOMED, not configured, where the rule reads translations | yes -- and it said no | removed |
| C | nullFlavor | NDC, CPT or local | no | kept |
| D | local | none | no | kept |
| E | local | RxNorm, not configured, where the rule reads translations | yes -- and it said no | removed |

The line is a property of the configuration, not of where a code sits in the XML. A local code is equally unjudgeable as a primary code (D) or a translation (C), so the two cannot diverge.

"Could the configuration judge it" is answered by matching itself, not by a separate opinion: a code counts only if matching would have looked it up where it sits. So B and E hold only where the section's rule reads a translation; see [Open: matching on translations](#open-matching-on-translations).

## What the refiner can and cannot judge today

"Judgeable" (`_judgeable` in `section/entry_matching.py`) means matching could have matched the code where it sits:

1. a non-empty `@code`
2. whose `@codeSystem` is in `CONFIGURABLE_CODE_SYSTEM_OIDS` (`app/services/terminology.py`) -- derived from `OID_TO_SYSTEM_KEY_MAP`, the systems the terminology data and custom codes can be stored in, so it widens automatically when that map does
3. at a location whose rule looks codes up in that system -- a rule pinned to LOINC never looks up a SNOMED code
4. carrying anything else the rule requires -- the Results organism rule reads a SNOMED `<value>` only when it has `sdtc:valueSet`

Everything else is out of reach:

- a code from the HL7 NullFlavor code system (`code="OTH" codeSystem="2.16.840.1.113883.5.1008"`) -- a nullFlavor spelled as a code
- a code with no `@codeSystem` at all
- NDC, CPT and any other standard system the terminology service does not publish
- a sender's local OID
- a standard code at a location no rule could match it: a LOINC answer code (`LA…`) in a result `<value>`, a SNOMED-coded vital sign, a SNOMED result value without `sdtc:valueSet`, a translation no rule reads

### Terms: NDC, CPT and local codes

What these mean for refinement. All three are uncoded today, because no configuration can hold them:

| Term | What it is | Where you'll see it in eCR | Why the refiner can't judge it |
|---|---|---|---|
| **NDC** (National Drug Code, `2.16.840.1.113883.6.69`) | the FDA's identifier for a specific drug product and package | Medications and Immunizations, often as the only code, or as a `<translation>` on a nullFlavor primary | TES publishes no NDC, so there's nothing to configure; RxNorm and CVX are the systems a configuration speaks for drugs and vaccines |
| **CPT** (Current Procedural Terminology, `2.16.840.1.113883.6.12`) | the AMA's procedure and encounter billing codes | Procedures and encounter codes | TES doesn't publish it -- CPT is licensed, which is one reason it's hard to carry -- so a PHA can't ask for a procedure by CPT code |
| **Local code** | a code from the sender's own internal system, under an OID the sender owns (Epic's start `1.2.840.114350`) | anywhere; lab orders and results are the common case | only the sender knows what it means, so no configuration can match it without a mapping |

Reconstruction can still label NDC and CPT codes by name (`CODE_SYSTEM_DISPLAY_NAMES`). Knowing a system's name doesn't make it something a configuration can hold.

### Known gaps: NDC, CPT and custom codes

The seam is clean in principle and blurry in practice, because the set of systems a configuration can hold is narrow and custom codes are stored loosely.

- **NDC.** Common in Medications and Immunizations, often as the only code (the analysis's Immunizations example is a nullFlavor primary with an NDC translation). The terminology data has no NDC, so these are uncoded: kept under Keep, removed under Remove. The only way to configure one is as an "Other" custom code, which matches in Medications by code alone (see below) -- a workaround, not a configured NDC.
- **CPT.** The same, for Procedures and encounter codes. A PHA cannot ask for a CPT procedure by code.
- **"Other" custom codes.** A custom code with no standard system is stored with the literal `"Other"` as its system -- a routing key, not an OID (see the note on `Coding` in `core/models/terminology.py`). It can only match in sections whose rules do not pin a code system, and it matches on the code alone, so a configured local code cannot be tied to the sender's code system that issued it.

Closing these gaps needs a better way to store custom codes: custom code systems with both a name and an OID, validated, so a jurisdiction can configure an NDC, a CPT code or a known local system explicitly. Then those codes become judgeable, `CONFIGURABLE_CODE_SYSTEM_OIDS` widens with them, and the line between "the configuration said no" and "the configuration could not say" gets sharper. Until then, every code in an unstored system lands on the uncoded side.

## How an entry is judged

Detection lives in `section/entry_matching.py` (`_find_uncoded_anchors`). Uncoded is a **structural** claim, and it **mirrors matching** rather than forming its own view: the locations matching judged the entry by were found, and none holds a judgeable code. So when matching learns to read a new location, detection follows with no change of its own.

1. **A match always wins.** Uncoded detection only decides what happens to entries matching did not keep, and an entry or container that matched is never also marked uncoded -- even when the match was on a code detection would not call judgeable (an "Other" custom code looked up by value).
2. **Found nothing means not uncoded.** An entry no rule's xpath reaches is a structure the rules don't cover (a Medications entry holding an `<act>` rather than a medication activity), not an entry without a code. Keeping those would keep everything unrecognised.
3. **The same rules claim the entry.** Structural precedence decides which rule speaks for an entry: the first rule (or group of rules describing one statement) whose locations hold any `@code` claims it, and later rules never run. Detection walks the same groups and judges only the claiming group's locations. When no group claims -- every location holds a nullFlavor -- all of them are uncoded.
4. **Translations count where matching reads them.** A rule's `translation_xpath` is a judged location; a `<translation>` no rule reads is not. In the four sections whose rules name no translation location, a translation-only code is uncoded today -- kept under Keep, even when configured -- until matching reads it (see below).
5. **Whole entries speak with one voice.** In sections whose rules keep or remove whole entries (Plan of Treatment, Procedures, Medications), an entry is uncoded only when **none** of its claimed locations is judgeable. A planned lab order whose own code is a nullFlavor is claimed by its Indication: kept if the condition is configured, removed if it isn't, under either setting. An order with a **local** code is claimed by that code instead -- the Indication rule never runs, so even a configured Indication is not read. That order is uncoded (kept under Keep), and under Remove it is removed; see [Open: a local code hides a configured Indication](#open-a-local-code-hides-a-configured-indication).
6. **Containers lean toward keeping.** In sections that prune inside an entry (Results components, Problems and Encounter Diagnosis acts), each container is judged on its own, and kept when **any** clinical statement in it is uncoded. A container cannot be split, so an Encounter Diagnosis act holding one unmatched SNOMED diagnosis and one uncoded diagnosis is kept with both.
7. **A statement's code locations stay together.** Within a container, found elements are grouped by the clinical statement that owns them. A result with an unknown test `<code>` but a SNOMED organism `<value>` is one judgeable statement, not an uncoded one.

## What Keep does to the rest of the section

- **Narrative.** Kept uncoded entries never count as matches. Under `keep_on_match`, a section whose only survivors are uncoded has its narrative removed, with the notice that says entries are preserved. Before any narrative is removed, the kept entries' `originalText` references are inlined, since the narrative is often the only description they have.
- **Reconstruction.** A kept entry with no code and no text gets a row with the placeholder "Not coded; no description provided by sender" in its naming column, rather than being dropped from the table.
- **Footnote.** The provenance table has an "Uncoded data" column: Keep or Remove where the section is included, refined and has entry match rules, and "—" otherwise.
- **Match comments.** A kept uncoded entry gets a provenance comment saying why it survived.

## Where it applies

The setting is offered only on sections refined by the entry-matching engine (`policy.uncoded_keep_supported`). Custom and narrative-only sections go through the generic engine, which has no rules to define "uncoded" against; the UI shows "Not applicable for this section" for them. A retained section stores the setting but has nothing to apply it to.

## Assumptions users could overturn

These are deliberate choices made without user feedback. Each is marked `ASSUMPTION:` (or explained) in the code next to where it lives, so changing one is local.

| Assumption | If users disagree |
|---|---|
| Local, NDC and CPT codes are uncoded | Narrow `_judgeable` to "any real code" and Keep covers only nullFlavors -- far fewer entries kept |
| A code is judged only where matching could match it | Drop the location checks from `_judgeable`; standard codes in places no rule reads (a LOINC answer in a result value) stop being kept |
| A whole entry speaks with one voice (an Indication speaks for its order) | Judge whole entries per statement too (`_has_uncoded_statement`); orders with unknown codes are kept even when their Indication is unconfigured |
| Containers lean toward keeping | Use `_is_uncoded` per container; the uncoded statement is lost when it shares a container with a judgeable one |
| Found nothing is not uncoded | Treat unrecognised entries as uncoded; Keep would keep every structure no rule describes |
## Open: matching on translations

Matching reads a translation only where a rule names a translation location. Procedures, four Plan of Treatment rules, Vital Signs and Pregnancy do not, so a **configured** code that appears only in a translation is not matched there: removed under Remove, and kept under Keep only because detection, mirroring matching, cannot judge it either. The team's position is that a configured code in a translation should be kept; that is a matching change tracked separately. Once it lands, those translations become judged, configured ones match, and unconfigured ones are removed under both settings.

## Open: a local code hides a configured Indication

In Plan of Treatment, an order's own code claims the entry before the Indication rule runs. When that code is local, matching never reads the Indication, so a lab ordered for a configured condition is removed under Remove. This predates the uncoded setting. Under Keep the order is kept as uncoded, which is the right outcome for the wrong reason. Letting the Indication rule be read past an unjudgeable claim is a matching change tracked separately.

## Reference: key files

| File | What it holds |
|---|---|
| `app/services/terminology.py` | `CONFIGURABLE_CODE_SYSTEM_OIDS` (from `dibbs_ecr.vocab`'s `OID_TO_SYSTEM_KEY_MAP`) |
| `section/entry_matching.py` | detection (`UNCODED DETECTION` block), anchors, narrative handling |
| `policy.py` | `uncoded_keep_supported`, `normalize_uncoded` |
| `narrative/footnote.py` | the "Uncoded data" column |
| `narrative/reconstruction/renderers.py` | the placeholder for a nameless kept entry |
| `tests/unit/test_service_section_uncoded.py` | a test for each case and rule above |
