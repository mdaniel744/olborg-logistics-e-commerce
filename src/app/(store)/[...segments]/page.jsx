import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import CategoryLanding from "@/components/store/CategoryLanding";
import JsonLd from "@/components/store/JsonLd";
import { getProducts } from "@/lib/supabaseCatalog";
import { CATEGORY_LANDINGS, pathFor, productLanguagePaths, productPath, productRouteSegment } from "@/lib/routes";
import { getCategoryContent } from "@/data/categoryContent";
import { DELIVERY_ZONES, SITE_SETTINGS } from "@/data/catalog";
import { GUIDES } from "@/i18n/guides";
import { localizedMetadata, publicPageMetadata } from "@/lib/pageMetadata";
import { plainText } from "@/lib/merchantFeed";
import { getListingProducts } from "@/lib/listingProducts";
import { collectionMetadataState } from "@/lib/collectionMetadata";
import { productEditorial } from "@/lib/productEditorial";
import { productStructuredData } from "@/lib/productStructuredData";
import { breadcrumbStructuredData, businessStructuredData, guideStructuredData, homeBreadcrumb, productBreadcrumbs } from "@/lib/seoStructuredData";
import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";
import { checkoutReadiness } from "@/lib/checkoutReadiness";
import { variantGross } from "@/lib/vat";
import AboutPage from "@/features/storefront/AboutPage";
import CartPage from "@/features/storefront/CartPage";
import Checkout from "@/features/storefront/Checkout";
import ContactPage from "@/features/storefront/ContactPage";
import DeliveryPage from "@/features/storefront/DeliveryPage";
import FaqPage from "@/features/storefront/FaqPage";
import GuideDetail from "@/features/storefront/GuideDetail";
import GuidesPage from "@/features/storefront/GuidesPage";
import Home from "@/features/storefront/Home";
import OrderConfirmation from "@/features/storefront/OrderConfirmation";
import PolicyPage from "@/features/storefront/PolicyPage";
import ProductDetail from "@/features/storefront/ProductDetail";
import QuotePage from "@/features/storefront/QuotePage";
import SavedPage from "@/features/storefront/SavedPage";
import Shop from "@/features/storefront/Shop";

// Dedupe the catalogue across metadata and rendering during the same server request.
const getCachedProducts = cache((strict = false) => getProducts({ strict }));

const staticRoutes = {
  de: { component: Home, title: "Seecontainer kaufen" },
  kontenery: { component: Shop, title: "Kontenery na sprzedaż" },
  "de/container": { component: Shop, title: "Container kaufen" },
  dostawa: { component: DeliveryPage, title: "Dostawa kontenerów" },
  "de/lieferung": { component: DeliveryPage, title: "Container-Lieferung" },
  poradnik: { component: GuidesPage, title: "Poradnik kontenerowy" },
  "de/ratgeber": { component: GuidesPage, title: "Container-Ratgeber" },
  "o-nas": { component: AboutPage, title: "O nas" },
  "de/ueber-uns": { component: AboutPage, title: "Über uns" },
  faq: { component: FaqPage, title: "FAQ" },
  "de/faq": { component: FaqPage, title: "FAQ" },
  kontakt: { component: ContactPage, title: "Kontakt" },
  "de/kontakt": { component: ContactPage, title: "Kontakt" },
  zapisane: { component: SavedPage, title: "Zapisane kontenery" },
  "de/merkliste": { component: SavedPage, title: "Merkliste" },
  koszyk: { component: CartPage, title: "Koszyk" },
  "de/warenkorb": { component: CartPage, title: "Warenkorb" },
  zamowienie: { component: Checkout, title: "Zamówienie" },
  "de/kasse": { component: Checkout, title: "Kasse" },
  potwierdzenie: { component: OrderConfirmation, title: "Potwierdzenie zamówienia" },
  "de/bestellbestaetigung": { component: OrderConfirmation, title: "Bestellbestätigung" },
  wycena: { component: QuotePage, title: "Poproś o wycenę" },
  "de/angebot": { component: QuotePage, title: "Angebot anfragen" },
};

