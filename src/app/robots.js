import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";

export default function robots() {
  if (!publicIndexingEnabled) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: ["/", "/api/merchant-feed$", "/api/merchant-feed?"], disallow: ["/api/", "/uploads/"] },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
