// Every text block the Enchanting tab shows (its table section for every item, material, 0, 1, 8 and 15 bookshelves, item or book,
// slot, and every enchantment wanted at each level; Good to know; the search hint), in both editions, with each block's units (its lead,
// points and notes one by one), deduplicated (numbers and roman numerals as #):
//   node tools/design/table-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-enchanting/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#enchanting`);
const all = new Map();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.sleep(300);
  const items = await p.run(`ITEMS.map(i => i.k)`);
  for (const k of [...items, "*rules"]) {
    const got = await p.run(`(() => {
      const res = new Map(), box = document.createElement("div"), num = s => s.replace(/\\d[\\d,.]*|\\b[IVX]+\\b/g, "#");
      const grab = (html, where) => {
        box.innerHTML = html;
        for (const el of box.querySelectorAll("p, dd, div.mob-lead, .fact-note, .item-row .sub")) {
          if (el.parentElement.closest("dd, p, div.mob-lead")) continue;
          const units = el.querySelector(".prose-lead, .points")
            ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note")].map(u => num(u.textContent.replace(/\\s+/g, " ").trim()))
            : [num(el.textContent.replace(/\\s+/g, " ").trim())];
          const text = units.join(" ");
          if (!text || res.has(text)) continue;
          res.set(text, { where, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
        }
      };
      drawingSlot = "enchanting";
      if (${JSON.stringify(k)} === "*rules") {
        tableTab.open("sword", "diamond", "uses"); renderTableTab();
        grab(document.getElementById("enchanting-section").innerHTML, "good to know");
        grab(document.getElementById("enchanting-results").innerHTML, "search");
        drawingSlot = "main";
        grab(tableSection(gearItem("sword"), "diamond"), "equipment");
        return [...res.values()];
      }
      const item = gearItem(${JSON.stringify(k)});
      for (const mat of GEAR_MATS[item.k] || [null]) for (const shelves of [0, 1, 8, 15]) for (const book of [false, true]) for (const slot of [0, 1, 2]) {
        Object.assign(tbl, { shelves, book, slot, lv: 0, want: {} });
        grab(tableSection(item, mat), "section");
      }
      // Every enchantment wanted, at each level, at 15 and 0 bookshelves.
      const mat = (GEAR_MATS[item.k] || [null])[0];
      for (const e of enchantsFor(item, state.edition)) for (let l = 1; l <= ENCH[e].max; l++) for (const shelves of [15, 0]) {
        Object.assign(tbl, { shelves, book: false, slot: 2, lv: 0, want: { [item.k]: [e, l] } });
        grab(tableGet(item, mat), "how do I get");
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
