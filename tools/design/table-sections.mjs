// Every Enchanting table section (every item, material, 0 to 15 bookshelves, item or book, slot, edition; and at 15 bookshelves each
// level the slot shows), hashed inside the page (sending the HTML back over the connection hung once), for comparing two pages
// (redesign step 4, Enchanting):
//   node tools/design/table-sections.mjs <index.html> <out.json>
// For each key it keeps two hashes: the section's numbers (every number and roman numeral in its text, sorted, so moving one into key
// numbers or another sentence doesn't count; its pictures, and which buttons are pressed) and its words (the text with the numbers taken
// out; the pictures in the want picker, an empty state, items named in the text and links to other tabs aren't counted, as the picker's moved into its dropdowns). It also lists every distinct wording (numbers as #), so a change of words can be read in full. Compare with --diff <a> <b>.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  let nums = 0, words = 0;
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    if (a.keys[k][0] !== b.keys[k][0]) { if (nums++ < 10) console.log("numbers differ:", k); }
    if (a.keys[k][1] !== b.keys[k][1]) words++;
  }
  console.log(Object.keys(a.keys).length, "keys;", nums, "with different numbers;", words, "with different words");
  if (args.includes("--words")) {
    console.log("wordings only before:\n " + (a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none"));
    console.log("wordings only after:\n " + (b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none"));
  }
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#enchanting`);
const keys = {}, wordings = new Set();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  const items = await p.run(`ITEMS.map(i => i.k)`);
  for (const k of items) {
    const got = await p.run(`(async () => {
      const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = new Set();
      const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
      const item = gearItem(${JSON.stringify(k)});
      drawingSlot = "enchanting";
      const one = async key => {
        box.innerHTML = tableSection(item, mat);
        // The dropdowns apart (their options' text would run into the words round them), then out of the text.
        const sels = [...box.querySelectorAll("select")].map(s => s.value + [...s.options].map(o => o.value).join());
        for (const s of box.querySelectorAll("select")) s.remove();
        const text = box.textContent.replace(/\\s+/g, " ").trim();
        const nums = JSON.stringify([(text.match(/\\d+(?:[,.]\\d+)*%?|\\b[IVX]+\\b/g) || []).sort(),
          [...box.querySelectorAll("img")].filter(i => !i.closest(".table-want, .empty, .it, .tl")).map(i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40)).sort(),
          [...box.querySelectorAll("[aria-pressed]")].map(b => b.getAttribute("aria-pressed") + b.textContent.trim()).sort(),
          sels,
          box.querySelectorAll(".curse-name").length]);
        const w = text.replace(/\\d+(?:[,.]\\d+)*|\\b[IVX]+\\b/g, "#");
        for (const el of box.querySelectorAll("p, dd, li, .fact-note, .sub, .fact-label, .cat-label")) words.add(el.textContent.replace(/\\s+/g, " ").trim().replace(/\\d+(?:[,.]\\d+)*|\\b[IVX]+\\b/g, "#"));
        res[key] = [await hash(nums), await hash(w)];
      };
      let mat;
      for (mat of GEAR_MATS[item.k] || [null]) for (let shelves = 0; shelves <= 15; shelves++) for (const book of [false, true]) for (const slot of [0, 1, 2]) {
        Object.assign(tbl, { shelves, book, slot, lv: 0, want: {} });
        await one([${JSON.stringify(ed)}, item.k, mat, shelves, book, slot].join("/"));
        if (shelves === 15) {
          const takes = tableKeys(item).length > 0, b = book || !takes, what = tableIn(item, mat, b);
          for (const lv of levelsOf(tableSlotAll(what.keys, what.ench, b, 15, slot))) {
            tbl.lv = lv;
            await one([${JSON.stringify(ed)}, item.k, mat, shelves, book, slot, "lv" + lv].join("/"));
          }
        }
      }
      return { res, words: [...words] };
    })()`);
    Object.assign(keys, got.res);
    for (const w of got.words) wordings.add(w);
    process.stdout.write(`${ed} ${k} ${Object.keys(keys).length}\n`);
  }
}
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
