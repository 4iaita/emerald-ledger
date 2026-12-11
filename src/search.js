/* ---------- Search every tab (2026-12-11, the user's pick: a box in the sidebar, hits in a panel beside it) ----------
 * The box (#find-all-input, in src/body.html) asks each tab's own search for its hits (<tab>SearchRows(q): the same matching and
 * the same rows as the tab's own list) and shows them grouped by tab, at most FIND_SHOWN a tab, with "All N in <tab>". Picking a
 * hit opens its tab, types the words into that tab's own search (its input event: so the tab saves and draws them as its own) and
 * presses the same hit there, so it does exactly what the tab's own list does; "All N" opens the tab with its list showing.
 * On phones the bar's search button (#app-find) opens the box as a sheet under the bar. "/" anywhere focuses it; the arrow keys go
 * from the box through the hits, Enter in the box picks the first, Escape closes the panel (and a second clears the box).
 * The Anvil and Enchanting Table tabs search the same items as Equipment, so their hits are Equipment's.
 */
const FIND_SHOWN = 3;
// [tab, its search input, its results list, its hits as buttons], in the sidebar's order.
const FIND_TABS = [
  ["equipment", "gear-search", "gear-results", gearSearchRows],
  ["potions", "potion-search", "potion-results", potionSearchRows],
  ["banners", "banner-search", "banner-results", bannerSearchRows],
  ["fireworks", "firework-search", "firework-results", fireworkSearchRows],
  ["pots", "pot-search", "pot-results", potSearchRows],
  ["beacon", "beacon-search", "beacon-results", beaconSearchRows],
  ["armorstands", "prop-search", "prop-results", propSearchRows],
  ["trading", "trade-search", "trade-results", tradeSearchRows],
  ["mobs", "mob-search", "mob-results", mobSearchRows],
  ["structures", "st-search", "st-results", q => stSearchRows(q)],
];
const findBox = $("find-all"), findInput = $("find-all-input"), findPanel = $("find-all-results");
let findTimer = 0, findWords = "";

// The tab's name and icon as the sidebar shows them (the beacon's and the pot's icons come later).
const findTabHead = (v, n) => {
  const link = $(`tab-${v}`);
  return `<div class="find-head" id="find-head-${v}"><img class="ico" src="${link.querySelector("img").src}" alt="">${esc(link.textContent.trim())}<span class="find-n">${n}</span></div>`;
};
function renderFind() {
  const q = findInput.value.trim().toLowerCase();
  findWords = q;
  if (!q) return findShow(false);
  const groups = FIND_TABS.filter(([v]) => viewShown(v)).map(([v, , , rows]) => [v, rows(q)]).filter(([, rows]) => rows.length);
  findPanel.innerHTML = groups.length
    ? groups.map(([v, rows]) => `<div class="find-group" role="group" aria-labelledby="find-head-${v}" data-tab="${v}">${findTabHead(v, rows.length)}
        ${rows.slice(0, FIND_SHOWN).join("")}
        ${rows.length > FIND_SHOWN ? `<button type="button" class="mc-btn sm find-more" data-all="${v}">All ${rows.length} in ${esc($(`tab-${v}`).textContent.trim())}</button>` : ""}</div>`).join("")
    : `<p class="choice-hint">Nothing on any tab is called anything like “${esc(findInput.value.trim())}”.</p>`;
  findShow(true);
}
// The panel beside the sidebar (from --bp-wide up it's fixed, as the sidebar scrolls on its own); on phones it's in the sheet.
function findShow(open) {
  findPanel.hidden = !open;
  findInput.setAttribute("aria-expanded", open);
  if (open && matchMedia("(min-width: 1024px)").matches) {  // --bp-wide
    const box = findInput.getBoundingClientRect(), side = $("app-side").getBoundingClientRect();
    findPanel.style.setProperty("--find-left", `${side.right}px`);
    findPanel.style.setProperty("--find-top", `${box.top}px`);
  }
}
// The phone's sheet: open with the button or "/", closed with Escape, a pick or a tap outside.
function findSheet(open) {
  const side = $("app-side");
  side.classList.toggle("finding", open);
  $("app-find").setAttribute("aria-expanded", open);
  if (open) { toolSheet(false); findInput.focus(); }
}
function findClose() {
  findShow(false);
  if ($("app-side").classList.contains("finding")) findSheet(false);
}

// Opens the tab with the words in its own search; then presses its hit i there, or (all) shows its list.
function findOpen(v, i, all = false) {
  const [, inputId, boxId] = FIND_TABS.find(([x]) => x === v), words = findInput.value.trim();
  findClose();
  if (location.hash.slice(1).split("/")[0] !== v) { location.hash = v; showView(); }
  const input = $(inputId);
  input.value = words;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  if (all) { input.focus(); return; }
  $(boxId).querySelectorAll(".search-hit")[i]?.click();
  // What's picked shows on the stage: focus goes there (its label says what it is), closing the tab's own list.
  scrollTo(0, 0);
  const view = $(`view-${v}`);
  (view.querySelector(".stage-scene[tabindex]") || view.querySelector(".result"))?.focus({ preventScroll: true });
}

findInput.addEventListener("input", () => { clearTimeout(findTimer); findTimer = setTimeout(renderFind, 80); });
findInput.addEventListener("focus", () => { if (findInput.value.trim()) renderFind(); });
findPanel.addEventListener("click", e => {
  const more = e.target.closest("button[data-all]");
  if (more) return findOpen(more.dataset.all, 0, true);
  const hit = e.target.closest(".search-hit");
  if (!hit || hit.disabled) return;
  const group = hit.closest(".find-group");
  findOpen(group.dataset.tab, [...group.querySelectorAll(".search-hit")].indexOf(hit));
});
// Keys: down from the box to the first hit, up and down through them (and the "All" buttons), Enter in the box picks the first.
findBox.addEventListener("keydown", e => {
  const stops = [findInput, ...findPanel.querySelectorAll("button:not([disabled])")];
  const at = stops.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (findPanel.hidden || at < 0) return;
    e.preventDefault();
    stops[Math.max(0, Math.min(stops.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))].focus();
  } else if (e.key === "Enter" && e.target === findInput) {
    e.preventDefault();
    if (renderFind(), findPanel.hidden) return;
    findPanel.querySelector(".search-hit:not([disabled]), button[data-all]")?.click();
  } else if (e.key === "Escape") {
    // The first Escape closes the panel and keeps the words; a second clears the box (and on phones closes the sheet).
    e.preventDefault();
    if (!findPanel.hidden) { findShow(false); findInput.focus(); return; }
    if (findInput.value) { findInput.value = ""; return; }
    if ($("app-side").classList.contains("finding")) { findSheet(false); $("app-find").focus(); }
  }
});
document.addEventListener("keydown", e => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
  e.preventDefault();
  if ($("app-find").offsetParent) findSheet(true);
  else findInput.focus();
});
document.addEventListener("pointerdown", e => { if (!findBox.contains(e.target) && !$("app-find").contains(e.target)) findClose(); });
findBox.addEventListener("focusout", e => { if (e.relatedTarget && !findBox.contains(e.relatedTarget) && e.relatedTarget !== $("app-find")) findClose(); });
$("app-find").addEventListener("click", () => findSheet(!$("app-side").classList.contains("finding")));
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]") && !findPanel.hidden) renderFind(); });
addEventListener("resize", () => { if (!findPanel.hidden) findShow(true); });
$("app-menu").addEventListener("click", () => { if ($("app-side").classList.contains("finding")) findSheet(false); });
