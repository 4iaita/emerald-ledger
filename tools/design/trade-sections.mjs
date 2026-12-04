// Every trade the page draws, hashed inside the page (sending the HTML back over the connection hung once), for comparing two pages
// (redesign step 4, Trades):
//   node tools/design/trade-sections.mjs <index.html> <out.json>
// Keys: the Trades tab's every trader, section and edition (a job's trades with each variant button picked, and with a search marking
// rows), its search for a few words; the Mobs tab's Trades section (the villager in every job and village kind, the wandering trader,
// the piglin); the Equipment tab's Where to find (every item and material). For each key three hashes: the rows (each trade and item
// row's text, icons and pressed buttons, the kinds lists' names; not their notes), the numbers (every number in the section's text,
// sorted, its pictures but those of chips and links in text) and the words (the text with the numbers taken out). It also lists every
// distinct wording (numbers as #). Compare with --diff <a> <b> [--words].
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  const n = [0, 0, 0];
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    for (const i of [0, 1, 2]) if (a.keys[k][i] !== b.keys[k][i] && n[i]++ < 15 && i < 2) console.log(["rows", "numbers"][i], "differ:", k);
  }
  console.log(Object.keys(a.keys).length, "keys;", n[0], "with different rows;", n[1], "with different numbers;", n[2], "with different words");
  if (args.includes("--words")) {
    console.log("wordings only before:\n " + (a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none"));
    console.log("wordings only after:\n " + (b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none"));
  }
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
// The hashing, put in the page once.
const SETUP = `window.__th = (() => {
  const enc = new TextEncoder(), box = document.createElement("div"), words = new Set();
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const NUM = /\\d+(?:[,.:]\\d+)*%?|\\b[IVX]+\\b/g;
  const clean = s => s.replace(/\\s+/g, " ").trim();
  const src = i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40);
  const textOf = el => { const c = el.cloneNode(true); c.querySelectorAll(".kinds-note, select").forEach(x => x.remove()); return clean(c.textContent); };
  return { words, async one(html) {
    box.innerHTML = html;
    const rows = [...box.querySelectorAll("li.trade, li.item-row, .kind, .search-hit")].map(r => JSON.stringify([textOf(r),
      [...r.querySelectorAll("img")].filter(i => !i.closest(".it, .tl")).map(src), [...r.querySelectorAll("[aria-pressed]")].map(b => b.getAttribute("aria-pressed")),
      r.classList.contains("hit")]));
    const text = clean([...box.querySelectorAll("select")].reduce((t, s) => (s.remove(), t), box.textContent));
    const nums = JSON.stringify([(text.match(NUM) || []).sort(),
      [...box.querySelectorAll("img")].filter(i => !i.closest(".it, .tl, .empty")).map(src).sort(),
      [...box.querySelectorAll("[aria-pressed]")].map(b => b.getAttribute("aria-pressed") + clean(b.textContent)).sort()]);
    for (const el of box.querySelectorAll("p, dd, li, .sub, .lvl-note, .group-note, .kinds-note, .variant-note, .cat-label, .job-site, .prose-lead, .choice-hint, .deal"))
      words.add(clean(el.textContent).replace(NUM, "#"));
    return [await hash(JSON.stringify(rows)), await hash(nums), await hash(text.replace(NUM, "#"))];
  } };
})()`;
const keys = {}, wordings = new Set();
const batch = async (label, js) => {
  const got = await p.run(`(async () => { const res = {}; ${js}; return res; })()`);
  Object.assign(keys, got);
  process.stdout.write(`${label} ${Object.keys(keys).length}\n`);
};
await p.go(`file://${page}#trading`);
await p.run(SETUP);
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  const who = await p.run(`[...VILLAGERS.map(v => v.k), ...TRADERS.map(t => t.k)]`);
  for (const k of who) {
    await batch(`${ed} ${k}`, `
      trade.who = ${JSON.stringify(k)};
      for (const [s] of traderSections(trade.who)) for (const q of s === "uses" ? [""] : ["", "boat", "map", "mending", "e"]) {
        trade.section = s; trade.query = q;
        variantPick.clear();
        renderTradeResult();
        const n = Math.max(1, ...[...document.querySelectorAll("#trade-result [data-variant-of]")].map(b => +b.dataset.variant + 1));
        for (let v = 0; v < n; v++) {
          for (const b of document.querySelectorAll("#trade-result [data-variant-of]")) variantPick.set(b.dataset.variantOf, v);
          renderTradeResult();
          res[[${JSON.stringify(ed)}, "trades", trade.who, s, q, v].join("/")] = await __th.one(document.getElementById("trade-section").innerHTML);
        }
      }
      trade.query = ""; variantPick.clear();`);
  }
  await batch(`${ed} search`, `
    for (const q of ["", "mending", "bell", "boat", "map", "emerald", "arrow", "stew", "sword", "gold", "string", "pearl", "dye", "zzz", "e"]) {
      trade.query = q; renderTradeSearch();
      res[[${JSON.stringify(ed)}, "search", q].join("/")] = await __th.one(document.getElementById("trade-results").innerHTML);
    }
    trade.query = ""; renderTradeSearch();`);
  await batch(`${ed} mobs`, `
    for (const k of ["villager", "wandering_trader", "piglin"]) {
      pickMob(k, ""); mobTab.section = "trade";
      const jobs = k === "villager" ? MOB_VARIANTS.villager.map(x => x.k) : [""];
      const kinds = k === "villager" ? rowsOf("villager")[0].kinds.map(x => x.k) : [""];
      for (const job of jobs) for (const kind of kinds) {
        if (job) { mobVariant = job; mobRows[rowsOf("villager")[0].k] = kind; }
        renderMobResult();
        res[[${JSON.stringify(ed)}, "mobs", k, job, kind].join("/")] = await __th.one(document.getElementById("mob-section").innerHTML);
      }
    }`);
  await batch(`${ed} equipment`, `
    for (const item of ITEMS) for (const mat of GEAR_MATS[item.k] || [null]) {
      res[[${JSON.stringify(ed)}, "find", item.k, mat].join("/")] = await __th.one(gearFind(item, mat));
    }`);
}
for (const w of await p.run(`[...__th.words]`)) wordings.add(w);
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
