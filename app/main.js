// Deal Scout — Black Friday 2026 deal finder.
// Renders the leaderboard, the searchable/filterable grid and the per-deal
// detail view. All data lives in data.js; nothing is fetched from the network.
import { CHECKED_DATE, SALE_WINDOW, DEALS, CATEGORIES, STORES, discountPct, saved } from "./data.js";

const $ = (sel) => document.querySelector(sel);
const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });

const VERDICT = {
  "new-low": { label: "NEW LOW", cls: "v-new", blurb: "Lowest price ever recorded" },
  strong: { label: "STRONG PRICE", cls: "v-strong", blurb: "A genuinely deep cut" },
  routine: { label: "ROUTINE SALE", cls: "v-routine", blurb: "Real discount, but modest" },
};

const state = { q: "", cat: "", store: "", mindisc: 0, sort: "pct" };

function readUrl() {
  const p = new URLSearchParams(location.search);
  state.q = p.get("q") || "";
  state.cat = p.get("cat") || "";
  state.store = p.get("store") || "";
  state.mindisc = Number(p.get("min") || 0);
  state.sort = p.get("sort") || "pct";
}

function writeUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat) p.set("cat", state.cat);
  if (state.store) p.set("store", state.store);
  if (state.mindisc) p.set("min", String(state.mindisc));
  if (state.sort !== "pct") p.set("sort", state.sort);
  const qs = p.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.mindisc) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    pct: (a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return list.sort(by[state.sort] || by.pct);
}

function cardHtml(d) {
  const v = VERDICT[d.verdict];
  const pct = discountPct(d);
  return `<article class="card">
    <div class="card-top">
      <span class="store">${d.store}</span>
      <span class="cat">${d.category}</span>
      <span class="verdict ${v.cls}" title="${v.blurb}">${v.label}</span>
    </div>
    <h3><a href="#/deal/${d.id}">${d.title}</a></h3>
    <p class="prices"><span class="now">${money(d.price)}</span>
      <span class="was"><s>${money(d.was)}</s></span>
      <span class="save">save ${money(saved(d))} (${pct}%)</span></p>
    <p class="evidence">${d.evidence}</p>
    <p class="source">Checked ${CHECKED_DATE} · ${d.source}</p>
    <div class="card-actions">
      <a class="btn" href="#/deal/${d.id}">Deal details</a>
      <a class="btn btn-store" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} ↗</a>
    </div>
  </article>`;
}

function renderStats() {
  const totalSaved = DEALS.reduce((s, d) => s + saved(d), 0);
  const avgPct = Math.round(DEALS.reduce((s, d) => s + discountPct(d), 0) / DEALS.length);
  const best = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a))[0];
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  $("#stats").innerHTML = `
    <div class="stat"><strong>${DEALS.length}</strong><span>verified deals</span></div>
    <div class="stat"><strong>${avgPct}%</strong><span>average discount</span></div>
    <div class="stat"><strong>${money(totalSaved)}</strong><span>total savings if you bought one of each</span></div>
    <div class="stat"><strong>${newLows}</strong><span>at their lowest price ever</span></div>
    <div class="stat"><strong>${discountPct(best)}% off</strong><span>biggest cut: ${best.title}</span></div>`;
}

function renderBoard() {
  const top = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 10);
  $("#board").innerHTML = top
    .map(
      (d, i) => `<li><a href="#/deal/${d.id}">
        <span class="rank">${i + 1}</span>
        <span class="board-title">${d.title}</span>
        <span class="board-store">${d.store}</span>
        <span class="board-price">${money(d.price)} <s>${money(d.was)}</s></span>
        <span class="board-pct">−${discountPct(d)}%</span>
      </a></li>`,
    )
    .join("");
}

function renderChips() {
  const all = [{ name: "", label: "All categories" }, ...CATEGORIES.map((c) => ({ name: c, label: c }))];
  $("#chips").innerHTML = all
    .map(
      (c) =>
        `<button type="button" class="chip${state.cat === c.name ? " active" : ""}" data-cat="${c.name}">${c.label}</button>`,
    )
    .join("");
  $("#chips").querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => {
      state.cat = b.dataset.cat;
      writeUrl();
      renderChips();
      renderGrid();
    }),
  );
}

