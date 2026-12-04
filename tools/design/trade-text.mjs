// Every text block the Trades tab shows (every trader, section, variant and edition, every row's list of kinds, the search's hints), and
// the trades the Mobs tab draws, with each block's units (its lead, points and notes one by one), deduplicated (numbers and roman
// numerals as #):
//   node tools/design/trade-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-trades/).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#trading`);
await p.run(`window.__grab = (() => {
  const res = new Map(), box = document.createElement("div"), num = s => s.replace(/\\d+(?:[,.:]\\d+)*|\\b[IVX]+\\b/g, "#");
  const clean = s => s.replace(/\\s+/g, " ").trim();
  return { res, grab(html, where) {
    box.innerHTML = html;
    for (const el of box.querySelectorAll("p, dd, div.mob-lead, .trade-text .sub, .item-row .sub, .lvl-note, .group-note, .kinds-note, .variant-note, .job-site > span:last-child, .choice-hint")) {
      if (el.parentElement.closest("dd, p, div.mob-lead, .kinds-note")) continue;
      const units = el.querySelector(".prose-lead, .points")
        ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note")].map(u => num(clean(u.textContent)))
        : [num(clean(el.textContent))];
      const text = units.join(" ");
      if (!text || res.has(text)) continue;
      res.set(text, { where, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
    }
  } };
})()`);
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.run(`(() => {
    for (const k of [...VILLAGERS.map(v => v.k), ...TRADERS.map(t => t.k)]) {
      trade.who = k; trade.query = "";
      for (const [s] of traderSections(k)) {
        trade.section = s; variantPick.clear();
        renderTradeResult();
        const n = Math.max(1, ...[...document.querySelectorAll("#trade-result [data-variant-of]")].map(b => +b.dataset.variant + 1));
        for (let v = 0; v < n; v++) {
          for (const b of document.querySelectorAll("#trade-result [data-variant-of]")) variantPick.set(b.dataset.variantOf, v);
          renderTradeResult();
          __grab.grab(document.getElementById("trade-section").innerHTML, k + "/" + s);
        }
      }
    }
    variantPick.clear();
    for (const q of ["", "mending", "sharp", "zzz", "e"]) { trade.query = q; renderTradeSearch(); __grab.grab(document.getElementById("trade-results").innerHTML, "search"); }
    trade.query = ""; renderTradeSearch();
    for (const k of ["villager", "wandering_trader", "piglin"]) {
      pickMob(k, ""); mobTab.section = "trade";
      for (const job of k === "villager" ? MOB_VARIANTS.villager.map(x => x.k) : [""]) {
        if (job) mobVariant = job;
        renderMobResult();
        __grab.grab(document.getElementById("mob-section").innerHTML, "mobs/" + k);
      }
    }
  })()`);
}
const list = (await p.run(`[...__grab.res.values()]`)).sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", Math.max(0, ...list.flatMap(x => x.units.map(u => u.split(" ").length))), "words in the longest unit;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
