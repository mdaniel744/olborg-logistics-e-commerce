import { connection } from "next/server";
import JsonLd from "@/components/store/JsonLd";
import Home from "@/features/storefront/Home";
import { getListingProducts } from "@/lib/listingProducts";
import { publicPageMetadata } from "@/lib/pageMetadata";
import { businessStructuredData } from "@/lib/seoStructuredData";
import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";
import { getProducts } from "@/lib/supabaseCatalog";

export const metadata = publicPageMetadata("/", "pl");

export default async function HomePage() {
  await connection();
  const products = getListingProducts(await getProducts());
  return (
    <>
      <JsonLd data={publicIndexingEnabled ? businessStructuredData(siteOrigin, "pl", { website: true }) : null} />
      <Home initialProducts={products} />
    </>
  );
}
