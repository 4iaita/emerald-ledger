// Every Decorated Pots tab section for a set of pots (POTS in pot-views.mjs: plain, one sherd, mixed, four kinds, all the same, the trial
// chambers' three) with each side picked, and every sherd alone on every side; each section and both editions, with the sides and pot
// rows under the stage and the picker beside it, and searches; hashed inside the page, for comparing two pages (redesign step 4):
//   node tools/design/pot-sections.mjs <index.html> <out.json>
//   node tools/design/pot-sections.mjs --diff <a.json> <b.json> [--words]
// For each key: its numbers (every number in its text, sorted, its pictures but those of items named in text and empty states, and
// which buttons are pressed or off) and its words (numbers as #). It also lists every distinct wording, to read a change of words in full.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { POTS, SIDES, SECTIONS, SHERD_KEYS, QUERIES, setPot } from "./pot-views.mjs";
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
await p.go(`file://${page}#pots`);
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
      [...box.querySelectorAll("[aria-pressed], button[disabled]")].map(b => b.getAttribute("aria-pressed") + (b.disabled ? "off" : "") + b.textContent.trim()).sort(),
      [...box.querySelectorAll("[aria-label]")].map(b => b.getAttribute("aria-label").replace(NUM, "#")).sort()]);
    for (const el of box.querySelectorAll("p, dd, li, td, th, .fact-note, .sub, .fact-label, .fact-value, .cat-label, .lvl-note, .need-item, .what > div, .tname, .foot, .who, .deal, .res-sub, .item-chance"))
      words.push(el.textContent.replace(/\\s+/g, " ").trim().replace(NUM, "#"));
    res[id] = [await hash(nums), await hash(text.replace(NUM, "#"))];
  }
  return { res, words };
})`;
const UNDER = `"pot-sides", "pot-acts", "pot-picker", "pot-sides-label", "pot-acts-label"`;
const take = async (key, ids) => {
  const got = await p.run(`${HASH}([${ids}])`);
  for (const [id, h] of Object.entries(got.res)) keys[[key, id].join("/")] = h;
  for (const w of got.words) wordings.add(w);
};
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  for (const [name, sides] of Object.entries(POTS)) for (const side of SIDES) for (const s of SECTIONS) {
    await p.run(setPot(sides, side, s));
    await take([ed, name, side, s].join("/"), `"pot-result"${s === "about" ? `, ${UNDER}` : ""}`);
  }
  for (const k of SHERD_KEYS) for (const side of SIDES) {
    const sides = { back: "brick", left: "brick", right: "brick", front: "brick", [side]: k };
    for (const s of ["about", "craft", "sherds"]) {
      await p.run(setPot(sides, side, s));
      await take([ed, "sherd", k, side, s].join("/"), `"pot-result"${s === "about" ? `, ${UNDER}` : ""}`);
    }
  }
  for (const q of QUERIES) {
    await p.run(setPot(POTS.one, "front", "about"));
    await p.run(`pot.query = ${JSON.stringify(q)}; renderPotSearch()`);
    await take([ed, "search", q].join("/"), `"pot-results"`);
  }
  console.log(ed, Object.keys(keys).length);
}
await p.run(`pot.query = ""; renderPotSearch()`);
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
