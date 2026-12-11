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
/* ---------- The result card (docs/redesign-plan.md, components 11 to 25) ----------
 * What you read sits on a dark card (.card.result) under the play area: its head (resultHead), its sub-tabs (subTabs), fact cells
 * (factCell, keyNumbers), fact rows (howItWorks, .fact-list), chips (.chip), and, inside text, items (itemRef), mobs (mobRef) and
 * links to another tab (tabLink). */
// The head: the icon (HTML: a slot, a bust), the title (HTML) and one sub-line; id names the title, for aria-labelledby.
const resultHead = (icon, title, sub = "", id = "") => `<div class="res-head">
      <div class="res-title">${icon}<div><h2${id ? ` id="${id}"` : ""}>${title}</h2>${sub ? `<div class="res-sub">${sub}</div>` : ""}</div></div>
    </div>`;
// A section's heading. Under sub-tabs the heading is the open tab's own name, so it's kept for screen readers only and its note
// shows alone; shown: a heading that says something else (Equipment's Your set).
const sectionHead = (id, icon, title, note = "", shown = false) => shown
  ? `<div class="section-head"><h3 id="${id}">${iconImg(icon)}${title}</h3>${note ? `<span class="lvl-note">${note}</span>` : ""}</div>`
  : `<div class="section-head quiet"><h3 class="sr-only" id="${id}">${title}</h3>${note ? `<span class="lvl-note">${note}</span>` : ""}</div>`;
// A fact cell: a label, a big value (HTML) and a note (HTML). A value with a digit is set in the body font (the pixel font's 2 and 8,
// and 5 and S, look alike), a long one smaller (cls " text"). cls: more classes, each after a space.
const factCell = (label, value, sub = "", cls = "") => {
  const num = /\d/.test(String(value).replace(/<[^>]*>/g, "")) ? " num" : "";
  return `<div class="fact${cls}"><span class="fact-label">${label}</span><span class="fact-value${num}">${value}</span>${sub ? `<span class="fact-note sub">${sub}</span>` : ""}</div>`;
};
const factCells = cells => `<div class="facts">${cells.join("")}</div>`;
// Key numbers: two to four numbers a fact turns on, each with a few words under it, inside a block of text. list: [[number, words]].
const keyNumbers = list => `<div class="facts keys">${list.map(([n, words]) => factCell("", esc(n), esc(words))).join("")}</div>`;

