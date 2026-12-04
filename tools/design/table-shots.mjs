// Full-page pictures of the Enchanting tab and the Equipment tab's Enchanting table section, for comparing before and after (redesign
// step 4, Enchanting):
//   node tools/design/table-shots.mjs <index.html> <outdir> [--widths 1400,390]
// Each view (VIEWS below) in Java and Bedrock at each width: <view>-<width>-<edition>.png. A fresh profile each run (tools/design/cdp.mjs).
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const args = process.argv.slice(2);
const [page, out] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--widths").map(x => resolve(x));
const widths = (args.includes("--widths") ? args[args.indexOf("--widths") + 1] : "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
const t = (shelves, book, slot, lv, want = "{}") => `Object.assign(tbl, { shelves: ${shelves}, book: ${book}, slot: ${slot}, lv: ${lv}, want: ${want} });`;
// Each view: the hash, then what's set before it's drawn.
const VIEWS = {
  sword: ["enchanting", `${t(15, false, 2, 0)} tableTab.open("sword", "diamond", "plan"); renderTableTab();`],
  level: ["enchanting", `${t(15, false, 2, 30, `{ pickaxe: ["fortune", 3] }`)} tableTab.open("pickaxe", "iron", "plan"); renderTableTab();`],
  book: ["enchanting", `${t(8, true, 1, 0, `{ sword: ["looting", 3] }`)} tableTab.open("sword", "golden", "plan"); renderTableTab();`],
  treasure: ["enchanting", `${t(15, false, 2, 0, `{ boots: ["mending", 1] }`)} tableTab.open("boots", "diamond", "plan"); renderTableTab();`],
  never: ["enchanting", `${t(0, false, 0, 0, `{ sword: ["sharpness", 5] }`)} tableTab.open("sword", "wooden", "plan"); renderTableTab();`],
  empty: ["enchanting", `${t(0, false, 2, 0)} tableTab.open("bow", null, "plan"); renderTableTab();`],
  elytra: ["enchanting", `${t(15, false, 2, 0)} tableTab.open("elytra", null, "plan"); renderTableTab();`],
  uses: ["enchanting", `tableTab.open("sword", "diamond", "uses"); renderTableTab();`],
  equipment: ["equipment", `${t(15, false, 2, 0)} gear.set = {}; pickGear("sword", "diamond"); gear.sections = { main: "table" }; renderGear();`],
};
const p = await open(page);
const metrics = {};
for (const w of widths) {
  await p.size(w);
  for (const ed of ["java", "bedrock"]) {
    for (const [name, [tab, js]] of Object.entries(VIEWS)) {
      await p.go(`file://${page}#${tab}`);
      await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
      await p.run(js);
      await p.sleep(1200);
      const file = `${name}-${w}-${ed}.png`;
      await p.shot(join(out, file));
      metrics[file] = await p.run(`({ height: document.documentElement.scrollHeight, scroll: document.documentElement.scrollWidth })`);
    }
  }
}
metrics.errors = p.errors;
writeFileSync(join(out, "metrics.json"), JSON.stringify(metrics, null, 1));
console.log(Object.keys(metrics).length - 1, "pictures;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
