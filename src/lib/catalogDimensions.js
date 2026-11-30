const LENGTH_CLASS_PATTERN = /\b(10|20|40)\s*[-‑–]?\s*(?:(?:ft|fu(?:ß|ss)|st[oó]p(?:ow[yae]|a|y)?|feet|foot)(?![\p{L}\d])|['’′])/giu;

// A record can provide a valid class without mentioning it in the title. If the
// explicit title disagrees with the class field, only a unit-specific check can resolve it.
export function catalogSizeClass(value) {
  const text = typeof value === "string" ? value.trim() : "";
  return text.match(/^(10|20|40)$/)?.[1] || [...text.matchAll(LENGTH_CLASS_PATTERN)][0]?.[1];
}

export function listingSize(value, names = []) {
  const structured = catalogSizeClass(value);
  const described = names.flatMap((name) => [...String(name || "").matchAll(LENGTH_CLASS_PATTERN)].map((match) => match[1]));
  const sizeNeedsVerification = !!structured && described.some((value) => value !== structured);

  return {
    size: sizeNeedsVerification ? undefined : structured ? `${structured}ft` : value || undefined,
    size_needs_verification: sizeNeedsVerification,
  };
}
