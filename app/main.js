/* DealSleigh — main.js
   State, filtering, sorting, hash routing, and the honest-deal math:
   discount, deal score, and the verdict on whether a sale is really a deal.
   Rendering lives in views.js; the deals live in data.js. */

"use strict";

/* ---------- deal math ---------- */

/** Discount percent of a deal, 0..100, from its two checked prices. */
function discountPct(deal) {
  if (!deal.usualPrice || deal.usualPrice <= 0) return 0;
  return ((deal.usualPrice - deal.salePrice) / deal.usualPrice) * 100;
}

/** Dollars saved versus the usual price. */
function savings(deal) {
  return Math.max(0, deal.usualPrice - deal.salePrice);
}

/**
 * Deal score, 0..100. The discount percent carries the score, plus up to
 * 10 points for dollars saved (a $300 saving is worth the full bonus),
 * so a deep cut on a big-ticket item outranks a deep cut on a trinket.
 */
function dealScore(deal) {
  const pct = discountPct(deal);
  const bonus = Math.min(savings(deal), 300) / 30;
  return Math.min(100, Math.round(pct + bonus));
}

/**
 * The honest signal: is this really a deal? Bands are set from the depth
 * of the discount alone, so a 10%-off "sale" can never read as a bargain.
 */
function verdict(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return { label: "Great deal", cls: "verdict-great",
    why: "Half price or better — a genuinely deep cut." };
  if (pct >= 35) return { label: "Good deal", cls: "verdict-good",
    why: "A solid cut, well below the usual price." };
  if (pct >= 20) return { label: "OK deal", cls: "verdict-ok",
    why: "A real saving, but not a standout." };
  return { label: "Mild — routine sale", cls: "verdict-mild",
    why: "A small cut. Worth it only if you wanted it anyway." };
}

/** "$1,049.00" style price. */
function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** "Nov 27, 2026 · 06:50 UTC" from an ISO timestamp. */
function checkedLabel(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (x) => String(x).padStart(2, "0");
  return months[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear() +
    " · " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC";
}

/* ---------- same product at another store ---------- */

/**
 * A product's comparison key: lowercased, parentheticals and punctuation
 * stripped, whitespace collapsed. Two deals compare only when their keys
 * are exactly equal — a MacBook Air 13-inch is never "the same" as the
 * 15-inch, and a near-miss is left out rather than shown as a match.
 */
function productKey(product) {
  return product.toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Other deals for the same product at a different store. */
function similarDeals(deal) {
  const key = productKey(deal.product);
  return DEALS.filter((other) =>
    other.id !== deal.id && other.store !== deal.store && productKey(other.product) === key);
}

/* ---------- filtering + sorting ---------- */

const state = { q: "", category: "All", store: "All", minDiscount: 0, sort: "score" };

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (q && !(deal.product + " " + deal.store).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || savings(b) - savings(a),
    savings: (a, b) => savings(b) - savings(a) || discountPct(b) - discountPct(a),
    price: (a, b) => a.salePrice - b.salePrice || discountPct(b) - discountPct(a),
  };
  return list.sort(by[state.sort] || by.score);
}

/* ---------- routing + wiring ---------- */

function currentDealId() {
  const m = location.hash.match(/^#\/deal\/([A-Za-z0-9_-]+)$/);
  return m ? m[1] : null;
}

function render() {
  const id = currentDealId();
  const view = document.getElementById("view");
  const summary = document.getElementById("summary");
  if (id) {
    const deal = DEALS.find((d) => d.id === id);
    if (deal) {
      summary.textContent = "";
      view.innerHTML = renderDetail(deal, similarDeals(deal));
      document.title = deal.product + " — DealSleigh";
      window.scrollTo(0, 0);
      return;
    }
  }
  const list = filteredDeals();
  summary.innerHTML = "Showing <strong>" + list.length + "</strong> of <strong>" +
    DEALS.length + "</strong> deals · " +
    new Set(DEALS.map((d) => d.store)).size + " stores · prices checked Nov 27, 2026";
  view.innerHTML = list.length ? renderList(list) : renderEmpty(state);
  document.title = "DealSleigh — Black Friday deals, checked twice";
}

function fillSelect(el, values) {
  el.innerHTML = values.map((v) =>
    '<option value="' + escapeHtml(v) + '">' + escapeHtml(v) + "</option>").join("");
}

function init() {
  const categories = ["All"].concat([...new Set(DEALS.map((d) => d.category))].sort());
  const stores = ["All"].concat([...new Set(DEALS.map((d) => d.store))].sort());
  fillSelect(document.getElementById("category"), categories);
  fillSelect(document.getElementById("store"), stores);

  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  document.getElementById("category").addEventListener("change", (e) => { state.category = e.target.value; render(); });
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; render(); });
  document.getElementById("minDiscount").addEventListener("change", (e) => { state.minDiscount = Number(e.target.value); render(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  document.getElementById("controls").addEventListener("submit", (e) => e.preventDefault());
  window.addEventListener("hashchange", render);
  render();
}

document.addEventListener("DOMContentLoaded", init);
