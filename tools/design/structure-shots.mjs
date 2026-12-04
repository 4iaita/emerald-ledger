// Pictures of the Structures tab's text blocks, before and after a text change, side by side (redesign step 4, Structures):
//   node tools/design/structure-shots.mjs <old index.html> <new index.html> <outdir> [width]
// Each view in VIEWS is opened in both pages and the block holding its phrase is cut out (its fact row, container text, mob row or
// the words under the title), written as <n>-before.png and <n>-after.png, with compare.html showing them in pairs.
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
const [a, b, out, w = "1400"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
// [edition, structure, kind, section, box, phrase in the block]
export const VIEWS = [
  ["java", "woodland_mansion", "", "loot", "secret", "walled in among the others"],
  ["java", "buried_treasure", "", "where", "", "leads to the nearest one"],
  ["java", "stronghold", "", "where", "", "frames waiting for"],
  ["java", "trail_ruins", "", "loot", "common", "blocks from end to end"],
  ["java", "igloo", "", "loot", "chest", "small dome of snow blocks"],
  ["java", "ancient_city", "", "mobs", "", "sets it off"],
];
const views = process.env.VIEWS ? JSON.parse(process.env.VIEWS) : VIEWS;
for (const [tag, page] of [["before", a], ["after", b]]) {
  const p = await open(resolve(page), { width: +w });
  await p.go(`file://${resolve(page)}#structures`);
  for (const [i, [ed, k, kind, section, box, phrase]] of views.entries()) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    const ok = await p.run(`(() => {
      const s = structureOf(${JSON.stringify(k)});
      Object.assign(st, { k: ${JSON.stringify(k)}, kind: ${JSON.stringify(kind)}, box: ${JSON.stringify(box)}, section: ${JSON.stringify(section)}, dim: s.dim });
      renderStResult();
      const all = [...document.querySelectorAll("#st-result *")].filter(e => e.textContent.includes(${JSON.stringify(phrase)}));
      const deep = all.filter(e => ![...e.children].some(c => c.textContent.includes(${JSON.stringify(phrase)})))[0];
      if (!deep) return false;
      const el = deep.closest(".fact-row, .st-box-head, .st-text, .st-say, li") || deep;
      el.id = "shot-me";
      el.scrollIntoView();
      return true;
    })()`);
    if (!ok) { console.log("not found:", tag, k, phrase); continue; }
    await p.shot(join(out, `${i + 1}-${tag}.png`), "#shot-me");
  }
  console.log(tag, p.errors.length, "errors", p.errors.slice(0, 2));
  await p.close();
}
writeFileSync(join(out, "compare.html"), `<!doctype html><meta charset="utf-8"><title>Structures text, before and after</title>
<style>body{background:#1b1b1f;color:#eee;font:14px system-ui;margin:16px}h2{font-size:15px;margin:24px 0 8px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}img{max-width:100%;border:1px solid #444}</style>
${views.map(([ed, k, , section, , phrase], i) => `<h2>${i + 1}. ${k} · ${section} (${ed}): “${phrase}”</h2><div class="pair"><div>Before<br><img src="${i + 1}-before.png"></div><div>After<br><img src="${i + 1}-after.png"></div></div>`).join("")}`);