// An item named in text: its 16px icon and its name, as the game names it. key: its Java id (golden_apple); the icon is the one
// the loot and the trades draw (lootIcon). An item with no picture is the bare name, as the sentence round it (no frame, no chip
// font), never the book: docs/design-system.md lists them under "Missing icons", to add when the pack has a texture.
// Set when an item chip was drawn before src/structure-data.js had run (no icon yet): the Equipment tab is drawn again once
// the page has loaded, so its chips get their icons.
let itemRefEarly = false;
addEventListener("load", () => { if (itemRefEarly && typeof renderGear === "function") renderGear(); });
function itemRef(key, text) {
  // (typeof doesn't keep a const of a later script from throwing while it's still to run: hence the try.)
  let known = null;
  if (!text) try { known = STRUCTURE_NAMES.items[key]; } catch (_) { itemRefEarly = true; }
  const name = text || known || key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  // lootIcon reads consts of src/structure-data.js, which loads after the tabs that draw at load (a saved Equipment set with
  // a trim calls this then): until that script has run, they throw, so fall back to the Mobs tab's pictures or plain text.
  let ico = null;
  try { ico = typeof lootIcon === "function" ? lootIcon(key, "") : null; } catch (_) { ico = null; itemRefEarly = true; }
  if (!ico || ICONS[ico] === ICONS["ui:book"] && key !== "book") {
    // The Mobs tab's pictures go by the item's name (its drops, foods and finds: drop:<Name>).
    const named = [text, name, key.replace(/_/g, " ")].filter(Boolean).map(n => `drop:${n.replace(/\b\w/g, c => c.toUpperCase())}`).find(n => ICONS[n]);
    if (!named) return esc(name);
    ico = named;
  }
  return `<span class="it">${iconImg(ico, "ico it-ico")}${esc(name)}</span>`;
}
// A mob named in text: its icon and name, a button that opens the Mobs tab on it; a mob that isn't on the Mobs tab, or has no
// icon, is the bare name.
function mobRef(key, text) {
  const m = MOBS.find(x => x.k === key);
  if (!m) return esc(text || key);
  const ico = `mob:${key}`;   // not mobIcon's name tag stand-in
  if (!ICONS[ico] || ICONS[ico] === ICONS["ui:book"]) return esc(text || mobName(m));
  return `<button type="button" class="it it-mob" data-mob-ref="${key}">${iconImg(ico, "ico it-ico")}${esc(text || mobName(m))}</button>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-mob-ref]");
  if (!b) return;
  location.hash = "#mobs";
  showView();
  pickMob(b.dataset.mobRef, "");
  window.scrollTo(0, 0);
});

// Text from a tab's data (docs/design-system.md, "Writing"). In a string, {item_id} or {item_id|words} is an item with its icon
// (itemRef), [[mob]] or [[mob|words]] a mob (mobRef), <<tab|words>> a link to another tab (tabLink); the rest is plain text.
function richText(s) {
  let html = "", at = 0;
  for (const m of String(s).matchAll(/\{([a-z0-9_]+)(?:\|([^}]*))?\}|\[\[([a-z0-9_]+)(?:\|([^\]]*))?\]\]|<<([a-z]+)\|([^>]*)>>/g)) {
    html += esc(s.slice(at, m.index));
    html += m[1] ? itemRef(m[1], m[2]) : m[3] ? mobRef(m[3], m[4]) : tabLink(m[5], m[6]);
    at = m.index + m[0].length;
  }
  return html + esc(String(s).slice(at));
}
// A block of text: a string (one sentence or two, under about 25 words), or { lead, keys, points, note }: a short lead, key
// numbers ([[number, words]]: keyNumbers), points (one fact each) and a note after them. Each string is richText. A point can be
// { head, list }: a few words, then a list of short items in columns (each profession's mask).
const point = x => (typeof x === "string" ? richText(x)
  : `${richText(x.head)}<ul class="points cols">${x.list.map(y => `<li>${richText(y)}</li>`).join("")}</ul>`);
function prose(t) {
  if (!t) return "";
  if (typeof t === "string") return richText(t);
  if (Array.isArray(t)) t = { points: t };
  return `${t.lead ? `<p class="prose-lead">${richText(t.lead)}</p>` : ""}${t.keys ? keyNumbers(t.keys) : ""}${
    t.points ? `<ul class="points">${t.points.map(x => `<li>${point(x)}</li>`).join("")}</ul>` : ""}${
    t.note ? `<p class="prose-note">${richText(t.note)}</p>` : ""}`;
}
// An empty state: an icon, one line and, when there's something to do, a button (HTML).
const emptyState = (icon, text, action = "") => `<div class="empty">${iconImg(icon)}<p>${text}</p>${action}</div>`;

// A link to another tab: the tab's icon (its sidebar link's), a short label and ›. attrs: what that tab should open (data-how-tab
// with data-item, data-mat or data-who opens its How it works there; without, the tab as it is).
const tabLink = (tab, text, attrs = "") => `<button type="button" class="tl link-btn" data-tab-link="${tab}" ${attrs}>${
  iconImg($(`tab-${tab}`)?.querySelector("img")?.dataset.icon || "ui:book", "ico tl-ico")}<span>${esc(text)}</span><span class="tl-go" aria-hidden="true">›</span></button>`;
// A tab's sub-tabs, as the Mobs tab's sections: list [[key, title, icon]], the one on; the buttons are <pre>-tab-<key>, the panel
// <pre>-section. The Anvil, Enchanting and Trades tabs end with HOW_IT_WORKS ("How it works"), which holds their rules (howItWorks). Underline tabs
// on the card (.sub-tabs), wrapping on phones.
const HOW_IT_WORKS = ["uses", "How it works", "ui:book"];
const subTabs = (pre, list, on, label) => `<div class="sub-tabs" role="tablist" aria-label="${esc(label)}">
      ${list.map(([k, title, ico]) => `<button type="button" class="sub-tab" role="tab" id="${pre}-tab-${k}" data-section="${k}"
        aria-selected="${k === on}" aria-controls="${pre}-section" tabindex="${k === on ? 0 : -1}">${ico ? iconImg(ico) : ""}${title}</button>`).join("")}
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
// Where a section's rules moved to another tab's How it works (the Equipment tab's Anvil plan and Enchanting table, the Mobs tab's
// Trades): one line at its end, a tabLink that opens it there. attrs: data-item and data-mat, or data-who.
const howLink = (tab, title, attrs) => `<p class="tag-note how-link">${tabLink(tab, title, `data-how-tab="${tab}" ${attrs}`)} <span class="how-where">on the ${
  { anvil: "Anvil", enchanting: "Enchanting Table", trading: "Trades" }[tab]} tab’s How it works.</span></p>`;
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-tab-link]");
  if (!b) return;
  const t = b.dataset.howTab;
  if (!t) {
    location.hash = `#${b.dataset.tabLink}`;
    showView();
    return refocus(`#tab-${b.dataset.tabLink}`);
  }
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

