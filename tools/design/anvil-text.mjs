// Every text block the Anvil tab shows (its plan section, a plan in each state, the empty state, the warning, Good to know, the search
// hint), in both editions, with each block's units (its lead, points and notes one by one), deduplicated (numbers as #):
//   node tools/design/anvil-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-anvil/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#anvil`);
const all = new Map();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.sleep(300);
  const got = await p.run(`(() => {
    const res = [], box = document.createElement("div");
    const grab = (html, where) => {
      box.innerHTML = html;
      for (const el of box.querySelectorAll("p, dd, .banner, .anvil-warn, .compare, .mc-tooltip .foot, .breakdown, .fact-note")) {
        if (el.parentElement.closest("dd, p, .banner, .anvil-warn")) continue;
        const text = el.textContent.replace(/\\s+/g, " ").trim().replace(/\\d[\\d,]*/g, "#");
        if (!text) continue;
        const units = el.querySelector(".prose-lead, .points")
          ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note")].map(u => u.textContent.replace(/\\s+/g, " ").trim())
          : [text];
        res.push({ where, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
      }
    };
    grab(anvilSection("anvil"), "section");
    for (const [k, mat] of [["sword", "diamond"], ["boots", "netherite"], ["pickaxe", "iron"], ["bow", null]]) {
      const item = gearItem(k), full = fullSet(item, state.edition), one = { [Object.keys(full)[0]]: 1 };
      for (const [mode, uses, creative] of [["xp", 0, false], ["levels", 5, false], ["xp", 5, true], ["levels", 1, false]])
        for (const picked of [full, one, {}]) {
          state.mode = mode; state.itemUses = uses; state.creative = creative;
          grab(planHtml({ item, mat, picked }), "plan");
        }
    }
    anvilTab.open("sword", "diamond", "uses"); renderAnvilTab();
    grab(document.getElementById("anvil-section").innerHTML, "good to know");
    grab(document.getElementById("anvil-results").innerHTML, "search");
    return res;
  })()`);
  for (const g of got) {
    if (!all.has(g.text)) all.set(g.text, { ...g, eds: [ed], count: 1 });
    else { const a = all.get(g.text); a.count++; if (!a.eds.includes(ed)) a.eds.push(ed); }
  }
}
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