function renderGrid() {
  const list = filtered();
  $("#grid").innerHTML = list.map(cardHtml).join("");
  $("#empty").hidden = list.length > 0;
  $("#result-count").textContent =
    list.length === DEALS.length
      ? `Showing all ${DEALS.length} deals — sorted by ${$("#sort").selectedOptions[0].textContent.toLowerCase()}.`
      : `Showing ${list.length} of ${DEALS.length} deals.`;
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  const detail = $("#detail");
  if (!d) {
    detail.hidden = true;
    return;
  }
  const v = VERDICT[d.verdict];
  const pct = discountPct(d);
  const siblings = DEALS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  detail.hidden = false;
  detail.innerHTML = `
    <p class="back"><a href="#/">&larr; Back to all deals</a></p>
    <div class="detail-card">
      <div class="card-top">
        <span class="store">${d.store}</span>
        <span class="cat">${d.category}</span>
        <span class="verdict ${v.cls}">${v.label}</span>
      </div>
      <h2>${d.title}</h2>
      <p class="prices big"><span class="now">${money(d.price)}</span>
        <span class="was"><s>${money(d.was)}</s></span>
        <span class="save">you save ${money(saved(d))} — ${pct}% off</span></p>
      <dl class="facts">
        <div><dt>Store</dt><dd>${d.store}</dd></div>
        <div><dt>Category</dt><dd>${d.category}</dd></div>
        <div><dt>Sale price</dt><dd>${money(d.price)}</dd></div>
        <div><dt>Usual price</dt><dd>${money(d.was)}</dd></div>
        <div><dt>Discount</dt><dd>${pct}% off (${money(saved(d))} saved)</dd></div>
        <div><dt>Price checked</dt><dd>${CHECKED_DATE}</dd></div>
        <div><dt>Where it was read</dt><dd>${d.source}</dd></div>
      </dl>
      <h3>Is it really a deal?</h3>
      <p class="verdict-text"><strong>${v.label} — ${v.blurb}.</strong> ${d.evidence}</p>
      <div class="card-actions">
        <a class="btn btn-store" href="${d.url}" target="_blank" rel="noopener">View this product at ${d.store} ↗</a>
      </div>
      ${siblings.length ? `<h3>More in ${d.category}</h3>
      <ul class="siblings">${siblings.map((s) => `<li><a href="#/deal/${s.id}">${s.title}</a> — ${money(s.price)} (−${discountPct(s)}%)</li>`).join("")}</ul>` : ""}
    </div>`;
  detail.scrollIntoView({ behavior: "auto", block: "start" });
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)/);
  const finder = document.querySelector(".finder");
  const board = document.querySelector(".leaderboard");
  if (m) {
    finder.hidden = true;
    board.hidden = true;
    renderDetail(m[1]);
  } else {
    finder.hidden = false;
    board.hidden = false;
    $("#detail").hidden = true;
    renderGrid();
  }
}

function init() {
  readUrl();
  $("#meta-line").textContent = `${DEALS.length} deals · ${SALE_WINDOW} · All prices checked ${CHECKED_DATE}.`;
  const storeSel = $("#store");
  STORES.forEach((s) => {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    storeSel.appendChild(o);
  });
  $("#q").value = state.q;
  storeSel.value = state.store;
  $("#mindisc").value = String(state.mindisc);
  $("#sort").value = state.sort;

  $("#q").addEventListener("input", (e) => { state.q = e.target.value; writeUrl(); renderGrid(); });
  storeSel.addEventListener("change", (e) => { state.store = e.target.value; writeUrl(); renderGrid(); });
  $("#mindisc").addEventListener("change", (e) => { state.mindisc = Number(e.target.value); writeUrl(); renderGrid(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; writeUrl(); renderGrid(); });

  renderStats();
  renderBoard();
  renderChips();
  window.addEventListener("hashchange", route);
  route();
}

init();
