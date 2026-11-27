// main.js — wires the board together: the stats strip, the category
// chips, the controls, and the two views (the grid, and one deal's page
// on #/deal/<id>). Clicking a card — or pressing Enter on it — opens the
// deal; the store link inside a card is a real link and follows instead.

import { deals, boardStats, CATEGORIES, CHECKED_AT } from "./deals.js";
import { cardHtml, applyFilters, fmtChecked } from "./render.js";
import { detailHtml, routeId } from "./detail.js";

const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const count = document.getElementById("count");
const q = document.getElementById("q");
const storeSel = document.getElementById("store");
const offSel = document.getElementById("minoff");
const sortSel = document.getElementById("sort");
const cats = document.getElementById("cats");

const filters = { q: "", cat: "", store: "", minoff: 0, sort: "verdict" };

// The stats strip is computed from the deals, so it always matches them.
const s = boardStats(deals);
document.getElementById("stats").innerHTML = `
<div><dt>Deals</dt><dd>${s.count}</dd></div>
<div><dt>Avg discount</dt><dd>${s.avg}%</dd></div>
<div><dt>New lows</dt><dd>${s.lows}</dd></div>
<div><dt>Total saved</dt><dd>$${s.saved.toLocaleString("en-US")}</dd></div>`;

// One chip per category, plus All; the pressed chip is the active filter.
for (const name of ["All", ...CATEGORIES]) {
  const b = document.createElement("button");
  b.className = "chip";
  b.type = "button";
  b.textContent = name;
  b.setAttribute("aria-pressed", name === "All" ? "true" : "false");
  b.addEventListener("click", () => {
    filters.cat = name === "All" ? "" : name;
    cats.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    render();
  });
  cats.appendChild(b);
}

function render() {
  const list = applyFilters(deals, filters);
  count.textContent = list.length === deals.length
    ? `${deals.length} deals, all checked ${fmtChecked(CHECKED_AT)}`
    : `${list.length} of ${deals.length} deals match`;
  grid.innerHTML = list.map(cardHtml).join("") ||
    `<p>No deals match. Try clearing the search or a filter.</p>`;
}

function showView() {
  const id = routeId();
  if (!id) {
    detail.hidden = true;
    grid.hidden = false;
    document.querySelector(".count").hidden = false;
    return;
  }
  const d = deals.find((x) => x.id === id);
  if (!d) {
    location.hash = "#/";
    return;
  }
  detail.innerHTML = detailHtml(d);
  detail.hidden = false;
  grid.hidden = true;
  document.querySelector(".count").hidden = true;
  document.getElementById("back").addEventListener("click", () => { location.hash = "#/"; });
  window.scrollTo(0, 0);
}

// A click on a card opens its deal, unless the click was on the store link.
grid.addEventListener("click", (e) => {
  if (e.target.closest("a")) return;
  const card = e.target.closest(".card");
  if (card) location.hash = "#/deal/" + card.dataset.id;
});
grid.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const card = e.target.closest(".card");
  if (card) location.hash = "#/deal/" + card.dataset.id;
});

q.addEventListener("input", () => { filters.q = q.value; render(); });
storeSel.addEventListener("change", () => { filters.store = storeSel.value; render(); });
offSel.addEventListener("change", () => { filters.minoff = Number(offSel.value); render(); });
sortSel.addEventListener("change", () => { filters.sort = sortSel.value; render(); });
window.addEventListener("hashchange", showView);

render();
showView();
