/* ---------- Loading (2026-12-11) ----------
 * The page comes in two stages (the user's pick): index.html holds the code, the block art, the player and everything a tab
 * needs to draw its text, and two side files that build.py writes next to it, data/models.js (MOB_MODELS' mobs and props,
 * MOB_MOTIONS, MOB_ACTS, PROP_ACTS) and data/skins.js (MOB_SKINS' mob and prop textures), come in after it with <script async>,
 * which works from file:// too. Each ends by calling sideLoaded with its name. What draws a mob or a prop waits for sideReady
 * (lookBoxes, mobScene's show, mobTexture); the player on the Equipment tab needs neither, so it's drawn at once.
 * On the web (not file://, not localhost) a service worker (sw.js, written by build.py) keeps every file for offline use.
 */
const sideFiles = { models: false, skins: false };
let sideDone = false;
const sideReady = new Promise(resolve => { sideFiles.resolve = resolve; });
function sideLoaded(name) {
  sideFiles[name] = true;
  if (sideFiles.models && sideFiles.skins && !sideDone) { sideDone = true; sideFiles.resolve(); }
}
// Not on a local server either, where the page is rebuilt and reloaded all day: a worker there would show the last build.
// The manifest link is added here too, as over file:// Chrome can't read it and says so in the console.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$|\.test$/.test(location.hostname)) {
  document.head.append(Object.assign(document.createElement("link"), { rel: "manifest", href: "manifest.webmanifest" }));
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
