/* ---------- Tool tabs ---------- */
const VIEWS = ["equipment", "anvil", "enchanting", "potions", "banners", "fireworks", "pots", "beacon", "armorstands", "trading", "mobs", "structures"];
// Armor Stands' props are the Actions & Stuff pack's, which is Bedrock only: in Java its link is hidden. Opening it in Java (a link,
// the address) switches to Bedrock; switching to Java while on it goes to Equipment.
const BEDROCK_ONLY = ["armorstands"];
const viewShown = v => VIEWS.includes(v) && (state.edition === "bedrock" || !BEDROCK_ONLY.includes(v));
// The app shell (src/body.html): the sidebar's links, which under --bp-wide are a sheet the phone bar's "<tool> ▾" button opens.
// showView marks the tool you're on and puts its name and icon on that button; picking a tool closes the sheet.
function showView(e) {
  const [asked, ...parts] = location.hash.slice(1).split("/");
  if (e?.type !== "click" && BEDROCK_ONLY.includes(asked) && !viewShown(asked)) return $("ed-bedrock").click();  // comes back here
  const current = viewShown(asked) ? asked : "equipment";
  if (BEDROCK_ONLY.includes(asked) && asked !== current) history.replaceState(null, "", "#" + current);
  for (const v of VIEWS) {
    $("tab-" + v).hidden = !viewShown(v);
    $("view-" + v).hidden = v !== current;
    if (v === current) $("tab-" + v).setAttribute("aria-current", "page");
    else $("tab-" + v).removeAttribute("aria-current");
  }
  if (!tabsSeen.has(current)) {
    tabsSeen.add(current);
    for (const render of tabsWaiting[current] || []) render();
    delete tabsWaiting[current];
    // A pick saved from an earlier visit may be down a well that scrolls (src/components.css' .pick-well).
    requestAnimationFrame(() => $("view-" + current).querySelectorAll(".pick-well").forEach(scrollPicked));
  }
  menuLabel();
  toolSheet(false);
  deepOpen(current, asked === current ? parts : []);
}
// A tab is drawn when it's first opened, not at load (2026-12-11: drawing all twelve took most of the load). Its render starts
// with `if (!tabOpen("<tab>", renderIt)) return;`: until the tab has been shown, that keeps the render for then and draws nothing.
const tabsSeen = new Set(), tabsWaiting = {};
function tabOpen(v, render) {
  if (tabsSeen.has(v)) return true;
  (tabsWaiting[v] ||= new Set()).add(render);
  return false;
}
// Deep links (step 5, the user's pick: Mobs, Structures, Trades): #mobs/<mob>, #structures/<structure>[/<kind>], #trading/<trader>.
// A tab registers { open(parts), path() } with deepLink once it has drawn; open picks what the address names (nothing if it's
// already picked or unknown), path is what's picked now. The address follows every pick by replaceState (its save calls deepWrite),
// so it can be copied, and Back still goes between tabs. Another tab's address loses anything after its name (#potions/x -> #potions).
const DEEP = {};
function deepLink(v, d) {
  DEEP[v] = d;
  const [now, ...parts] = location.hash.slice(1).split("/");
  if (now === v && viewShown(v)) deepOpen(v, parts);
}
function deepOpen(v, parts) {
  // A part that isn't encoding (#pots/%zz) is taken as it is: the tab doesn't know it, and opens as it was.
  const decode = p => { try { return decodeURIComponent(p); } catch (_) { return p; } };
  if (DEEP[v] && parts.length) DEEP[v].open(parts.map(decode));
  deepWrite(v);
}
// The tabs that register one (at the end of their files, after showView's first run at load), and the share links' (src/share.js,
// which opens #<tab>/1/<the design> and leaves the tab's own address).
const DEEP_TABS = ["mobs", "structures", "trading", "equipment", "banners", "fireworks", "pots", "beacon"];
function deepWrite(v) {
  if (location.hash.slice(1).split("/")[0] !== v) return;  // a pick made while on another tab (a mob chip) leaves its address
  if (!DEEP[v] && DEEP_TABS.includes(v)) return;  // not registered yet: what the address names is still to be opened (deepLink)
  const want = "#" + [v, ...(DEEP[v] ? DEEP[v].path().filter(Boolean) : [])].map(encodeURIComponent).join("/");
  if (location.hash !== want) history.replaceState(null, "", want);
}
// The button shows the current tool's own icon, which some tabs swap in later (the beacon, the pot): so it's copied each time.
function menuLabel() {
  const link = document.querySelector('#app-nav [aria-current="page"]');
  if (!link) return;
  $("app-menu-label").textContent = link.textContent.trim();
  $("app-menu-ico").src = link.querySelector("img").src;
}
// Open or close the sheet; closing it from inside (Escape, a pick) puts focus back on the button.
function toolSheet(open, refocusButton = false) {
  const side = $("app-side"), was = side.classList.contains("open");
  side.classList.toggle("open", open);
  $("app-menu").setAttribute("aria-expanded", open);
  if (open && !was) (document.querySelector('#app-nav [aria-current="page"]') || document.querySelector("#app-nav a"))?.focus();
  if (!open && was && (refocusButton || $("app-side").contains(document.activeElement))) $("app-menu").focus();
}
window.addEventListener("hashchange", showView);
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]")) showView(e); });
$("app-menu").addEventListener("click", () => toolSheet(!$("app-side").classList.contains("open")));
$("app-nav").addEventListener("click", e => { if (e.target.closest("a.nav-link")) toolSheet(false, true); });
$("app-side").addEventListener("keydown", e => { if (e.key === "Escape" && $("app-side").classList.contains("open")) { e.preventDefault(); toolSheet(false, true); } });
document.addEventListener("click", e => { if (!$("app-side").contains(e.target)) toolSheet(false); });
$("app-side").addEventListener("focusout", e => { if (e.relatedTarget && !$("app-side").contains(e.relatedTarget)) toolSheet(false); });
new MutationObserver(menuLabel).observe($("app-nav"), { subtree: true, attributes: true, attributeFilter: ["src"] });

showView();
