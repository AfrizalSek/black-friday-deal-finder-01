// detail.js — the single-deal page, reached on the hash route #/deal/<id>.
// It shows everything a shopper needs to act: the two prices and the cut,
// why the verdict was given, where the price was read and when, the store
// link, and the same product at other stores where one was found.

import { pctOff, money, fmtChecked, escapeHtml } from "./render.js";
import { VERDICTS } from "./deals.js";

export function detailHtml(d) {
  const pct = pctOff(d);
  const saved = d.was - d.price;
  const v = VERDICTS[d.verdict];
  const also = (d.alsoAt || []).map(
    (a) => `<li><a href="${a.url}" target="_blank" rel="noopener">${escapeHtml(a.store)}</a> — ${money(a.price)}</li>`
  ).join("");
  return `
<button class="back" id="back">← All deals</button>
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
<dl>
  <dt>Verdict</dt><dd><strong>${v.label}</strong> — ${escapeHtml(v.hint)}</dd>
  <dt>Why this verdict</dt><dd>${escapeHtml(d.evidence)}</dd>
  <dt>Price checked</dt><dd>${fmtChecked(d.checked)}</dd>
  <dt>Source</dt><dd>${escapeHtml(d.source)}</dd>
  <dt>Store link</dt><dd><a href="${d.url}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} →</a></dd>
</dl>
${also ? `<h3>Same product at other stores</h3><ul class="also">${also}</ul>` : ""}
<p class="meta">Prices move during the sale — check the price at the store before you buy.</p>`;
}

// Reads #/deal/<id> from the address bar; anything else is the board.
export function routeId() {
  const m = location.hash.match(/^#\/deal\/([a-z0-9-]+)/);
  return m ? m[1] : null;
}
