// Every Armor Stands view (every prop, variant and row kind in prop-views.mjs: the line under the stage, the stage's label, the
// variant and row choices), the picker with every prop's picture drawn, Good to know and the searches; hashed inside the page, for
// comparing two pages (redesign step 4):
//   node tools/design/prop-sections.mjs <index.html> <out.json>
//   node tools/design/prop-sections.mjs --diff <a.json> <b.json> [--words]
// For each key: its numbers (every number in its text, sorted, its pictures, the swatches' colors, which buttons are pressed, the
// aria-labels) and its words (numbers as #). It also lists every distinct wording. In Java it checks the tab is hidden.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { QUERIES, VIEWS, setView, setQuery } from "./prop-views.mjs";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  let nums = 0, words = 0;
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    if (a.keys[k][0] !== b.keys[k][0]) { if (nums++ < 30) console.log("numbers differ:", k); }
    if (a.keys[k][1] !== b.keys[k][1]) { if (words++ < 10 && args.includes("--which")) console.log("words differ:", k); }
  }
  for (const k of Object.keys(b.keys)) if (!a.keys[k]) console.log("new", k);
  console.log(Object.keys(a.keys).length, "keys;", nums, "with different numbers;", words, "with different words");
  if (args.includes("--words")) {
    console.log("wordings only before:\n " + (a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none"));
    console.log("wordings only after:\n " + (b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none"));
  }
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#armorstands`);
const keys = {}, wordings = new Set();
const HASH = `(async (ids) => {
  const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = [];
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const NUM = /#[0-9A-Fa-f]{6}|\\d+(?:[,.:]\\d+)*%?/g;
  for (const id of ids) {
    const el = document.getElementById(id);
    box.innerHTML = el.hidden ? "" : el.outerHTML;
    box.querySelectorAll(".empty img, .tl img, #stand-facts .it img").forEach(i => i.remove());
    box.querySelectorAll("[hidden]").forEach(i => i.remove());
    const text = box.textContent.replace(/\\s+/g, " ").trim();
    const nums = JSON.stringify([(text.match(NUM) || []).sort(),
      [...box.querySelectorAll("img")].map(i => (i.getAttribute("src") || "").length + ":" + (i.getAttribute("src") || "").slice(-40)).sort(),
      [...box.querySelectorAll("[style*=background]")].map(s => s.style.background).sort(),
      [...box.querySelectorAll("[aria-pressed], [aria-current]")].map(b => b.getAttribute("aria-pressed") + b.getAttribute("aria-current") + (b.textContent.trim() || b.getAttribute("aria-label"))).sort(),
      [...box.querySelectorAll("[aria-label], [title]")].map(b => (b.getAttribute("aria-label") || "") + "|" + (b.getAttribute("title") || "")).sort()]);
    for (const w of box.querySelectorAll("p, dd, dt, li, .cat-label, .opt-label, .cat-hint, .lvl-note, .who, .deal, b, h2, h3, [aria-label]"))
      words.push((w.getAttribute("aria-label") || w.textContent).replace(/\\s+/g, " ").trim().replace(NUM, "#"));
    res[id] = [await hash(nums), await hash(text.replace(NUM, "#") + "|" + [...box.querySelectorAll("[aria-label]")].map(b => b.getAttribute("aria-label")).join("|"))];
  }
  return { res, words };
})`;
const take = async (key, ids) => {
  const got = await p.run(`${HASH}(${JSON.stringify(ids)})`);
  for (const [id, h] of Object.entries(got.res)) keys[[key, id].join("/")] = h;
  for (const w of got.words) wordings.add(w);
};
await p.run(`document.querySelector('#edition button[data-ed=java]').click()`);
keys["java/tab-hidden"] = [String(await p.run(`!viewShown("armorstands") && $("view-armorstands").hidden`)), ""];
await p.run(`document.querySelector('#edition button[data-ed=bedrock]').click(); location.hash = "#armorstands"; showView()`);
// Wait for every prop's picture in the picker.
for (let i = 0; i < 600; i++) { if (await p.run(`Object.keys(propPictures).length >= PROP_ITEMS.length`)) break; await p.sleep(250); }
await take("bedrock/picker", ["props"]);
await take("bedrock/facts", ["stand-facts"]);
const views = await p.run(VIEWS);
for (const v of views) {
  await p.run(setView(v));
  await take(["bedrock", ...v].join("/"), ["prop-line", "prop-stage", "prop-variant-bar", "prop-row-bar"]);
}
// Picking another prop resets its variant and row.
const reset = [];
for (const v of views.filter(([, a, b]) => a || b).slice(0, 40)) {
  await p.run(setView(v)); await p.run(`document.querySelector('#props button[data-prop="white_wool"]').click()`);
  await p.run(`document.querySelector('#props button[data-prop="${v[0]}"]').click()`);
  reset.push(await p.run(`[...document.querySelectorAll("#prop-variant-bar:not([hidden]) [aria-pressed=true], #prop-row-bar:not([hidden]) [aria-pressed=true]")].map(b => b.dataset.variant ?? b.dataset.kind).join()`));
}
keys["bedrock/reset"] = [reset.join(";"), ""];
for (const q of QUERIES) { await p.run(setQuery(q)); await take(["bedrock", "search", q].join("/"), ["prop-results"]); }
await p.run(setQuery(""));
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(views.length, "views;", Object.keys(keys).length, "keys;", wordings.size, "wordings; reset", keys["bedrock/reset"][0].slice(0, 60), "; java hidden", keys["java/tab-hidden"][0], ";", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
