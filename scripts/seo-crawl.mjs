import { JSDOM } from "jsdom";
import { CATEGORY_LANDINGS, R } from "../src/lib/routes.js";

const argument = process.argv[2] || "http://127.0.0.1:3001";
const origin = new URL(argument).origin;
const canonicalOrigin = new URL(process.argv[3] || origin).origin;
if (!/^https?:/.test(origin)) throw new Error("Use an HTTP or HTTPS storefront origin.");

const queued = new Set();
const queue = [];
const pages = new Map();
const outgoing = new Map();
const urlLimit = 200;
const storefrontRoutes = [...Object.values(R), ...CATEGORY_LANDINGS];
const probes = ["/kontenery?size=20ft", "/de/container?q=High+Cube", "/de/container?page=2"];

function localKey(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin || !/^https?:$/.test(url.protocol)) return null;
  if (/^\/(?:api|_next|images|uploads)(?:\/|$)/.test(url.pathname)) return null;
  return probes.includes(url.pathname + url.search) ? url.pathname + url.search : url.pathname;
}

function addLink(path) {
  const key = localKey(path);
  if (!key || queued.has(key) || queued.size >= urlLimit) return;
  queued.add(key);
  queue.push(key);
}

for (const route of storefrontRoutes) {
  addLink(route.pl);
  addLink(route.de);
}
for (const probe of probes) addLink(probe);

const request = (path) => fetch(new URL(path, origin), {
  redirect: "manual",
  signal: AbortSignal.timeout(45_000),
  headers: { "user-agent": "Olborg read-only SEO audit" },
});

const [robots, sitemap] = await Promise.all([request("/robots.txt"), request("/sitemap.xml")]);
const robotsText = robots.ok ? await robots.text() : "";
const sitemapURLs = [];
if (sitemap.ok) {
  const { window } = new JSDOM(await sitemap.text(), { contentType: "text/xml" });
  for (const loc of window.document.querySelectorAll("url > loc")) {
    const url = new URL(loc.textContent.trim(), origin);
    sitemapURLs.push(url.href);
    if (url.origin === canonicalOrigin || url.origin === origin) addLink(url.pathname);
  }
  window.close();
}

async function readPage(path) {
  try {
    const response = await request(path);
    const redirect = response.headers.get("location");
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
      await response.body?.cancel();
      return { path, status: response.status, redirect, links: redirect ? [redirect] : [] };
    }
    const { window } = new JSDOM(await response.text(), { url: new URL(path, origin).href });
    const { document } = window;
    const links = [...new Set([...document.querySelectorAll("a[href]")].map((anchor) => anchor.href))];
    const jsonLd = [];
    let invalidJsonLd = 0;
    for (const node of document.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const value = JSON.parse(node.textContent);
        const schemas = value["@graph"] || (Array.isArray(value) ? value : [value]);
        for (const schema of schemas) jsonLd.push(...[schema["@type"]].flat().filter(Boolean));
      } catch {
        invalidJsonLd++;
      }
    }
    const result = {
      path, status: response.status, links,
      title: document.title.trim(),
      description: document.querySelector('meta[name="description"]')?.content || null,
      language: document.documentElement.lang,
      h1: document.querySelectorAll("h1").length,
      canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map((item) => item.href),
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((item) => [item.hreflang, item.href]),
      robots: [...document.querySelectorAll('meta[name="robots"]')].map((item) => item.content).join(", "),
      ogImage: document.querySelector('meta[property="og:image"]')?.content || null,
      imageElements: document.querySelectorAll("img").length,
      imagesWithoutAltAttribute: document.querySelectorAll("img:not([alt])").length,
      mainProductLinks: new Set([...document.querySelectorAll("main a[href]")].map((item) => new URL(item.href).pathname).filter((href) => /^(?:\/de)?\/produkt\//.test(href))).size,
      jsonLd, invalidJsonLd,
    };
    window.close();
    return result;
  } catch (error) {
    return { path, status: 0, error: error.message, links: [] };
  }
}

