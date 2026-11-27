function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function verdictPillClass(verdict) {
  if (verdict === "GREAT DEAL") return "pill-great";
  if (verdict === "GOOD DEAL") return "pill-good";
  if (verdict === "OK DEAL") return "pill-ok";
  return "pill-mild";
}

function pillsHtml(deal) {
  var verdict = verdictOf(deal);
  var pct = Math.round(discountPct(deal));
  var html = '<span class="pill ' + verdictPillClass(verdict) + '">' + esc(verdict) + '</span>'
    + '<span class="pill pill-discount">' + pct + '% off</span>';
  if (isAllTimeLow(deal)) {
    html += '<span class="pill pill-atl">All-time low</span>';
  }
  return html;
}

function renderList(deals) {
  if (!deals.length) {
    return '<div class="empty-state"><h2>No deals match your filters</h2>'
      + '<p>Try a different search, a wider category, or clear the filters to see all '
      + DEALS.length + ' Black Friday deals.</p></div>';
  }
  var items = deals.map(function (deal) {
    var savings = deal.usualPrice - deal.salePrice;
    return '<li class="deal-card">'
      + '<div class="deal-top"><h3 class="deal-title"><a href="#/deal/' + esc(deal.id) + '">' + esc(deal.product) + '</a></h3></div>'
      + '<p class="deal-meta">' + esc(deal.store) + ' &middot; ' + esc(deal.category) + '</p>'
      + '<div class="deal-prices"><span class="sale-price">' + money(deal.salePrice) + '</span>'
      + '<span class="usual-price">' + money(deal.usualPrice) + '</span>'
      + '<span class="save-amount">Save ' + money(savings) + '</span></div>'
      + '<div class="pill-row">' + pillsHtml(deal) + '</div>'
      + '<p class="score-line">Deal score <b>' + dealScore(deal) + '/100</b></p>'
      + '<a class="store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' &rarr;</a>'
      + '</li>';
  });
  return '<ul class="deal-grid">' + items.join("") + '</ul>';
}

function renderDetail(deal, others) {
  var savings = deal.usualPrice - deal.salePrice;
  var pct = discountPct(deal);
  var html = '<article class="detail-card">'
    + '<a class="back-link" href="#/">&larr; Back to all deals</a>'
    + '<h2>' + esc(deal.product) + '</h2>'
    + '<p class="deal-meta">' + esc(deal.store) + ' &middot; ' + esc(deal.category) + '</p>'
    + '<div class="pill-row">' + pillsHtml(deal) + '</div>'
    + '<div class="detail-prices"><span class="sale-price">' + money(deal.salePrice) + '</span>'
    + '<span class="usual-price">' + money(deal.usualPrice) + '</span>'
    + '<span class="save-amount">You save ' + money(savings) + ' (' + pct.toFixed(1) + '% off)</span></div>'
    + '<table class="detail-table"><tbody>'
    + '<tr><th>Store</th><td>' + esc(deal.store) + '</td></tr>'
    + '<tr><th>Category</th><td>' + esc(deal.category) + '</td></tr>'
    + '<tr><th>Deal score</th><td><b>' + dealScore(deal) + ' / 100</b></td></tr>'
    + '<tr><th>Verdict</th><td>' + esc(verdictOf(deal)) + '</td></tr>'
    + '<tr><th>Checked</th><td>27 Nov 2026 (' + esc(deal.checkedAt) + ')</td></tr>'
    + '<tr><th>Source</th><td>' + esc(deal.source) + '</td></tr>'
    + '</tbody></table>';
  if (deal.evidence && deal.evidence !== "no history found") {
    html += '<div class="why-box"><h3>Why it\u2019s really a deal</h3><p>' + esc(deal.evidence) + '</p></div>';
  }
  html += '<p><a class="store-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' &rarr;</a></p>';
  if (others.length) {
    html += '<div class="also-box"><h3>Also at other stores</h3><ul class="also-list">'
      + others.map(function (o) {
        return '<li><span class="also-store"><a href="#/deal/' + esc(o.id) + '">' + esc(o.store) + '</a></span>'
          + '<span class="also-price">' + money(o.salePrice) + '</span>'
          + '<span>' + Math.round(discountPct(o)) + '% off (was ' + money(o.usualPrice) + ')</span></li>';
      }).join("") + '</ul></div>';
  }
  html += '</article>';
  return html;
}
