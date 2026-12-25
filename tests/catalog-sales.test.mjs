import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { productEditorialSpecs } from "../src/lib/productEditorial.js";
import { variantGross } from "../src/lib/vat.js";
import { calculateLineTotals } from "../src/lib/orderTotals.js";

// Load the real market adapter and catalog, replacing only the database and network.
const source = await readFile(new URL("../src/lib/supabaseCatalog.js", import.meta.url), "utf8");
const mocks = {
  "@/data/catalog": "export const PRODUCTS = [];",
  "@/lib/supabaseClient": `
    export const STORE_ID = "test-store", isSupabaseConfigured = true;
    export const supabase = { from(table) {
      return { data: globalThis.catalogRows[table], select() { return this; }, eq() { return this; }, in() { return this; } };
    } };
  `,
};
const catalog = source.replace(/from "(@\/[^"]+)"/g, (_, name) => {
  const url = mocks[name] ? "data:text/javascript," + encodeURIComponent(mocks[name])
    : new URL("../src/" + name.slice(2) + ".js", import.meta.url).href;
  return "from " + JSON.stringify(url);
});
const { getProducts } = await import("data:text/javascript," + encodeURIComponent(catalog));

test("Ecom King product imports use market sales, translated specifications and a shared slug", async (t) => {
  const highCube = {
    id: "hc", name: "Kontener High Cube 20 stóp", description: "Opis", slug: "20-hc",
    currency: "EUR", price: 1980, sale_price: 1860, status: "active", stock_quantity: 1,
    attributes: { Size: "20ft HC", Floor: "Marinesperrholz", Payload: "~26.500kg", "Container Type": "Standard" },
  };
  globalThis.catalogRows = {
    products: [highCube, { ...highCube, id: "fallback" }, { ...highCube, id: "regular", sale_price: null }],
    translations: [
      { entity_id: "hc", field_name: "name", value: "20 Fuß High Cube Container" },
      { entity_id: "hc", field_name: "description", value: "Beschreibung" },
    ],
  };
  t.after(() => { delete globalThis.catalogRows; });
  t.mock.method(globalThis, "fetch", async (url) => {
    const pl = new URL(url).searchParams.get("locale") === "pl";
    const marketPrice = pl
      ? { currency: "PLN", includesVat: true, vatRate: 23, price: 10774.94, salePrice: 10121.91, netPrice: 8760.11, netSalePrice: 8229.2 }
      : { currency: "EUR", includesVat: true, vatRate: 19, price: 2356.2, salePrice: 2213.4, netPrice: 1980, netSalePrice: 1860 };
    return Response.json({ products: [
      { id: "hc", marketPrice },
      { id: "regular", marketPrice: { ...marketPrice, netSalePrice: pl ? 0 : 2200 } },
    ] });
  });
  const [sale, fallback, regular] = await getProducts({ freshPrices: true });
  assert.deepEqual([sale.price_eur_net, sale.price_pln_net], [1860, 8229.2]);
  assert.equal(variantGross(sale, {}, "PL").gross, 10121.91);
  assert.equal(variantGross(sale, {}, "DE").gross, 2213.4);
  const line = { unit_price_net: sale.price_pln_net, market_quote: sale.market_quotes.PL, quantity: 2 };
  assert.equal(calculateLineTotals([line], 1380, 23).gross_total, 21623.82);
  assert.equal(calculateLineTotals([line], 1380, 0).gross_total, 17838.4);
  assert.deepEqual([fallback.price_eur_net, fallback.price_pln_net], [1860, null]);
  assert.deepEqual([regular.price_eur_net, regular.price_pln_net], [1980, 8760.11]);
  assert.equal(sale.size, "20ft");
  assert.equal(sale.merchant_languages.de, true);
  assert.equal(fallback.merchant_languages.de, false);
  const pl = Object.fromEntries(productEditorialSpecs(sale, "pl"));
  const de = Object.fromEntries(productEditorialSpecs(sale, "de"));
  assert.equal(pl["Podłoga"], "Sklejka morska");
  assert.equal(pl["Rodzaj kontenera"], "High Cube");
  assert.equal(de.Boden, "Marinesperrholz");
  assert.equal(de.Nutzlast, "ca. 26 500 kg");
});
