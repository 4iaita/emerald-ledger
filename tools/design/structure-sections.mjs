// Every Structures tab view (every dimension with no structure picked, every structure, kind, section and container, the dimension
// list and some searches, both editions; structure-walk.mjs), hashed inside the page (sending the HTML back over the connection hung
// once), for comparing two pages (redesign step 4, Structures):
//   node tools/design/structure-sections.mjs <index.html> <out.json>
//   node tools/design/structure-sections.mjs --diff <a.json> <b.json> [--words]
//   node tools/design/structure-sections.mjs --show <index.html> <key> (that view's text, numbers sorted after it)
// For each key three hashes: its rows (each loot row's icon, name, count and chance, each mob row's mob, name and chance, each
// structure line, container chip and search hit, and which buttons are pressed), its numbers (every number and roman numeral in its
// text, sorted, so moving one into key numbers or another sentence doesn't count; pictures but those of items, mobs and links named in
// text and of empty states) and its words (the text with the numbers taken out). It also lists every distinct wording (numbers as #).
import { open } from "./cdp.mjs";
import { WALK } from "./structure-walk.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const args = process.argv.slice(2);
if (args[0] === "--diff") {
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  const n = [0, 0, 0], names = ["rows", "numbers", "words"];
  for (const k of Object.keys(a.keys)) {
    if (!b.keys[k]) { console.log("missing", k); continue; }
    for (let i = 0; i < 3; i++) if (a.keys[k][i] !== b.keys[k][i] && n[i]++ < 25 && i < 2) console.log(names[i], "differ:", k);
  }
  for (const k of Object.keys(b.keys)) if (!a.keys[k]) console.log("new", k);
  console.log(Object.keys(a.keys).length, "keys;", n[0], "with different rows;", n[1], "with different numbers;", n[2], "with different words");
  if (args.includes("--words")) {
    console.log("wordings only before:\n " + (a.wordings.filter(w => !b.wordings.includes(w)).join("\n ") || "none"));
    console.log("wordings only after:\n " + (b.wordings.filter(w => !a.wordings.includes(w)).join("\n ") || "none"));
  }
  process.exit(0);
}
if (args[0] === "--show") {
  const page = resolve(args[1]), key = args[2], p = await open(page);
  await p.go(`file://${page}#structures`);
  await p.run(WALK);
  await p.run(`document.querySelector('#edition button[data-ed=${key.split("/")[0]}]').click()`);
  console.log(await p.run(`(() => { let out = ""; __stWalk((k, el) => { if (k === ${JSON.stringify(key)}) { const t = el.innerText.replace(/\\n+/g, "\\n"); out = t + "\\n--\\n" + (t.match(/\\d+(?:[,.:]\\d+)*%?|\\b[IVX]+\\b/g) || []).sort().join(" "); } }); return out; })()`));
  await p.close();
  process.exit(0);
}
const [page, out] = args.map(x => resolve(x));
const p = await open(page);
await p.go(`file://${page}#structures`);
await p.run(WALK);
const keys = {}, wordings = new Set();
for (const ed of ["java", "bedrock"]) {
  await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
  const got = await p.run(`(async () => {
    const enc = new TextEncoder(), box = document.createElement("div"), raw = [], words = new Set();
    const hash = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-1", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
    const NUM = /\\d+(?:[,.:]\\d+)*%?|\\b[IVX]+\\b/g, clean = s => s.replace(/\\s+/g, " ").trim();
    const src = i => { const s = i.getAttribute("src"); return s.length + ":" + s.slice(-40); };
    __stWalk((key, el) => {
      box.innerHTML = el.innerHTML;
      // (a space after every element, or a point's last number and the next one's first run together: "60.1–4")
      for (const e of [...box.querySelectorAll("*")]) e.after(" ");
      const text = clean(box.textContent);
      const rows = JSON.stringify([
        [...box.querySelectorAll(".st-loot .item-row")].map(r => [src(r.querySelector("img")), clean(r.querySelector(".item-name").firstChild.textContent), clean(r.querySelector(".st-count").textContent), clean(r.querySelector(".item-chance").textContent), r.className]),
        [...box.querySelectorAll("button[data-mob]")].map(b => [b.dataset.mob, b.dataset.baby || "", b.dataset.variant || "", clean(b.querySelector(".item-name")?.firstChild.textContent || b.title), clean(b.querySelector(".item-chance")?.textContent || "")]),
        [...box.querySelectorAll("button[data-pick], button[data-open], button[data-box], button[data-dim]")].map(b => [b.dataset.pick, b.dataset.kind, b.dataset.open, b.dataset.box, b.dataset.dim, b.dataset.section, clean(b.querySelector(".item-name, .who, b")?.firstChild.textContent || b.textContent)]),
        [...box.querySelectorAll("[aria-pressed], [aria-expanded], [aria-selected]")].map(b => (b.getAttribute("aria-pressed") || b.getAttribute("aria-expanded") || b.getAttribute("aria-selected")) + clean(b.textContent).slice(0, 30))]);
      const nums = JSON.stringify([(text.match(NUM) || []).sort(), [...box.querySelectorAll("img")].filter(i => !i.closest(".it, .tl, .empty")).map(src).sort()]);
      for (const e of box.querySelectorAll("p, dd, dt, li, .sub, .item-name, .cat-label, .lvl-note, .res-sub, .who, .deal, .fact-label, .fact-note, small, b"))
        words.add(clean(e.textContent).replace(NUM, "#"));
      raw.push([key, rows, nums, text.replace(NUM, "#")]);
    });
    const res = {};
    for (const [key, ...parts] of raw) res[key] = await Promise.all(parts.map(hash));
    return { res, words: [...words] };
  })()`);
  Object.assign(keys, got.res);
  for (const w of got.words) wordings.add(w);
  console.log(ed, Object.keys(got.res).length, "views");
}
writeFileSync(out, JSON.stringify({ keys, wordings: [...wordings].sort() }, null, 1));
console.log(Object.keys(keys).length, "keys;", wordings.size, "wordings;", p.errors.length, "errors", p.errors.slice(0, 3));
await p.close();
