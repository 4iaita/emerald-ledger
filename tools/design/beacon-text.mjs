// Every text block the Beacon tab shows (every tier, primary, secondary and glass stack in beacon-views.mjs, each section, both
// editions; the rows under the stage, the picker and the search's hints), with each block's units (its lead, points and notes one by
// one), deduplicated (numbers as #):
//   node tools/design/beacon-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-beacon/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { TIERS, PRIMARIES, SECONDARIES, STACKS, SECTIONS, setBeacon, plan } from "./beacon-views.mjs";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#beacon`);
const all = new Map();
const GRAB = `((ids, where) => {
  const res = [], box = document.createElement("div"), num = s => s.replace(/#[0-9A-Fa-f]{6}|\\d+(?:[,.:]\\d+)*/g, "#");
  for (const id of ids) {
    box.innerHTML = document.getElementById(id).innerHTML;
    for (const el of box.querySelectorAll("p, dd, div.mob-lead, .fact-note, .sub, .deal, .empty p")) {
      if (el.parentElement.closest("dd, p, div.mob-lead")) continue;
      const units = el.querySelector(".prose-lead, .points")
        ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note, .facts.keys .fact")].map(u => num(u.textContent.replace(/\\s+/g, " ").trim()))
        : [num(el.textContent.replace(/\\s+/g, " ").trim())];
      const text = units.join(" ");
      if (!text) continue;
      res.push({ where: where + "/" + id, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
    }
  }
  return res;
})`;
const add = (got, ed) => {
  for (const g of got) {
    if (!all.has(g.text)) all.set(g.text, { ...g, eds: [ed], count: 1 });
    else { const a = all.get(g.text); a.count++; if (!a.eds.includes(ed)) a.eds.push(ed); }
  }
};
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  for (const t of TIERS) for (const pr of PRIMARIES) for (const se of SECONDARIES) for (const st of Object.keys(STACKS)) for (const s of SECTIONS) {
    await p.run(setBeacon(plan(t, pr, se, st), s));
    add(await p.run(`${GRAB}(["beacon-result", "beacon-tiers", "beacon-stack", "beacon-picker"], ${JSON.stringify(`${t}/${pr}/${se}/${st}/${s}`)})`), ed);
  }
  for (const q of ["", "haste", "zzz"]) {
    await p.run(`bcn.query = ${JSON.stringify(q)}; renderBeaconSearch()`);
    add(await p.run(`${GRAB}(["beacon-results"], "search")`), ed);
  }
}
await p.run(`bcn.query = ""; renderBeaconSearch()`);
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
const bad = list.filter(x => /undefined|NaN|null|\{|\[\[|<</.test(x.text));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", bad.length, "with undefined/NaN/null/markup;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
