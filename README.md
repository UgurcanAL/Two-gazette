# Two Gazettes: EU and Turkish law on animals used for science

Uğurcan Al's research on how Türkiye's law on laboratory animals compares with EU Directive 2010/63/EU, plus related academic work.

## Versions of the paper

| Version | Folder | What it is |
|---|---|---|
| **v.1** | `versions/v1/` | The "Two Gazettes" paper checked against the primary legal texts: web page (`Two_Gazettes_v1.html`), English PDF and Turkish PDF (`Iki_Gazete_v1_TR.pdf`). |
| **v.2** | `versions/v2/` | The journal version for *dA. Derecho Animal* (Chicago footnotes): anonymous manuscript (`Two_Gazettes_v2_manuscript-for-review.docx`) and title page with author details (`Two_Gazettes_v2_title-page.docx`). Turkish translation in `versions/v2/tr/`. |
| **final** | `versions/final/` | `Two_Gazettes_final.docx`, the version supplied by the author in December 2026. |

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
node versions/v2/tr/build_tr.cjs
node docs/cop31/build.cjs
```
