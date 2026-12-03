// Every text block the Equipment tab shows, for every item, material, section, look (trim, dye, costume, banner, enchanted) and
// edition, with each block's units (its lead, points and notes one by one), deduplicated:
//   node tools/design/gear-text.mjs <index.html> <out.json>
// Run it on the page before and after a text change and compare (redesign step 4; tools/design/out/4-equipment/). The Anvil plan and
// Enchanting table sections are left out: they're the Anvil and Enchanting tabs' (their own sessions).
import { open } from "./cdp.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const [page, out] = process.argv.slice(2).map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#equipment`);
const all = new Map();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  await p.sleep(300);
  const got = await p.run(`(() => {
    const res = [], box = document.createElement("div");
    const grab = (html, where) => {
      box.innerHTML = html;
      for (const el of box.querySelectorAll("p, dd, .item-name .sub, .fact-note, .res-sub")) {
        if (el.parentElement.closest("dd, p")) continue;
        const text = el.innerText === undefined ? el.textContent : el.textContent.replace(/\\s+/g, " ").trim();
        if (!text) continue;
        const units = el.querySelector(".prose-lead, .points, .facts.keys, .prose-note")
          ? [...el.querySelectorAll(".prose-lead, .points > li, .prose-note, .facts.keys .fact")].map(u => u.textContent.replace(/\\s+/g, " ").trim())
          : [text];
        res.push({ where, label: el.matches("dd") ? el.previousElementSibling?.textContent.trim() : el.className, text, words: text.split(" ").length, units });
      }
    };
    const looks = [{}, { trim: "coast", trimMat: "gold", glint: true }, { trim: "wild", trimMat: "iron" }, { dye: "red" }, { banner: true }, { trim: "host", trimMat: "gold" }];
    gear.set = {};
    for (const item of ITEMS) {
      const slot = slotOf(item);
      for (const mat of GEAR_MATS[item.k] || [null]) for (const look of looks) {
        gear.set = { [slot]: { k: item.k, mat, ...look } };
        state.item = item.k;
        drawingSlot = slot;
        const w = { item: item.k, mat, look: Object.keys(look).join("+") || "plain" };
        grab(gearAbout(item, mat), { ...w, section: "about" });
        if (look.trim || look.dye || look.banner || look.glint) continue;
        if (GEAR_MATS[item.k]) grab(gearMaterials(item, mat), { ...w, section: "materials" });
        grab(gearEnchants(item), { ...w, section: "enchants" });
        grab(gearCraft(item, mat), { ...w, section: "craft" });
        grab(gearRepair(item, mat), { ...w, section: "repair" });
        grab(gearFind(item, mat), { ...w, section: "find" });
      }
    }
    // Your set, with a few sets on.
    for (const set of [{ head: { k: "helmet", mat: "diamond" } }, { head: { k: "helmet", mat: "netherite" }, chest: { k: "chestplate", mat: "leather" }, main: { k: "sword", mat: "iron" } }]) {
      gear.set = set; grab(gearSet(), { section: "set" });
    }
    gear.set = {}; renderGearResult(); grab(document.getElementById("gear-result").innerHTML, { section: "empty" });
    return res;
  })()`);
  for (const g of got) {
    const key = g.text;
    if (!all.has(key)) all.set(key, { ...g, eds: [ed], count: 1 });
    else { const a = all.get(key); a.count++; if (!a.eds.includes(ed)) a.eds.push(ed); }
  }
}
const list = [...all.values()].sort((a, b) => b.words - a.words);
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(list.length, "distinct blocks;", list.filter(x => x.words >= 25).length, "of 25+ words;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
