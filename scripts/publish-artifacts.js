// Copies every artifact in artifacts/ into docs/artifacts/ so it goes live
// when the branch is merged. Folders starting with "_" (like _template) are
// skipped. Run with: npm run publish-artifacts
//
// Artifacts are self-contained pages that Eleventy passes through untouched,
// so the source folder and the build output are identical; copying straight
// from source saves a build.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = path.join(root, "artifacts");
const dest = path.join(root, "docs", "artifacts");

const slugs = fs.readdirSync(src, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("."))
  .map((d) => d.name);

const bad = slugs.filter((s) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s));
if (bad.length) {
  console.error(`Folder names must be lowercase-with-dashes: ${bad.join(", ")}`);
  process.exit(1);
}

const missing = slugs.filter((s) => !fs.existsSync(path.join(src, s, "index.html")));
if (missing.length) {
  console.error(`Each artifact folder needs an index.html: ${missing.join(", ")}`);
  process.exit(1);
}

// Mirror: replace docs/artifacts with exactly what's in artifacts/.
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const slug of slugs) {
  fs.cpSync(path.join(src, slug), path.join(dest, slug), { recursive: true });
  console.log(`published artifacts/${slug}/`);
}
if (!slugs.length) console.log("No artifacts to publish yet.");
