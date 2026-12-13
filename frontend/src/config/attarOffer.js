/* =========================================================================
   ATTAR DUO OFFER — any 2 attars for ₹499
   -------------------------------------------------------------------------
   Storefront copy of backend/config/attarOffer.js (the SERVER decides what is
   actually charged — this file only drives what the site SHOWS). Keep the two
   in sync: backend/tests/attar-offer-parity.test.js fails if they drift.

   Plain ES (no imports / import.meta / JSX) so it can be imported by Node tests.

     1 attar -> ₹300   2 -> ₹499   3 -> ₹799   4 -> ₹998
========================================================================= */

export const ATTAR_OFFER = {
  enabled: true,
  id: "attar-duo",
  name: "Attar Duo — any 2 for ₹499",
  productIds: ["rave", "silva"],
  pairPrice: 499,
};

/* Display-only numbers. */
export const ATTAR_MRP = 799; // struck-through "was" price
export const ATTAR_SALE_PRICE = 300;

const roundMoney = (n) => Math.round(Number(n) * 100) / 100;

/* items: [{ productId | id, price, quantity }]  (identical rules to the server) */
export function computeAttarDuoDiscount(items) {
  const none = { active: false, pairs: 0, attarQuantity: 0, attarSubtotal: 0, discountAmount: 0 };
  if (!ATTAR_OFFER.enabled) return none;

  const lines = [];
  for (const it of items || []) {
    const id = it.productId || it.id;
    if (!ATTAR_OFFER.productIds.includes(id)) continue;
    const q = Number(it.quantity);
    const p = Number(it.price);
    if (!Number.isInteger(q) || q < 1 || !Number.isFinite(p) || p <= 0) continue;
    for (let i = 0; i < q; i++) lines.push(p);
  }

  const attarQuantity = lines.length;
  const attarSubtotal = roundMoney(lines.reduce((s, p) => s + p, 0));
  const pairs = Math.floor(attarQuantity / 2);
  if (pairs < 1) return { ...none, attarQuantity, attarSubtotal };

  const sorted = [...lines].sort((a, b) => b - a);
  let discount = 0;
  for (let i = 0; i < pairs; i++) {
    discount += Math.max(0, sorted[i * 2] + sorted[i * 2 + 1] - ATTAR_OFFER.pairPrice);
  }
  discount = roundMoney(discount);

  return { active: discount > 0, pairs, attarQuantity, attarSubtotal, discountAmount: discount };
}
