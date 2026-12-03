// Full-page pictures of the Equipment tab with things worn, for comparing before and after (redesign step 4):
//   node tools/design/gear-shots.mjs <index.html> <outdir> [--widths 1400,390]
// Each view (VIEWS below) in Java and Bedrock at each width: <view>-<width>-<edition>.png. A fresh profile each run (tools/design/cdp.mjs).
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const args = process.argv.slice(2);
const [page, out] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--widths").map(x => resolve(x));
const widths = (args.includes("--widths") ? args[args.indexOf("--widths") + 1] : "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
// Each view: what's put on, and which section each worn thing shows.
const VIEWS = {
  empty: `gear.set = {}; renderGear();`,
  overview: `gear.set = {}; pickGear("helmet", "diamond", { glint: true }); pickGear("chestplate", "diamond", { trim: "coast", trimMat: "gold" });
    pickGear("sword", "netherite", { glint: true }); pickGear("shield", null, { banner: true }); pickGear("chestplate");`,
  leather: `gear.set = {}; pickGear("boots", "leather", { dye: "red", trim: "wild" }); pickGear("pickaxe", "iron");
    gear.sections = { feet: "materials", main: "find" }; renderGear();`,
  sections: `gear.set = {}; pickGear("leggings", "iron"); pickGear("bow"); gear.sections = { legs: "repair", main: "enchants" }; renderGear();`,
  craft: `gear.set = {}; pickGear("helmet", "netherite"); pickGear("crossbow"); gear.sections = { head: "craft", main: "craft" }; renderGear();`,
};
const p = await open(page);
const metrics = {};
for (const w of widths) {
  await p.size(w);
  await p.go(`file://${page}#equipment`);
  for (const ed of ["java", "bedrock"]) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    for (const [name, js] of Object.entries(VIEWS)) {
      await p.run(js);
      await p.sleep(1500);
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
