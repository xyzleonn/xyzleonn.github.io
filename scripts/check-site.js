const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pages = [
  "index.html",
  "photography/index.html",
  "vibecoding/index.html",
  "gfx/index.html",
];
// 404.html is served by GitHub Pages for every missing URL, so it has to carry
// the same shell. It skips the per-page social metadata checks on purpose.
const shellPages = [...pages, "404.html"];
const errors = [];

const readPage = (page) => fs.readFileSync(path.join(root, page), "utf8");
// Root-relative identity of a reference, so the same asset written as
// "../styles.css" on a subpage and "/styles.css" in 404.html compares equal.
const sitePath = (reference, fromPage) => {
  const url = new URL(reference, `https://site-check.local/${fromPage}`);
  return `${url.pathname.replace(/index\.html$/, "")}${url.hash}`;
};

function checkLocalReference(fromFile, reference, kind) {
  if (/^(?:https?:|mailto:|tel:|#|data:|javascript:)/i.test(reference)) return;

  const url = new URL(reference, `https://site-check.local/${fromFile}`);
  let target = path.join(root, decodeURIComponent(url.pathname.replace(/^\/+/, "")));

  if (url.pathname.endsWith("/")) target = path.join(target, "index.html");

  if (!target.startsWith(`${root}${path.sep}`) && target !== root) {
    errors.push(`${fromFile}: ${kind} escapes the site root: ${reference}`);
  } else if (!fs.existsSync(target)) {
    errors.push(`${fromFile}: broken ${kind}: ${reference}`);
  }
}

for (const page of pages) {
  const html = readPage(page);

  for (const [, attribute, reference] of html.matchAll(
    /\b(href|src|srcset)="([^"]+)"/g,
  )) {
    // A srcset holds several candidates; each one has to resolve on its own.
    const candidates = attribute === "srcset" ? reference.split(",") : [reference];
    for (const candidate of candidates) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) checkLocalReference(page, url, attribute);
    }
  }

  for (const [image] of html.matchAll(/<img\b[^>]*>/gs)) {
    if (!/\balt="[^"]*"/.test(image)) errors.push(`${page}: image is missing alt text.`);
    if (!/\bwidth="\d+"/.test(image) || !/\bheight="\d+"/.test(image)) {
      errors.push(`${page}: image is missing width or height.`);
    }
    if (!/\bloading="(?:lazy|eager)"/.test(image)) {
      errors.push(`${page}: image is missing a loading hint.`);
    }
  }

  for (const metadata of [
    'name="description"',
    'rel="canonical"',
    'property="og:title"',
    'property="og:description"',
    'property="og:image"',
    'name="twitter:card"',
  ]) {
    if (!html.includes(metadata)) errors.push(`${page}: missing ${metadata}.`);
  }
}

for (const stylesheet of ["styles.css", "portfolio-pages.css"]) {
  const css = fs
    .readFileSync(path.join(root, stylesheet), "utf8")
    .replace(/url\("data:[^"]*"\)/g, "");

  for (const [, reference] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (/^(?:https?:|data:|#)/i.test(reference)) continue;
    const target = path.resolve(path.dirname(path.join(root, stylesheet)), reference);
    if (!target.startsWith(`${root}${path.sep}`) || !fs.existsSync(target)) {
      errors.push(`${stylesheet}: broken or out-of-root asset: ${reference}`);
    }
  }
}

// Every page must share one cache key per asset. Forgetting to bump ?v= on one
// page is the documented gotcha, so it gets a check instead of a reminder.
const assetVersions = new Map();
for (const page of shellPages) {
  for (const [, reference, version] of readPage(page).matchAll(
    /(?:href|src)="([^"?]+\?v=(\d+))"/g,
  )) {
    const asset = sitePath(reference, page);
    if (!assetVersions.has(asset)) assetVersions.set(asset, new Map());
    const versions = assetVersions.get(asset);
    if (!versions.has(version)) versions.set(version, []);
    versions.get(version).push(page);
  }
}

for (const [asset, versions] of assetVersions) {
  if (versions.size > 1) {
    const detail = [...versions]
      .map(([version, list]) => `v=${version} (${list.join(", ")})`)
      .join(" vs ");
    errors.push(`Cache version drift for ${asset}: ${detail}`);
  }
}

// A JS feature added only to the main page is silently dead on subpages.
for (const page of shellPages) {
  const html = readPage(page);
  if (!/<script src="[^"]*script\.js\?v=\d+"/.test(html)) {
    errors.push(`${page}: missing script.js with a ?v= cache key.`);
  }
  if (!/<link rel="stylesheet" href="[^"]*styles\.css\?v=\d+"/.test(html)) {
    errors.push(`${page}: missing styles.css with a ?v= cache key.`);
  }
}

// The header markup is duplicated across pages; compare the links (target and
// label) so a header edit cannot land on some pages only.
const headerSignature = (page) => {
  const nav = readPage(page).match(/<nav class="navigation"[\s\S]*?<\/nav>/);
  if (!nav) return null;
  return [...nav[0].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map(([, href, label]) => `${sitePath(href, page)} ${label.replace(/<[^>]+>/g, "").trim()}`)
    .sort()
    .join("\n");
};

const headerBaseline = headerSignature("index.html");
if (headerBaseline === null) {
  errors.push("index.html: missing the shared header navigation.");
} else {
  for (const page of shellPages) {
    const signature = headerSignature(page);
    if (signature === null) errors.push(`${page}: missing the shared header navigation.`);
    else if (signature !== headerBaseline) {
      errors.push(`${page}: header navigation drifted from index.html.`);
    }
  }
}

// The sitemap must list exactly the real pages.
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const sitemapEntries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) =>
  sitePath(loc, "index.html"),
);
const expectedPaths = pages.map((page) => sitePath(page, "index.html"));
const listedPaths = [...new Set(sitemapEntries)];

if (listedPaths.length !== sitemapEntries.length) {
  errors.push("sitemap.xml: duplicate <loc> entries.");
}
for (const url of expectedPaths) {
  if (!listedPaths.includes(url)) errors.push(`sitemap.xml: missing ${url}`);
}
for (const url of listedPaths) {
  if (!expectedPaths.includes(url)) errors.push(`sitemap.xml: unexpected ${url}`);
}

const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
if (!/^Sitemap:\s*https:\/\/xyzleonn\.github\.io\/sitemap\.xml$/m.test(robots)) {
  errors.push("robots.txt: missing the absolute Sitemap line.");
}
if (/^Disallow:\s*\/\s*$/m.test(robots)) errors.push("robots.txt: disallows the whole site.");

// 404.html is served at any URL depth, so relative links would resolve against
// the missing path and break. Only root-absolute references are safe there.
const notFound = readPage("404.html");
for (const [, attribute, reference] of notFound.matchAll(
  /\b(href|src|srcset)="([^"]+)"/g,
)) {
  if (/^(?:https?:|mailto:|tel:|#|data:|javascript:)/i.test(reference)) continue;
  if (!reference.startsWith("/")) {
    errors.push(
      `404.html: ${attribute} must be root-absolute, got "${reference}" (served at any URL depth).`,
    );
  }
}
if (!/<meta name="robots" content="noindex"/.test(notFound)) {
  errors.push('404.html: missing <meta name="robots" content="noindex">.');
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Site check passed: ${pages.length} pages + 404 shell, local links/assets, image metadata, ` +
      "social metadata, cache versions, header parity, sitemap and robots.",
  );
}
