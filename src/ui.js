/* ---------- UI ----------
 * What every tab uses: the edition, the saved choices of the Equipment tab's item and anvil plan (state), and how slots are drawn.
 */
const ROMAN = ["", "I", "II", "III", "IV", "V"];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// How something works: a small heading over label/text rows, always open, at the end of the section it explains (the anvil's cost,
// the loom, brewing, the enchanting table, a trader's trades, name tags). Every tab's rules are drawn by it. rows: [label, text], a row
// with no text left out; html: the texts are HTML already (else they're escaped).
const howItWorks = (title, rows, html = false) => `<div class="cat-label how-label">${title}</div>
    <dl class="fact-list how-list">${rows.filter(([, t]) => t).map(([l, t]) => `<div class="fact-row"><dt>${l}</dt><dd>${html ? t : esc(t)}</dd></div>`).join("")}</dl>`;
// A tab's sub-tabs, as the Mobs tab's sections: list [[key, title, icon]], the one on; the buttons are <pre>-tab-<key>, the panel
// <pre>-section. The Anvil, Enchanting and Trades tabs end with GOOD_TO_KNOW, which holds their rules (howItWorks).
const GOOD_TO_KNOW = ["uses", "Good to know", "ui:book"];
const subTabs = (pre, list, on, label) => `<div class="mob-tabs" role="tablist" aria-label="${esc(label)}">
      ${list.map(([k, title, ico]) => `<button type="button" class="mob-tab" role="tab" id="${pre}-tab-${k}" data-section="${k}"
        aria-selected="${k === on}" aria-controls="${pre}-section" tabindex="${k === on ? 0 : -1}">${iconImg(ico)}${title}</button>`).join("")}
    </div>`;
// Clicks and arrow keys on a root's sub-tabs: keys() lists them, on() is the one on, pick(key) shows another.
function hearSubTabs(root, keys, on, pick) {
  root.addEventListener("click", e => {
    const tab = e.target.closest("[role=tab][data-section]");
    if (tab && tab.dataset.section !== on()) pick(tab.dataset.section);
  });
  root.addEventListener("keydown", e => {
    if (!e.target.closest("[role=tab][data-section]")) return;
    const list = keys(), i = list.indexOf(on()), n = list.length;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(list[to % n]);
  });
}
// Where a section's rules moved to another tab's Good to know (the Equipment tab's Anvil plan and Enchanting table, the Mobs tab's
// Trades): one line at its end that opens it there. attrs: data-item and data-mat, or data-who.
const howLink = (tab, title, attrs) => `<p class="tag-note how-link"><button type="button" class="link-btn" data-how-tab="${tab}" ${attrs}>${esc(title)}</button>: on the ${
  { anvil: "Anvil", enchanting: "Enchanting", trading: "Trades" }[tab]} tab’s Good to know.</p>`;
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-how-tab]");
  if (!b) return;
  const t = b.dataset.howTab;
  if (t === "trading") {
    trade.who = b.dataset.who;
    trade.section = "uses";
    saveTrade();
    renderTrades();
  } else (t === "anvil" ? anvilTab : tableTab).open(b.dataset.item, b.dataset.mat, "uses");
  location.hash = `#${t}`;
  showView();
  if (t === "enchanting") renderTableTab();
  refocus(`#${t === "trading" ? "trade" : t}-tab-uses`);
});

const state = {
  edition: "java",
  item: "sword",
  picked: {},          // key -> level, per current item
  mode: "xp",
  itemUses: 0,
  creative: false,
};

function fullSet(item, edition) {
  const out = {};
  for (const k of enchantsFor(item, edition)) {
    const e = ENCH[k];
    if (e.curse) continue;
    if (Object.keys(out).some(o => conflicts(o, k))) continue;
    out[k] = e.max;
  }
  return out;
}

const currentItem = () => ITEMS.find(i => i.k === state.item);
// v2: the default goal changed to XP points, so older saved choices are dropped once.
const STORE_KEY = "anvil-planner-v2";

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (s && ITEMS.some(i => i.k === s.item)) Object.assign(state, s);
  } catch (_) {}
  if (!Object.keys(state.picked).length) state.picked = fullSet(currentItem(), state.edition);
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
}

// Slots: enchanted things get the moving glint, masked to the icon's shape.
const plainSlot = (name, cls = "") => `<span class="slot ${cls}">${iconImg(name)}</span>`;
const glintSlot = (name, cls = "") => `<span class="slot glint ${cls}" style="--m:url('${icon(name)}')">${iconImg(name)}</span>`;
const levelText = (k, l) => `${esc(ENCH[k].n)}${ENCH[k].max > 1 ? " " + ROMAN[l] : ""}`;

function renderEdition() {
  for (const b of $("edition").querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.ed === state.edition);
}

const refocus = sel => document.querySelector(sel)?.focus();

$("edition").addEventListener("click", e => {
  const b = e.target.closest("button[data-ed]");
  if (!b) return;
  state.edition = b.dataset.ed;
  renderEdition();
  refocus(`#ed-${state.edition}`);
});
try {
  const tile = artBackdrop("deepslate_tiles");
  document.body.style.setProperty("--stone", `url(${tile ? paint(32, tile) : stoneTile()})`);
} catch (_) {}
document.querySelectorAll("img[data-icon]").forEach(im => { im.src = icon(im.dataset.icon); });
load();
renderEdition();
