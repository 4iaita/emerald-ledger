// Every text block the Fireworks tab shows (ROCKETS in firework-views.mjs, each section, both editions; the stars list, the star
// designer and the search's hints), with each block's units (its lead, points and notes one by one), deduplicated (numbers as #):
//   node tools/design/firework-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-fireworks/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROCKETS, SECTIONS, setRocket } from "./firework-views.mjs";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#fireworks`);
const all = new Map();
const GRAB = `((ids, where) => {
  const res = [], box = document.createElement("div"), num = s => s.replace(/\\d+(?:[,.:]\\d+)*/g, "#");
  for (const id of ids) {
    box.innerHTML = document.getElementById(id).innerHTML;
    for (const el of box.querySelectorAll("p, dd, div.mob-lead, .fact-note, .sub, .what > div, .foot, .deal")) {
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
  for (const r of Object.keys(ROCKETS)) for (const s of SECTIONS) {
    await p.run(setRocket(r, s));
    add(await p.run(`${GRAB}(["firework-result", "firework-stars", "firework-picker"], ${JSON.stringify(`${r}/${s}`)})`), ed);
  }
  for (const q of ["", "creeper", "zzz"]) {
    await p.run(`fw.query = ${JSON.stringify(q)}; renderFireworkSearch()`);
    add(await p.run(`${GRAB}(["firework-results"], "search")`), ed);
  }
}
await p.run(`fw.query = ""; renderFireworkSearch()`);
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
