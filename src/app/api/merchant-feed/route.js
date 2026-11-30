import { DELIVERY_ZONES, SITE_SETTINGS } from "@/data/catalog";
import { getProducts } from "@/lib/supabaseCatalog";
import { renderMerchantFeed } from "@/lib/merchantFeed";
import { publicIndexingEnabled, siteOrigin } from "@/lib/siteUrl";
import { computeVatTreatment } from "@/server/pricing";
import { checkoutReadiness } from "@/lib/checkoutReadiness";

export async function GET(request) {
  const market = (new URL(request.url).searchParams.get("market") || "pl").toUpperCase();
  if (!["PL", "DE"].includes(market)) return Response.json({ error: "unsupported_market" }, { status: 400 });
  if (!publicIndexingEnabled) return Response.json({ error: "verified_production_site_required" }, { status: 503 });
  const lang = market.toLowerCase();
  const zone = DELIVERY_ZONES.find((entry) => entry.country === market && entry.active &&
    entry.nationwide && entry.pricing_type === "flat_rate");
  const delivery = zone && { customerCharge: zone.customer_charge };
  if (!checkoutReadiness({ delivery, settings: SITE_SETTINGS, market, lang }).ready) {
    return Response.json({ error: "consumer_checkout_not_ready" }, { status: 503 });
  }
  const treatment = computeVatTreatment(SITE_SETTINGS, {
    market, customerType: "private", vatValid: false, deliveryCountry: market,
  });
  try {
    return new Response(renderMerchantFeed(await getProducts({ strict: true }), {
      lang, origin: siteOrigin, vatRate: treatment.rate,
    }), { headers: { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex" } });
  } catch {
    return Response.json({ error: "catalog_temporarily_unavailable" }, { status: 503 });
  }
}
