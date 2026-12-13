/* Remembers WHERE a visitor came from (Instagram / Meta ad UTM tags, fbclid) for 30 days, so the
   order can store it and you can see which ad produced each sale. Nothing personal is stored.

   Use UTM tags on your Instagram ad URLs, e.g.
     https://kaeorn.com/perfume/rave?utm_source=instagram&utm_medium=paid&utm_campaign=attar_launch&utm_content=reel_1
   (Meta also appends fbclid automatically.) */
const KEY = "kaeorn_attribution";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

const clean = (v) => String(v || "").trim().slice(0, 150);

export function captureAttributionFromUrl() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const hit = {
      source: clean(params.get("utm_source")),
      medium: clean(params.get("utm_medium")),
      campaign: clean(params.get("utm_campaign")),
      content: clean(params.get("utm_content")),
      term: clean(params.get("utm_term")),
      fbclid: clean(params.get("fbclid")),
    };
    const hasTags = Object.values(hit).some(Boolean);

    if (hasTags) {
      // A tagged click always wins (it is the most recent ad the person clicked).
      if (hit.fbclid && !hit.source) {
        hit.source = "meta";
        hit.medium = hit.medium || "paid";
      }
      localStorage.setItem(KEY, JSON.stringify({ ...hit, landingPath: window.location.pathname, at: Date.now() }));
      return;
    }

    // No tags: if they opened the link inside Instagram's in-app browser, note that (only if nothing stored yet).
    if (!localStorage.getItem(KEY) && /Instagram/i.test(navigator.userAgent || "")) {
      localStorage.setItem(
        KEY,
        JSON.stringify({ source: "instagram", medium: "in-app", landingPath: window.location.pathname, at: Date.now() }),
      );
    }
  } catch {
    /* storage unavailable - ignore */
  }
}

export function getAttribution() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const a = JSON.parse(raw);
    if (!a || (a.at && Date.now() - a.at > TTL_MS)) {
      localStorage.removeItem(KEY);
      return null;
    }
    const { at, ...rest } = a; // eslint-disable-line no-unused-vars
    return rest;
  } catch {
    return null;
  }
}
