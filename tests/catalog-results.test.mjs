import test from "node:test";
import assert from "node:assert/strict";
import { filterCatalog, readCatalogSelection, sortCatalog } from "../src/lib/catalogResults.js";
import { hasStoredResultsScroll, rememberResultsScroll, restoreResultsScroll } from "../src/lib/browseReturn.js";
import { catalogSizeClass, listingSize } from "../src/lib/catalogDimensions.js";

const family = {
  id: "standard-20",
  size: "20ft",
  container_type: "standard",
  name_pl: "Kontener 20 stóp Standard",
  name_de: "20 Fuß Standard-Container",
  slug_de: "20-fuss-standard-container",
  variants: [
    {
      id: "new-blue", condition: "new", availability: "in_stock", color_ral: "RAL 5010", gross: 6000,
      featured_image: "/new.jpg", slug_de: "20-fuss-standard-container",
    },
    {
      id: "used-red", condition: "used", availability: "on_request", color_ral: "RAL 3009", gross: 3000,
      featured_image: "/used.jpg", slug_de: "20-fuss-standard-container-gebraucht",
    },
  ],
};

test("search, condition, and stock match the same variant and use its route and image", () => {
  const used = filterCatalog([family], {}, "gebraucht 20 Fuß RAL 3009")[0];
  assert.equal(used?.slug_de, "20-fuss-standard-container-gebraucht");
  assert.equal(used?.featured_image, "/used.jpg");
  assert.deepEqual(used?.variants.map((variant) => variant.id), ["used-red"]);
  assert.deepEqual(filterCatalog([family], { condition: "used" }, "RAL 5010"), []);
  assert.deepEqual(filterCatalog([family], { stock: "in_stock" }, "używany 20 stóp"), []);
  assert.equal(filterCatalog([family], { size: "20ft", type: "standard" }, "20ft")[0], family);
});

test("result parameters restore page and sort without overriding a collection preset", () => {
  const params = new URLSearchParams("q=RAL+5010&size=20ft&typ=open_side&condition=used&stock=unknown&sort=price_desc&page=3");
  assert.deepEqual(readCatalogSelection(params, { type: "standard" }), {
    filters: { size: "20ft", type: "standard", condition: "used", stock: null },
    query: "RAL 5010",
    sort: "price_desc",
    page: 3,
  });
});

test("a conflicting size is excluded from exact collections until the unit is verified", () => {
  assert.equal(catalogSizeClass("Handelsüblicher 10-Fuß-Container"), "10");
  assert.deepEqual(listingSize("20ft", ["Kontener 20-stopowy, RAL 5010"]), { size: "20ft", size_needs_verification: false });
  const disputed = { ...family.variants[0], ...listingSize("20ft", ["10-Fuß-Container weiß"]) };
  assert.equal(disputed.size, undefined);
  assert.equal(disputed.size_needs_verification, true);
  const uncertainFamily = { ...family, variants: [disputed, family.variants[1]] };
  assert.deepEqual(filterCatalog([uncertainFamily], { size: "20ft" })[0].variants.map((variant) => variant.id), ["used-red"]);
  assert.equal(filterCatalog([uncertainFamily], {})[0].variants.length, 2);
});

test("price sorting uses the same stock preference as the card and leaves unpriced rows last", () => {
  const cheaper = { id: "cheaper", variants: [{ availability: "in_stock", gross: 4000 }] };
  const unpriced = { id: "unpriced", variants: [{ availability: "in_stock" }] };
  const rows = [unpriced, family, cheaper];
  assert.deepEqual(sortCatalog(rows, "price_asc", (variant) => variant.gross).map((product) => product.id), ["cheaper", "standard-20", "unpriced"]);
  assert.deepEqual(sortCatalog(rows, "price_desc", (variant) => variant.gross).map((product) => product.id), ["standard-20", "cheaper", "unpriced"]);
});

test("browser Back restores scroll to the same filtered results history entry only", () => {
  const previousWindow = globalThis.window;
  const storage = new Map();
  let restored;
  const history = { state: { next: true }, replaceState(state) { this.state = state; } };
  const resultsHref = "http://127.0.0.1:3001/de/container?condition=used&sort=size&page=2";
  globalThis.window = {
    history,
    location: { href: resultsHref },
    scrollY: 748,
    sessionStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
    scrollTo: ({ top }) => { restored = top; },
  };
  try {
    rememberResultsScroll();
    const resultsEntry = history.state;
    history.state = { next: true };
    assert.equal(hasStoredResultsScroll(), false, "fresh visits to identical results start normally");
    history.state = resultsEntry;
    assert.equal(hasStoredResultsScroll(), true);
    restoreResultsScroll();
    assert.equal(restored, 748);
    assert.equal(hasStoredResultsScroll(), false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
