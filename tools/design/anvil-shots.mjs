// Full-page pictures of the Anvil tab and the Equipment tab's Anvil plan, for comparing before and after (redesign step 4):
//   node tools/design/anvil-shots.mjs <index.html> <outdir> [--widths 1400,390]
// Each view (VIEWS below) in Java and Bedrock at each width: <view>-<width>-<edition>.png. A fresh profile each run (tools/design/cdp.mjs).
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const args = process.argv.slice(2);
const [page, out] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--widths").map(x => resolve(x));
const widths = (args.includes("--widths") ? args[args.indexOf("--widths") + 1] : "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
const opts = (mode, uses, creative) => `state.mode = "${mode}"; state.itemUses = ${uses}; state.creative = ${creative};`;
// Each view: the hash, then what's set before it's drawn.
const VIEWS = {
  plan: ["anvil", `${opts("xp", 0, false)} anvilTab.open("sword", "diamond", "plan"); setPlan("sword", fullSet(gearItem("sword"), state.edition)); renderAnvilTab();`],
  one: ["anvil", `${opts("levels", 2, false)} anvilTab.open("pickaxe", "iron", "plan"); setPlan("pickaxe", { efficiency: 5 }); renderAnvilTab();`],
  over: ["anvil", `${opts("xp", 5, false)} anvilTab.open("boots", "netherite", "plan"); setPlan("boots", fullSet(gearItem("boots"), state.edition)); renderAnvilTab();`],
  creative: ["anvil", `${opts("xp", 5, true)} anvilTab.open("boots", "netherite", "plan"); setPlan("boots", fullSet(gearItem("boots"), state.edition)); renderAnvilTab();`],
  empty: ["anvil", `${opts("xp", 0, false)} anvilTab.open("bow", null, "plan"); setPlan("bow", {}); renderAnvilTab();`],
  uses: ["anvil", `anvilTab.open("sword", "diamond", "uses"); renderAnvilTab();`],
  equipment: ["equipment", `${opts("xp", 0, false)} gear.set = {}; pickGear("sword", "diamond"); state.picked = fullSet(gearItem("sword"), state.edition); gear.sections = { main: "anvil" }; renderGear();`],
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
