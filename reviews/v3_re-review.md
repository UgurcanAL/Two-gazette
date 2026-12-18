[LEGACY-NO-CONTRACT]

# Verification Review Report: v3 against the v2 mock review

Manuscript verified: `versions/v3/manuscript.txt`, with the tables, bibliography and abstracts from `versions/v3/build.cjs` and `versions/v3/titlepage.json`.
Compared with: `versions/v2/` (the original) and the roadmap in `reviews/v2_mock-review.md`.

## Judge Record

- **Verification judge:** the same model and session that wrote the round-1 review **and the v3 revision**. This is self-verification, the weakest form: the judge is checking its own edits.
- **Round-1 panel provenance:** no `review-panel-provenance/1.0` artifact exists. Status: invalid, all axes unknown.
- **Blind cross-model pass:** not_configured.
- **Pre-committed criteria:** none (legacy, no contract). The acceptance criteria below were written from the round-1 roadmap, but not blind to the revision: the judge already knew what v3 changed.
- **Prompt/rubric surfaces:** `references/re_review_mode_protocol.md`: the verdict vocabulary, Decision Derivation steps B1–B6, and New-Issue Attribution.
- **Reviewer configuration:** `round1_cards_reused`. These are the five round-1 seats; same target journal.
- **Routing:** `[ROUTING-DEGRADED: unmapped labels — single judge applied all seats' criteria]`.
- **Apply-report chain:** `not_run_no_reports`. The only change record is the git diff and `versions/v3/CHANGES.md`.
- **Evidence seen by the judge:** v2 and v3 manuscripts, the v3 build script and title page, the round-1 roadmap, and `CHANGES.md`. `CHANGES.md` was read as an index to locations, not as evidence that an item was addressed. The judge also checked against outside sources: the Directive (EUR-Lex), RD 53/2013 (BOE), Crossref records, and the Council of the EU page.
- **Why legacy mode:** the three-gate contract needs a hash-bound input manifest, an author-adjudication sidecar and a revision-evidence bundle. This project has none of these. Under the contract that is a G0 abort (`manifest_incomplete`), so the single-pass legacy path was used and is labelled as such.

This verification round ran on the same model family that drove the revisions; over-optimization to this judge's latent biases is possible (Ren et al. 2026, arXiv:2607.13104 §8.1.2).

## Decision

**Major Revision.** Rules B3 and B4 fired. Every remaining required item is blocked only on information the author has to supply; no substantive analytical work remains. See the Decision Rationale.

## Revision Response Checklist

### must_fix: required revisions

