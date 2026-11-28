// DealSleigh — list, filter, sort and detail routing. No network requests.
// Score formula (also documented in README.md):
//   discountPct = (usual - sale) / usual * 100, rounded to 1 decimal
//   savingsBonus = 0 (<$60) / 3 ($60-99) / 5 ($100-149) / 7 ($150-249) / 9 ($250-399) / 10 (>=$400)
//   allTimeLowBonus = 3 when the evidence names an all-time low / lowest price
//   score = round(discountPct + savingsBonus + allTimeLowBonus), 0-100
// Verdict: GREAT when discount >= 50% or (all-time low and >= 35%);
//   GOOD when >= 35%; OK when >= 20%; MILD below 20%.

(function () {
  "use strict";

  function discountPct(d) {
    return Math.round(((d.usualPrice - d.salePrice) / d.usualPrice) * 1000) / 10;
  }
  function savings(d) {
    return Math.round((d.usualPrice - d.salePrice) * 100) / 100;
  }
  function isAllTimeLow(d) {
    return /all-time low|lowest price/i.test(d.evidence || "");
  }
  function savingsBonus(s) {
    if (s < 60) return 0;
    if (s < 100) return 3;
    if (s < 150) return 5;
    if (s < 250) return 7;
    if (s < 400) return 9;
    return 10;
  }
  function computed(d) {
    var pct = discountPct(d);
    var save = savings(d);
    var atl = isAllTimeLow(d);
    var score = Math.round(pct + savingsBonus(save) + (atl ? 3 : 0));
    var verdict = pct >= 50 || (atl && pct >= 35) ? "GREAT" : pct >= 35 ? "GOOD" : pct >= 20 ? "OK" : "MILD";
    return { discountPct: pct, savings: save, isAllTimeLow: atl, score: score, verdict: verdict };
  }

  var byId = {};
  DEALS.forEach(function (d) { byId[d.id] = d; });

  function normName(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function othersAtStores(d) {
    var name = normName(d.product);
    return DEALS.filter(function (o) {
      return o.id !== d.id && o.store !== d.store && normName(o.product) === name;
    }).sort(function (a, b) { return a.salePrice - b.salePrice; });
  }

  var qEl = document.getElementById("q");
  var catEl = document.getElementById("category");
  var storeEl = document.getElementById("store");
  var minEl = document.getElementById("minDiscount");
  var sortEl = document.getElementById("sort");
  var countEl = document.getElementById("countLine");
  var viewEl = document.getElementById("view");
  var footerEl = document.getElementById("footerCounts");

  function uniqueSorted(field) {
    var set = {};
    DEALS.forEach(function (d) { set[d[field]] = true; });
    return Object.keys(set).sort();
  }
  function fillSelect(el, values, allLabel) {
    el.innerHTML = '<option value="">' + allLabel + '</option>' + values.map(function (v) {
      return '<option value="' + v.replace(/"/g, "&quot;") + '">' + v.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</option>';
    }).join("");
  }
  fillSelect(catEl, uniqueSorted("category"), "All categories");
  fillSelect(storeEl, uniqueSorted("store"), "All stores");

  var totalSavings = DEALS.reduce(function (s, d) { return s + savings(d); }, 0);
  footerEl.textContent = DEALS.length + " deals \u00b7 " + uniqueSorted("store").length + " stores \u00b7 "
    + uniqueSorted("category").length + " categories \u00b7 $"
    + totalSavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    + " total savings \u00b7 prices checked Nov 27, 2026";

  function filtered() {
    var q = qEl.value.trim().toLowerCase();
    var cat = catEl.value;
    var store = storeEl.value;
    var min = parseFloat(minEl.value) || 0;
    var list = DEALS.filter(function (d) {
      if (cat && d.category !== cat) return false;
      if (store && d.store !== store) return false;
      if (discountPct(d) < min) return false;
      if (q) {
        var hay = (d.product + " " + d.store + " " + d.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var mode = sortEl.value;
    list.sort(function (a, b) {
      var ca = computed(a), cb = computed(b);
      if (mode === "discount") return cb.discountPct - ca.discountPct || ca.salePrice - cb.salePrice || (a.id < b.id ? -1 : 1);
      if (mode === "savings") return cb.savings - ca.savings || cb.discountPct - ca.discountPct || (a.id < b.id ? -1 : 1);
      if (mode === "priceAsc") return a.salePrice - b.salePrice || cb.score - ca.score || (a.id < b.id ? -1 : 1);
      if (mode === "priceDesc") return b.salePrice - a.salePrice || cb.score - ca.score || (a.id < b.id ? -1 : 1);
      return cb.score - ca.score || cb.discountPct - ca.discountPct || a.salePrice - b.salePrice || (a.id < b.id ? -1 : 1);
    });
    return list;
  }

  function renderList() {
    var list = filtered();
    countEl.innerHTML = "Showing <strong>" + list.length + "</strong> of <strong>" + DEALS.length
      + "</strong> deals \u00b7 " + uniqueSorted("store").length + " stores \u00b7 prices checked Nov 27, 2026";
    if (!list.length) {
      viewEl.innerHTML = '<div class="empty-state"><h2>No deals match</h2><p>Try a different search, category, store, or a lower minimum discount.</p></div>';
      return;
    }
    viewEl.innerHTML = '<div class="deals-grid">' + list.map(function (d) {
      return renderCard(d, computed(d));
    }).join("") + '</div>';
  }

  function showDetail(id) {
    var d = byId[id];
    if (!d) { renderList(); return; }
    countEl.textContent = d.product + " \u2014 " + d.store;
    viewEl.innerHTML = renderDetail(d, computed(d), othersAtStores(d));
  }

  function route() {
    var hash = location.hash || "#/";
    var m = hash.match(/^#\/deal\/([a-z0-9]+)$/);
    if (m) { showDetail(m[1]); return; }
    renderList();
  }

  // Deep-link a category filter, e.g. #/?category=Laptops (used by the
  // category-filter screenshot): apply it once on load, then let the
  // user change it freely.
  (function applyHashFilter() {
    var hash = location.hash || "";
    var qi = hash.indexOf("?");
    if (qi === -1) return;
    try {
      var params = new URLSearchParams(hash.slice(qi + 1));
      var cat = params.get("category");
      if (cat && uniqueSorted("category").indexOf(cat) !== -1) catEl.value = cat;
      var store = params.get("store");
      if (store && uniqueSorted("store").indexOf(store) !== -1) storeEl.value = store;
    } catch (e) { /* ignore a malformed hash; the list still renders */ }
  })();

  [qEl, catEl, storeEl, minEl, sortEl].forEach(function (el) {
    el.addEventListener("input", function () {
      if (location.hash && location.hash !== "#/" && location.hash.indexOf("#/?") !== 0) {
        location.hash = "#/";
      }
      renderList();
    });
  });
  window.addEventListener("hashchange", route);
  route();
})();