const policyRoutes = {
  "dane-prawne": "imprint",
  "de/impressum": "imprint",
  regulamin: "terms",
  "de/agb": "terms",
  zwroty: "returns",
  "de/rueckgabe": "returns",
  "odstapienie-od-umowy": "withdrawal",
  "de/widerruf": "withdrawal",
  "polityka-prywatnosci": "privacy",
  "de/datenschutz": "privacy",
  "polityka-cookies": "cookies",
  "de/cookie-richtlinie": "cookies",
};

const redirectRoutes = {
  "dostawa-i-transport": "/dostawa#versand-und-lieferung",
  "de/versand-und-lieferung": "/de/lieferung#versand-und-lieferung",
  reklamacje: "/zwroty#reklamationen",
  "de/reklamationen": "/de/rueckgabe#reklamationen",
};

function resolveRoute(segments, products) {
  const path = segments.join("/");
  if (Object.hasOwn(redirectRoutes, path)) return { type: "redirect", destination: redirectRoutes[path] };
  if (Object.hasOwn(staticRoutes, path)) return { type: "static", ...staticRoutes[path] };
  if (Object.hasOwn(policyRoutes, path)) return { type: "policy", policyKey: policyRoutes[path] };

  const landing = CATEGORY_LANDINGS.find(
    (entry) => entry.pl.slice(1) === path || entry.de.slice(1) === path
  );
  if (landing) return { type: "landing", landing };

  if (segments.length === 2 && segments[0] === "poradnik" && GUIDES.some((g) => g.slug === segments[1])) {
    return { type: "guide", slug: segments[1] };
  }
  if (segments.length === 3 && segments[0] === "de" && segments[1] === "ratgeber" && GUIDES.some((g) => g.slug_de === segments[2])) {
    return { type: "guide", slug: segments[2] };
  }

  const language = segments[0] === "de" ? "de" : "pl";
  const localizedProductSegment = productRouteSegment(language);
  const hasProductPrefix =
    language === "de"
      ? segments.length === 3 && segments[1] === localizedProductSegment
      : segments.length === 2 && segments[0] === localizedProductSegment;
  const slug = hasProductPrefix
    ? segments[language === "de" ? 2 : 1]
    : null;
  const slugKey = language === "de" ? "slug_de" : "slug_pl";
  const product = slug && products.find((entry) => entry[slugKey] === slug);
  if (product) {
    return { type: "product", slug, language, product };
  }

  // Preserve links already indexed or shared before the product namespace was
  // introduced. These routes are upgraded with an SEO-safe permanent redirect.
  const legacySlug =
    language === "de" && segments.length === 2
      ? segments[1]
      : language === "pl" && segments.length === 1
        ? segments[0]
        : null;
  const legacyProduct = legacySlug
    ? products.find((product) => product[slugKey] === legacySlug)
    : null;
  if (legacyProduct) {
    return {
      type: "legacyProduct",
      destination: productPath(legacyProduct, language),
      product: legacyProduct,
      language,
    };
  }

  return null;
}

