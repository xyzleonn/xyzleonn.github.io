const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pages = [
  "index.html",
  "photography/index.html",
  "vibecoding/index.html",
  "gfx/index.html",
];
const errors = [];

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
  const html = fs.readFileSync(path.join(root, page), "utf8");

  for (const [, attribute, reference] of html.matchAll(
    /\b(href|src|srcset)="([^"]+)"/g,
  )) {
    checkLocalReference(page, reference, attribute);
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

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Site check passed: ${pages.length} pages, local links/assets, image metadata and social metadata.`,
  );
}