/* ---------- The play area (docs/redesign-plan.md, components 5, 7 to 10) ----------
 * Every tab's stage, its option rows and its picker are one .play panel (in the tab's .html). What's shared here:
 * - optionRow: a row drawn from JS (the tabs' fixed ones are in their .html, with the same classes).
 * - Keys: a segmented control (.seg) and a picker (.picker) are each one tab stop, arrow keys moving inside (roving tabindex);
 *   Space and Enter pick, as before. The tab stop is the one focused, else the one on, else the first; it's set again whenever a
 *   tab draws its buttons again (a MutationObserver on each .play), so the tabs' own refocus() keeps working.
 * - Phones (under --bp-phone): a .picker[data-cut] is cut to its first two rows, with "Show all N <data-cut>" under it.
 * - The search's results float over the picker while it has focus; Escape closes them. */
// An option row: label, and the buttons' HTML (a string or a list). id names the label (<id>-label); sub: a row inside another
// (a collar under the moods).
const optionRow = (id, label, items, { sub = false } = {}) => `
    <div class="opt-row${sub ? " opt-sub" : ""}">
      <span class="opt-label cat-label" id="${id}-label">${label}</span>
      <div class="seg" role="group" aria-labelledby="${id}-label">${Array.isArray(items) ? items.join("") : items}</div>
    </div>`;

const PICK_CELLS = ".slot-btn, .prof, .bn-tile, .st-dim";
const PICK_GROUPS = ".slot-grid, .prof-grid, .bn-tiles";
const shown = el => el.offsetParent !== null && !el.disabled;
// The buttons an arrow key moves between, for the element focused: a segmented control's own buttons, or a picker's (or its
// group's) cells. grid: up and down go by rows, as they're laid out.
function roveOf(el) {
  if (!(el instanceof Element) || !el.closest(".play")) return null;
  const seg = el.parentElement?.matches(".seg") && el.matches("button, a") ? el.parentElement : null;
  if (seg) return { items: [...seg.children].filter(b => b.matches("button, a") && shown(b)), grid: false };
  const picker = el.matches(PICK_CELLS) && el.closest(".picker");
  if (!picker) return null;
  const box = picker.dataset.rove === "group" ? el.closest(PICK_GROUPS) || picker : picker;
  return { items: [...box.querySelectorAll(PICK_CELLS)].filter(shown), grid: true, picker };
}
// The cell in the next row (dir 1) or the one before (-1) nearest across.
function rowStep(items, from, dir) {
  const r = from.getBoundingClientRect(), mid = r.left + r.width / 2;
  const rows = items.map(b => [b, b.getBoundingClientRect()]).filter(([, q]) => (dir > 0 ? q.top >= r.bottom - 2 : q.bottom <= r.top + 2));
  if (!rows.length) return null;
  const top = dir > 0 ? Math.min(...rows.map(([, q]) => q.top)) : Math.max(...rows.map(([, q]) => q.top));
  return rows.filter(([, q]) => Math.abs(q.top - top) < 3)
    .sort(([, a], [, b]) => Math.abs(a.left + a.width / 2 - mid) - Math.abs(b.left + b.width / 2 - mid))[0][0];
}
const setStop = (items, on) => items.forEach(b => b.setAttribute("tabindex", b === on ? "0" : "-1"));
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const r = roveOf(e.target);
  if (!r) return;
  const { items } = r, i = items.indexOf(e.target);
  if (i < 0) return;
  let to;
  if (r.grid && (e.key === "ArrowDown" || e.key === "ArrowUp")) to = rowStep(items, e.target, e.key === "ArrowDown" ? 1 : -1);
  else to = items[{ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key]];
  if (!(e.key in { ArrowRight: 1, ArrowLeft: 1, ArrowDown: 1, ArrowUp: 1, Home: 1, End: 1 })) return;
  e.preventDefault();
  if (!to) return;
  setStop(items, to);
  to.focus({ preventScroll: !!to.closest(".picker.cut") });
});

// Each segmented control's and picker's tab stop.
function setStops(play) {
  const active = document.activeElement;
  const pick = items => items.find(b => b === active) || items.find(b => b.getAttribute("aria-pressed") === "true" && !hiddenByCut(b)) || items[0];
  for (const seg of play.querySelectorAll(".seg")) {
    const items = [...seg.children].filter(b => b.matches("button, a"));
    if (items.length) setStop(items, pick(items.filter(shown)));
  }
  for (const p of play.querySelectorAll(".picker")) {
    const boxes = p.dataset.rove === "group" ? p.querySelectorAll(PICK_GROUPS) : [p];
    for (const box of boxes) {
      const items = [...box.querySelectorAll(PICK_CELLS)];
      if (items.length) setStop(items, pick(items.filter(shown)));
    }
  }
}