function guideInfo(guide, lang) {
  return {
    languages: { pl: `${pathFor("guides", "pl")}/${guide.slug}`, de: `${pathFor("guides", "de")}/${guide.slug_de}` },
    description: guide[`summary_${lang}`] || plainText(guide[`body_${lang}`]).replace(/[#*]/g, "").slice(0, 160),
  };
}

export async function generateMetadata({ params, searchParams }) {
  const { segments = [] } = await params;
  const contentRoute = resolveRoute(segments, []);
  const products = contentRoute ? [] : await getCachedProducts(true);
  const route = contentRoute || resolveRoute(segments, products);
  if (!route) return {};
  if (route.type === "redirect" || route.type === "legacyProduct") return {};
  if (route.type === "product") {
    const { language: lang, product } = route;
    const { title, seoTitle, metaDescription } = productEditorial(product, lang);
    const indexable = !product.is_demo && !product.size_needs_verification && product.merchant_languages?.[lang] !== false;
    return localizedMetadata({
      lang, title: seoTitle, description: metaDescription, canonical: productPath(product, lang),
      languages: indexable ? productLanguagePaths(product) : undefined,
      image: product.featured_image, imageAlt: title, indexable,
    });
  }
  const lang = segments[0] === "de" ? "de" : "pl";
  if (route.type === "landing") {
    const category = getCategoryContent(route.landing.key, lang);
    const state = collectionMetadataState(await searchParams, route.landing, lang);
    return localizedMetadata({
      lang, title: category.title, description: category.description, ...state,
      image: category.image, imageAlt: category.imageAlt,
    });
  }
  if (route.type === "guide") {
    const guide = GUIDES.find((entry) => entry[lang === "de" ? "slug_de" : "slug"] === route.slug);
    const { languages, description } = guideInfo(guide, lang);
    return localizedMetadata({
      lang, title: guide[`title_${lang}`], description, canonical: languages[lang], languages,
      image: guide.image, imageAlt: guide[`alt_${lang}`], type: "article",
    });
  }
  const path = `/${segments.join("/")}`;
  if (route.component === Shop) {
    const metadata = publicPageMetadata(path, lang);
    const { canonical, languages, indexable } = collectionMetadataState(await searchParams, metadata.alternates.languages, lang);
    return localizedMetadata({ lang, title: metadata.title, description: metadata.description, canonical, languages, indexable });
  }
  return publicPageMetadata(path, lang) || {
    title: route.title || "Olborg Logistics", robots: { index: false, follow: publicIndexingEnabled },
  };
}

export default async function StoreRoute({ params, searchParams }) {
  const { segments = [] } = await params;
  const contentRoute = resolveRoute(segments, []);
  const products = contentRoute ? [] : await getCachedProducts(true);
  const route = contentRoute || resolveRoute(segments, products);
  if (!route) notFound();

  if (route.type === "redirect" || route.type === "legacyProduct") permanentRedirect(route.destination);

  const lang = segments[0] === "de" ? "de" : "pl";
  const origin = publicIndexingEnabled ? siteOrigin : null;

  if (route.type === "landing" || route.component === Shop) {
    const listing = getListingProducts(await getCachedProducts());
    const { pageBeyondResults } = collectionMetadataState(await searchParams, route.landing || { pl: pathFor("shop", "pl"), de: pathFor("shop", "de") }, lang, listing);
    if (pageBeyondResults) notFound();
    return route.type === "landing"
      ? <CategoryLanding landing={route.landing} initialProducts={listing} />
      : <Shop initialProducts={listing} />;
  }

  if (route.type === "static") {
    const Component = route.component;
    if (Component === Home) return <Home initialProducts={getListingProducts(await getCachedProducts())} />;
    return <Component />;
  }
  if (route.type === "policy") return (
    <>
      {route.policyKey === "returns" && <JsonLd data={businessStructuredData(origin, lang, { returns: true })} />}
      <PolicyPage policyKey={route.policyKey} />
    </>
  );
  if (route.type === "guide") {
    const guide = GUIDES.find((entry) => entry[lang === "de" ? "slug_de" : "slug"] === route.slug);
    const { languages, description } = guideInfo(guide, lang);
    const breadcrumbs = [
      homeBreadcrumb(lang),
      { name: lang === "de" ? "Ratgeber" : "Poradnik", path: pathFor("guides", lang) },
      { name: guide[`title_${lang}`], path: languages[lang] },
    ];
    return (
      <>
        <JsonLd data={guideStructuredData(guide, { lang, origin, path: languages[lang], description })} />
        <JsonLd data={breadcrumbStructuredData(origin, breadcrumbs)} />
        <GuideDetail slug={route.slug} />
      </>
    );
  }
  if (route.type === "product") {
    const { product } = route;
    const { title, summary, size } = productEditorial(product, lang);
    const market = lang.toUpperCase();
    const zone = DELIVERY_ZONES.find((entry) =>
      entry.country === market && entry.active && entry.nationwide && entry.pricing_type === "flat_rate");
    const delivery = zone && { customerCharge: zone.customer_charge };
    const price = variantGross(product, SITE_SETTINGS, market);
    const { ready } = checkoutReadiness({ delivery, settings: SITE_SETTINGS, market, lang });
    const data = productStructuredData(product, {
      lang, origin, grossPrice: price?.gross, purchasable: ready, title, description: summary,
    });
    return (
      <>
        <JsonLd data={data} />
        {data && <JsonLd data={breadcrumbStructuredData(origin, productBreadcrumbs(product, lang, { title, size }))} />}
        <ProductDetail slug={route.slug} initialProducts={products} />
      </>
    );
  }
  notFound();
}