while (queue.length) {
  const batch = await Promise.all(queue.splice(0, 4).map(readPage));
  for (const page of batch) {
    pages.set(page.path, page);
    outgoing.set(page.path, page.links.map(localKey).filter(Boolean));
    for (const link of page.links) addLink(link);
    delete page.links;
  }
}

const success = [...pages.values()].filter((page) => page.status === 200);
const products = success.filter((page) => /^(?:\/de)?\/produkt\//.test(page.path));
const storeInfo = success.filter((page) => !page.path.includes("?"));
const indexable = storeInfo.filter((page) => !/noindex/i.test(page.robots));
const reachable = new Set(["/", "/de"]);
for (const path of reachable) {
  for (const destination of outgoing.get(path) || []) reachable.add(destination);
}
const equivalents = (value) => {
  const url = new URL(value, origin);
  return url.origin === canonicalOrigin || url.origin === origin ? url.pathname + url.search : null;
};
const duplicateValues = (field) => {
  const groups = new Map();
  for (const page of storeInfo) {
    if (!page[field]) continue;
    if (!groups.has(page[field])) groups.set(page[field], []);
    groups.get(page[field]).push(page.path);
  }
  return [...groups.values()].filter((group) => group.length > 1);
};
const readLink = ({ path, status, redirect, error }) => ({ path, status, redirect, error });
console.log(JSON.stringify({
  origin, robotsStatus: robots.status, robots: robotsText.trim(), sitemapStatus: sitemap.status, sitemapURLs: sitemapURLs.length,
  pathsChecked: pages.size, htmlOK: success.length, realProductPaths: products.map((page) => page.path),
  brokenOrUnavailable: [...pages.values()].filter((page) => page.status < 200 || page.status >= 400).map(readLink),
  redirects: [...pages.values()].filter((page) => page.status >= 300 && page.status < 400).map(readLink),
  headingIssues: success.filter((page) => page.h1 !== 1).map(({ path, h1 }) => ({ path, h1 })),
  missingDescription: success.filter((page) => !page.description).map((page) => page.path),
  duplicateTitles: duplicateValues("title"),
  duplicateDescriptions: duplicateValues("description"),
  duplicateCanonical: success.filter((page) => page.canonicals.length > 1).map((page) => page.path),
  missingCanonical: success.filter((page) => !page.canonicals.length && !/noindex/i.test(page.robots)).map((page) => page.path),
  wrongDocumentLanguage: indexable.filter((page) => !page.language.toLowerCase().startsWith(/^\/de(?:\/|$)/.test(page.path) ? "de" : "pl")).map((page) => page.path),
  nonReciprocalAlternates: indexable.flatMap((page) => page.hreflang.flatMap(([language, href]) => {
    const peer = pages.get(equivalents(href));
    return peer && !peer.hreflang?.some(([, other]) => equivalents(other) === page.path) ? [{ path: page.path, language, href }] : [];
  })),
  pagesWithoutInternalPath: indexable.filter((page) => !reachable.has(page.path)).map((page) => page.path),
  imageElements: success.reduce((count, page) => count + page.imageElements, 0),
  imagesWithoutAltAttribute: success.reduce((count, page) => count + page.imagesWithoutAltAttribute, 0),
  invalidJsonLd: success.filter((page) => page.invalidJsonLd).map((page) => page.path),
  schemas: [...new Set(success.flatMap((page) => page.jsonLd))],
  discovery: success.filter((page) => storefrontRoutes.some((route) => route.pl === page.path || route.de === page.path) && ["/", "/de", "/kontenery", "/de/container", ...CATEGORY_LANDINGS.flatMap(({ pl, de }) => [pl, de])].includes(page.path)).map(({ path, mainProductLinks, ogImage }) => ({ path, mainProductLinks, hasSharingImage: !!ogImage })),
  probes: success.filter((page) => probes.includes(page.path)).map(({ path, canonicals, robots }) => ({ path, canonicals, robots })),
  sitemapExclusions: sitemapURLs.flatMap((entry) => {
    const url = new URL(entry);
    if (url.origin !== canonicalOrigin && url.origin !== origin) return [];
    const page = pages.get(url.pathname);
    return page && (page.status !== 200 || /noindex/i.test(page.robots || "")) ? [url.pathname] : [];
  }),
}, null, 2));
