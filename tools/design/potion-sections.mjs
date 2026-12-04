// Every Potions tab section (every potion, strength, bottle and section, both editions; Brewing also at 1, 2, 3, 4, 7 and 64 bottles),
// hashed inside the page (sending the HTML back over the connection hung once), for comparing two pages (redesign step 4, Potions):
//   node tools/design/potion-sections.mjs <index.html> <out.json>
// For each key it keeps two hashes: the section's numbers (every number and roman numeral in its text, sorted, so moving one into key
// numbers or another sentence doesn't count; its pictures but those of items and links named in text, and which buttons are pressed)
// and its words (the text with the numbers taken out). It also lists every distinct wording (numbers as #), so a change of words can be
// read in full. Compare with --diff <a> <b> [--words].
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  let nums = 0, words = 0;
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    if (a.keys[k][0] !== b.keys[k][0]) { if (nums++ < 20) console.log("numbers differ:", k); }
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
await p.go(`file://${page}#potions`);
const keys = {}, wordings = new Set();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  const potions = await p.run(`ALL_POTIONS.map(x => x.k)`);
  for (const k of potions) {
    const got = await p.run(`(async () => {
      const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = new Set();
      const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
      const NUM = /\\d+(?:[,.:]\\d+)*%?|\\b[IVX]+\\b/g;
      const one = async (key, s) => {
        renderPotionResult();
        box.innerHTML = document.getElementById("potion-section").innerHTML;
        const text = box.textContent.replace(/\\s+/g, " ").trim();
        const nums = JSON.stringify([(text.match(NUM) || []).sort(),
          [...box.querySelectorAll("img")].filter(i => !i.closest(".it, .tl, .empty")).map(i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40)).sort(),
          [...box.querySelectorAll("[aria-pressed]")].map(b => b.getAttribute("aria-pressed") + b.textContent.trim()).sort()]);
        const w = text.replace(NUM, "#");
        for (const el of box.querySelectorAll("p, dd, li, th, .fact-note, .sub, .fact-label, .fact-value, .cat-label, .lvl-note, .need-item, .what > div, .tname, .foot"))
          words.add(el.textContent.replace(/\\s+/g, " ").trim().replace(NUM, "#"));
        res[key] = [await hash(nums), await hash(w)];
      };
      const p = potionByKey(${JSON.stringify(k)});
      brew.potion = p.k;
      for (const mod of modsFor(p)) for (const form of formsFor(p)) for (const [s] of potionSections(p)) {
        Object.assign(brew, { mod, form, section: s, count: 3 });
        if (s !== "brewing") { await one([${JSON.stringify(ed)}, p.k, mod, form, s].join("/")); continue; }
        for (const count of [1, 2, 3, 4, 7, 64]) { brew.count = count; await one([${JSON.stringify(ed)}, p.k, mod, form, s, count].join("/")); }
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
