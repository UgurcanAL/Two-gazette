# Two Gazettes: EU and Turkish law on animals used for science

Uğurcan Al's research on how Türkiye's law on laboratory animals compares with EU Directive 2010/63/EU, plus related academic work.

## Contents

| Folder | What it is |
|---|---|
| `docs/two-gazettes/` | The original "Two Gazettes" paper: web page (`two-gazettes.html`), English PDF and Turkish PDF (`iki-gazete.pdf`). |
| `docs/two-gazettes/derecho-animal/` | The journal version for *dA. Derecho Animal*. Upload `1-UPLOAD-manuscript-for-review.docx` (anonymous article) and `2-UPLOAD-title-page-portadilla.docx` (title page with author details). |
| `docs/two-gazettes/derecho-animal/tr/` | Turkish translation of the journal version (Word and PDF). |
| `docs/cop31/` | Application text for DEÜ's COP31 "Yeşil Nesil Öncüleri" ideathon. |
| `reports/`, `research_notes/` | Research on journals that publish free of charge. |

## Rebuilding the Word files

The `.docx` files are generated from the `.txt` and `.json` sources by the `build*.cjs` scripts (Node.js with the `docx` package):

```bash
npm install docx
node docs/two-gazettes/derecho-animal/build.cjs
node docs/two-gazettes/derecho-animal/tr/build_tr.cjs
node docs/cop31/build.cjs
```
