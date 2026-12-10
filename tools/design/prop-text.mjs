// Every text block the Armor Stands tab shows (every prop, variant and row kind in prop-views.mjs: the line under the stage and the
// choices' hints; Good to know; the picker's sections; the search's hints and hits), with each block's units (its lead, points and
// notes one by one), deduplicated (numbers as #):
//   node tools/design/prop-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-armorstands/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { QUERIES, VIEWS, setView, setQuery } from "./prop-views.mjs";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#armorstands`);
await p.run(`document.querySelector('#edition button[data-ed=bedrock]').click(); location.hash = "#armorstands"; showView()`);
const all = new Map();
const GRAB = `((ids, where) => {
  const res = [], box = document.createElement("div"), num = s => s.replace(/\\d+(?:[,.:]\\d+)*/g, "#");
  for (const id of ids) {
    const src = document.getElementById(id);
    if (src.hidden) continue;
    box.innerHTML = src.outerHTML;
    box.querySelectorAll("[hidden]").forEach(x => x.remove());
    for (const el of box.querySelectorAll("p, dd, div.mob-lead, .cat-hint, .deal, .empty p, .prop-what")) {
      if (el.parentElement.closest("dd, p, div.mob-lead, .prop-what")) continue;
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
const add = got => { for (const g of got) { if (!all.has(g.text)) all.set(g.text, { ...g, count: 1 }); else all.get(g.text).count++; } };
add(await p.run(`${GRAB}(["props", "stand-facts"], "tab")`));
for (const v of await p.run(VIEWS)) { await p.run(setView(v)); add(await p.run(`${GRAB}(["prop-line", "prop-variant-bar", "prop-row-bar"], ${JSON.stringify(v.join("/"))})`)); }
for (const q of QUERIES) { await p.run(setQuery(q)); add(await p.run(`${GRAB}(["prop-results"], ${JSON.stringify("search/" + q)})`)); }
await p.run(setQuery(""));
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
const bad = list.filter(x => /undefined|NaN|null|\{|\[\[|<</.test(x.text));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", bad.length, "with undefined/NaN/null/markup;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
