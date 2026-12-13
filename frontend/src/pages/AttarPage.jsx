import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { ld, productJsonLd, breadcrumbJsonLd } from "../seo/schema";
import ProductReviews from "../components/ProductReviews";
import useProductReviews from "../hooks/useProductReviews";
import { useCart } from "../context/CartContext";
import { PRODUCTS } from "../data/products";
import { ATTAR_HOW_TO_APPLY, otherAttar } from "../data/attars";
import { ATTAR_MRP, ATTAR_SALE_PRICE, ATTAR_OFFER } from "../config/attarOffer";

const SITE = "https://kaeorn.com";

/* ── ACCORDION ── */
function Accordion({ title, id, open, setOpen, children }) {
  const isOpen = open === id;
  return (
    <div style={styles.accordionItem}>
      <div style={styles.accordionHeader} onClick={() => setOpen(isOpen ? null : id)}>
        {title}
        <span>{isOpen ? "−" : "+"}</span>
      </div>
      {isOpen && <div style={styles.accordionContent}>{children}</div>}
    </div>
  );
}

function NoteRow({ label, notes }) {
  return (
    <div style={styles.noteRow}>
      <span style={styles.noteLabel}>{label}</span>
      <div style={styles.notePills}>
        {notes.map((n) => (
          <span key={n} style={styles.notePill}>
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * One product page for every attar (RAVE, SILVA). Content comes from data/attars.js,
 * price from data/products.js. No login is needed to add to cart or check out.
 */
export default function AttarPage({ attar }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const other = otherAttar(attar.id);
  const product = PRODUCTS[attar.route];

  // On the server (build-time prerender) render visible so crawlers see the content.
  const [visible, setVisible] = useState(typeof window === "undefined");
  const [added, setAdded] = useState(false);
  const [open, setOpen] = useState("description");
  const [currentImage, setCurrentImage] = useState(0);
  const productRef = useRef(null);
  const galleryRef = useRef(null);
  const reviewsData = useProductReviews(attar.id);

  const off = Math.round(((ATTAR_MRP - ATTAR_SALE_PRICE) / ATTAR_MRP) * 100);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.15 });
    productRef.current && obs.observe(productRef.current);
    return () => obs.disconnect();
  }, []);

  function goTo(n) {
    const idx = (n + attar.images.length) % attar.images.length;
    setCurrentImage(idx);
    galleryRef.current?.scrollTo({ left: idx * galleryRef.current.offsetWidth, behavior: "smooth" });
  }

  function handleOrderNow() {
    addToCart(attar.route);
    navigate("/cart");
  }

  function handleAddToCart() {
    addToCart(attar.route);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  function handleAddBoth() {
    addToCart(attar.route);
    addToCart(other.route);
    navigate("/cart");
  }

  const ogImage = `${SITE}${attar.images[0]}`;
  const url = `${SITE}${attar.route}`;

  return (
    <>
      <Helmet>
        <title>{`${attar.name} — Roll-On Attar Perfume Oil | KAEORN`}</title>
        <meta name="description" content={attar.metaDescription} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={`${attar.name} — Roll-On Attar Perfume Oil | KAEORN`} />
        <meta property="og:description" content={attar.metaDescription} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="product" />
        <script type="application/ld+json">
          {ld(
            productJsonLd(attar.route, {
              description: `${attar.name} by KAEORN — ${attar.intro}`,
              category: `${attar.audience} · Attar`,
              images: attar.images.map((i) => `${SITE}${i}`),
              rating: reviewsData.summary,
              reviews: reviewsData.reviews,
            }),
          )}
        </script>
        <script type="application/ld+json">
          {ld(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: attar.name, path: attar.route },
            ]),
          )}
        </script>
      </Helmet>

      <style>{css}</style>

      <section
        ref={productRef}
        className="attar-section"
        style={{ ...styles.productSection, ...(visible ? styles.show : styles.hide) }}
      >
        {/* ── GALLERY ── */}
        <div style={styles.galleryWrap}>
          <div
            ref={galleryRef}
            className="gallery-scroll"
            style={styles.gallery}
            onScroll={(e) => setCurrentImage(Math.round(e.target.scrollLeft / e.target.offsetWidth))}
          >
            {attar.images.map((img, i) => (
              <div key={img} style={styles.slide}>
                <img
                  src={img}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding="async"
                  alt={`${attar.name} roll-on attar by KAEORN — ${i === 0 ? "bottle" : "label detail"}`}
                  style={styles.mainImage}
                />
              </div>
            ))}
          </div>

          <button style={styles.navBtn} onClick={() => goTo(currentImage - 1)} aria-label="Previous image">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 2L4 7L9 12" stroke="#111" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            style={{ ...styles.navBtn, left: "auto", right: 16 }}
            onClick={() => goTo(currentImage + 1)}
            aria-label="Next image"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 2L10 7L5 12" stroke="#111" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div style={styles.dots}>
            {attar.images.map((_, i) => (
              <div
                key={i}
                onClick={() => goTo(i)}
                style={{
                  ...styles.dot,
                  width: i === currentImage ? 20 : 6,
                  background: i === currentImage ? "#c9a96e" : "rgba(255,255,255,0.55)",
                }}
              />
            ))}
          </div>
        </div>

        {/* ── DETAILS ── */}
        <div style={styles.detailsColumn}>
          <div style={styles.inner}>
            <p style={styles.category}>
              {attar.audience} · Roll-On Attar · Perfume Oil
            </p>
            <h1 style={styles.productTitle}>{attar.name}</h1>
            <span style={styles.volume}>{attar.family}</span>

            {/* ── SALE BANNER ── */}
            <div style={styles.saleBanner}>
              <span style={styles.saleBannerDot} />
              <span style={styles.saleBannerText}>New Launch · Limited Period Offer</span>
              <span style={styles.saleBannerDot} />
            </div>

            {/* ── PRICE ── */}
            <div style={styles.priceWrap}>
              <span style={styles.price}>₹{product.price}</span>
              <span style={styles.originalPrice}>₹{product.mrp || ATTAR_MRP}</span>
              <span style={styles.saveBadge}>{off}% OFF</span>
            </div>

            {/* ── DUO OFFER ── */}
            <div style={styles.duoBox}>
              <div>
                <p style={styles.duoTitle}>ATTAR DUO · ANY 2 FOR ₹{ATTAR_OFFER.pairPrice}</p>
                <p style={styles.duoText}>
                  Pair {attar.name} with {other.name} (or any two attars). Applied automatically at checkout.
                </p>
              </div>
              <button style={styles.duoBtn} onClick={handleAddBoth}>
                Add both · ₹{ATTAR_OFFER.pairPrice}
              </button>
            </div>

            <p style={styles.tagline}>{attar.tagline}</p>
            <p style={styles.subtitle}>{attar.intro}</p>

            <div style={styles.ctaRow}>
              <button style={styles.buyButton} onClick={handleOrderNow}>
                Order Now
              </button>
              <button
                style={{ ...styles.addToCartBtn, ...(added ? styles.addedBtn : {}) }}
                onClick={handleAddToCart}
              >
                {added ? "Added ✓" : "Add to Cart"}
              </button>
            </div>

            <p style={styles.trustLine}>
              No account needed · Free shipping · Secure checkout
            </p>

            {/* ── ACCORDIONS ── */}
            <div style={styles.accordionWrap}>
              <Accordion title="DESCRIPTION" id="description" open={open} setOpen={setOpen}>
                {attar.description}
              </Accordion>

              <Accordion title="HOW IT MAKES YOU FEEL" id="feel" open={open} setOpen={setOpen}>
                {attar.feel}
              </Accordion>

              <Accordion title="NOTES" id="notes" open={open} setOpen={setOpen}>
                <NoteRow label="Top" notes={attar.notes.top} />
                <NoteRow label="Heart" notes={attar.notes.heart} />
                <NoteRow label="Base" notes={attar.notes.base} />
              </Accordion>

              <Accordion title="PERFORMANCE" id="performance" open={open} setOpen={setOpen}>
                {attar.performance}
              </Accordion>

              <Accordion title="HOW TO APPLY" id="apply" open={open} setOpen={setOpen}>
                {ATTAR_HOW_TO_APPLY}
              </Accordion>

              <Accordion title="KAEORN PHILOSOPHY" id="philosophy" open={open} setOpen={setOpen}>
                Kaeorn was built on the belief that luxury should feel effortless, not loud. Every fragrance is
                designed to enhance who you already are — not to make a statement, but to leave an impression.
                Quiet. Intentional. Made in India, for the world.
              </Accordion>
            </div>

            <p style={styles.otherLink}>
              Also in the attar collection:{" "}
              <Link to={other.route} style={{ color: "inherit" }}>
                {other.name}
              </Link>
            </p>
          </div>
        </div>
      </section>

      <ProductReviews productId={attar.id} productName={attar.name} data={reviewsData} />
    </>
  );
}

