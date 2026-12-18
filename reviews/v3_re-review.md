[LEGACY-NO-CONTRACT]

# Verification Review Report: v3 against the v2 mock review

Manuscript verified: `versions/v3/manuscript.txt`, with the tables, bibliography and abstracts from `versions/v3/build.cjs` and `versions/v3/titlepage.json`.
Compared with: `versions/v2/` (the original) and the roadmap in `reviews/v2_mock-review.md`.

## Judge Record

- **Verification judge:** the same model and session that wrote the round-1 review **and the v3 revision**. This is self-verification, the weakest form: the judge is checking its own edits.
- **Round-1 panel provenance:** no `review-panel-provenance/1.0` artifact exists. Status: invalid, all axes unknown.
- **Blind cross-model pass:** not_configured.
- **Pre-committed criteria:** none (legacy, no contract). The acceptance criteria below were written from the round-1 roadmap, but not blind to the revision: the judge already knew what v3 changed. One round-1 criterion turned out to rest on superseded law; see the dissent under RM-03.
- **Prompt/rubric surfaces:** `references/re_review_mode_protocol.md`: the verdict vocabulary, Dissent Records, Decision Derivation G0–G2 and B1–B6, and New-Issue Attribution.
- **Reviewer configuration:** `round1_cards_reused`.
- **Routing:** `[ROUTING-DEGRADED: unmapped labels — single judge applied all seats' criteria]`.
- **Apply-report chain:** `not_run_no_reports`. Change surface: a sentence-level comparison of v2 with v3 (69 new or changed sentences, each checked) and the v3 build script.
- **Evidence seen by the judge:**
  - v2 and v3 manuscripts, the v3 build script and title page, the round-1 roadmap, and `versions/v3/CHANGES.md`. `CHANGES.md` was used as an index to locations only.
  - Primary sources checked:
    - Directive 2010/63/EU in its **original 2010 text** (via the Publications Office), read together with **Article 6 of Regulation (EU) 2019/1010**, which amends arts. 43, 54 and 57. No consolidated text was reachable.
    - RD 53/2013 (BOE consolidated text).
    - Crossref records for Falkner and Treib (2008) and Bovens (2007).
    - The Council of the EU page on Türkiye.
- **Why legacy mode:** the three-gate contract needs a hash-bound input manifest, an author-adjudication sidecar and a revision-evidence bundle. None exist here. Under the contract that is a G0 abort (`manifest_incomplete`), so the legacy single-pass path was used and is labelled as such.

This verification round ran on the same model family that drove the revisions; over-optimization to this judge's latent biases is possible (Ren et al. 2026, arXiv:2607.13104 §8.1.2).

## Decision

**DEFERRED: user_review_required.** One pending item: the RM-03 dissent below needs your approval (G2(a): a dissent on a required item, with no cross-model judge to adjudicate it).

If you approve the corrected criterion, the mechanical decision is **Major Revision** (rule B3). The decision does not change if you uphold the original criterion instead (see the Decision Rationale).

## Dissent requiring your decision

**D-1 on RM-03. Reason: `criterion_error`.**

The round-1 criterion asked for "arts. 43(3) and 54(2) presented as transposable". It quoted art. 43(3) as "Member States shall publish the non-technical project summaries of authorised projects". That is the **2010 wording**, which Regulation (EU) 2019/1010 replaced:

- **Art. 43(3), from 1 January 2021:** "Member States shall submit for publication the non-technical project summaries, at the latest within six months of authorisation, and any updates thereto, by electronic transfer to the Commission". The Commission keeps the database (new art. 43(4)).
- **Art. 54(1), as amended:** Member States send implementation information "in particular of … Articles 26, 28, 34, 38, 39, 43 and 46" every five years, and "shall submit and publish that data".
- **Art. 54(2):** still requires Member States to "collect and make publicly available, on an annual basis, statistical information".
- **Art. 57** (Commission reports) is deleted.

