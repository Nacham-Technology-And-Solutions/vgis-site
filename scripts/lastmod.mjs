#!/usr/bin/env node
/**
 * Writes src/content/lastmod.generated.ts: the real last-edit date of every page in the sitemap, from git history.
 *
 * Run AFTER committing content changes (uncommitted edits are not in git yet), then commit the generated file:
 *   npm run lastmod && git add src/content/lastmod.generated.ts && git commit -m "Sitemap: refresh lastmod dates"
 *
 * How a page's date is found: the newest commit that touched the page's own source, i.e.
 * - its route file (src/app/...), and
 * - only ITS block inside shared content files (e.g. the lines for that service in services.ts, that project in
 *   projects.ts / case-studies.ts / brands.ts / work.generated.ts), followed through history with `git log -L`, and
 * - its image folder in public/work/<folder>.
 * Editing one project therefore moves only that project's date. Vercel builds use a shallow clone, which is why
 * the dates are generated here and committed instead of read from git at build time.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const git = (...args) => {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
};
const read = (f) => readFileSync(f, "utf8");

/** Newest author date (YYYY-MM-DD) among the given sources. A source is a path or { file, start, end } line range. */
function newest(sources) {
  let best = "";
  for (const s of sources) {
    const d =
      typeof s === "string"
        ? existsSync(s) ? git("log", "-1", "--format=%aI", "--", `:(literal)${s}`) : ""
        : git("log", "-1", "--format=%aI", "-s", "-L", `${s.start},${s.end}:${s.file}`).split("\n")[0];
    if (d && d > best) best = d;
  }
  return best ? best.slice(0, 10) : undefined;
}

/**
 * Line ranges of each record in a content file, keyed by the value of `keyRe` (e.g. `slug: "x"`).
 * A record runs from its key line to the line before the next key line at the same indent.
 */
function blocks(file, keyRe) {
  const lines = read(file).split(/\r?\n/);
  const hits = [];
  lines.forEach((l, i) => {
    const m = l.match(keyRe);
    if (m) hits.push({ key: m[2], indent: m[1].length, line: i + 1 });
  });
  const out = {};
  hits.forEach((h, j) => {
    const next = hits.slice(j + 1).find((x) => x.indent === h.indent);
    // Include the record's opening brace line just above the key.
    out[h.key] ??= [];
    out[h.key].push({ file, start: Math.max(1, h.line - 1), end: next ? next.line - 2 : lines.length });
  });
  return out;
}

const SLUG = /^(\s*)slug: "([^"]+)"/;
const services = blocks("src/content/services.ts", SLUG);
const curated = blocks("src/content/projects.ts", SLUG);
const cases = blocks("src/content/case-studies.ts", SLUG);
const insights = blocks("src/content/insights.ts", SLUG);
const brandsByProject = blocks("src/content/brands.ts", /^(\s*)project: "([^"]+)"/);
const manifest = blocks("src/content/work.generated.ts", /^(\s*)"folder": "([^"]+)"/);

// Manifest folders: name -> folder, and the curated slug each maps onto (projects.ts MANIFEST_TO_SLUG).
const gen = read("src/content/work.generated.ts");
const folderByName = Object.fromEntries([...gen.matchAll(/"name": "([^"]+)",\s*"folder": "([^"]+)"/g)].map((m) => [m[1], m[2]]));
const projSrc = read("src/content/projects.ts");
const mapBlock = projSrc.match(/MANIFEST_TO_SLUG[^{]*\{([\s\S]*?)\};/)?.[1] ?? "";
const folderForSlug = {};
for (const m of mapBlock.matchAll(/"([^"]+)":\s*"([^"]+)"/g)) folderForSlug[m[2]] = folderByName[m[1]];
for (const f of Object.values(folderByName)) folderForSlug[f] ??= f;

const page = (dir) => `src/app/(site)/${dir}/page.tsx`;
const out = {};
const set = (route, sources) => {
  const d = newest(sources);
  if (d) out[route] = d;
};

// Hub and static pages: the route file plus the content it is built from.
set("/", ["src/app/(site)/page.tsx", "src/content/site.ts", "src/content/faqs.ts", "src/components/Hero.tsx", "src/content/testimonials.ts"]);
set("/services", [page("services"), "src/content/services.ts"]);
set("/work", [page("work"), "src/content/projects.ts", "src/content/portfolio.ts", "src/content/work.generated.ts"]);
set("/process", [page("process"), "src/content/process.ts"]);
set("/insights", [page("insights"), "src/content/insights.ts"]);
set("/about", [page("about"), "src/content/site.ts", "src/content/team.ts"]);
set("/faq", [page("faq"), "src/content/faqs.ts"]);
set("/contact", [page("contact"), "src/components/ContactForm.tsx"]);
set("/privacy", [page("privacy")]);
set("/skyframe-xr", [page("skyframe-xr"), "src/content/skyframe.ts"]);

for (const [slug, b] of Object.entries(services)) set(`/services/${slug}`, b);
for (const [slug, b] of Object.entries(insights)) set(`/insights/${slug}`, b);

// Projects: curated record, case study, brand record, manifest record and image folder.
// Manifest folders that merge into a curated slug (e.g. cedarwood-city -> cedarwood-city-estate) are not routes of their own.
const merged = new Set(Object.entries(folderForSlug).filter(([slug, f]) => f && f !== slug).map(([, f]) => f));
const projectSlugs = new Set([...Object.keys(curated), ...Object.values(folderByName).filter((f) => !merged.has(f) && f !== "skyframe")]);
for (const slug of projectSlugs) {
  const folder = folderForSlug[slug] ?? slug;
  set(`/work/${slug}`, [
    ...(curated[slug] ?? []),
    ...(cases[slug] ?? []),
    ...(brandsByProject[slug] ?? []),
    ...(manifest[folder] ?? []),
    `public/work/${folder}`,
    // The shared project template: a change to it changes every project page.
    "src/app/(site)/work/[slug]/page.tsx",
    "src/components/CaseStudy.tsx",
  ]);
}

const body = Object.entries(out)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
  .join("\n");
writeFileSync(
  "src/content/lastmod.generated.ts",
  `/* AUTO-GENERATED by scripts/lastmod.mjs from git history. Run \`npm run lastmod\` after committing content changes. */\n` +
    `/** Last real edit date (YYYY-MM-DD) of each sitemap route. */\nexport const lastModified: Record<string, string> = {\n${body}\n};\n`,
);
console.log(`lastmod: ${Object.keys(out).length} routes, ${new Set(Object.values(out)).size} distinct dates`);
