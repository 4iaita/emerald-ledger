// Every Beacon tab section for every tier, primary and secondary power and a set of glass stacks (STACKS in beacon-views.mjs: none,
// one, plain glass, mixed, tinted, eight), with two layer mixes; each section and both editions, with the rows under the stage and
// the picker beside it, and searches; hashed inside the page, for comparing two pages (redesign step 4):
//   node tools/design/beacon-sections.mjs <index.html> <out.json>
//   node tools/design/beacon-sections.mjs --diff <a.json> <b.json> [--words]
// For each key: its numbers (every number and #hex color in its text, sorted, its pictures but those of items named in text and empty
// states, the swatches' colors, and which buttons are pressed or off) and its words (numbers as #). It also lists every distinct
// wording, to read a change of words in full.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { TIERS, PRIMARIES, SECONDARIES, STACKS, SECTIONS, QUERIES, setBeacon, plan } from "./beacon-views.mjs";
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
await p.go(`file://${page}#beacon`);
const keys = {}, wordings = new Set();
const HASH = `(async (ids) => {
  const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = [];
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const NUM = /#[0-9A-Fa-f]{6}|\\d+(?:[,.:]\\d+)*%?/g;
  for (const id of ids) {
    box.innerHTML = document.getElementById(id).innerHTML;
    box.querySelectorAll(".empty img, .it img, .tl img").forEach(i => i.remove());
    const text = box.textContent.replace(/\\s+/g, " ").trim();
    const nums = JSON.stringify([(text.match(NUM) || []).sort(),
      [...box.querySelectorAll("img")].map(i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40)).sort(),
      [...box.querySelectorAll(".bc-swatch")].map(s => s.className.replace(/\\s+/g, " ") + s.style.background).sort(),
      [...box.querySelectorAll("[aria-pressed], button[disabled], [aria-disabled]")].map(b => b.getAttribute("aria-pressed") + (b.disabled || b.getAttribute("aria-disabled") === "true" ? "off" : "") + (b.textContent.trim() || b.getAttribute("aria-label"))).sort(),
      [...box.querySelectorAll("[aria-label]")].map(b => b.getAttribute("aria-label").replace(NUM, "#")).sort()]);
    for (const el of box.querySelectorAll("p, dd, li, td, th, .fact-note, .sub, .fact-label, .fact-value, .cat-label, .lvl-note, .need-item, .who, .deal, .res-sub, .item-chance, .item-name, b"))
      words.push(el.textContent.replace(/\\s+/g, " ").trim().replace(NUM, "#"));
    res[id] = [await hash(nums), await hash(text.replace(NUM, "#"))];
  }
  return { res, words };
})`;
const UNDER = `"beacon-tiers", "beacon-stack", "beacon-picker", "beacon-tiers-label", "beacon-stack-label"`;
const take = async (key, ids) => {
  const got = await p.run(`${HASH}([${ids}])`);
  for (const [id, h] of Object.entries(got.res)) keys[[key, id].join("/")] = h;
  for (const w of got.words) wordings.add(w);
};
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  for (const t of TIERS) for (const pr of PRIMARIES) for (const se of SECONDARIES) for (const st of Object.keys(STACKS)) for (const s of SECTIONS) {
    await p.run(setBeacon(plan(t, pr, se, st), s));
    await take([ed, t, pr, se, st, s].join("/"), `"beacon-result"${s === "about" ? `, ${UNDER}` : ""}`);
  }
  for (const t of TIERS) for (const s of SECTIONS) {
    await p.run(setBeacon(plan(t, "haste", "two", "mixed", "mix"), s));
    await take([ed, t, "mix", s].join("/"), `"beacon-result"${s === "about" ? `, ${UNDER}` : ""}`);
  }
  for (const q of QUERIES) {
    await p.run(setBeacon(plan(4, "speed", null, "none"), "about"));
    await p.run(`bcn.query = ${JSON.stringify(q)}; renderBeaconSearch()`);
    await take([ed, "search", q].join("/"), `"beacon-results"`);
  }
  console.log(ed, Object.keys(keys).length);
}
await p.run(`bcn.query = ""; renderBeaconSearch()`);
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