**Replacement criterion proposed.** Each transparency-related divergence must:
- state the Directive's current obligations as amended by Regulation 2019/1010;
- name the national equivalent a non-member could adopt: for project summaries, national publication, which is what art. 43(3) required until 2020; for statistics, art. 54(2) itself; for inspection information, publication of the art. 54(1) implementation data;
- avoid describing as "unchanged" or "not required" any duty the amendment altered.

The error began in the round-1 review (letter item 3 and R2-W1) and was carried into v3. The round-1 report now carries an erratum.

## Revision Response Checklist

### must_fix: required revisions

| Ref | Round-1 comment | Response status | Location | Verified? | Quality assessment |
|---|---|---|---|---|---|
| RM-01 | Restate the central claim; reconcile "largely adequate" with the practice studies | PARTIALLY_ADDRESSED (residual: should_fix) | Abstract, §1, §7, §8 | PARTIAL | The abstract, §1 thesis, §7 and §8 now carry the narrower claim, and §8 says the evidence "qualif[ies] this article's own conclusion". But two new §7 sentences restate the broad claim: "whether a regime can be placed in that typology at all depends on legal duties to publish" and "an outside observer cannot tell a dead letter from a living one". The §8 studies show that outside observers can, at a cost. Fix: "from the public record" in both. |
| RM-02 | Give the divergences a stated rule for what counts | PARTIALLY_ADDRESSED (residual: should_fix) | §1, §3.3, §8, Table 2 | PARTIAL | The rule is defined, drift is reclassified with reasons, and the aquatic row is cleaned up. The definition is ambiguous: it says EU-only obligations "are not counted as divergences; Türkiye is measured instead against the national equivalent", yet severe pain, which rests on one, is counted. Say that a divergence is counted where Turkish law lacks the national equivalent. |
| RM-03 | Separate membership-dependent obligations from transposable ones | PARTIALLY_ADDRESSED (residual: must_fix). *Under the replacement criterion; pending D-1.* | §4, §6.1, §6.3, §7, Table 2 | PARTIAL | **Done well:** the separation itself, and the severe-pain comparison with a national equivalent (§4). **Wrong in law:** (1) §6.3 says a non-member "could adopt unchanged" a Directive duty "to publish the non-technical summaries"; since 2021 that duty is submission to the Commission (art. 43(3)), so the national equivalent is the pre-2021 form. (2) Table 2 says "Member States publish project summaries … (arts. 43(3) …); since 2019 through an EU database"; the database applies from 2021, and Member States submit rather than publish. (3) §6.1 says "the Directive does not itself require Member States to publish the results of inspections"; amended art. 54(1) requires them to submit **and publish** five-yearly implementation data, including on art. 34. v2's wording on this point was closer to right. Point (3) also means the inspection-transparency gap is partly a divergence in the paper's own sense: publishing art. 54(1) data is something a non-member can do. |
| RM-04 | Compare independence with a Member State | FULLY_ADDRESSED | §3.3 | YES | The procedure matches RD 53/2013 arts. 33(1), 34 and 43(1)–(2); art. 59(1) is quoted correctly. One wording error introduced (NEW-1). |
| RM-05 | Anchor "observability" in existing scholarship | FULLY_ADDRESSED | §7 | YES | Citation details checked on Crossref; the "world of dead letters" is characterised accurately. The overclaim in the closing sentences is assessed under RM-01. |
| RM-06 | Explain source selection, archiving and chart reading | PARTIALLY_ADDRESSED (residual: must_fix) | §1, §6.3 | PARTIAL | Placeholders only: three `[[AUTHOR: …]]` markers. The content can come only from the author. |
| RM-07 | Meet the 8,000–12,000-word article range | CANNOT_VERIFY | Whole | CANNOT_VERIFY | Main text 7,824 words, or 9,855 with notes. The guidelines don't say whether notes count. Fail-closed. |
| RM-08 | Current fine amounts; a benchmark for deterrence | PARTIALLY_ADDRESSED (residual: must_fix) | §6.2, §7 | PARTIAL | The benchmark is done: the claim is measured against art. 60, and the accreditation comparison is marked untested. The amounts are still a placeholder, so "modest" rests on unchecked figures. |
| RM-09 | Costs to animals and the public | FULLY_ADDRESSED | §7 | YES | New paragraph, which correctly credits the citizen and NGO members on committees. Two minor inaccuracies (NEW-4, NEW-8). |

