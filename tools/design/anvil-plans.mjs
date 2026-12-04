// The anvil plans and enchantment lists of every item, material and edition, under several option sets and plans, hashed inside the
// page (sending the HTML back over the connection hung once), for comparing two pages (redesign step 4, Anvil):
//   node tools/design/anvil-plans.mjs <index.html> <out.json>
// For each key it keeps two hashes: the plan's choices (every number, icon, enchantment chip and tooltip line, in order, and how many
// steps and which are too expensive) and its words (the text with the numbers taken out). It also lists every distinct wording (numbers
// as #), so a change of words can be read in full. Compare two outputs with --diff <a.json> <b.json>.
import { open } from "./cdp.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  let choice = 0, words = 0;
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    if (a.keys[k][0] !== b.keys[k][0]) { if (choice++ < 10) console.log("choices differ:", k); }
    if (a.keys[k][1] !== b.keys[k][1]) words++;
  }
  console.log(Object.keys(a.keys).length, "keys;", choice, "with different choices;", words, "with different words");
  console.log("wordings only before:\n " + a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none");
  console.log("wordings only after:\n " + b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none");
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#anvil`);
const keys = {}, wordings = new Set();
const OPTS = [["xp", 0, false], ["levels", 0, false], ["xp", 3, false], ["levels", 5, false], ["xp", 5, true], ["levels", 2, true]];
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  const items = await p.run(`ITEMS.map(i => i.k)`);
  for (const k of items) {
    const got = await p.run(`(async () => {
      const enc = new TextEncoder(), box = document.createElement("div"), res = {}, words = new Set();
      const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
      const item = gearItem(${JSON.stringify(k)});
      // Plans: the full set, the first enchantment alone, the first three that go together.
      const all = enchantsFor(item, state.edition), three = {};
      for (const e of all) if (Object.keys(three).length < 3 && !Object.keys(three).some(o => conflicts(o, e))) three[e] = ENCH[e].max;
      const plans = { full: fullSet(item, state.edition), one: all.length ? { [all[0]]: 1 } : {}, three, none: {} };
      for (const mat of GEAR_MATS[item.k] || [null]) for (const [pk, picked] of Object.entries(plans)) for (const [mode, uses, creative] of ${JSON.stringify(OPTS)}) {
        state.mode = mode; state.itemUses = uses; state.creative = creative;
        const ctx = { item, mat, picked };
        for (const [kind, html] of [["plan", planHtml(ctx)], ["list", enchantsHtml(ctx)]]) {
          box.innerHTML = html;
          const text = box.textContent.replace(/\\s+/g, " ").trim();
          const choices = JSON.stringify([text.match(/\\d[\\d,]*/g), [...box.querySelectorAll("img")].map(i => i.getAttribute("src").length + ":" + i.getAttribute("src").slice(-40)),
            [...box.querySelectorAll(".tip, .mc-tooltip li, .mc-tooltip .tname")].map(e => e.className + e.textContent.trim()),
            box.querySelectorAll(".step").length, [...box.querySelectorAll(".chip.cost")].map(c => c.classList.contains("bad")),
            [...box.querySelectorAll("[aria-pressed], [aria-checked]")].map(b => b.getAttribute("aria-pressed") ?? b.getAttribute("aria-checked"))]);
          const w = text.replace(/\\d[\\d,]*/g, "#");
          for (const el of box.querySelectorAll("p, li.step > div:last-child, .breakdown, .compare, .banner, .empty, .mc-tooltip .foot, .ench-meta, .ench-worth, .prose-note, .anvil-warn")) words.add(el.textContent.replace(/\\s+/g, " ").trim().replace(/\\d[\\d,]*/g, "#"));
          res[[${JSON.stringify(ed)}, item.k, mat, pk, mode, uses, creative, kind].join("/")] = [await hash(choices), await hash(w)];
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
