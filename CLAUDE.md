# Working on the City of Promise site

Read this before changing anything. README.md has the full tour.

## Branches and pull requests (required)

- **Never push to `main`, merge into `main`, or force push.** Grace reviews
  and merges every change. One exception: a PR that only adds or updates
  Substack artifacts (see below) can be merged by the person who made it.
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

## Substack artifacts (standalone pages for articles)

`artifacts/<slug>/index.html` holds one-off interactive pieces made for a
Substack article. Each is served at `https://cityofpromise.org/artifacts/<slug>/`
(the site's live address once it moves to cityofpromise.org; until then it's
under the current GitHub Pages address), which the article links to
(Substack can't run custom HTML/JS, so link from a still image or GIF of the
piece). To add one:

1. Pull `main` and branch, as above (e.g. `artifact-<slug>`).
2. **Ask the person what they want the link ending (`<slug>`) to be**, and
   use their choice. Only suggest one if they ask. Make it lowercase with
   dashes instead of spaces (e.g. "Reading Gains 2026" becomes
   `reading-gains-2026`) and confirm the result with them. It's the public
   URL, so don't rename it after the article is out, and pick another if the
   folder already exists. Copy `artifacts/_template/` to `artifacts/<slug>/`.
3. Put the artifact into `index.html` and fill in every `TODO` (title,
   description, link-preview tags). It must be one self-contained HTML page:
   if it came from claude.ai as a React/JSX artifact, convert it to plain HTML
   (React via a CDN `<script>` is fine). Extra files (images, data) go in the
   same folder with relative paths. Keep the "City of Promise" home link.
4. Optional but worth it: a 1200x630 `preview.png` screenshot in the folder,
   so the link shows a picture in Substack and social posts.
5. **Show the person the preview and wait for their OK.** Start `npm start`
   and give them the link, http://localhost:8080/artifacts/<slug>/, to open
   in their browser. Ask them to check it at full width and with the window
   narrowed to phone width (or on their phone), and to look at text, layout
   and anything interactive. Fix what they flag and have them look again.
   Don't go on to step 6 until they say it looks right. (In a cloud session,
   follow "Previewing changes locally" above.)
6. `npm run publish-artifacts` copies it into `docs/artifacts/`. Commit both
   folders and open a PR.
7. The person who made the artifact can merge this PR themselves (on GitHub,
   or by asking Claude to merge it) once they're happy with the preview. It's
   live a minute or two later. This only applies when the PR changes nothing
   outside `artifacts/` and `docs/artifacts/`. If it touches anything else,
   Grace merges it.

Artifacts aren't Eleventy templates (they're in `.eleventyignore`), so
`{{ }}` in their code is safe, they get no site header/footer, and they have
no Edit mode or `edits/` file. Don't add them to the nav or search index.

## Content facts to keep straight

- Staff appear on three pages: `who-we-are.html` (team grid, linking to
  `bio-*.html`), `community-schools.html` (coordinators) and
  `dreambuilders.html` (coaches). Update all that apply.
- Community Schools is a director plus two coordinators. Don't add school or
  site counts ("seven sites" etc.) without checking with Grace.
- cityofpromise.org blocks automated fetching. Ask a person for anything that
  only lives there.

## Don't

- Don't push to or merge into `main` (except merging an artifact-only PR,
  above).
- Don't edit `docs/` by hand except when copying from a build (or
  `npm run publish-artifacts`).
- Don't edit `_site/` (it is regenerated).
- Don't commit `node_modules/` or secrets.
