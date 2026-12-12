# Working on the City of Promise site

Read this before changing anything. README.md has the full tour.

## Branches and pull requests (required)

- **Never push to `main`, merge into `main`, or force push.** Grace reviews
  and merges every change.
- Start each piece of work from the latest `main` (`git pull origin main`),
  on a new branch with a short descriptive name.
- When the person is happy with the preview, push the branch and open a pull
  request to `main` describing what changed and which pages. Grace merges it.
- Pull `main` before starting: the inline editor on the live site commits to
  `main` many times a day, and a stale branch will conflict.

## Previewing changes locally

The person asking for the change previews it on their own computer:

```bash
npm install     # first time only
npm start       # same as: npx eleventy --serve
```

Then open http://localhost:8080 (Eleventy's default port; if it's taken,
the terminal prints the one it used). Pages reload automatically as files
change. Tell the person which page(s) to open, e.g.
http://localhost:8080/who-we-are.html. Stop the server with Ctrl+C.

**If you're running in the cloud** (a claude.ai project thread), localhost
on your machine is not their computer, so they can't open it. To give them a
preview, run it on their computer instead: connect to their device (folder
access or a Remote Control session), clone the repo there if it isn't
already, check out your branch, install Node.js if it's missing, and run
`npm install` and `npm start`. If that isn't possible, send screenshots of
the changed pages at desktop and mobile widths and say that's what they are.

**Don't use "Edit mode" on the local preview.** The edit toolbar saves to the
live site no matter where the page is opened, committing straight to `main`.

## How a change reaches the live site

The live site is GitHub Pages serving the `docs/` folder on `main`. `docs/`
is a hand-copied snapshot of the Eleventy build, so a source edit does nothing
live until it is copied there. Do this as the last step on the branch, after
the person has approved the preview, so the PR is ready to go live on merge:

1. Edit the source page in the repo root (e.g. `who-we-are.html`), not `docs/`.
2. Build: `npx eleventy` (writes `_site/`, which is gitignored).
3. Copy the pages you changed from `_site/` into `docs/`, plus
   `_site/search-index.json` if any text changed. Copy any new images too.
4. In each copied page, keep the `assets/edit.js?v=<number>` stamp that
   `docs/` already had. Every build makes a new stamp; that should be the only
   difference between `_site/` and `docs/` for untouched pages.
5. Commit source and `docs/` together on the branch.

## Inline edits (the gotcha that bites most)

- Staff edit text on the live site in "Edit mode". Each save writes
  `edits/<page>.json` and patches `docs/<page>.html` directly.
- **`edits/<page>.json` wins over the page's HTML.** At build time it
  overwrites the text of matching elements. If you change a sentence in the
  source HTML and that element has an entry in the edits file, the build puts
  the old text back. Change the edits file entry instead (or as well).
- The keys (`f-1`, `f-2`…) are **positional**: the build numbers every
  text element on the page in order. Adding or removing an element renumbers
  everything after it, so existing entries land on the wrong text. Before
  adding or removing elements, check that page's edits file and renumber its
  keys to match the new build.

## Content facts to keep straight

- Staff appear on three pages: `who-we-are.html` (team grid, linking to
  `bio-*.html`), `community-schools.html` (coordinators) and
  `dreambuilders.html` (coaches). Update all that apply.
- Community Schools is a director plus two coordinators. Don't add school or
  site counts ("seven sites" etc.) without checking with Grace.
- cityofpromise.org blocks automated fetching. Ask a person for anything that
  only lives there.

## Don't

- Don't push to or merge into `main`.
- Don't edit `docs/` by hand except when copying from a build.
- Don't edit `_site/` (it is regenerated).
- Don't commit `node_modules/` or secrets.
