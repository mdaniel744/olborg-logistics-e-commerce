import { R, CATEGORY_LANDINGS, productLanguagePaths } from "@/lib/routes";
import { GUIDES } from "@/i18n/guides";
import { PUBLIC_PAGE_KEYS } from "@/lib/pageMetadata";
import { getProducts } from "@/lib/supabaseCatalog";
import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";
import { getCategoryContent } from "@/data/categoryContent";
import { imageUrl, productImageUrls } from "@/lib/seoMedia";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  if (!publicIndexingEnabled) return [];
  const entries = [
    ...PUBLIC_PAGE_KEYS.map((key) => ({ pair: R[key] })),
    ...CATEGORY_LANDINGS.map((entry) => ({
      pair: entry,
      images: [imageUrl(getCategoryContent(entry.key, "pl")?.image, siteOrigin)].filter(Boolean),
    })),
    ...GUIDES.map((guide) => ({
      pair: { pl: `${R.guides.pl}/${guide.slug}`, de: `${R.guides.de}/${guide.slug_de}` },
      images: [imageUrl(guide.image, siteOrigin)].filter(Boolean),
    })),
    ...(await getProducts({ strict: true }))
      .filter((product) => !product.is_demo && product.active !== false && !product.size_needs_verification)
      .map((product) => ({ pair: productLanguagePaths(product), images: productImageUrls(product, siteOrigin) })),
  ];
  const seen = new Set();
  return entries.flatMap(({ pair, images }) => {
    const languages = Object.fromEntries(["pl", "de"].filter((lang) => pair[lang]).map((lang) => [lang, new URL(pair[lang], siteOrigin).href]));
    return Object.values(languages).flatMap((url) => {
      if (seen.has(url)) return [];
      seen.add(url);
      return [{ url, alternates: { languages }, ...(images?.length ? { images } : {}) }];
    });
  });
}
