// DealSleigh views — card and detail templates. Pure functions, no network.

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function verdictLabel(v) {
  return v === "GREAT" ? "Great deal" : v === "GOOD" ? "Good deal" : v === "OK" ? "Fair deal" : "Small cut";
}

function renderCard(d, c) {
  var atl = c.isAllTimeLow ? '<span class="atl-badge">All-time low</span>' : "";
  return '<article class="deal-card">'
    + '<div class="deal-eyebrow">' + escapeHtml(d.category) + '</div>'
    + '<h2 class="deal-title"><a href="#/deal/' + d.id + '">' + escapeHtml(d.product) + '</a></h2>'
    + '<p class="deal-store">at ' + escapeHtml(d.store) + '</p>'
    + '<div class="deal-price-row">'
    + '<span class="deal-price">' + money(d.salePrice) + '</span>'
    + '<span class="deal-usual">' + money(d.usualPrice) + '</span>'
    + '<span class="deal-off">' + c.discountPct + '% off</span>'
    + '</div>'
    + '<p class="deal-save">You save ' + money(c.savings) + '</p>'
    + '<div class="deal-meta">'
    + '<span class="verdict verdict-' + c.verdict.toLowerCase() + '">' + verdictLabel(c.verdict) + '</span>'
    + atl
    + '<span class="deal-score">Deal score ' + c.score + '/100</span>'
    + '</div>'
    + '<div class="deal-actions">'
    + '<a class="btn-store" href="' + escapeHtml(d.url) + '" target="_blank" rel="noopener">View at Store &rarr;</a>'
    + '<a class="link-details" href="#/deal/' + d.id + '">Details</a>'
    + '</div>'
    + '</article>';
}

function renderDetail(d, c, others) {
  var why = d.evidence
    ? escapeHtml(d.evidence)
    : "Sale price read live from " + escapeHtml(d.source) + " on Nov 27, 2026. No price-history signal was found for this item, so the verdict rests on the cut itself: "
      + c.discountPct + "% off the usual price, saving " + money(c.savings) + ".";
  var atl = c.isAllTimeLow ? '<span class="atl-badge">All-time low</span>' : "";
  var checked = d.checkedAt.slice(0, 10);
  var also = "";
  if (others.length) {
    var rows = others.map(function (o) {
      var diff = o.salePrice - d.salePrice;
      var note = diff === 0 ? "same price" : (diff < 0 ? "cheaper by " + money(-diff) : "more by " + money(diff));
      return '<li><a href="#/deal/' + o.id + '">' + escapeHtml(o.store) + '</a> &mdash; ' + money(o.salePrice) + ' (' + note + ')</li>';
    }).join("");
    also = '<div class="also-at"><h3>Also at other stores</h3><ul>' + rows + '</ul></div>';
  }
  return '<a class="back-link" href="#/">&larr; All deals</a>'
    + '<div class="detail">'
    + '<div class="detail-eyebrow">' + escapeHtml(d.category) + '</div>'
    + '<h2>' + escapeHtml(d.product) + '</h2>'
    + '<p class="detail-store">' + escapeHtml(d.store) + ' &middot; checked ' + checked + '</p>'
    + '<div class="detail-price-row">'
    + '<span class="detail-price">' + money(d.salePrice) + '</span>'
    + '<span class="detail-usual">' + money(d.usualPrice) + '</span>'
    + '<span class="deal-off">' + c.discountPct + '% off</span>'
    + '</div>'
    + '<p class="detail-save">You save ' + money(c.savings) + '</p>'
    + '<div class="detail-meta">'
    + '<span class="verdict verdict-' + c.verdict.toLowerCase() + '">' + verdictLabel(c.verdict) + '</span>'
    + atl
    + '<span class="deal-score">Deal score ' + c.score + '/100</span>'
    + '</div>'
    + '<div class="why-box"><h3>Why it&rsquo;s really a deal</h3><p>' + why + '</p></div>'
    + '<dl class="facts">'
    + '<div><dt>Store</dt><dd>' + escapeHtml(d.store) + '</dd></div>'
    + '<div><dt>Category</dt><dd>' + escapeHtml(d.category) + '</dd></div>'
    + '<div><dt>Price checked</dt><dd>' + checked + '</dd></div>'
    + '<div><dt>Source</dt><dd>' + escapeHtml(d.source) + '</dd></div>'
    + '</dl>'
    + '<a class="btn-store" href="' + escapeHtml(d.url) + '" target="_blank" rel="noopener">View at Store &rarr;</a>'
    + also
    + '</div>';
}
