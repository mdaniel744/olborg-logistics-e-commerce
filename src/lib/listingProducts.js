import { groupFamilies } from "./supabaseCatalog";
import { CARD_PREVIEW_PHOTOS } from "./images";

// The interactive grid needs card and variant selection data. Detailed product content
// and raw supplier attributes stay on the product route.
export function getListingProducts(rows) {
  return groupFamilies(rows.map(({
    id, family_id, sku, condition, slug_pl, slug_de, name_pl, name_de,
    price_pln_net, price_eur_net, market_quotes, availability, active, status, featured, featured_image,
    gallery, sort_order, created_date, size, size_needs_verification, container_type, is_demo,
    color, color_ral, color_label_pl, color_label_de,
  }) => ({
    id, family_id, sku, condition, slug_pl, slug_de, name_pl, name_de,
    price_pln_net, price_eur_net, market_quotes, availability, active, status, featured, featured_image,
    gallery: [...new Set(gallery || [])].filter((src) => src && src !== featured_image).slice(0, CARD_PREVIEW_PHOTOS - 1),
    sort_order, created_date, size, size_needs_verification, container_type, is_demo,
    color, color_ral, color_label_pl, color_label_de,
  })));
}
