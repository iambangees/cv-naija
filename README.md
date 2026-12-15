# CV Naija

Free CV/resume builder for Nigerian job seekers. Static site, no account,
no uploads — everything is saved only in the visitor's browser
(localStorage), with JSON export/import for backup.

**Live (after publish):** https://iambangees.github.io/cv-naija/

## Features

- Sections: personal details (+ optional photo, downscaled on-device),
  professional summary with length guidance, work experience, education,
  skills (tag input), languages, certifications, **NYSC status**
  (completed / exempted / in progress), references
  ("available on request" or listed), hobbies.
- Add / remove / reorder entries, autosave draft, multiple saved CVs
  (new, duplicate, rename, delete).
- 6 templates: **Modern** (colour sidebar), **Classic** (serif single
  column, labelled **ATS-safe**), **Minimal**, **Bold** header,
  **Duo** (two-column professional, light rail), **Creative** (dark ink
  sidebar, numbered sections). Accent colour picker + document font
  choices (Auto / Clean Sans / Classic Serif / Humanist / Elegant).
- Custom SVG icon set (`site/icons.js`, Bangees system: 24px grid, 1.8
  stroke, rounded, currentColor) — zero emoji in the UI, enforced by a
  DOM-scan browser test.
- Live A4 preview (auto-scaled on phones), completeness meter with tips,
  Print / PDF export with page-break-aware print CSS; the PDF filename
  defaults to e.g. `adaeze-okafor-cv.pdf`.
- Sample CV preloaded (fictional "Adaeze Okafor", clearly labelled SAMPLE;
  banner/tag clear once the name is edited).
- Import/export JSON backup (imports are validated/normalised; unknown
  fields and non-image photos are dropped).
- PWA: installable, works offline after first load.

## Honest limits

- Data lives in one browser on one device — clearing browser data deletes
  CVs. Export JSON to back up.
- PDF is via the browser's Print → Save as PDF (no server rendering).
- "ATS-safe" means single-column, standard headings, no photo/sidebar —
  it improves parsing odds, it can't guarantee any employer's system.

## Develop

```
site/            static site (GitHub Pages root via gh-pages subtree)
  helpers.js     pure helpers (UMD) — dates, durations, completeness, import validation
  icons.js       custom SVG icon registry (UMD)
  app.js         editor + preview rendering
test-unit.js     node test-unit.js
test-browser.js  node test-browser.js  (puppeteer + screenshots)
```

Publish pattern (same as sibling projects): Abubakar creates the empty
public repo `cv-naija`, push `main`, then
`git subtree push --prefix site origin gh-pages`, add hub entry in
bangees-hub `site/data.js` (count → 34) and bump services proof count.
