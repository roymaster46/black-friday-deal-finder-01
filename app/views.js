/* DealSleigh — views.js
   Renders the deal list and the per-deal detail page as HTML strings.
   Deal math (discount, score, verdict) lives in main.js. */

"use strict";

/** Escape text for safe insertion into HTML. */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictChip(deal) {
  const v = verdict(deal);
  return '<span class="verdict ' + v.cls + '">' + escapeHtml(v.label) + "</span>";
}

/** One deal card for the list. Everything a shopper needs is on the card. */
function dealCard(deal) {
  const pct = discountPct(deal);
  return '<li class="deal-card">' +
    '<p class="deal-cat">' + escapeHtml(deal.category) + "</p>" +
    '<h2 class="deal-name"><a href="#/deal/' + escapeHtml(deal.id) + '">' +
      escapeHtml(deal.product) + "</a></h2>" +
    '<p class="deal-store">at <strong>' + escapeHtml(deal.store) + "</strong></p>" +
    '<div class="price-row"><span class="sale-price">' + money(deal.salePrice) + "</span>" +
    '<span class="usual-price">' + money(deal.usualPrice) + "</span>" +
    '<span class="off-badge">' + Math.round(pct) + "% off</span></div>" +
    '<p class="save-line">You save <strong>' + money(savings(deal)) + "</strong></p>" +
    verdictChip(deal) +
    '<p class="score-line">Deal score <b>' + dealScore(deal) + "/100</b></p>" +
    '<p class="deal-meta">Checked ' + escapeHtml(checkedLabel(deal.checkedAt)) + "</p>" +
    '<div class="deal-actions">' +
      '<a class="store-link" href="' + escapeHtml(deal.url) + '" target="_blank" rel="noopener">View at ' +
        escapeHtml(deal.store) + " &rarr;</a>" +
      '<a class="details-link" href="#/deal/' + escapeHtml(deal.id) + '">Details</a>' +
    "</div></li>";
}

function renderList(list) {
  return '<ul class="deal-grid">' + list.map(dealCard).join("") + "</ul>";
}

function renderEmpty() {
  return '<div class="empty"><strong>No deals match that search.</strong>' +
    "Try a different word, or clear a filter — every deal is still listed above.</div>";
}

/** The detail page for one deal, with its check, its source, and other stores. */
function renderDetail(deal, others) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  let html = '<article class="detail">' +
    '<a class="back-link" href="#/">&larr; All deals</a>' +
    '<h1>' + escapeHtml(deal.product) + "</h1>" +
    '<p class="deal-store">at <strong>' + escapeHtml(deal.store) + "</strong> · " +
      escapeHtml(deal.category) + "</p>" +
    '<div class="price-row"><span class="sale-price">' + money(deal.salePrice) + "</span>" +
    '<span class="usual-price">usually ' + money(deal.usualPrice) + "</span>" +
    '<span class="off-badge">' + Math.round(pct) + "% off</span></div>" +
    '<p class="save-line">You save <strong>' + money(savings(deal)) + "</strong> versus the usual price.</p>" +
    verdictChip(deal) +
    '<p class="score-line">Deal score <b>' + dealScore(deal) + "/100</b> — " + escapeHtml(v.why) + "</p>" +
    '<dl class="detail-facts">' +
      "<div><dt>Price checked</dt><dd>" + escapeHtml(checkedLabel(deal.checkedAt)) + "</dd></div>" +
      "<div><dt>Price source</dt><dd>" + escapeHtml(deal.verifiedAt) + "</dd></div>" +
      "<div><dt>Category</dt><dd>" + escapeHtml(deal.category) + "</dd></div>" +
      "<div><dt>Store</dt><dd>" + escapeHtml(deal.store) + "</dd></div>" +
    "</dl>" +
    (deal.note ? '<p class="detail-note">' + escapeHtml(deal.note) + "</p>" : "") +
    '<p class="deal-actions"><a class="store-link" href="' + escapeHtml(deal.url) +
      '" target="_blank" rel="noopener">View at ' + escapeHtml(deal.store) + " &rarr;</a></p>";

  if (others.length) {
    html += '<section class="compare"><h2>Also at other stores</h2><ul>' +
      others.map((o) =>
        "<li><strong>" + escapeHtml(o.store) + "</strong> — " + money(o.salePrice) +
        " (" + Math.round(discountPct(o)) + "% off, usually " + money(o.usualPrice) + ") " +
        '<a href="#/deal/' + escapeHtml(o.id) + '">See deal</a></li>').join("") +
      "</ul></section>";
  }
  return html + "</article>";
}
