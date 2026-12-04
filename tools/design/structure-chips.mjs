// Every item and mob chip the Structures tab's text names ({item_id}, [[mob]] in src/structure-data.js), drawn by itemRef and mobRef in
// the page: lists any drawn as plain text (no icon), so none falls back to words where an icon was meant:
//   node tools/design/structure-chips.mjs <index.html>
import { open } from "./cdp.mjs";
import { readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const page = resolve(process.argv[2]);
const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "structure-data.js"), "utf8");
const items = [...new Set([...src.matchAll(/(?<!\$)\{([a-z0-9_]+)(?:\|[^}]*)?\}/g)].map(m => m[1]))];
const mobs = [...new Set([...src.matchAll(/\[\[([a-z0-9_]+)(?:\|[^\]]*)?\]\]/g)].map(m => m[1]))];
const p = await open(page);
await p.go(`file://${page}#structures`);
const bad = await p.run(`(() => [...${JSON.stringify(items)}.filter(k => !itemRef(k).startsWith('<span class="it">')).map(k => "item " + k),
  ...${JSON.stringify(mobs)}.filter(k => !mobRef(k).startsWith("<button")).map(k => "mob " + k)])()`);
console.log(items.length, "items,", mobs.length, "mobs;", bad.length ? "plain text: " + bad.join(", ") : "every one has its icon");
await p.close();
