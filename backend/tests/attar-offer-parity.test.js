/* The storefront (frontend/src/config/attarOffer.js) only DISPLAYS the attar duo deal; the server
   (backend/config/attarOffer.js) CHARGES it. If they ever disagree the customer sees one price and pays
   another — this test fails the moment they drift. Run: npm test (from /backend) */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const server = require("../config/attarOffer");

test("storefront and server attar duo rules are identical", async () => {
  const fe = await import(pathToFileURL(path.resolve(__dirname, "../../frontend/src/config/attarOffer.js")).href);

  assert.deepEqual(fe.ATTAR_OFFER, server.ATTAR_OFFER);

  const it = (id, quantity, price = 300) => ({ id, quantity, price });
  const carts = [
    [],
    [it("rave", 1)],
    [it("rave", 1), it("silva", 1)],
    [it("rave", 2)],
    [it("rave", 2), it("silva", 1)],
    [it("rave", 3), it("silva", 3)],
    [it("rave", 1), it("the-noir-men", 2, 1399)],
    [it("rave", 1, 250), it("silva", 1, 400)],
  ];
  for (const items of carts) {
    assert.deepEqual(fe.computeAttarDuoDiscount(items), server.computeAttarDuoDiscount(items), JSON.stringify(items));
  }
});

test("pricing promise: 1 = ₹300, 2 = ₹499, 3 = ₹799, 4 = ₹998", () => {
  const total = (q) => {
    const d = server.computeAttarDuoDiscount([{ id: "rave", price: 300, quantity: q }]);
    return 300 * q - d.discountAmount;
  };
  assert.deepEqual([1, 2, 3, 4].map(total), [300, 499, 799, 998]);
});
