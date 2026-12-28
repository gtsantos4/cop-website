# City of Promise Website

Static site for City of Promise (Charlottesville, VA). Plain HTML/CSS built
with [Eleventy](https://www.11ty.dev/), published from the `docs/` folder on
GitHub Pages. Staff can also edit text directly on the live site (see
[Inline editing](#inline-editing)).

Working on this with Claude? Read [CLAUDE.md](CLAUDE.md) first.

## Quick start

```bash
npm install         # one-time
npm start           # local dev server at http://localhost:8080 (live reload)
npm run build       # build to ./_site/
npm run clean       # delete ./_site/
```

To preview: run `npm start`, open http://localhost:8080 (or the port the
terminal prints), and browse to the page you changed. Don't click "Edit mode"
on the local preview: it saves to the live site.

Always pull `main` before starting. Inline edits from the live site commit to
`main` throughout the day.

## Making changes

Work on a branch and open a pull request to `main`; Grace reviews and merges.
Don't push directly to `main`.

## Publishing

GitHub Pages serves `docs/` on `main`. `docs/` is a hand-copied snapshot of
the build, so editing a source page changes nothing live until you:

1. `npx eleventy`
2. Copy the changed pages from `_site/` into `docs/`, plus
   `_site/search-index.json` if any text changed, plus any new images.
3. Keep the `assets/edit.js?v=<number>` stamp that each `docs/` page already
   has (the build makes a new one each time).
4. Commit the source change and the `docs/` copy together on your branch.
   They go live when the pull request is merged.

`docs/.nojekyll` must stay so Pages serves files as-is.

## Project structure

```
.
├── _includes/          # base.njk (page wrapper), header.njk (nav), footer.njk
├── _data/build.js      # build stamp used to cache-bust assets/edit.js
├── assets/             # site.css, edit.js, search.js, logos, report covers
├── cop-photos/         # program/event photos, partner logos/, team headshots/
├── colors_and_type.css # design tokens (colors, fonts, type scale)
├── edits/              # saved inline edits, one JSON file per page
├── edit-worker/        # Cloudflare Worker that saves inline edits (own README)
├── search-index.njk    # builds /search-index.json for site search
├── *.html              # source pages (see list below)
├── constellation.html  # standalone interactive, iframed on Our Approach
├── artifacts/          # standalone pages for Substack articles (see below)
├── scripts/            # publish-artifacts.js (npm run publish-artifacts)
├── *-Wireframes.html   # old design references, not part of the site
├── docs/               # PUBLISHED SITE: copy of the build, served by Pages
└── _site/              # build output, gitignored, never edit
```

### Pages

| Area | Files |
|---|---|
| Home | `index.html` |
| What We Do | `what-we-do.html`, `community-schools.html`, `dreambuilders.html`, `family-engagement.html` |
| Our Approach | `our-approach.html` (+ `constellation.html`) |
| Who We Are | `who-we-are.html`, `bio-*.html` (one per staff member) |
| Access Services | `access-services.html` |
| Get Involved | `get-involved.html` (donate), `volunteer.html`, `nap.html` |
| Published Work | `published-work.html`, `ar2024.html`, `ar2025.html`, `summit-report.html`, `econ-ed-full.html`, `econ-ed-short.html` |
| Contact | `contact.html` |

Staff appear on `who-we-are.html`, `community-schools.html` and
`dreambuilders.html`; update every page that applies.

## Editing a page

Each page starts with frontmatter, then page-specific `<style>`, then sections:

```html
---
layout: base.njk
title: "City of Promise — What We Do"
activePage: what-we-do        # which nav link gets the gold underline
permalink: /what-we-do.html   # output URL (needed so Eleventy doesn't make /what-we-do/)
editPage: what-we-do.html     # turns on inline editing for this page
---
```

`activePage` is one of: `home`, `what-we-do`, `our-approach`, `who-we-are`,
`access-services`, `get-involved`, `published-work`, `contact`. Sub-pages use
their section's value (bio pages use `who-we-are`).

The header and footer come from `_includes/base.njk`. Don't add them to pages.

Before changing text in the HTML, check `edits/<page>.json`: a saved inline
edit for that element overrides the HTML (see below).

## Inline editing

Every page with `editPage` frontmatter gets an Edit mode toolbar. Clicking it
asks for the edit password (once per tab). Edits save through the Cloudflare
Worker in `edit-worker/`, which commits to `main`:

- `edits/<page>.json` stores the text, keyed by field id (`f-1`, `f-2`…).
  The build applies these over the page's HTML, so they survive rebuilds.
- `docs/<page>.html` is patched in place so the change shows up live right away.

Field ids are assigned at build time by position (see `.eleventy.js`), so
adding or removing an element renumbers every field after it on that page.
When you change a page's structure, rebuild and fix up the keys in its edits
file so saved text still lands on the right element.

## Search

`search-index.njk` builds `/search-index.json` from every page's text;
`assets/search.js` powers the search box in the header. Copy the new
`search-index.json` into `docs/` whenever page text changes.

## Nav, footer, design tokens

- Nav: `_includes/header.njk`. Footer: `_includes/footer.njk`. One file each,
  applies everywhere.
- Colors/fonts: `colors_and_type.css` custom properties (`--color-navy`,
  `--font-display`…). Use `var(--token)` instead of hex codes.
- Fonts: Inter + Fraunces from Google Fonts (`<link>` in base.njk).

## Substack artifacts

One-off interactive pieces for Substack articles live in
`artifacts/<slug>/index.html` and are served at `/artifacts/<slug>/`. Start
from `artifacts/_template/`, preview at http://localhost:8080/artifacts/<slug>/,
then run `npm run publish-artifacts` to copy them into `docs/artifacts/`.
Whoever makes the artifact picks the link ending and can merge their own
artifact-only PR.
Full steps are in CLAUDE.md. The easiest way: ask Claude "Add this artifact
to the site for my Substack post about X" and attach or paste it.

## Quirks

- `constellation.html` is a full standalone document with its own JS. It's in
  `.eleventyignore` and passed through verbatim.
- Speculation Rules in base.njk prerender pages on hover in Chrome/Edge so
  clicks feel instant; Safari/Firefox navigate normally.
