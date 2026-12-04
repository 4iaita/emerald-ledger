// Full-page pictures of the Potions tab, for comparing before and after (redesign step 4, Potions):
//   node tools/design/potion-shots.mjs <index.html> <outdir> [--widths 1400,390]
// Each view (VIEWS below) in Java and Bedrock at each width: <view>-<width>-<edition>.png. A fresh profile each run (tools/design/cdp.mjs).
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const args = process.argv.slice(2);
const [page, out] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--widths").map(x => resolve(x));
const widths = (args.includes("--widths") ? args[args.indexOf("--widths") + 1] : "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
const b = (potion, section, mod = "base", form = "drink", count = 3) => `Object.assign(brew, ${JSON.stringify({ potion, section, mod, form, count })}); renderBrew();`;
// Each view: what's set before it's drawn.
const VIEWS = {
  about: b("invisibility", "about"),
  turtle: b("turtle_master", "about", "strong"),
  versions: b("swiftness", "versions", "long", "splash"),
  brewing: b("slowness", "brewing", "strong", "drink", 4),
  arrowplan: b("poison", "brewing", "base", "arrow", 2),
  water: b("water", "brewing"),
  items: b("healing", "items", "strong", "lingering"),
  find: b("fire_resistance", "find"),
  arrow: b("slowness", "arrow"),
  mundane: b("mundane", "about"),
};
const p = await open(page);
const metrics = {};
for (const w of widths) {
  await p.size(w);
  for (const ed of ["java", "bedrock"]) {
    for (const [name, js] of Object.entries(VIEWS)) {
      await p.go(`file://${page}#potions`);
      await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
      await p.run(js);
      await p.sleep(600);
      const file = `${name}-${w}-${ed}.png`;
      await p.shot(join(out, file), "#potion-result");
      metrics[file] = await p.run(`({ height: document.documentElement.scrollHeight, scroll: document.documentElement.scrollWidth })`);
    }
  }
}
metrics.errors = p.errors;
writeFileSync(join(out, "metrics.json"), JSON.stringify(metrics, null, 1));
console.log(Object.keys(metrics).length - 1, "pictures;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
