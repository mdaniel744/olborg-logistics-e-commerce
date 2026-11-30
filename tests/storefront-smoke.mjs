// Read-only crawl of an already running local storefront.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { R, CATEGORY_LANDINGS } from "../src/lib/routes.js";
import { PUBLIC_PAGE_KEYS } from "../src/lib/pageMetadata.js";

const origin = process.env.SMOKE_ORIGIN || "http://127.0.0.1:3001";
assert.ok(["127.0.0.1", "localhost"].includes(new URL(origin).hostname), "Smoke tests must target localhost");
const guideSource = readFileSync(new URL("../src/i18n/guides.js", import.meta.url), "utf8");
const guideRoutes = [
  ...[...guideSource.matchAll(/slug: "([^"]+)"/g)].map((match) => R.guides.pl + "/" + match[1]),
  ...[...guideSource.matchAll(/slug_de: "([^"]+)"/g)].map((match) => R.guides.de + "/" + match[1]),
];
const contentPaths = [...new Set([
  ...PUBLIC_PAGE_KEYS.flatMap((key) => [R[key].pl, R[key].de]),
  ...CATEGORY_LANDINGS.flatMap((entry) => [entry.pl, entry.de]),
  ...guideRoutes,
])];

const localFetch = (path, options) => fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000), ...options });
const normalizePath = (path) => path === "/" ? path : path.replace(/\/$/, "");
const locale = (path) => path === "/de" || path.startsWith("/de/") ? "de-DE" : "pl-PL";
const productLinks = (html) => [...html.matchAll(/<a\b[^>]*\bhref="(\/(?:de\/)?produkt\/[^"?#]+)(?:[^"]*)"/g)].map((match) => match[1]);

async function visit(path, expectedCanonical = path) {
  const response = await localFetch(path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.match(html, /<h1\b/, path + ": heading");
  assert.match(html, /<title>[^<]+<\/title>/, path + ": title");
  assert.match(html, /name="description" content="[^"]+"/, path + ": description");
  assert.match(html, /property="og:title" content="[^"]+"/, path + ": Open Graph title");
  const canonical = [...html.matchAll(/<link\b[^>]*rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length, 1, path + ": one canonical");
  const canonicalUrl = new URL(canonical[0][1], origin);
  assert.equal(normalizePath(canonicalUrl.pathname) + canonicalUrl.search, expectedCanonical, path + ": canonical route");
  assert.match(html, new RegExp('<html[^>]*\\blang="' + locale(path) + '"'), path + ": server-rendered document language");
  const imprintPath = locale(path) === "de-DE" ? R.imprint.de : R.imprint.pl;
  assert.ok(html.includes('href="' + imprintPath + '"'), path + ": legal identity link");
  if (path === imprintPath) {
    assert.match(html, /OLBORG LOGISTIC SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ/, path + ": legal seller name");
    assert.match(html, /8281415227/, path + ": tax identity");
    assert.match(html, /0000662755/, path + ": register identity");
  }
  assert.doesNotMatch(html, /name="google" content="notranslate"/, path + ": browser translation metadata");
  assert.doesNotMatch(html, /<(?:html|body)[^>]*translate="no"/, path + ": global browser translation attribute");
  return html;
}

async function crawl(paths, onVisit) {
  for (let i = 0; i < paths.length; i += 4) {
    await Promise.all(paths.slice(i, i + 4).map(async (path) => onVisit(path, await visit(path))));
  }
}

const productPaths = new Set();
await crawl(contentPaths, (path, html) => {
  for (const product of productLinks(html)) productPaths.add(product);
  if (process.env.SMOKE_REQUIRE_CATALOG === "1" && Object.values(R.shop).includes(path)) {
    assert.ok(productLinks(html).some((product) => locale(product) === locale(path)), path + ": crawlable catalog links in initial HTML");
  }
});
const checkedProducts = new Set();
while ([...productPaths].some((path) => !checkedProducts.has(path))) {
  await crawl([...productPaths].filter((path) => !checkedProducts.has(path)), (path, html) => {
    checkedProducts.add(path);
    assert.match(html, /product-panel-description/, path + ": description in initial HTML");
    productLinks(html).forEach((product) => productPaths.add(product));
  });
}

const filtered = await visit(R.shop.de + "?q=container&size=20ft&sort=price_asc", R.shop.de);
assert.match(filtered, /name="robots" content="noindex/, "Filtered and sorted pages are not indexable");
for (const path of ["/de/ratgeber/not-a-real-guide", "/de/not-a-real-product"]) {
  assert.equal((await localFetch(path)).status, 404, path);
}
const legacyTarget = [...checkedProducts].find((path) => path.startsWith("/de/produkt/"));
if (legacyTarget) {
  const legacy = await localFetch(legacyTarget.replace("/produkt/", "/"), { redirect: "manual" });
  assert.equal(legacy.status, 308);
  assert.equal(new URL(legacy.headers.get("location"), origin).pathname, legacyTarget);
}
const robots = await localFetch("/robots.txt");
assert.equal(robots.status, 200);
const preview = /Disallow: \/\s*(?:\n|$)/.test(await robots.text());
const sitemap = await localFetch("/sitemap.xml");
assert.equal(sitemap.status, 200);
assert.equal((await sitemap.text()).includes("<loc>"), !preview, "Only a verified production deployment publishes sitemap URLs");
const feed = await localFetch("/api/merchant-feed?market=de");
assert.equal(feed.status, preview ? 503 : 200, "Local previews must not publish retail offers");
assert.equal((await localFetch("/api/merchant-feed?market=fr")).status, 400);
console.log("Passed " + contentPaths.length + " bilingual content routes, " + checkedProducts.size + " product routes, canonicalization, redirects and crawler/feed checks.");
