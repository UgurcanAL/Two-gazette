# Two Gazettes: EU and Turkish law on animals used for science

Uğurcan Al's research on how Türkiye's law on laboratory animals compares with EU Directive 2010/63/EU, plus related academic work.

## Versions of the paper

| Version | Folder | What it is |
|---|---|---|
| **v.1** | `versions/v1/` | The "Two Gazettes" paper checked against the primary legal texts: web page (`Two_Gazettes_v1.html`), English PDF and Turkish PDF (`Iki_Gazete_v1_TR.pdf`). |
| **v.2** | `versions/v2/` | The journal version for *dA. Derecho Animal* (Chicago footnotes): anonymous manuscript (`Two_Gazettes_v2_manuscript-for-review.docx`) and title page with author details (`Two_Gazettes_v2_title-page.docx`). |
| **v.3** | `versions/v3/` | Revision of v.2 responding to the mock review (`reviews/v2_mock-review.md`). Built the same way as v.2. Four `[[AUTHOR: …]]` markers still need text; see `versions/v3/CHANGES.md`. |
| **v.4** | `versions/v4/` | Revision of v.3 responding to the re-review (`reviews/v3_re-review.md`), with the new §2 from the rapid literature review (`literature/v3_rapid-lit-review.md`) and the author's institution blinded. Two `[[AUTHOR: …]]` markers remain (2026 fine amounts; how the chart figures were read); see `versions/v4/CHANGES.md`. |
| **LAN v.1** | `versions/lan-v1/` | *Laboratory Animals* (Sage) Original Article made from v.4: about 4,700 counted words, Sage Vancouver references, Statements and Declarations, and a cover letter (`cover_letter.md`). One `[[AUTHOR: …]]` marker remains; see `versions/lan-v1/CHANGES.md`. |

## Other work

| Folder | What it is |
|---|---|
| `docs/cop31/` | Application text for DEÜ's COP31 "Yeşil Nesil Öncüleri" ideathon. |
| `reports/`, `research_notes/` | Research on journals that publish free of charge. |

## Rebuilding the v.2 Word files

The v.2 `.docx` files are generated from the `.txt` and `.json` sources by the `build*.cjs` scripts (Node.js with the `docx` package):

```bash
npm install docx
node versions/v2/build.cjs
node versions/v3/build.cjs
node versions/v4/build.cjs
node versions/lan-v1/build.cjs
node docs/cop31/build.cjs
```

## Academic research skills

`.claude/` holds a copy of [academic-research-skills](https://github.com/Imbad0202/academic-research-skills) v3.24.5 (CC-BY-NC-4.0, non-commercial use), installed as project skills because `/plugin` is not available in cloud sessions. Claude Code loads them automatically in sessions that include this repository: the skills `deep-research`, `academic-paper`, `academic-paper-reviewer`, `academic-pipeline` and `sr-screener`, and the `/ars-*` commands. See `.claude/skills/ARS_VENDORED.md`.
