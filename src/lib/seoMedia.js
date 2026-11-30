export function imageUrl(source, origin) {
  if (typeof source !== "string" || !source.trim()) return null;
  try {
    const url = new URL(source, origin);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function productImageUrls(product, origin) {
  const images = [product.featured_image, ...(product.gallery || [])].map((source) => imageUrl(source, origin));
  return [...new Set(images.filter(Boolean))];
}
