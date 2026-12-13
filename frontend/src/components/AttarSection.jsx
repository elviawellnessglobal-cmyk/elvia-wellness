/*
  AttarSection.jsx — homepage block for the attar collection (RAVE + SILVA).
  Placed first on the home page (right after the marquee). Adding to cart needs no login.
*/
import { useState, useRef, useEffect } from "react";
import CrawlLink from "./CrawlLink";
import { ATTAR_LIST } from "../data/attars";
import { PRODUCTS } from "../data/products";
import { ATTAR_MRP, ATTAR_OFFER } from "../config/attarOffer";

function AttarCard({ attar, navigate, addToCart, addReveal }) {
  const [added, setAdded] = useState(false);
  const ref = useRef(null);
  const product = PRODUCTS[attar.route];

  useEffect(() => {
    if (ref.current && addReveal) addReveal(ref.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once on mount
  }, []);

  function handleAdd(e) {
    e.stopPropagation();
    addToCart(attar.route);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <article ref={ref} className="reveal attar-card" onClick={() => navigate(attar.route)}>
      <div className="attar-img-wrap">
        <img
          src={attar.images[0]}
          loading="lazy"
          decoding="async"
          alt={`${attar.name} roll-on attar perfume oil by KAEORN`}
          className="attar-img"
        />
        <span className="attar-tag">{Math.round(((ATTAR_MRP - product.price) / ATTAR_MRP) * 100)}% OFF</span>
      </div>

      <div className="attar-info">
        <span className="attar-kicker">
          {attar.audience} · Roll-on attar
        </span>
        <h3 className="attar-name">
          <CrawlLink to={attar.route}>{attar.name}</CrawlLink>
        </h3>
        <p className="attar-tagline">{attar.tagline}</p>
        <div className="attar-notes">
          {[...attar.notes.top.slice(0, 1), ...attar.notes.heart.slice(0, 1), ...attar.notes.base.slice(0, 1)].map(
            (n) => (
              <span key={n} className="attar-pill">
                {n}
              </span>
            ),
          )}
        </div>

        <div className="attar-price-row">
          <span className="attar-price">₹{product.price}</span>
          <span className="attar-mrp">₹{ATTAR_MRP}</span>
        </div>

        <div className="attar-actions">
          <button
            className="attar-btn attar-btn-ghost"
            onClick={(e) => {
              e.stopPropagation();
              navigate(attar.route);
            }}
          >
            Discover →
          </button>
          <button className={`attar-btn attar-btn-fill${added ? " is-added" : ""}`} onClick={handleAdd}>
            {added ? "Added ✓" : "+ Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function AttarSection({ navigate, addReveal, addToCart }) {
  return (
    <>
      <style>{css}</style>
      <section className="attar-section-home" id="attar">
        <div className="attar-head">
          <p className="attar-eyebrow">
            <span className="attar-eyebrow-line" />
            New · The Attar Collection
          </p>
          <h2 className="attar-title">
            Concentrated.
            <br />
            <em>Unforgettable.</em>
          </h2>
          <p className="attar-intro">
            Two roll-on perfume oils, worn close to the skin and made to linger.
          </p>
          <div className="attar-duo">
            <span className="attar-duo-dot" />
            ANY 2 ATTARS FOR ₹{ATTAR_OFFER.pairPrice} · APPLIED AUTOMATICALLY
            <span className="attar-duo-dot" />
          </div>
        </div>

        <div className="attar-grid">
          {ATTAR_LIST.map((a) => (
            <AttarCard key={a.id} attar={a} navigate={navigate} addToCart={addToCart} addReveal={addReveal} />
          ))}
        </div>
      </section>
    </>
  );
}

const css = `
.attar-section-home { padding: clamp(4rem, 9vw, 8rem) clamp(1.25rem, 5vw, 4rem); max-width: 1200px; margin: 0 auto; font-family: 'DM Mono', monospace; }
.attar-head { text-align: center; margin-bottom: clamp(2.5rem, 6vw, 4.5rem); }
.attar-eyebrow { display: inline-flex; align-items: center; gap: 12px; font-size: .6rem; letter-spacing: .26em; text-transform: uppercase; color: var(--muted, #888); margin: 0 0 1.2rem; }
.attar-eyebrow-line { display: inline-block; width: 28px; height: 1px; background: var(--muted, #888); }
.attar-title { font-family: 'Cormorant Garamond', serif; font-weight: 300; font-size: clamp(3rem, 7vw, 5.2rem); line-height: .95; letter-spacing: -.01em; color: var(--ink, #0d0c0b); margin: 0; }
.attar-title em { font-style: italic; color: #c9a96e; }
.attar-intro { font-family: 'Cormorant Garamond', serif; font-size: clamp(1rem, 1.8vw, 1.2rem); line-height: 1.8; color: var(--muted, #777); max-width: 520px; margin: 1.6rem auto 1.4rem; }
.attar-duo { display: inline-flex; align-items: center; gap: 10px; background: #0d0c0b; color: #c9a96e; padding: 10px 18px; font-size: .58rem; letter-spacing: .2em; }
.attar-duo-dot { width: 4px; height: 4px; border-radius: 50%; background: rgba(201,169,110,.6); flex-shrink: 0; }
.attar-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: clamp(1.25rem, 3vw, 2.5rem); }
.attar-card { background: var(--paper, #fff); cursor: none; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--border, #eee); }
.attar-img-wrap { position: relative; background: #0d0c0b; aspect-ratio: 3 / 4; overflow: hidden; }
.attar-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .9s cubic-bezier(.22,1,.36,1); }
.attar-card:hover .attar-img { transform: scale(1.04); }
.attar-tag { position: absolute; top: 14px; left: 14px; background: #b91c1c; color: #fff; font-size: .55rem; letter-spacing: .18em; padding: 5px 10px; }
.attar-info { padding: clamp(1.1rem, 2.5vw, 1.8rem); display: flex; flex-direction: column; gap: .5rem; flex: 1; }
.attar-kicker { font-size: .58rem; letter-spacing: .22em; text-transform: uppercase; color: var(--muted, #888); }
.attar-name { font-family: 'Cormorant Garamond', serif; font-weight: 400; font-size: clamp(1.9rem, 3.4vw, 2.5rem); margin: 0; color: var(--ink, #0d0c0b); }
.attar-tagline { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 1.1rem; color: #8a6d2f; margin: 0; }
.attar-notes { display: flex; flex-wrap: wrap; gap: 6px; margin: .3rem 0; }
.attar-pill { border: 1px solid #e3ddd3; border-radius: 40px; padding: 4px 11px; font-size: .62rem; letter-spacing: .04em; color: #444; background: #faf8f4; }
.attar-price-row { display: flex; align-items: baseline; gap: 10px; margin-top: auto; padding-top: .6rem; }
.attar-price { font-family: 'Cormorant Garamond', serif; font-size: 1.7rem; color: #b91c1c; }
.attar-mrp { font-family: 'Cormorant Garamond', serif; font-size: 1.1rem; color: #aaa; text-decoration: line-through; }
.attar-actions { display: flex; gap: 10px; margin-top: .4rem; }
.attar-btn { flex: 1; padding: 13px 14px; font-size: .62rem; letter-spacing: .16em; text-transform: uppercase; font-family: 'DM Mono', monospace; cursor: none; border: 1px solid #0d0c0b; }
.attar-btn-ghost { background: transparent; color: #0d0c0b; }
.attar-btn-fill { background: #0d0c0b; color: #fff; }
.attar-btn-fill.is-added { background: #2a2520; }
@media (max-width: 640px) {
  .attar-grid { grid-template-columns: 1fr; }
  .attar-duo { font-size: .5rem; letter-spacing: .14em; padding: 9px 12px; }
}
`;