/* ── SCOPED CSS ── */
const css = `
  @keyframes slideIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
  .gallery-scroll::-webkit-scrollbar { display: none; }
  @media (max-width: 767px) {
    .attar-section { gap: 28px !important; margin: 28px auto !important; padding: 0 16px !important; }
    .attar-section h1 { font-size: 34px !important; }
  }
`;

/* ── STYLES ── */
const styles = {
  productSection: {
    display: "flex",
    flexWrap: "wrap",
    gap: 70,
    maxWidth: 1200,
    margin: "75px auto",
    padding: "0 24px",
    fontFamily: "Inter, sans-serif",
  },
  hide: { opacity: 0, transform: "translateY(40px)" },
  show: { opacity: 1, transform: "translateY(0)", transition: "0.9s ease" },
  gallery: { display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none" },
  galleryWrap: { flex: 1, minWidth: 300, position: "relative", borderRadius: 24, overflow: "hidden", alignSelf: "flex-start", background: "#0d0c0b" },
  navBtn: {
    position: "absolute",
    left: 16,
    top: "50%",
    transform: "translateY(-50%)",
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.85)",
    border: "0.5px solid rgba(0,0,0,0.1)",
    cursor: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  dots: { position: "absolute", bottom: 18, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 },
  dot: { height: 6, borderRadius: 3, cursor: "none", transition: "all 0.3s ease" },
  slide: { minWidth: "100%", scrollSnapAlign: "center" },
  mainImage: { width: "100%", display: "block", objectFit: "cover" },
  detailsColumn: {
    flex: 1,
    minWidth: 300,
    borderRadius: 28,
    position: "relative",
    overflow: "hidden",
    background: "#fff",
    border: "1px solid #eee",
  },
  inner: { position: "relative", padding: "40px" },
  category: { fontSize: 12, letterSpacing: 2.5, color: "#888", textTransform: "uppercase" },
  productTitle: { fontSize: 40, fontWeight: 500, margin: "8px 0 4px" },
  volume: {
    fontSize: 11,
    color: "#9a9089",
    letterSpacing: "0.1em",
    fontFamily: "'DM Mono', monospace",
    display: "block",
    marginBottom: "16px",
    textTransform: "uppercase",
  },
  saleBanner: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    background: "#b91c1c",
    padding: "8px 16px",
    marginBottom: "18px",
    fontFamily: "'DM Mono', monospace",
    animation: "slideIn 0.5s ease forwards",
  },
  saleBannerText: { fontSize: "0.58rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#fff" },
  saleBannerDot: { display: "inline-block", width: "4px", height: "4px", borderRadius: "50%", background: "rgba(255,255,255,0.5)", flexShrink: 0 },
  priceWrap: { display: "flex", gap: 12, alignItems: "baseline", marginBottom: 16, flexWrap: "wrap" },
  price: { fontSize: 30, fontWeight: 500, color: "#b91c1c", fontFamily: "'Cormorant Garamond', serif" },
  originalPrice: { fontSize: 18, fontWeight: 400, color: "#aaa", textDecoration: "line-through", fontFamily: "'Cormorant Garamond', serif" },
  saveBadge: {
    fontFamily: "'DM Mono', monospace",
    fontSize: "8px",
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    background: "#b91c1c",
    color: "#fff",
    padding: "4px 10px",
    alignSelf: "center",
  },
  duoBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    flexWrap: "wrap",
    border: "1px solid #c9a96e",
    background: "rgba(201,169,110,0.08)",
    borderRadius: 14,
    padding: "14px 16px",
    marginBottom: 20,
  },
  duoTitle: { margin: 0, fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.16em", color: "#0d0c0b" },
  duoText: { margin: "6px 0 0", fontSize: 13, color: "#666", lineHeight: 1.5, maxWidth: 300 },
  duoBtn: {
    padding: "11px 18px",
    borderRadius: 40,
    border: "1px solid #0d0c0b",
    background: "#0d0c0b",
    color: "#fff",
    fontSize: 12.5,
    cursor: "none",
    whiteSpace: "nowrap",
  },
  tagline: { fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 21, color: "#8a6d2f", margin: "0 0 8px" },
  subtitle: { fontSize: 15.5, color: "#555", lineHeight: 1.85, margin: 0 },
  ctaRow: { display: "flex", gap: 14, marginTop: 22, flexWrap: "wrap" },
  buyButton: { padding: "16px 34px", borderRadius: 50, background: "#111", color: "#fff", border: "none", cursor: "none", fontSize: 14 },
  addToCartBtn: { padding: "16px 34px", borderRadius: 50, border: "1px solid #111", background: "transparent", cursor: "none", fontSize: 14 },
  addedBtn: { background: "#111", color: "#fff" },
  trustLine: { fontFamily: "'DM Mono', monospace", fontSize: 10.5, letterSpacing: "0.12em", color: "#999", marginTop: 14, textTransform: "uppercase" },
  accordionWrap: { marginTop: 30, borderTop: "1px solid #eee" },
  accordionItem: { borderBottom: "1px solid #eee", padding: "22px 0" },
  accordionHeader: { display: "flex", justifyContent: "space-between", cursor: "none", fontSize: 13, letterSpacing: 2, fontWeight: 500 },
  accordionContent: { marginTop: 16, fontSize: 15, lineHeight: 1.9, color: "#555" },
  noteRow: { display: "flex", gap: 16, alignItems: "baseline", padding: "8px 0", flexWrap: "wrap" },
  noteLabel: { width: 54, fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9a9089" },
  notePills: { display: "flex", gap: 8, flexWrap: "wrap" },
  notePill: { border: "1px solid #e3ddd3", borderRadius: 40, padding: "6px 14px", fontSize: 13, color: "#333", background: "#faf8f4" },
  otherLink: { marginTop: 26, fontSize: 13, color: "#888" },
};
