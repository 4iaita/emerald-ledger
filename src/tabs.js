/* ---------- Tool tabs ---------- */
const VIEWS = ["equipment", "anvil", "enchanting", "potions", "banners", "fireworks", "pots", "beacon", "armorstands", "trading", "mobs", "structures"];
// Armor Stands' props are the Actions & Stuff pack's, which is Bedrock only: in Java its link is hidden. Opening it in Java (a link,
// the address) switches to Bedrock; switching to Java while on it goes to Equipment.
const BEDROCK_ONLY = ["armorstands"];
const viewShown = v => VIEWS.includes(v) && (state.edition === "bedrock" || !BEDROCK_ONLY.includes(v));
// The app shell (src/body.html): the sidebar's links, which under --bp-wide are a sheet the phone bar's "<tool> ▾" button opens.
// showView marks the tool you're on and puts its name and icon on that button; picking a tool closes the sheet.
function showView(e) {
  const asked = location.hash.slice(1);
  if (e?.type !== "click" && BEDROCK_ONLY.includes(asked) && !viewShown(asked)) return $("ed-bedrock").click();  // comes back here
  const current = viewShown(asked) ? asked : "equipment";
  if (BEDROCK_ONLY.includes(asked) && asked !== current) history.replaceState(null, "", "#" + current);
  for (const v of VIEWS) {
    $("tab-" + v).hidden = !viewShown(v);
    $("view-" + v).hidden = v !== current;
    if (v === current) $("tab-" + v).setAttribute("aria-current", "page");
    else $("tab-" + v).removeAttribute("aria-current");
  }
  menuLabel();
  toolSheet(false);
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