// A picker that scrolls in a box of its own (a .pick-well from --bp-wide up, else a .picker.scroll): the picked cell scrolled into
// view, the box only (not the page). Given a picker or a well; a picker in neither does nothing.
const scrolls = e => e && e.offsetParent !== null && getComputedStyle(e).overflowY === "auto";
function scrollPicked(p) {
  const well = p.closest(".pick-well"), box = scrolls(well) ? well : scrolls(p) ? p : null;
  const b = box && p.querySelector('[aria-pressed="true"]');
  if (!b) return;
  const at = box.getBoundingClientRect(), r = b.getBoundingClientRect();
  if (r.top < at.top) box.scrollTop += r.top - at.top - 8;
  else if (r.bottom > at.bottom) box.scrollTop += r.bottom - at.bottom + 8;
}
// What's picked from outside the well (a hit in the tab's own search, or the sidebar's, which presses that hit) is scrolled into view.
// Heard as the click goes down (capture): a tab may draw its hits again as it picks, and the hit is then out of the page.
document.addEventListener("click", e => {
  const well = e.target.closest(".play-search .search-hit")?.closest(".play-pick")?.querySelector(".pick-well");
  if (well) requestAnimationFrame(() => scrollPicked(well));
}, true);

// Phones: a picker cut to its first two rows.
const phoneWide = matchMedia("(min-width: 600px)");  // --bp-phone
const hiddenByCut = b => {
  const p = b.closest(".picker.cut");
  // (focus() may have scrolled the cut picker: its rows are measured as laid out)
  return !!p && b.getBoundingClientRect().top + p.scrollTop >= p.getBoundingClientRect().bottom - 2;
};
function cutPicker(p) {
  let more = p.nextElementSibling?.classList.contains("picker-more") ? p.nextElementSibling : null;
  if (!more) {
    more = document.createElement("button");
    Object.assign(more, { type: "button", className: "mc-btn sm picker-more", hidden: true });
    more.setAttribute("aria-controls", p.id);
    more.addEventListener("click", () => { p.classList.toggle("open"); cutPicker(p); setStops(p.closest(".play")); });
    p.after(more);
  }
  const cells = [...p.querySelectorAll(PICK_CELLS)].filter(b => b.offsetParent !== null);
  p.classList.remove("cut");
  p.style.maxHeight = "";
  const top = p.getBoundingClientRect().top, rows = [];
  for (const b of cells) {
    const q = b.getBoundingClientRect();
    const row = rows.find(x => Math.abs(x.top - q.top) < 3);
    if (row) row.bottom = Math.max(row.bottom, q.bottom); else rows.push({ top: q.top, bottom: q.bottom });
  }
  const cut = !phoneWide.matches && rows.length > 2;
  more.hidden = !cut;
  if (!cut) return;
  const open = p.classList.contains("open");
  const say = open ? "Show fewer" : `Show all ${cells.length} ${p.dataset.cut}`;
  if (more.textContent !== say) more.textContent = say;  // (only when it changes: the observer would hear it)
  more.setAttribute("aria-expanded", open);
  if (open) return;
  p.classList.add("cut");
  p.style.maxHeight = `${Math.ceil(rows.sort((a, b) => a.top - b.top)[1].bottom - top)}px`;
  p.scrollTop = 0;
}
// A cell under the cut, reached by the keyboard, opens the picker.
document.addEventListener("focusin", e => {
  const b = e.target;
  if (b instanceof Element && b.matches(PICK_CELLS) && hiddenByCut(b)) {
    const p = b.closest(".picker");
    p.classList.add("open");
    cutPicker(p);
    b.scrollIntoView({ block: "nearest" });
  }
});

function playArea(play) {
  let queued = false;
  const update = () => {
    queued = false;
    if (play.offsetParent === null) return;
    play.querySelectorAll(".picker[data-cut]").forEach(cutPicker);
    setStops(play);
  };
  const soon = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  // What the tabs draw again (not the stage, nor the search's hits).
  new MutationObserver(list => { if (list.some(m => !m.target.closest?.(".stage, .search-results"))) soon(); })
    .observe(play, { childList: true, subtree: true });
  // Shown (its tab opened), or a new width.
  new ResizeObserver(soon).observe(play);
  phoneWide.addEventListener("change", soon);
  const search = play.querySelector(".play-search");
  if (search) {
    const input = search.querySelector("input");
    search.addEventListener("keydown", e => {
      // The first Escape closes the list and keeps the words; a second clears the field, as a search field does.
      if (e.key !== "Escape" || search.classList.contains("shut")) return;
      e.preventDefault();
      search.classList.add("shut");
      input.focus();
    });
    for (const ev of ["input", "pointerdown"]) input.addEventListener(ev, () => search.classList.remove("shut"));
    search.addEventListener("focusout", e => { if (!search.contains(e.relatedTarget)) search.classList.remove("shut"); });
  }
  soon();
}
document.querySelectorAll(".play").forEach(playArea);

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
