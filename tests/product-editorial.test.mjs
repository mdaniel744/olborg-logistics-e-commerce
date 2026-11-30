import test from "node:test";
import assert from "node:assert/strict";
import { productEditorial, productEditorialSpecs } from "../src/lib/productEditorial.js";
import { productPhotoLabel } from "../src/lib/productPhotoLabels.js";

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
  assert.equal(editorial.title, "20 Fuß High Cube Container, neu, RAL 5010");
  assert.equal(productEditorial(product, "pl").title, "Kontener High Cube 20 stóp, nowy, RAL 5010");
  assert.equal(productEditorial({ ...product, container_type: "other" }, "de").title,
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
  const compact = { ...product, slug_pl: "10-fus-high-cube-container", size_needs_verification: true };
  const editorial = productEditorial(compact, "pl");
  assert.equal(editorial.size, null);
  assert.doesNotMatch(editorial.title, /\b(10|20) stóp/);
  assert.match(editorial.summary, /potwierdź długość/);
  assert.ok(productEditorialSpecs(compact, "pl").every(([label, value]) =>
    label !== "Klasa długości" && label !== "Wysokość zewnętrzna" && !value.includes("6,06")));
});

test("audited alt text follows the image asset when images are reordered", () => {
  const src = "https://images.example.test/8a8f-ea5129ff86b0/0451be0b-29a0-4038-8a8f-ea5129ff86b0.jpg?v=1";
  const label = productPhotoLabel(src, 1, "High-Cube-Container", "de");
  assert.match(label, /Schrägansicht/);
  assert.equal(productPhotoLabel(src, 4, "High-Cube-Container", "de"), label);
  const unreviewed = productPhotoLabel("/images/unreviewed.jpg", 2, "Kontener", "pl");
  assert.equal(unreviewed, "Zdjęcie produktu 3 – Kontener");
});
