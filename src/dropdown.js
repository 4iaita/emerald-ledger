/* The page's dropdowns (2026-12-04, the user's pick of three looks: "the reading card"). Every <select class="mc-select"> stays the
 * source of truth: its value, its change events and the code that listens to them are as before. From 600 pixels wide up, it's hidden
 * and a button of the same look (.dd-btn) stands in for it, opening a dark list (.dd-list) in the card's colors, the picked row marked by
 * a green edge and a check. A pick sets the select's value and sends it a change event. On phones the select shows, so the system's own
 * picker opens (easier with a thumb).
 *
 * - Selects drawn later (a tab's innerHTML) are found by a MutationObserver; a value set from code (select.value = ...) updates the
 *   button through the setters patched below.
 * - An <option> may carry data-icon (an ICONS name, drawn before its text) and data-tone="bad" (red, the curses).
 * - Keyboard (the ARIA select-only combobox): Enter, Space, Alt+Down or the arrows open it; the arrows, Home, End, Page Up and Down and
 *   typing a name's first letters move; Enter or Space picks; Escape or Tab closes. Focus stays on the button. Focusing the hidden select
 *   (a tab's refocus after it redraws) focuses its button, and its <label> does too. */
const DD_WIDE = matchMedia("(min-width: 600px)");
let ddOpen = null, ddCount = 0;

function ddText(sel) { const o = sel.options[sel.selectedIndex]; return o ? o.text : ""; }

function ddSync(sel) {
  const b = sel._dd;
  if (!b) return;
  const o = sel.options[sel.selectedIndex];
  b.querySelector(".dd-text").textContent = ddText(sel);
  const ico = b.querySelector(".dd-ico"), name = o && o.dataset.icon;
  ico.hidden = !name;
  if (name) ico.src = icon(name);
  b.disabled = sel.disabled;
}

function ddEnhance(sel) {
  if (sel._dd || !sel.isConnected) return;
  const id = sel.id || `dd-sel-${++ddCount}`;
  sel.id = id;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mc-select dd-btn";
  b.id = `${id}-dd`;
  b.setAttribute("role", "combobox");
  b.setAttribute("aria-haspopup", "listbox");
  b.setAttribute("aria-expanded", "false");
  b.setAttribute("aria-controls", `${id}-dd-list`);
  const named = sel.labels && sel.labels[0] && sel.labels[0].querySelector(".opt-label");
  if (named) { named.id ||= `${id}-label`; b.setAttribute("aria-labelledby", `${named.id} ${b.id}`); }
  else if (sel.getAttribute("aria-labelledby")) b.setAttribute("aria-labelledby", `${sel.getAttribute("aria-labelledby")} ${b.id}`);
  else if (sel.getAttribute("aria-label")) b.setAttribute("aria-label", sel.getAttribute("aria-label"));
  b.innerHTML = `<img class="ico dd-ico" alt="" hidden><span class="dd-text"></span>`;
  sel.classList.add("dd-on");
  sel.after(b);
  sel._dd = b;
  b._sel = sel;
  ddSync(sel);
  b.addEventListener("click", () => { b.focus(); if (ddOpen && ddOpen.btn === b) ddClose(); else ddShow(b); });   // Safari doesn't focus a clicked button
  b.addEventListener("keydown", e => ddKey(b, e));
}

function ddShow(b) {
  ddClose();
  const sel = b._sel, list = document.createElement("ul");
  list.className = "dd-list";
  list.id = b.getAttribute("aria-controls");
  list.setAttribute("role", "listbox");
  if (b.getAttribute("aria-labelledby")) list.setAttribute("aria-labelledby", b.getAttribute("aria-labelledby").split(" ")[0]);
  [...sel.options].forEach((o, i) => {
    const li = document.createElement("li");
    li.id = `${list.id}-${i}`;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", String(i === sel.selectedIndex));
    if (o.disabled) li.setAttribute("aria-disabled", "true");
    if (o.dataset.tone === "bad") li.classList.add("bad");
    li.innerHTML = `${o.dataset.icon ? `<img class="ico" alt="" src="${icon(o.dataset.icon)}">` : ""}${esc(o.text)}`;
    li.addEventListener("mousedown", e => e.preventDefault());   // the button keeps focus
    li.addEventListener("click", () => { if (!o.disabled) { ddPick(b, i); ddClose(); } });
    li.addEventListener("mousemove", () => ddActive(i));
    list.append(li);
  });
  document.body.append(list);
  ddOpen = { btn: b, list, active: -1, typed: "", typedAt: 0 };
  b.setAttribute("aria-expanded", "true");
  ddPlace();
  ddActive(Math.max(0, sel.selectedIndex));
}

// Under the button, as wide as it at least; above it if there's more room there. Fixed to the window, so it closes on scroll.
function ddPlace() {
  const { btn, list } = ddOpen, r = btn.getBoundingClientRect(), gap = 4;
  const below = innerHeight - r.bottom - gap - 8, above = r.top - gap - 8;
  const up = below < Math.min(list.scrollHeight, 240) && above > below;
  list.style.minWidth = `${r.width}px`;
  list.style.maxHeight = `${Math.max(120, Math.min(360, up ? above : below))}px`;
  list.style.left = `${Math.max(8, Math.min(r.left, innerWidth - list.offsetWidth - 8))}px`;
  list.style.top = up ? `${r.top - gap - list.offsetHeight}px` : `${r.bottom + gap}px`;
}