### should_fix: suggested revisions

| Ref | Round-1 comment | Response status | Notes |
|---|---|---|---|
| RS-01 | Levels-of-law comparison | FULLY_ADDRESSED | Replaced by a point internal to Turkish law |
| RS-02 | Switzerland and UK are not Member States | FULLY_ADDRESSED | "among the European countries studied" |
| RS-03 | Sources for the opening claims in §1 | FULLY_ADDRESSED | The quotation matches the Council page; the causal claim is now an untested premise |
| RS-04 | Inspection period against the cited report | NOT_ADDRESSED | Listed as an author check in `CHANGES.md` |
| RS-05 | Overstated share of fish | FULLY_ADDRESSED | 85% recomputed: (249,213 − 45,894) ÷ (451,914 − 213,366) |
| RS-06 | FELASA defined twice; TÜBİTAK not spelled out | FULLY_ADDRESSED | Acronym check re-run: FELASA no longer flagged. "TAK" is a false positive from the dotted İ. |
| RS-07 | Cues that could identify the author | NOT_ADDRESSED | The author's decision; recorded |
| RS-08 | Method in the abstract | FULLY_ADDRESSED | 289 / 287 characters (limit 300) |
| RS-09 | Table order and in-text reference | FULLY_ADDRESSED | Confirmed in the built Word file |
| RS-10 | Scope of art. 23; the doctorate exemption | FULLY_ADDRESSED | Matches art. 23(2)–(3) |

`should_fix_addressed_rate` = 8 / 10 = **80%**, which meets the threshold.

## New Issues (discovered during revision)

Found by checking each of the 69 new or changed sentences. Issues that belong to a roadmap item (the three legal errors under RM-03, and the overclaim under RM-01) are recorded there, not repeated here.

