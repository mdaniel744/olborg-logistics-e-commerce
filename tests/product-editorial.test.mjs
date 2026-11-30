import test from "node:test";
import assert from "node:assert/strict";
import { productEditorial, productEditorialSpecs } from "../src/lib/productEditorial.js";
import { merchantItem, escapeXml } from "../src/lib/merchantFeed.js";
import { productPhotoLabel, productPhotoMetadata } from "../src/lib/productPhotoLabels.js";

const product = {
  slug_pl: "kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-5010-20ft-nowy",
  name_de: "20-Fuß-High-Cube-Container Blaue Faser, Neu",
  container_type: "high_cube",
  color_ral: "RAL 5010",
  color_label_de: "Enzianblau",
  condition: "new",
  size: "20ft",
  specs: [
    { label_pl: "Szerokość zewnętrzna", label_de: "Außenbreite", value: "6.06m" },
    { label_pl: "Wysokość zewnętrzna", label_de: "Außenhöhe", value: "2.89m" },
    { label_pl: "Certyfikaty", value: "CSC" },
    { label_pl: "Podłoga", label_de: "Boden", value: "Sklejka morska" },
  ],
};

test("product copy preserves the RAL and model while suppressing unverified width and certification", () => {
  const editorial = productEditorial(product, "de");
  assert.match(editorial.title, /20 Fuß/i);
  assert.match(editorial.title, /High Cube/i);
  assert.match(editorial.title, /RAL 5010/);
  assert.match(productEditorial(product, "pl").title, /20 stóp/i);
  assert.equal(productEditorial({ ...product, slug_pl: "future-container", container_type: "other" }, "de").title,
    "20 Fuß High Cube Container Blaue Faser, Neu");
  assert.equal(editorial.color, "Enzianblau · RAL 5010");
  assert.equal(editorial.widthVerification, true);
  const specs = Object.fromEntries(productEditorialSpecs(product, "de", editorial));
  assert.equal(specs.Außenhöhe, "2,89 m");
  assert.equal(specs.Außenbreite, undefined);
  assert.match(specs.Boden, /Sperrholz/);
  assert.ok(!Object.values(specs).includes("CSC"));
});

test("conflicting product size does not leak into the title or technical table", () => {
  const compact = { ...product, slug_pl: "10-fus-high-cube-container", color_ral: "RAL 9010", size_needs_verification: true };
  const editorial = productEditorial(compact, "pl");
  assert.equal(editorial.size, null);
  assert.doesNotMatch(editorial.title, /\b(10|20) stóp/);
  assert.match([editorial.summary, editorial.detail, editorial.answer].join(" "), /wymiar|długoś/iu);
  assert.ok(productEditorialSpecs(compact, "pl").every(([label, value]) =>
    label !== "Klasa długości" && label !== "Wysokość zewnętrzna" && !value.includes("6,06")));
});

// These are the catalogue identities covered by this editorial release. Prices
// and availability below are test inputs and do not describe the live offers.
const listedOffers = [
  ["kontener-20-stopowy-ral-5010-20ft-nowy", "standard", 20, "5010", "new"],
  ["kontener-20-stopowy-ral-5010-20ft-u-ywany", "standard", 20, "5010", "used"],
  ["kontener-20-stopowy-ral-5013-20ft-nowy", "standard", 20, "5013", "new"],
  ["kontener-20-stopowy-ral-7016-20ft-nowy", "standard", 20, "7016", "new"],
  ["kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-7016-20ft-nowy", "high_cube", 20, "7016", "new"],
  ["kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-5013-20ft-nowy", "high_cube", 20, "5013", "new"],
  ["kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-5010-20ft-nowy", "high_cube", 20, "5010", "new"],
  ["kontenery-typu-high-cube-o-d-ugo-ci-20-st-p-ral-7042-20ft-nowy", "high_cube", 20, "7042", "new"],
  ["20-fu-high-cube-container-verkehrsgrau", "high_cube", 20, "7042", "new"],
  ["20-stopowy-kontener-typu-high-cube-z-otwartym-bokiem-kolor-antracytowo-szary", "open_side", 20, null, null],
  ["10-fus-container", "standard", 10, "5010", null],
  ["10-fus-high-cube-container", "high_cube", null, "9010", "new"],
  ["40-stopowy-kontener-high-cube-w-kolorze-niebieskim", "high_cube", 40, null, null],
];

function listingFixture([slug, type, size, ral, condition]) {
  return {
    id: slug, slug_pl: slug, slug_de: "de-" + slug, active: true, merchant_eligible: true,
    container_type: type, size: size ? size + "ft" : undefined, size_needs_verification: size === null,
    color_ral: ral ? "RAL " + ral : undefined, condition, availability: "in_stock",
    name_pl: "Pierwotna nazwa", name_de: "Ursprünglicher Name",
    short_description_pl: "Pierwotny opis", short_description_de: "Ursprünglicher Beschreibungstext",
    price_pln_net: 100, price_eur_net: 200, featured_image: "/images/container.jpg",
  };
}

