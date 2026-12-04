// Every text block the Potions tab shows (every potion, strength, bottle and section, both editions; the search's hint), with each
// block's units (its lead, points and notes one by one), deduplicated (numbers and roman numerals as #):
//   node tools/design/potion-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-potions/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#potions`);
const all = new Map();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.sleep(300);
  const potions = await p.run(`ALL_POTIONS.map(x => x.k)`);
  for (const k of [...potions, "*search"]) {
    const got = await p.run(`(() => {
      const res = new Map(), box = document.createElement("div"), num = s => s.replace(/\\d+(?:[,.:]\\d+)*|\\b[IVX]+\\b/g, "#");
      const grab = (html, where) => {
        box.innerHTML = html;
        for (const el of box.querySelectorAll("p, dd, div.mob-lead, .fact-note, .item-row .sub, .what > div, .foot")) {
          if (el.parentElement.closest("dd, p, div.mob-lead")) continue;
          const units = el.querySelector(".prose-lead, .points")
            ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note")].map(u => num(u.textContent.replace(/\\s+/g, " ").trim()))
            : [num(el.textContent.replace(/\\s+/g, " ").trim())];
          const text = units.join(" ");
          if (!text || res.has(text)) continue;
          res.set(text, { where, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
        }
      };
      if (${JSON.stringify(k)} === "*search") {
        for (const q of ["", "sp", "zzz"]) { brew.query = q; renderPotionSearch(); grab(document.getElementById("potion-results").innerHTML, "search"); }
        brew.query = ""; renderPotionSearch();
        return [...res.values()];
      }
      const p = potionByKey(${JSON.stringify(k)});
      brew.potion = p.k;
      for (const mod of modsFor(p)) for (const form of formsFor(p)) for (const [s] of potionSections(p)) for (const count of s === "brewing" ? [1, 3, 4] : [3]) {
        Object.assign(brew, { mod, form, section: s, count });
        renderPotionResult();
        grab(document.getElementById("potion-section").innerHTML, s);
      }
      return [...res.values()];
    })()`);
    for (const g of got) {
      if (!all.has(g.text)) all.set(g.text, { ...g, eds: [ed], count: 1 });
      else { const a = all.get(g.text); a.count++; if (!a.eds.includes(ed)) a.eds.push(ed); }
    }
  }
}
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
