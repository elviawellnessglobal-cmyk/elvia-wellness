/* =========================================================
   ATTAR COLLECTION — RAVE + SILVA
   Page copy / notes. Prices live in data/products.js (and in
   MongoDB via backend/seedAttars.js — the server charges those).
========================================================= */

export const ATTARS = {
  rave: {
    id: "rave",
    route: "/perfume/rave",
    name: "RAVE",
    audience: "For Him",
    family: "Ambery · Aromatic",
    tagline: "Electric. Spiced. Unapologetic.",
    intro:
      "A bold, ambery-aromatic attar that opens like a spark, with bright bergamot and crackling pepper, then settles into a smooth, addictive base of tonka, cocoa and amberwood.",
    description:
      "RAVE is made for the nights you walk in and the room notices. It opens with a bright, peppery lift of bergamot with pink and white pepper, then turns aromatic and woody as clary sage meets cedarwood. As it warms on skin, the dry-down turns creamy and dark: tonka bean, cocoa and amberwood. A confident, softly sweet trail that stays with you long after you have left the room.",
    feel:
      "Confident and magnetic, with a warm edge. RAVE is for evenings, gatherings and every moment you want to arrive with presence.",
    notes: {
      top: ["Bergamot", "Pink Pepper", "White Pepper"],
      heart: ["Clary Sage", "Cedarwood"],
      base: ["Tonka Bean", "Cocoa", "Amberwood"],
    },
    performance:
      "As a concentrated roll-on attar, RAVE sits close to the skin and wears long: a little goes a long way. Your skin's warmth lets the sweet, ambery base bloom slowly through the day and into the night. Expect a rich, personal presence rather than a loud cloud.",
    images: ["/images/attar/rave-1.jpg", "/images/attar/rave-2.jpg"],
    accent: "#c9a96e",
    metaDescription:
      "RAVE by KAEORN — a bold ambery-aromatic roll-on attar. Bergamot, pepper, clary sage, cedarwood, tonka bean, cocoa and amberwood. ₹300 (MRP ₹799), any 2 attars for ₹499.",
  },

  silva: {
    id: "silva",
    route: "/perfume/silva",
    name: "SILVA",
    audience: "Unisex",
    family: "Oriental · Woody · Smoky",
    tagline: "Smoke. Oud. Quiet power.",
    intro:
      "A deep oriental attar: a velvety, fruit-bright opening of davana and bergamot, a heart of aromatic rosemary and resinous oud, and a smoky base of leather, vetiver and musk.",
    description:
      "SILVA opens ripe and velvety: davana, lifted by the freshness of bergamot and a dry whisper of pepper. At its heart, aromatic rosemary meets rich, resinous oud, giving the scent depth and a hint of incense. Then it darkens beautifully. Leather, vetiver and musk leave a smoky, earthy trail that feels luxurious, warm and unmistakably yours.",
    feel:
      "Composed, rich and quietly commanding. Oriental luxury without the volume, made to be worn close and remembered.",
    notes: {
      top: ["Davana", "Bergamot", "Pepper"],
      heart: ["Rosemary", "Oud"],
      base: ["Musk", "Leather", "Vetiver"],
    },
    performance:
      "SILVA is a concentrated roll-on attar that melts into the skin and develops slowly. The oud and leather deepen as it warms, and the smoky vetiver-musk base lingers for hours. Wear it lightly for the day, or a touch more for evenings.",
    images: ["/images/attar/silva-1.jpg", "/images/attar/silva-2.jpg"],
    accent: "#b8bcc2",
    metaDescription:
      "SILVA by KAEORN — a deep oriental roll-on attar. Davana, bergamot, rosemary, oud, musk, leather and vetiver. ₹300 (MRP ₹799), any 2 attars for ₹499.",
  },
};

export const ATTAR_LIST = [ATTARS.rave, ATTARS.silva];
export const otherAttar = (id) => (id === "rave" ? ATTARS.silva : ATTARS.rave);

export const ATTAR_HOW_TO_APPLY =
  "Roll the applicator once or twice over clean, dry pulse points: wrists, the sides of the neck, behind the ears. Let it settle without rubbing so the notes unfold naturally. Layering over an unscented moisturiser helps it last longer. Cap it firmly after use and reapply whenever you want to refresh it.";
