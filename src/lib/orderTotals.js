import { round2 } from "./format.js";

// The feed rounds after conversion and VAT. Reapplying VAT to a rounded net
// price can change the advertised amount by a cent. Zero-rated orders use net.
export function grossUnitPrice(net, vatRate, quote) {
  if (!Number.isFinite(net)) return null;
  const calculated = round2(net * (1 + vatRate / 100));
  return vatRate > 0 && quote?.rate === vatRate && quote.net === net &&
    Number.isFinite(quote.gross) && Math.abs(round2(quote.gross - calculated)) <= 0.01
    ? quote.gross : calculated;
}

export function calculateLineTotals(lines, deliveryCharge, vatRate) {
  let net = 0;
  let gross = 0;
  for (const { unit_price_net: unitNet, market_quote: quote, quantity } of lines) {
    if (!Number.isFinite(unitNet) || unitNet <= 0 || !Number.isInteger(quantity) || quantity < 1) return null;
    net += unitNet * quantity;
    gross += grossUnitPrice(unitNet, vatRate, quote) * quantity;
  }
  return calculateOrderTotals({ itemsNet: round2(net), itemsGross: round2(gross), deliveryCharge, vatRate });
}

export function calculateOrderTotals({ itemsNet, deliveryCharge, vatRate, itemsGross = grossUnitPrice(itemsNet, vatRate) }) {
  if (![itemsNet, itemsGross, deliveryCharge, vatRate].every(Number.isFinite)) return null;
  if (itemsNet < 0 || itemsGross < itemsNet || deliveryCharge < 0 || vatRate < 0) return null;

  const deliveryNet = round2(deliveryCharge / (1 + vatRate / 100));
  const itemsVat = round2(itemsGross - itemsNet);
  const deliveryVat = round2(deliveryCharge - deliveryNet);
  const vatAmount = round2(itemsVat + deliveryVat);

  return {
    items_net: round2(itemsNet),
    items_gross: itemsGross,
    delivery_net: deliveryNet,
    delivery_charge: round2(deliveryCharge),
    net_subtotal: round2(itemsNet + deliveryNet),
    vat_rate: vatRate,
    vat_amount: vatAmount,
    gross_total: round2(itemsGross + deliveryCharge),
  };
}