| Ref | Round-1 comment | Acceptance criterion | Response status | Location | Verified? | Quality assessment |
|---|---|---|---|---|---|---|
| RM-01 | Restate the central claim; reconcile "largely adequate" with the practice studies | The narrower claim (the state's own record) is stated consistently in the abstract, §1, §7 and §8, and adequacy is explicitly squared with the §8 evidence | PARTIALLY_ADDRESSED (residual: should_fix) | Abstract, §1, §7, §8 | PARTIAL | The abstract, §1 thesis, §7 and §8 now carry the narrower claim, and §8 says the evidence "qualif[ies] this article's own conclusion". **But the new §7 sentence "an outside observer cannot tell a dead letter from a living one" restates the broad claim** that the same paragraph has just qualified: the §8 studies are outside observers who did tell. The fix is one phrase ("from the public record"). |
| RM-02 | Give the divergences a stated rule for what counts | A stated rule; rulebook drift's status explained; the aquatic row no longer duplicates independence | PARTIALLY_ADDRESSED (residual: should_fix) | §1, §3.3, §8, Table 2 | PARTIAL | The rule is defined, drift is reclassified with reasons, and the aquatic row is cleaned up. **The definition is ambiguous on one point.** It says EU-only obligations "are not counted as divergences; Türkiye is measured instead against the national equivalent". The severe-pain item, which rests on such an obligation, is still counted as divergence two. Say that a divergence is counted where Turkish law lacks the national equivalent. |
| RM-03 | Separate membership-dependent obligations from transposable ones | Each relevant divergence says which kind it rests on; arts. 43(3) and 54(2) presented as transposable | FULLY_ADDRESSED | §4, §6.1, §6.3, §7, Table 2 | YES | Article references checked against the Directive text: 35, 43(3), 54(1)–(2), 55(3)–(4). The transparency finding is now stronger. |
| RM-04 | Compare independence with a Member State | A verified Member State model placed against the Turkish design | FULLY_ADDRESSED | §3.3 | YES | The Spanish procedure matches RD 53/2013 arts. 33(1), 34 and 43(1)–(2), and the last sentence of art. 59(1) is quoted correctly. One wording error was introduced (NEW-1). |
| RM-05 | Anchor "observability" in existing scholarship | Lineage cited correctly; the added contribution stated | FULLY_ADDRESSED | §7 | YES | Falkner and Treib (2008) and Bovens (2007) are cited with Crossref-checked details and characterised accurately. The overclaim in the closing sentence is assessed under RM-01, not counted twice. |
| RM-06 | Explain source selection, archiving and chart reading | The selection rule, archive location and chart-reading method are stated | PARTIALLY_ADDRESSED (residual: must_fix) | §1, §6.3 | PARTIAL | Placeholders only: three `[[AUTHOR: …]]` markers. The content can come only from the author. |
| RM-07 | Meet the 8,000–12,000-word article range | The manuscript falls within the range on the journal's counting rule | CANNOT_VERIFY | Whole | CANNOT_VERIFY | Main text 7,824 words, or 9,855 with notes. Whether it passes depends on whether *dA* counts notes, which its guidelines do not say. Fail-closed. |
| RM-08 | Current fine amounts; a benchmark for deterrence | 2026 amounts given or "small" withdrawn; the deterrence claim tied to a stated benchmark | PARTIALLY_ADDRESSED (residual: must_fix) | §6.2, §7 | PARTIAL | The benchmark part is done well: the claim is now measured against art. 60, and the accreditation comparison is marked as untested. The amounts are still a placeholder, and "modest" still rests on unchecked figures. |
| RM-09 | Costs to animals and the public | The text says who bears the costs of the divergences beyond sponsors and accession | FULLY_ADDRESSED | §7 | YES | New paragraph. It correctly notes that citizens and NGO members do sit on committees, which corrects the round-1 review's own slip. One sentence is unsupported (NEW-4). |

### should_fix: suggested revisions

| Ref | Round-1 comment | Response status | Notes |
|---|---|---|---|
| RS-01 | Levels-of-law comparison in §4 | FULLY_ADDRESSED | Replaced by a claim internal to Turkish law ("a later regulation cannot narrow it") |
| RS-02 | Switzerland and UK are not Member States | FULLY_ADDRESSED | "among the European countries studied" |
| RS-03 | Sources for the opening claims in §1 | FULLY_ADDRESSED | Council source; the quotation matches the Council page. The causal claim is stated as an untested premise. |
| RS-04 | Inspection period against the cited report | NOT_ADDRESSED | Listed as an author check in `CHANGES.md`; no change in the manuscript |
| RS-05 | Overstated share of fish | FULLY_ADDRESSED | 85 per cent recomputed from Table 1: (249,213 − 45,894) ÷ (451,914 − 213,366) |
| RS-06 | FELASA defined twice; TÜBİTAK not spelled out | FULLY_ADDRESSED | Acronym check re-run: FELASA no longer flagged. The remaining "TAK" row is a false positive caused by the Turkish dotted İ in TÜBİTAK. |
| RS-07 | Cues that could identify the author | NOT_ADDRESSED | Left for the author to decide. Recorded; this does not count toward the rate. |
| RS-08 | Method in the abstract | FULLY_ADDRESSED | 289 (EN) and 287 (ES) characters; limit 300 |
| RS-09 | Table order and in-text reference | FULLY_ADDRESSED | The Word file shows Table 1 (statistics) before Table 2 (divergences); both are referenced in the text |
| RS-10 | Scope of art. 23; the doctorate exemption | FULLY_ADDRESSED | Matches art. 23(2)–(3) as checked against the Directive |

`should_fix_addressed_rate` = 8 / 10 = **80%**, which meets the 80% threshold.

## New Issues (discovered during revision)

| # | Attribution | Severity | Location | Description |
|---|---|---|---|---|
| NEW-1 | regression | minor | §3.3, Spanish comparison | "an accredited body" translates *órgano habilitado* inaccurately. In RD 53/2013, accreditation (UNE-EN ISO/IEC 17020) is required only of bodies with official control functions (art. 43(3)). Bodies that evaluate projects are designated under art. 43(4). Use "an authorised body (*órgano habilitado*)". The same slip is in the round-1 review. |
| NEW-2 | regression | minor | §8 | The Right to Information Law (Law No. 4982) is named in the text but has no footnote and no bibliography entry, unlike the other Turkish statutes cited |
| NEW-3 | previously_missed | minor | §4; Table 2, severe-pain row | The statement that the Turkish texts lack "any notification to a national authority", and Table 2's new "no notification to the Ministry", need squaring with local committees' general duty to report to HADMEK, which §6.3 cites (Ethics Committee Regulation art. 9(1)(g)). If that duty does not cover severe-pain authorisations at the time they are made, say so: the gap is the lack of a specific notification when the decision is taken, not of all reporting. Present in v2 as well; round 1 missed it. |
| NEW-4 | regression | minor | §7, stakeholder paragraph | "The Directive's publication duties serve that wider audience" is asserted without support. Cite the Directive's own statement of purpose for transparency, if there is one, or soften to "are addressed to that wider audience". |

Under the protocol, NEW-3 (previously missed) cannot move the decision. NEW-1, NEW-2 and NEW-4 are minor regressions, which floor the decision at Minor; here they are superseded by the Major rules below.

## Decision Rationale

- **B3 fires:** RM-07 is CANNOT_VERIFY on a must_fix item.
- **B4 fires:** RM-06 and RM-08 are PARTIALLY_ADDRESSED with must_fix residuals.
- **B1 and B2 do not fire:** no must_fix is MADE_WORSE, and only one of nine (11%) is in {NOT_ADDRESSED, MADE_WORSE}.

So the decision is **Major Revision**, but for a narrow reason: the three blocking items need facts only the author holds. These are the selection rule, the archive, the chart-reading method, the 2026 fine amounts, and how the journal counts words.

**What happens next:**

- **Once the four `[[AUTHOR: …]]` markers are filled and the editors confirm the word count,** RM-06, RM-07 and RM-08 can close. The remaining items are the RM-01 and RM-02 should_fix residuals and the minor regressions, so the decision becomes **Minor Revision** (rule B5).
- **Fixing those as well** (about six sentences: NEW-1, NEW-2, NEW-4, the RM-01 phrase and the RM-02 definition) would leave the paper at **Accept** under B6, with RS-04 checked or recorded as a limitation.

Compared with v2, the substantive weaknesses the panel identified are resolved. These were the overbroad claim, the unstable count, the conflation of membership-dependent obligations, the missing comparator, the missing lineage, and the silence on the animals. Each was resolved with claims checked against the primary texts. v3 is a materially stronger paper.

## Residual Issues

1. RM-06, RM-07, RM-08: author inputs (see `versions/v3/CHANGES.md`).
2. RM-01: change the §7 closing sentence to "an outside observer relying on the public record cannot tell a dead letter from a living one".
3. RM-02: in the definition, say that for EU-only obligations a divergence is counted where Turkish law lacks the national equivalent.
4. NEW-1 to NEW-4 as above.
5. RS-04: check the inspection period, or record it as a limitation.
6. RS-07: the author's decision on anonymity cues. If left unchanged, it is an acknowledged choice, not a defect.

## Limits of this verification

- **Same judge, revision and review.** No independent or cross-model check was possible. Treat FULLY_ADDRESSED verdicts as provisional until a human reader or a second model has confirmed them.
- **Turkish sources not rechecked.** The Turkish instruments were not checked against the originals in this round, which is relevant to NEW-3. Sources dated 2025–2026 remain unverified, as in round 1.
- **Contract checker not run.** `check_re_review_synthesis.py` could not run without the contract artifacts.