test("each localized listing identifies its offer in search and answers a distinct buyer question", () => {
  const localizedDescriptions = new Set();
  const slugs = new Set(listedOffers.map(([slug]) => slug));
  for (const listing of listedOffers) {
    const [slug, , size, ral] = listing;
    for (const lang of ["pl", "de"]) {
      const copy = productEditorial(listingFixture(listing), lang);
      const context = lang + ": " + slug;
      for (const field of ["title", "seoTitle", "metaDescription", "summary", "detail", "question", "answer"]) {
        assert.ok(copy[field]?.trim(), context + " lacks " + field);
      }
      for (const heading of [copy.title, copy.seoTitle, copy.question]) {
        assert.doesNotMatch(heading, /\p{Dash_Punctuation}/u, context);
      }
      assert.notEqual(copy.metaDescription, copy.summary, context);
      assert.ok(!localizedDescriptions.has(copy.metaDescription), context + " repeats a snippet");
      localizedDescriptions.add(copy.metaDescription);
      if (size) {
        assert.match(copy.metaDescription, new RegExp("\\b" + size + "\\b"), context);
      } else {
        const publicCopy = [copy.title, copy.seoTitle, copy.metaDescription, copy.summary, copy.description].join(" ");
        assert.doesNotMatch(publicCopy, /\b(?:10|20)\s*(?:ft|Fuß|stóp)/iu, context);
      }
      if (ral) assert.ok((copy.title + " " + copy.metaDescription).includes("RAL " + ral), context);
      if (copy.comparisonSlug) {
        assert.notEqual(copy.comparisonSlug, slug, context);
        assert.ok(slugs.has(copy.comparisonSlug), context + " points to an unknown listing");
      }
    }
  }
});

test("eligible Merchant items use the same localized name and description as the listing", () => {
  for (const listing of listedOffers) {
    const product = listingFixture(listing);
    for (const lang of ["pl", "de"]) {
      const options = { lang, origin: "https://example.com", vatRate: lang === "pl" ? 23 : 19 };
      const item = merchantItem(product, options);
      if (product.size_needs_verification || !product.condition) {
        assert.equal(item, null, product.slug_pl);
        continue;
      }
      const { title, summary } = productEditorial(product, lang);
      for (const [field, text] of Object.entries({ title, description: summary })) {
        const tag = "g:structured_" + field;
        const block = item.xml.match(new RegExp("<" + tag + ">([\\s\\S]*?)</" + tag + ">"))?.[1];
        assert.ok(block, product.slug_pl + " missing " + tag);
        assert.ok(block.includes("<g:digital_source_type>trained_algorithmic_media</g:digital_source_type>"));
        assert.ok(block.includes("<g:content>" + escapeXml(text) + "</g:content>"), product.slug_pl);
        assert.ok(!item.xml.includes("<g:" + field + ">"), "plain field would override structured copy");
      }
      assert.ok(item.xml.includes(lang === "pl" ? "123.00 PLN" : "238.00 EUR"), product.slug_pl);
      assert.equal(merchantItem({ ...product, merchant_languages: { [lang]: false } }, options), null);
    }
  }
});

test("a changed catalogue identity stops advertising the previously reviewed offer", () => {
  const product = listingFixture(listedOffers[0]);
  const options = { lang: "de", origin: "https://example.com", vatRate: 19 };
  const reviewed = productEditorial(product, "de");
  for (const changed of [{ size: "40ft" }, { container_type: "open_side" }, { condition: "used" }, { color_ral: "RAL 7016" }]) {
    const edited = { ...product, ...changed };
    const current = productEditorial(edited, "de");
    assert.equal(current.hasEditorial, false);
    assert.notEqual(current.metaDescription, reviewed.metaDescription);
    assert.doesNotMatch(merchantItem(edited, options).xml, /<g:structured_(title|description)>/);
  }
  const disputed = { ...product, size_needs_verification: true };
  assert.equal(productEditorial(disputed, "de").size, null);
  assert.equal(merchantItem(disputed, options), null);
});

test("audited alt text follows the image asset when images are reordered", () => {
  const src = "https://images.example.test/8a8f-ea5129ff86b0/0451be0b-29a0-4038-8a8f-ea5129ff86b0.jpg?v=1";
  const label = productPhotoLabel(src, 1, "High-Cube-Container", "de");
  assert.match(label, /Schrägansicht/);
  assert.equal(productPhotoLabel(src, 4, "High-Cube-Container", "de"), label);
  const unreviewed = productPhotoLabel("/images/unreviewed.jpg", 2, "Kontener", "pl");
  assert.equal(unreviewed, "Zdjęcie produktu 3 – Kontener");
  assert.equal(productPhotoMetadata("/images/unreviewed.jpg", 2, "Kontener", "pl").description, "");
  const german = productPhotoMetadata(src, 1, "Container", "de");
  const polish = productPhotoMetadata(src, 1, "Kontener", "pl");
  for (const [lang, productName, localized] of [["pl", "Kontener", polish], ["de", "Container", german]]) {
    assert.equal(localized.alt, productPhotoLabel(src, 1, productName, lang));
    assert.deepEqual(productPhotoMetadata(src, 4, productName, lang), localized);
    assert.ok(localized.title && localized.description);
  }
  assert.notEqual(polish.description, german.description);
});
