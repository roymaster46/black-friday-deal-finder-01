/* DealSleigh — state, filtering, sorting, routing, deal score + verdict.
   Deal score (0-100) = discount %, capped at 80, +10 when the price is an
   all-time low, +10 when you save $100 or more. Verdict: GREAT DEAL at 50%
   off or more (or an all-time low at 35% off or more); GOOD DEAL at 35% off
   or more; OK DEAL at 20% off or more; otherwise MILD. */

function discountPct(deal) {
  return (deal.usualPrice - deal.salePrice) / deal.usualPrice * 100;
}

function isAllTimeLow(deal) {
  return /all-time low|lowest price/i.test(deal.evidence || "");
}

function verdictOf(deal) {
  var pct = discountPct(deal);
  if (pct >= 50 || (isAllTimeLow(deal) && pct >= 35)) return "GREAT DEAL";
  if (pct >= 35) return "GOOD DEAL";
  if (pct >= 20) return "OK DEAL";
  return "MILD";
}

function dealScore(deal) {
  var pct = discountPct(deal);
  var score = Math.min(Math.round(pct), 80);
  if (isAllTimeLow(deal)) score += 10;
  if (deal.usualPrice - deal.salePrice >= 100) score += 10;
  return Math.min(score, 100);
}

function normalizeTokens(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/([a-z])([0-9])/g, "$1 $2")
    .replace(/([0-9])([a-z])/g, "$1 $2")
    .split(" ")
    .filter(Boolean)
    .sort()
    .join(" ");
}

/* Same product at another store: token sets must match exactly, so a 55-inch
   TV never matches the 65-inch version of the same model line. */
function alsoAtOtherStores(deal) {
  var key = normalizeTokens(deal.product);
  return DEALS.filter(function (other) {
    return other.id !== deal.id && normalizeTokens(other.product) === key;
  });
}

var state = { q: "", category: "all", store: "all", minDiscount: 0, verdict: "all", sort: "score" };

function applyFilters() {
  var q = state.q.trim().toLowerCase();
  var out = DEALS.filter(function (deal) {
    if (q && deal.product.toLowerCase().indexOf(q) === -1 && deal.store.toLowerCase().indexOf(q) === -1) return false;
    if (state.category !== "all" && deal.category !== state.category) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (state.verdict !== "all" && verdictOf(deal) !== state.verdict) return false;
    return true;
  });
  if (state.sort === "score") {
    out.sort(function (a, b) { return dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a); });
  } else if (state.sort === "discount") {
    out.sort(function (a, b) { return discountPct(b) - discountPct(a); });
  } else if (state.sort === "savings") {
    out.sort(function (a, b) { return (b.usualPrice - b.salePrice) - (a.usualPrice - a.salePrice); });
  } else if (state.sort === "price-low") {
    out.sort(function (a, b) { return a.salePrice - b.salePrice; });
  } else if (state.sort === "price-high") {
    out.sort(function (a, b) { return b.salePrice - a.salePrice; });
  }
  return out;
}

function fillSelect(el, values) {
  values.forEach(function (v) {
    var opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    el.appendChild(opt);
  });
}

function renderHeaderStats() {
  var stores = new Set(DEALS.map(function (d) { return d.store; })).size;
  document.getElementById("header-stats").innerHTML =
    '<div class="stat"><b>' + DEALS.length + '</b><span>deals</span></div>'
    + '<div class="stat"><b>' + stores + '</b><span>stores</span></div>'
    + '<div class="stat"><b>27 Nov 2026</b><span>checked</span></div>';
}

function render() {
  var resultsEl = document.getElementById("results");
  var detailEl = document.getElementById("detail");
  var countEl = document.getElementById("count");
  var match = location.hash.match(/^#\/deal\/([A-Za-z0-9-]+)$/);
  if (match) {
    var deal = null;
    for (var i = 0; i < DEALS.length; i++) {
      if (DEALS[i].id === match[1]) { deal = DEALS[i]; break; }
    }
    if (deal) {
      resultsEl.innerHTML = "";
      detailEl.innerHTML = renderDetail(deal, alsoAtOtherStores(deal));
      countEl.textContent = "";
      document.title = deal.product + " — DealSleigh";
      return;
    }
  }
  var filtered = applyFilters();
  detailEl.innerHTML = "";
  resultsEl.innerHTML = renderList(filtered);
  countEl.textContent = "Showing " + filtered.length + " of " + DEALS.length + " deals";
  document.title = "DealSleigh — Black Friday Deal Finder 2026";
}

function syncVerdictControls() {
  var greatOnly = document.getElementById("great-only");
  var verdictSel = document.getElementById("verdict");
  greatOnly.checked = state.verdict === "GREAT DEAL";
  verdictSel.value = state.verdict;
}

function init() {
  renderHeaderStats();
  var categories = Array.from(new Set(DEALS.map(function (d) { return d.category; }))).sort();
  var stores = Array.from(new Set(DEALS.map(function (d) { return d.store; }))).sort();
  var catSel = document.getElementById("category");
  var storeSel = document.getElementById("store");
  catSel.appendChild(new Option("All categories", "all"));
  storeSel.appendChild(new Option("All stores", "all"));
  fillSelect(catSel, categories);
  fillSelect(storeSel, stores);

  document.getElementById("search").addEventListener("input", function (e) {
    state.q = e.target.value;
    render();
  });
  catSel.addEventListener("change", function (e) { state.category = e.target.value; render(); });
  storeSel.addEventListener("change", function (e) { state.store = e.target.value; render(); });
  document.getElementById("min-discount").addEventListener("change", function (e) {
    state.minDiscount = Number(e.target.value);
    render();
  });
  document.getElementById("verdict").addEventListener("change", function (e) {
    state.verdict = e.target.value;
    syncVerdictControls();
    render();
  });
  document.getElementById("great-only").addEventListener("change", function (e) {
    state.verdict = e.target.checked ? "GREAT DEAL" : "all";
    syncVerdictControls();
    render();
  });
  document.getElementById("sort").addEventListener("change", function (e) {
    state.sort = e.target.value;
    render();
  });
  document.getElementById("clear-filters").addEventListener("click", function () {
    state.q = "";
    state.category = "all";
    state.store = "all";
    state.minDiscount = 0;
    state.verdict = "all";
    state.sort = "score";
    document.getElementById("search").value = "";
    document.getElementById("category").value = "all";
    document.getElementById("store").value = "all";
    document.getElementById("min-discount").value = "0";
    document.getElementById("sort").value = "score";
    syncVerdictControls();
    render();
  });
  window.addEventListener("hashchange", render);
  render();
}

document.addEventListener("DOMContentLoaded", init);
