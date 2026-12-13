/* =========================================================
   SEED ATTARS (RAVE + SILVA)

   Adds (or updates) the two attar products in MongoDB.
   The server ALWAYS charges the price stored here, so the
   storefront cannot sell them until this has been run.

   Usage (from /backend, with MONGO_URI in .env):

     node seedAttars.js

   Safe to re-run: it upserts by productId.

   PRICING
   • PRICE is the sale price of ONE attar (₹300; MRP ₹799 is display-only).
   • "Any 2 for ₹499" is applied by the server at checkout
     (config/attarOffer.js) — nothing to store here for it.
========================================================= */

require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

// Keep in sync with frontend/src/data/products.js
const PRICE = 300;

// First image is what shows on orders / emails, so it must be an absolute URL.
// (Served from the storefront's /public/images/attar folder; swap for Cloudinary URLs if you prefer.)
const SITE = process.env.SITE_URL || "https://kaeorn.com";

const PRODUCTS = [
  {
    productId: "rave",
    name: "RAVE",
    slug: "rave",
    category: "perfume",
    price: PRICE,
    images: [`${SITE}/images/attar/rave-1.jpg`],
    isActive: true,
  },
  {
    productId: "silva",
    name: "SILVA",
    slug: "silva",
    category: "perfume",
    price: PRICE,
    images: [`${SITE}/images/attar/silva-1.jpg`],
    isActive: true,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to database: ${mongoose.connection.name}`);

  for (const product of PRODUCTS) {
    const existing = await Product.findOne({ productId: product.productId });
    if (existing) {
      console.log(`Found existing "${existing.productId}" (₹${existing.price}) — updating.`);
    }

    const doc = await Product.findOneAndUpdate(
      { productId: product.productId },
      { $set: product },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    console.log(`✅ ${doc.productId} — ${doc.name} — ₹${doc.price}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
