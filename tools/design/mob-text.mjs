// Every text block the Mobs tab shows, for every mob, section, villager job and edition, with each block's units (its lead, points
// and notes one by one): node tools/design/mob-text.mjs <index.html> <out.json>. Run it on the page before and after a text change
// and compare (redesign step 4; tools/design/out/4-mobs/ has the Mobs tab's). Uses tools/design/cdp.mjs, a small headless Chrome driver.
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
const [page, out] = process.argv.slice(2);
const p = await open(page);
await p.go(`file://${page}#mobs`);
const all = [];
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.sleep(300);
  const got = await p.run(`(() => {
    const res = [];
    const grab = (where) => {
      const root = document.getElementById("mob-result");
      for (const el of root.querySelectorAll("p, dd, div.mob-lead, .tag-text, .item-name .sub, .job-site > span:last-child, .fact-note, .res-sub, .how-label, li")) {
        if (el.closest(".trades, .pools, .chance-list")) continue;
        if (el.parentElement.closest("dd, .mob-lead, .tag-text")) continue;
        if (el.matches("li") && el.querySelector("p, dd, .tag-text, .item-name")) continue;
        const text = el.innerText.replace(/\\s+/g, " ").trim();
        if (!text) continue;
        // Its units: each lead, point, list item and note on its own (a tag row's notes too); else the whole text.
        const units = [];
        const own = e => [...e.childNodes].filter(n => n.nodeType === 3 || !n.matches("ul, p, .sub, .facts, .prose-lead, .prose-note")).map(n => n.textContent).join("").replace(/\\s+/g, " ").trim();
        if (el.querySelector(".prose-lead, .points, .facts.keys, .prose-note")) {
          for (const u of el.querySelectorAll(".prose-lead, .points li, .prose-note, .facts.keys .fact")) units.push(u.matches("li") ? own(u) : u.innerText.replace(/\\s+/g, " ").trim());
        } else units.push(el.matches(".tag-text") ? own(el) : text);
        for (const s of el.querySelectorAll(":scope > .sub")) units.push(s.innerText.replace(/\\s+/g, " ").trim());
        res.push({ where, cls: el.className || el.tagName.toLowerCase(), text, words: text.split(" ").length, units: units.filter(Boolean),
          html: el.innerHTML.replace(/\\s+/g, " ").trim().slice(0, 2000) });
      }
      // the trade rows, only their size
    };
    for (const m of MOBS) {
      pickMob(m.k, "");
      const jobs = m.k === "villager" ? MOB_VARIANTS.villager.map(v => v.k) : [null];
      for (const [s] of mobSections(m.k)) {
        for (const j of (s === "trade" ? jobs : [null])) {
          if (j) { pickVariant(j); }
          mobTab.section = s; renderMobResult();
          grab({ mob: m.k, section: s, job: j || undefined });
        }
      }
    }
    return res;
  })()`);
  for (const g of got) all.push({ ed, ...g });
}
writeFileSync(out, JSON.stringify(all, null, 1));
console.log(all.length, "blocks;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
