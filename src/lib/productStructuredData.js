import { productPath } from "./routes.js";
import { plainText } from "./merchantFeed.js";
import { productImageUrls } from "./seoMedia.js";
import { organizationId } from "./seoStructuredData.js";

export function productStructuredData(product, {
  lang, origin, grossPrice, purchasable = false, title, description,
}) {
  if (!origin || product.is_demo || product.active === false || product.size_needs_verification ||
      product.merchant_languages?.[lang] === false) return null;
  const url = new URL(productPath(product, lang), origin).href;
  const condition = { new: "NewCondition", used: "UsedCondition", refurbished: "RefurbishedCondition" }[product.condition];
  const gtin = /^\d{8}$|^\d{12,14}$/.test(String(product.gtin || "")) ? String(product.gtin) : null;
  const images = productImageUrls(product, origin);
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    url,
    name: title || product[`name_${lang}`],
    description: description || plainText(product[`description_${lang}`] || product[`short_description_${lang}`]),
    ...(product.sku ? { sku: product.sku } : {}),
    ...(images.length ? { image: images } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(gtin ? { gtin } : {}),
    ...(product.mpn ? { mpn: product.mpn } : {}),
    ...(product.color_ral ? { color: product.color_ral } : {}),
    ...(product.size ? { size: product.size } : {}),
    ...(condition ? { itemCondition: `https://schema.org/${condition}` } : {}),
  };
  if (purchasable && images.length && Number.isFinite(grossPrice) && grossPrice > 0 && condition && ["in_stock", "out_of_stock"].includes(product.availability)) {
    data.offers = {
      "@type": "Offer", url, priceCurrency: lang === "de" ? "EUR" : "PLN", price: grossPrice.toFixed(2),
      seller: { "@id": organizationId(origin) },
      itemCondition: `https://schema.org/${condition}`,
      availability: `https://schema.org/${product.availability === "in_stock" ? "InStock" : "OutOfStock"}`,
    };
  }
  return data;
}
