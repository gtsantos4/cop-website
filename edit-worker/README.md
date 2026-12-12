# cop-edit-worker

Cloudflare Worker that powers inline content editing on the published CoP site.

## How it fits

```
staff in browser →  POST /save  →  Cloudflare Worker  →  GitHub Contents API
                                                                ↓
                                                         commit to source + docs/
                                                                ↓
                                                        GitHub Pages redeploys
                                                                ↓
                                                          live site updates
```

## Setup (one-time)

1. **Install wrangler:**
   ```sh
   cd edit-worker
   npm install
   ```

2. **Log in to Cloudflare:**
   ```sh
   npx wrangler login
   ```
   Browser opens for auth. Approve.

3. **Create a GitHub fine-grained PAT:**
   - https://github.com/settings/personal-access-tokens/new
   - Resource owner: `gtsantos4`
   - Repository access: only `cop-website`
   - Permissions → Repository → **Contents: Read and write**
   - Expiration: as long as you'd like
   - Copy the token (starts with `github_pat_…`)

4. **Set secrets on the Worker:**
   ```sh
   npx wrangler secret put GITHUB_TOKEN
   # paste the github_pat_... token

   npx wrangler secret put EDIT_PASSWORD
   # type the password editors will enter when they click "Edit mode"
   ```

5. **Deploy:**
   ```sh
   npx wrangler deploy
   ```
   Wrangler prints the deployed URL. The live one is
   `https://cop-edit-worker.gracetsantos.workers.dev`, set as `SAVE_URL` in
   `assets/edit.js`. If the URL ever changes, update `SAVE_URL`, rebuild and
   copy `assets/edit.js` into `docs/assets/`.

## How saving works

- Clicking "Edit mode" asks for the edit password once per browser tab.
  Every save sends it, and the worker rejects saves without the right one
  (401). If `EDIT_PASSWORD` isn't set, every save fails.
- Each save commits twice to `main`: `edits/<page>.json` (the source of
  truth, applied at every build) and `docs/<page>.html` (patched so the live
  page updates right away).

## Updating

Changes to `src/` only take effect after a redeploy:

```sh
npx wrangler deploy
```

To change the edit password: `npx wrangler secret put EDIT_PASSWORD`
(takes effect immediately, no redeploy needed).

## Adding a new editable page

Add `editPage: <filename>.html` to the page's frontmatter. The build adds the
edit toolbar and `data-field` markers automatically, and the worker accepts
any `*.html` page name. No worker change or redeploy needed.
