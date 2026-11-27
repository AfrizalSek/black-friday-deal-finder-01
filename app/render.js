// render.js — turns the deal list into cards, and answers the filters:
// a text query, one category, one store, a minimum discount, and a sort.
// Every number on a card is computed from price and was, so the page can
// never show a discount that does not match its two prices.

import { VERDICTS } from "./deals.js";

export function pctOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function fmtChecked(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";
}

export function cardHtml(d) {
  const pct = pctOff(d);
  const saved = d.was - d.price;
  const v = VERDICTS[d.verdict];
  return `
<article class="card" data-id="${d.id}" tabindex="0" role="button" aria-label="${escapeHtml(d.title)} — ${money(d.price)}, ${pct}% off at ${escapeHtml(d.store)}">
  <div class="card-top">
    <span class="verdict ${d.verdict}">${v.label}</span>
    <span class="store">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</span>
  </div>
  <h2>${escapeHtml(d.title)}</h2>
  <p class="note">${escapeHtml(d.note)}</p>
  <div class="prices">
    <span class="now">${money(d.price)}</span>
    <span class="was">${money(d.was)}</span>
    <span class="off">${pct}% off</span>
    <span class="save">save ${money(saved)}</span>
  </div>
  <p class="evidence">${escapeHtml(d.evidence)}</p>
  <p class="meta">Checked ${fmtChecked(d.checked)} · Source: ${escapeHtml(d.source)}</p>
  <a class="visit" href="${d.url}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} →</a>
</article>`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// The one place filters live: query matches title, store or category;
// category and store must match exactly when set; minoff is a floor on
// the computed discount. Sorts: verdict (new-low, then strong, then
// fair, then biggest cut), pct, dollars saved, or lowest price.
export function applyFilters(list, f) {
  const q = (f.q || "").trim().toLowerCase();
  let out = list.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (f.cat && d.category !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (pctOff(d) < (f.minoff || 0)) return false;
    return true;
  });
  const rank = { "new-low": 0, strong: 1, fair: 2 };
  const by = {
    verdict: (a, b) => rank[a.verdict] - rank[b.verdict] || pctOff(b) - pctOff(a),
    pct: (a, b) => pctOff(b) - pctOff(a),
    saved: (a, b) => (b.was - b.price) - (a.was - a.price),
    price: (a, b) => a.price - b.price,
  };
  out = out.slice().sort(by[f.sort] || by.verdict);
  return out;
}
