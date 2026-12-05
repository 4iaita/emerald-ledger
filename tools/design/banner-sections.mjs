// Every Banners tab section for a set of designs (DESIGNS in banner-views.mjs: several patterns and colors, the ominous banner), each
// section, the Banner and Shield views and both editions, with the layers list and picker under the stage, and searches; hashed inside
// the page, for comparing two pages (redesign step 4, Banners):
//   node tools/design/banner-sections.mjs <index.html> <out.json>
//   node tools/design/banner-sections.mjs --diff <a.json> <b.json> [--words]
// For each key: its numbers (every number in its text, sorted, its pictures but those of items named in text and empty states, and
// which buttons are pressed) and its words (numbers as #). It also lists every distinct wording, to read a change of words in full.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DESIGNS, SECTIONS, VIEWS, setDesign } from "./banner-views.mjs";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  let nums = 0, words = 0;
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    if (a.keys[k][0] !== b.keys[k][0]) { if (nums++ < 30) console.log("numbers differ:", k); }
    if (a.keys[k][1] !== b.keys[k][1]) words++;
  }
  console.log(Object.keys(a.keys).length, "keys;", nums, "with different numbers;", words, "with different words");
  if (args.includes("--words")) {
    console.log("wordings only before:\n " + (a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none"));
    console.log("wordings only after:\n " + (b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none"));
  }
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#banners`);
await p.run(`bannerArtReady`);
const keys = {}, wordings = new Set();
const HASH = `(async (ids) => {
  const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = [];
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const NUM = /\\d+(?:[,.:]\\d+)*%?/g;
  for (const id of ids) {
    box.innerHTML = document.getElementById(id).innerHTML;
    box.querySelectorAll(".empty img, .it img, .tl img").forEach(i => i.remove());
    const text = box.textContent.replace(/\\s+/g, " ").trim();
    const nums = JSON.stringify([(text.match(NUM) || []).sort(),
      [...box.querySelectorAll("img")].map(i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40)).sort(),
      [...box.querySelectorAll("[aria-pressed]")].map(b => b.getAttribute("aria-pressed") + b.textContent.trim()).sort(),
      [...box.querySelectorAll("[aria-label]")].map(b => b.getAttribute("aria-label").replace(NUM, "#")).sort()]);
    for (const el of box.querySelectorAll("p, dd, li, .fact-note, .sub, .fact-label, .fact-value, .cat-label, .lvl-note, .need-item, .what > div, .tname, .foot, .who, .deal"))
      words.push(el.textContent.replace(/\\s+/g, " ").trim().replace(NUM, "#"));
    res[id] = [await hash(nums), await hash(text.replace(NUM, "#"))];
  }
  return { res, words };
})`;
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  for (const d of Object.keys(DESIGNS)) for (const v of VIEWS) for (const s of SECTIONS) {
    await p.run(setDesign(d, v, s));
    const got = await p.run(`${HASH}(["banner-section"${s === "about" ? `, "banner-layers", "banner-picker", "banner-view"` : ""}])`);
    for (const [id, h] of Object.entries(got.res)) keys[[ed, d, v, s, id].join("/")] = h;
    for (const w of got.words) wordings.add(w);
  }
  for (const q of ["", "stripe", "corner", "bordure", "creeper", "fess", "per bend", "zzz"]) {
    await p.run(setDesign("one", "banner", "about"));
    await p.run(`bnr.query = ${JSON.stringify(q)}; renderBannerSearch()`);
    const got = await p.run(`${HASH}(["banner-results"])`);
    keys[[ed, "search", q].join("/")] = got.res["banner-results"];
    for (const w of got.words) wordings.add(w);
  }
  console.log(ed, Object.keys(keys).length);
}
await p.run(`bnr.query = ""; renderBannerSearch()`);
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
