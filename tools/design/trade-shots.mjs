// Pictures of the Trades tab's result card, and of the trades other tabs draw, for comparing before and after (redesign step 4, Trades):
//   node tools/design/trade-shots.mjs <index.html> <outdir> [--widths 1400,390]
// Each view (VIEWS below) in Java and Bedrock at each width: <view>-<width>-<edition>.png. A fresh profile each run (tools/design/cdp.mjs).
import { open } from "./cdp.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
const args = process.argv.slice(2);
const [page, out] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--widths").map(x => resolve(x));
const widths = (args.includes("--widths") ? args[args.indexOf("--widths") + 1] : "1400,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
const t = (who, section = "", query = "") => ["trading", `Object.assign(trade, ${JSON.stringify({ who, section, query })}); document.getElementById("trade-search").value = trade.query; renderTrades();`, "#trade-result"];
// Each view: the tab, what's set before it's drawn, and what's pictured.
const VIEWS = {
  librarian: t("librarian"),
  cartographer: t("cartographer"),
  fisherman: t("fisherman"),
  "fisherman-open": [...t("fisherman").slice(0, 1), t("fisherman")[1] + ` document.querySelector("#trade-result button[data-kinds]")?.click(); document.querySelectorAll("#trade-result button[data-variant]")[2]?.click();`, "#trade-result"],
  gifts: t("farmer", "gifts"),
  uses: t("librarian", "uses"),
  wanderer: t("wandering_trader"),
  "wanderer-uses": t("wandering_trader", "uses"),
  piglin: t("piglin"),
  "piglin-uses": t("piglin", "uses"),
  cat: t("cat"),
  "cat-uses": t("cat", "uses"),
  search: ["trading", t("librarian", "", "mending")[1] + ` document.getElementById("trade-search").focus();`, "#trade-results"],
  "mob-villager": ["mobs", `pickMob("villager", ""); pickVariant("cartographer");`, "#mob-result"],
  "mob-trader": ["mobs", `pickMob("wandering_trader", "");`, "#mob-result"],
  "mob-piglin": ["mobs", `pickMob("piglin", "");`, "#mob-result"],
  "gear-sold": ["equipment", `gear.set = {}; gear.sections = {}; pickGear("diamond_sword", "diamond"); gear.sections.main = "find"; renderGear();`, "#gear-result"],
};
const p = await open(page);
const metrics = {};
for (const w of widths) {
  await p.size(w);
  for (const ed of ["java", "bedrock"]) {
    for (const [name, [tab, js, sel]] of Object.entries(VIEWS)) {
      await p.go(`file://${page}#${tab}`);
      await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
      try { await p.run(js); } catch (e) { console.log(name, e.message.split("\n")[0]); }
      if (tab === "mobs") await p.run(`[...document.querySelectorAll('#mob-result [role=tab]')].find(b => /Trades/.test(b.textContent))?.click()`);
      await p.sleep(600);
      const file = `${name}-${w}-${ed}.png`;
      try { await p.shot(join(out, file), sel); } catch (e) { console.log(file, "shot failed", await p.run(`document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().height`)); }
      metrics[file] = await p.run(`({ height: document.documentElement.scrollHeight, scroll: document.documentElement.scrollWidth })`);
    }
  }
}
metrics.errors = p.errors;
writeFileSync(join(out, "metrics.json"), JSON.stringify(metrics, null, 1));
console.log(Object.keys(metrics).length - 1, "pictures;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
