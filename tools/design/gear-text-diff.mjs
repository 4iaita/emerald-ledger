// The Equipment tab's long blocks before and after a rewrite, with the words each lost or gained, as Markdown:
//   node tools/design/gear-text-diff.mjs <before.json> <after.json> > text-before-after.md   (both from gear-text.mjs)
// Each block of 25+ words before is matched with the after blocks that share most of its words (a block split in two lines
// matches both); the words left over are for checking by hand that every fact stayed.
import { readFileSync } from "node:fs";
const [b, a] = process.argv.slice(2).map(f => JSON.parse(readFileSync(f)));
const words = t => t.toLowerCase().replace(/[^a-z0-9½¼¾%.+ ]/g, " ").replace(/\.(\s|$)/g, " ").split(/\s+/).filter(Boolean);
const bag = list => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
const less = (x, y) => [...x].flatMap(([w, n]) => Array(Math.max(0, n - (y.get(w) || 0))).fill(w));
const out = ["# Equipment tab: blocks of 25+ words, before and after", ""];
let n = 0;
for (const x of b.filter(x => x.words >= 25)) {
  const bw = new Set(words(x.text));
  const score = y => { const w = words(y.text); return w.filter(v => bw.has(v)).length / Math.max(w.length, 1); };
  const same = a.filter(y => y.where.section === x.where.section && (y.eds.some(e => x.eds.includes(e))) && score(y) > 0.75 && y.text !== x.text);
  // the best few that together cover it
  const picks = []; let left = bag(words(x.text));
  for (const y of same.sort((p, q) => score(q) - score(p))) {
    const yw = bag(words(y.text)), gain = less(left, new Map()).filter(w => yw.has(w)).length;
    if (gain > 3) { picks.push(y); left = new Map([...left].map(([w, c]) => [w, Math.max(0, c - (yw.get(w) || 0))])); }
    if ([...left.values()].reduce((s, c) => s + c, 0) < 3) break;
  }
  const after = picks.flatMap(y => y.units);
  const lost = less(bag(words(x.text)), bag(after.flatMap(words))), got = less(bag(after.flatMap(words)), bag(words(x.text)));
  n++;
  out.push(`## ${n}. ${x.where.item || x.where.section} · ${x.where.section} · ${x.label} · ${x.eds.join(", ")} (${x.words} words)`, "",
    `**Before:** ${x.text}`, "", "**After:**", "", ...after.map(u => `- ${u}`), "",
    `Words dropped: ${lost.join(", ") || "none"} · added: ${got.join(", ") || "none"}`, "");
}
console.log(out.join("\n"));