| # | Attribution | Severity | Location | Description and fix |
|---|---|---|---|---|
| NEW-1 | regression | minor | §3.3 | "an accredited body" mistranslates *órgano habilitado*. In RD 53/2013, accreditation (UNE-EN ISO/IEC 17020) applies only to bodies with official control functions (art. 43(3)); bodies that evaluate projects are designated under art. 43(4). Use "an authorised body (*órgano habilitado*)". |
| NEW-2 | regression | minor | §8 | Law No. 4982 (Right to Information Law) is named in the text, with no footnote or bibliography entry |
| NEW-3 | previously_missed | minor | §4; Table 2, severe-pain row | "any notification to a national authority" (and Table 2's new "no notification to the Ministry") should be squared with local committees' general duty to report to HADMEK (Ethics Committee Regulation art. 9(1)(g), cited in §6.3). If that duty doesn't cover severe-pain authorisations when they are made, say the gap is the lack of a specific notification at the time of the decision. |
| NEW-4 | regression | minor | §7, stakeholder paragraph | "The Directive's publication duties serve that wider audience" is asserted without support. Cite a source or soften. |
| NEW-5 | regression | minor | §1, definition of divergence | "Law No. 5199 and the regulations made under it": §2.2 says the Welfare Regulation rests on Laws No. 5996, 5199 and 5977. Use "Law No. 5199 and the regulations that implement the Directive". |
| NEW-6 | regression | minor | §1, thesis | "Inspection counts … are not published" conflicts with §6.1, which reports HADMEK's published counts (33 inspections, 2008–2015). Use "counts of ministerial inspections". |
| NEW-7 | regression | minor | §7, first sentence | Ungrammatical after the edit: "the Turkish texts transpose Directive 2010/63/EU closely, not only of its substantive standards but also of …". Use "transpose closely not only its substantive standards but also much of its institutional machinery". |
| NEW-8 | regression | minor | §7, stakeholder paragraph | "a citizen and a member of a non-governmental organisation a seat on every local committee" holds for HADYEK. For the aquatic committees (SOCYEK), §3.3 describes only an NGO member as a required independent member. Similarly, the weakest inspection rules apply to all aquatic vertebrates and cephalopods, not only fish. Use "every local committee under the Ethics Committee Regulation" and "to aquatic animals, of which fish are the largest group used". |

Under the protocol, NEW-3 (previously missed) cannot move the decision. The minor regressions would, on their own, floor the decision at Minor (B5).

## Decision Rationale

- **G0, G1:** not applicable in legacy mode, and no silent verdict changes. This report revises an earlier version of itself, and every verdict that changed is explained under RM-01 and RM-03.
- **G2(a) fires.** D-1 is a dissent on a must_fix item, and no cross-model judge exists, so the decision defers to the user.
- **Mechanical decision once D-1 is resolved:**
  - **B1 and B2 do not fire:** no must_fix is MADE_WORSE, and none is NOT_ADDRESSED.
  - **B3 fires:** RM-07 is CANNOT_VERIFY.
  - **B4 also fires:** RM-03, RM-06 and RM-08 have must_fix residuals.
  - **Result:** Major Revision.
  - **If you uphold the original RM-03 criterion,** RM-03 becomes FULLY_ADDRESSED, but B3 and B4 still fire through RM-06, RM-07 and RM-08. The decision is the same.

**Path to Accept:**

1. **To reach Minor Revision (B5):**
   - Fill the four author markers.
   - Get the editors' word-count rule.
   - Correct the three RM-03 statements against the amended arts. 43(3) and 54(1). This is about four sentences and one table cell.
2. **To reach Accept (B6):** also fix the RM-01 and RM-02 phrasing and NEW-1, 2 and 4–8 (about eight sentences), and check RS-04 or record it as a limitation.

**Overall:** compared with v2, the substantive weaknesses the panel found are resolved in structure. The RM-03 problems are errors of legal detail, not of argument, and correcting them makes the transparency finding stronger. On inspection data, Türkiye lacks a publication duty that Member States now have under art. 54(1) and that a non-member could copy.

## Residual Issues

1. **RM-03:** restate the §6.1 inspection sentence, the §6.3 "adopt unchanged" sentence and the Table 2 transparency cell against the Directive as amended by Regulation 2019/1010. Cite the amending regulation where the current wording matters.
2. **RM-06, RM-07, RM-08:** author inputs (see `versions/v3/CHANGES.md`).
3. **RM-01:** add "from the public record" to the two closing sentences of the §7 observability paragraph.
4. **RM-02:** say that for EU-only obligations, a divergence is counted where Turkish law lacks the national equivalent.
5. **NEW-1 to NEW-8:** as listed.
6. **RS-04:** check, or record as a limitation.
7. **RS-07:** an acknowledged choice if left unchanged.

## Limits of this verification

- **Same judge for review, revision and verification.** The RM-03 error shows the cost. It passed through all three steps because each relied on the same source, which returned the 2010 text of the Directive under a label I took for the current one. Treat FULLY_ADDRESSED verdicts as provisional until someone independent has read v3.
- **Directive checked without a consolidated text.** The current Directive was reconstructed from the 2010 text plus Regulation 2019/1010, art. 6. Later amendments to the articles relied on were not ruled out. Delegated Directive 2024/1262, which the paper cites, amends annexes, not these articles. A check against the consolidated text on EUR-Lex is recommended.
- **Turkish sources not rechecked** against the originals (relevant to NEW-3, NEW-5 and NEW-8). Sources dated 2025–2026 remain unverified.
- **Contract checker not run.** `check_re_review_synthesis.py` could not run without the contract artifacts.
