// Every text block the Structures tab shows (every view of structure-walk.mjs, both editions), with each block's units (its lead,
// points and notes one by one), deduplicated (numbers and roman numerals as #):
//   node tools/design/structure-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-structures/).
import { open } from "./cdp.mjs";
import { WALK } from "./structure-walk.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#structures`);
await p.run(WALK);
await p.run(`window.__grab = (() => {
  const res = new Map(), box = document.createElement("div"), num = s => s.replace(/\\d+(?:[,.:]\\d+)*|\\b[IVX]+\\b/g, "#");
  const clean = s => s.replace(/\\s+/g, " ").trim();
  const SEL = "p, dd, .item-row .sub, .st-text, .deal, .st-dim-text small";
  return { res, grab(key, el) {
    box.innerHTML = el.innerHTML;
    for (const e of box.querySelectorAll(SEL)) {
      if (e.parentElement.closest(SEL)) continue;
      const units = e.querySelector(".prose-lead, .points")
        ? [...e.querySelectorAll(".prose-lead, .points > *, .prose-note, .facts.keys .fact")].map(u => num(clean(u.textContent)))
        : [num(clean(e.textContent))];
      const text = units.join(" ");
      if (!text || res.has(text)) continue;
      const label = e.matches("dd") ? e.previousElementSibling?.textContent.trim() : e.closest(".item-row")?.querySelector(".item-name")?.firstChild?.textContent.trim() || e.className;
      res.set(text, { where: key, label, text, words: text.split(" ").length, units });
    }
  } };
})()`);
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.run(`__stWalk((k, el) => __grab.grab(k, el))`);
}
const list = (await p.run(`[...__grab.res.values()]`)).sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", list.filter(x => x.words >= 25).reduce((a, x) => a + x.words, 0), "words in those;",
  Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
