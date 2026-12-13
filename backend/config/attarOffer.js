/* =========================================================================
   ATTAR DUO OFFER — any 2 attars for ₹499
   -------------------------------------------------------------------------
   SERVER SOURCE OF TRUTH. Attars (RAVE, SILVA) are stored in MongoDB at the
   single sale price (₹300). Every PAIR of attars in the cart (any mix, e.g.
   RAVE + SILVA or RAVE + RAVE) costs ₹499 instead of ₹600:

     1 attar  -> ₹300
     2 attars -> ₹499
     3 attars -> ₹799   (one pair + one single)
     4 attars -> ₹998

   The storefront shows the same thing from frontend/src/config/attarOffer.js —
   KEEP THE TWO FILES IN SYNC. The browser can never set the charged amount.
========================================================================= */

const ATTAR_OFFER = {
  enabled: true,
  id: "attar-duo",
  name: "Attar Duo — any 2 for ₹499",
  productIds: ["rave", "silva"],
  pairPrice: 499,
};

const roundMoney = (n) => Math.round(Number(n) * 100) / 100;

/**
 * items: [{ productId | id, price, quantity }] — price MUST be the database price.
 * Returns { active, pairs, attarQuantity, attarSubtotal, discountAmount }.
 */
function computeAttarDuoDiscount(items) {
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

  // Pair up the dearest units first (they only differ if prices ever differ), never discount below 0.
  const sorted = [...lines].sort((a, b) => b - a);
  let discount = 0;
  for (let i = 0; i < pairs; i++) {
    const pairValue = sorted[i * 2] + sorted[i * 2 + 1];
    discount += Math.max(0, pairValue - ATTAR_OFFER.pairPrice);
  }
  discount = roundMoney(discount);

  return { active: discount > 0, pairs, attarQuantity, attarSubtotal, discountAmount: discount };
}

module.exports = { ATTAR_OFFER, computeAttarDuoDiscount };