function ddActive(i) {
  if (!ddOpen) return;
  const items = ddOpen.list.children;
  if (!items[i]) return;
  if (items[ddOpen.active]) items[ddOpen.active].classList.remove("active");
  ddOpen.active = i;
  items[i].classList.add("active");
  ddOpen.btn.setAttribute("aria-activedescendant", items[i].id);
  const li = items[i], l = ddOpen.list;
  if (li.offsetTop < l.scrollTop) l.scrollTop = li.offsetTop;
  else if (li.offsetTop + li.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = li.offsetTop + li.offsetHeight - l.clientHeight;
}

function ddClose() {
  if (!ddOpen) return;
  ddOpen.list.remove();
  ddOpen.btn.setAttribute("aria-expanded", "false");
  ddOpen.btn.removeAttribute("aria-activedescendant");
  ddOpen = null;
}

function ddPick(b, i) {
  const sel = b._sel;
  if (sel.selectedIndex === i) return;
  sel.selectedIndex = i;
  sel.dispatchEvent(new Event("input", { bubbles: true }));
  sel.dispatchEvent(new Event("change", { bubbles: true }));
}

function ddKey(b, e) {
  const sel = b._sel, n = sel.options.length, open = ddOpen && ddOpen.btn === b;
  const step = (from, by) => { let i = from; do { i = Math.max(0, Math.min(n - 1, i + by)); } while (sel.options[i].disabled && i > 0 && i < n - 1); return i; };
  if (!open) {
    if (["Enter", " ", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      ddShow(b);
      if (e.key === "Home") ddActive(0);
      if (e.key === "End") ddActive(n - 1);
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { ddShow(b); ddType(e.key); e.preventDefault(); }
    return;
  }
  const a = ddOpen.active, page = 8;
  switch (e.key) {
    case "ArrowDown": ddActive(step(a, 1)); break;
    case "ArrowUp": if (e.altKey) { ddPick(b, a); ddClose(); } else ddActive(step(a, -1)); break;
    case "PageDown": ddActive(Math.min(n - 1, a + page)); break;
    case "PageUp": ddActive(Math.max(0, a - page)); break;
    case "Home": ddActive(0); break;
    case "End": ddActive(n - 1); break;
    case "Enter": case " ": if (!(e.key === " " && ddOpen.typed && Date.now() - ddOpen.typedAt < 600)) { ddPick(b, a); ddClose(); } else ddType(" "); break;
    case "Escape": ddClose(); break;
    case "Tab": ddClose(); return;
    default:
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) ddType(e.key);
      else return;
  }
  e.preventDefault();
}

// Typing jumps to the first name starting with what was typed in the last 600 ms (one letter again cycles through those starting with it).
function ddType(ch) {
  const now = Date.now(), o = ddOpen;
  o.typed = now - o.typedAt < 600 ? o.typed + ch.toLowerCase() : ch.toLowerCase();
  o.typedAt = now;
  const names = [...o.btn._sel.options].map(x => x.text.toLowerCase());
  const same = o.typed.split("").every(c => c === o.typed[0]);
  const want = same ? o.typed[0] : o.typed, from = same ? o.active + 1 : o.active;
  for (let k = 0; k < names.length; k++) {
    const i = (from + k) % names.length;
    if (names[i].startsWith(want)) { ddActive(i); return; }
  }
}

// A value set from code shows on the button too.
for (const prop of ["value", "selectedIndex"]) {
  const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop);
  Object.defineProperty(HTMLSelectElement.prototype, prop, { ...d, set(v) { d.set.call(this, v); if (this._dd) ddSync(this); } });
}
// Focusing the hidden select (a redraw's refocus, its label) focuses its button.
const ddFocus = HTMLSelectElement.prototype.focus;
HTMLSelectElement.prototype.focus = function (opts) {
  if (!this._dd && this.classList.contains("mc-select")) ddEnhance(this);   // drawn just now: the observer hasn't seen it yet
  if (this._dd && DD_WIDE.matches) this._dd.focus(opts); else ddFocus.call(this, opts);
};
document.addEventListener("click", e => {
  const lab = e.target.closest("label[for]");
  if (lab && !e.target.closest(".dd-btn, select, input, button")) {
    const sel = document.getElementById(lab.htmlFor);
    if (sel && sel._dd && DD_WIDE.matches) { e.preventDefault(); sel._dd.focus(); }
  }
  if (ddOpen && !e.target.closest(".dd-list") && !ddOpen.btn.contains(e.target)) ddClose();
}, true);
document.addEventListener("change", e => { if (e.target._dd) ddSync(e.target); });
addEventListener("resize", ddClose);
addEventListener("scroll", e => { if (ddOpen && !(e.target instanceof Element && e.target.closest(".dd-list"))) ddClose(); }, true);
addEventListener("hashchange", ddClose);
DD_WIDE.addEventListener("change", ddClose);

const ddScan = root => root.querySelectorAll && root.querySelectorAll("select.mc-select").forEach(ddEnhance);
new MutationObserver(records => {
  for (const r of records) {
    for (const n of r.addedNodes) if (n.nodeType === 1) { if (n.matches("select.mc-select")) ddEnhance(n); else ddScan(n); }
    // Options redrawn inside a select that stays: its button shows the new pick.
    if (r.target.tagName === "SELECT" && r.target._dd) ddSync(r.target);
  }
  if (ddOpen && !ddOpen.btn.isConnected) ddClose();
}).observe(document.documentElement, { childList: true, subtree: true });
ddScan(document);
