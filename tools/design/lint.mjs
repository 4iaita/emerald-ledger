// Raw values left in the page's CSS (src/*.css), so the redesign's steps can drive them to zero (docs/redesign-plan.md).
//   node tools/design/lint.mjs [--list] [files...]
// Counts, by file: colors (hex, rgb(), rgba(), hsl()), px font sizes (font-size and the font shorthand), px spacing (padding,
// margin, gap, border-spacing), box-shadows and text-shadows that aren't a token, and media query widths. src/tokens.css is where
// the values live, so it isn't counted. Not counted: colors inside url() (an SVG's fill), and a stage's --sky, --haze and --ground
// (the scene's own colors, per biome: data, like the textures), listed apart as "scene". --list prints each raw value with its line.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = process.argv.slice(2), list = args.includes("--list");
const files = args.filter(a => !a.startsWith("--"));
const paths = files.length ? files : readdirSync(join(root, "src")).filter(f => f.endsWith(".css") && f !== "tokens.css").sort().map(f => join(root, "src", f));

const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g;
const PX = /-?\d*\.?\d+px\b/g;
const SPACING = /^(padding|margin|gap|row-gap|column-gap|border-spacing)(-|$)/;
const SCENE = /^--(sky|haze|ground)$/;
const KINDS = ["color", "font-size", "spacing", "shadow", "media", "scene"];

const total = Object.fromEntries(KINDS.map(k => [k, 0])), rows = [], widths = new Map();
for (const path of paths) {
  const src = readFileSync(path, "utf8");
  const count = Object.fromEntries(KINDS.map(k => [k, 0])), found = [];
  // Comments out, keeping the line count.
  const text = src.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, " "));
  const lineOf = i => text.slice(0, i).split("\n").length;
  const hit = (kind, i, what) => { count[kind]++; found.push(`${basename(path)}:${lineOf(i)}  ${kind.padEnd(9)} ${what}`); };
  // Media queries: their widths.
  for (const m of text.matchAll(/@media[^{]*/g)) {
    for (const w of m[0].matchAll(/(min|max)-width:\s*(\d+)px/g)) { hit("media", m.index, w[0]); widths.set(w[2], (widths.get(w[2]) || 0) + 1); }
  }
  // Declarations: what's between a { or ; and the next ; or }.
  for (const m of text.matchAll(/([{;]\s*)(-?-?[a-zA-Z-]+)\s*:([^;{}]*)/g)) {
    const prop = m[2].trim(), value = m[3], at = m.index + m[1].length;
    if (/^@|^(https?|data)$/.test(prop)) continue;
    const bare = value.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, "url()");
    const colors = bare.match(COLOR) || [];
    if (colors.length) {
      if (SCENE.test(prop)) { count.scene += colors.length; found.push(`${basename(path)}:${lineOf(at)}  scene     ${prop}: ${value.trim()}`); }
      else colors.forEach(c => hit("color", at, `${prop}: ${c}${c.endsWith("(") ? "…)" : ""}`));
    }
    if (prop === "font-size" && PX.test(bare)) hit("font-size", at, `${prop}: ${value.trim()}`);
    PX.lastIndex = 0;
    if (prop === "font") {
      // The size is the px value before the optional /line-height, or a clamp().
      const size = bare.replace(/var\([^)]*\)/g, "").match(/(?:^|\s)(-?\d*\.?\d+px|clamp\([^)]*\))(?=\s|\/|$)/);
      if (size) hit("font-size", at, `font: ${value.trim()}`);
    }
    if (SPACING.test(prop)) for (const px of bare.replace(/var\([^)]*\)/g, "").match(PX) || []) if (parseFloat(px) !== 0) hit("spacing", at, `${prop}: ${px}`);
    if (/^(box-shadow|text-shadow)$/.test(prop) && !/^\s*(none|var\(--[a-z0-9-]+\))\s*$/.test(bare)) {
      // A shadow made of tokens only (var() lists, var() colors) still counts: it isn't one token.
      hit("shadow", at, `${prop}: ${value.trim().slice(0, 70)}`);
    }
  }
  KINDS.forEach(k => total[k] += count[k]);
  rows.push([basename(path), count]);
  if (list) found.forEach(f => console.log(f));
}
if (list) console.log("");
const pad = (s, n) => String(s).padStart(n);
console.log("file".padEnd(16) + KINDS.map(k => pad(k, 10)).join(""));
for (const [f, c] of rows) console.log(f.padEnd(16) + KINDS.map(k => pad(c[k], 10)).join(""));
console.log("total".padEnd(16) + KINDS.map(k => pad(total[k], 10)).join(""));
console.log(`\nmedia widths: ${[...widths].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w} (${n})`).join(", ")}`);
console.log("scene: a stage's --sky, --haze and --ground per biome; not counted as raw.");
