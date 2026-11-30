import { SITE_SETTINGS } from "../data/catalog.js";
import { CATEGORY_LANDINGS, pathFor, productPath } from "./routes.js";
import { imageUrl } from "./seoMedia.js";

const schema = "https://schema.org";

export function organizationId(origin) {
  return `${origin}/#organization`;
}

export function businessStructuredData(origin, lang, { website = false, returns = false } = {}) {
  if (!origin) return null;
  const company = SITE_SETTINGS.company;
  const organization = {
    "@type": "Organization",
    "@id": organizationId(origin),
    name: company.brand,
    legalName: company.name,
    url: `${origin}/`,
    logo: imageUrl(SITE_SETTINGS.brand.logo_url, origin),
    telephone: company.phone,
    email: company.email,
    taxID: company.nip,
    ...(returns ? {
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        merchantReturnLink: new URL(pathFor("returns", lang), origin).href,
      },
    } : {}),
  };
  return {
    "@context": schema,
    "@graph": [
      organization,
      ...(website ? [{
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: company.brand,
        inLanguage: ["pl-PL", "de-DE"],
        publisher: { "@id": organization["@id"] },
      }] : []),
    ],
  };
}

export function homeBreadcrumb(lang) {
  return { name: lang === "de" ? "Startseite" : "Strona główna", path: pathFor("home", lang) };
}

export function productBreadcrumbs(product, lang, { title, size = product.size } = {}) {
  const category = CATEGORY_LANDINGS.find((entry) => entry.filter.size && entry.filter.size === size);
  const feet = category?.filter.size.replace("ft", "");
  return [
    homeBreadcrumb(lang),
    category ? {
      name: lang === "de" ? `${feet}-Fuß-Container` : `Kontenery ${feet} stóp`,
      path: category[lang],
    } : { name: lang === "de" ? "Container" : "Kontenery", path: pathFor("shop", lang) },
    { name: title || product[`name_${lang}`], path: productPath(product, lang) },
  ];
}

export function breadcrumbStructuredData(origin, breadcrumbs) {
  if (!origin) return null;
  return {
    "@context": schema,
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: new URL(path, origin).href,
    })),
  };
}

export function guideStructuredData(guide, { lang, origin, path, description }) {
  if (!origin) return null;
  const url = new URL(path, origin).href;
  const image = imageUrl(guide.image, origin);
  const publisher = { "@type": "Organization", "@id": organizationId(origin), name: SITE_SETTINGS.company.brand, url: `${origin}/` };
  return {
    "@context": schema,
    "@type": "Article",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    inLanguage: lang === "de" ? "de-DE" : "pl-PL",
    headline: guide[`title_${lang}`],
    description,
    ...(image ? { image } : {}),
    author: publisher,
    publisher,
    ...(guide.sources?.length ? { citation: guide.sources.map(({ url: source }) => source) } : {}),
  };
}
