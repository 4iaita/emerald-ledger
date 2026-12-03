// Raw values left in the page's CSS (src/*.css), so the redesign's steps can drive them to zero (docs/redesign-plan.md), and the
// contrast of every text color pair in src/tokens.css (docs/design-system.md).
//   node tools/design/lint.mjs [--list] [files...]
// Counts, by file: colors (hex, rgb(), rgba(), hsl()), font sizes that aren't one of the seven (a px size, or a --t- token that
// isn't --t-display, -h1, -h2, -btn, -body, -small, -label), the pixel font under --t-btn (14px), spacing (padding, margin, gap,
// border-spacing) that isn't on the 4px scale (a px value, or a token that isn't --s-1...--s-12 or a nudge --n-1...--n-3),
// box-shadows and text-shadows that aren't a token, and media query widths other than the two breakpoints (1024 and 600, and
// their other sides 1023 and 599). src/tokens.css is where the values live, so it isn't counted. Not counted: colors inside url() (an SVG's fill), and a stage's --sky, --haze and --ground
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
const SIZES = new Set(["display", "h1", "h2", "btn", "body", "small", "label"]);
const SPACES = new Set(["s-1", "s-2", "s-3", "s-4", "s-5", "s-6", "s-8", "s-10", "s-12", "n-1", "n-2", "n-3"]);
const BIG_ENOUGH = new Set(["display", "h1", "h2", "btn"]);  // sizes the pixel font may use
const WIDTHS = new Set(["1024", "1023", "600", "599"]);
// The shared CSS must be at zero; each tab's own file is cleared in step 4.
const SHARED = ["tokens.css", "components.css", "style.css"];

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
    for (const w of m[0].matchAll(/(min|max)-width:\s*(\d+)px/g)) {
      widths.set(w[2], (widths.get(w[2]) || 0) + 1);
      if (!WIDTHS.has(w[2])) hit("media", m.index, w[0]);
    }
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
    if (prop === "font" || prop === "font-size") {
      for (const t of bare.matchAll(/var\(--t-([a-z0-9-]+)\)/g)) if (!SIZES.has(t[1])) hit("font-size", at, `${prop}: --t-${t[1]} isn't one of the seven`);
      const t = bare.match(/var\(--t-([a-z0-9-]+)\)/);
      if (prop === "font" && /--font-pixel/.test(bare) && t && !BIG_ENOUGH.has(t[1])) hit("font-size", at, `font: the pixel font at --t-${t[1]}`);
    }
    if (SPACING.test(prop)) for (const t of bare.matchAll(/var\(--([sn]-[0-9a-z-]+)\)/g)) if (!SPACES.has(t[1])) hit("spacing", at, `${prop}: --${t[1]} is off the scale`);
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
const sharedRaw = rows.filter(([f]) => SHARED.includes(f)).reduce((n, [, c]) => n + KINDS.filter(k => k !== "scene").reduce((m, k) => m + c[k], 0), 0);
console.log(`\nshared CSS (${SHARED.filter(f => f !== "tokens.css").join(", ")}): ${sharedRaw} raw ${sharedRaw ? "(must be 0)" : "(ok)"}`);
console.log(`media widths: ${[...widths].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w} (${n})`).join(", ")}`);
console.log("scene: a stage's --sky, --haze and --ground per biome; not counted as raw.");

// ---------- Contrast ----------
// Every text color token on every background it's drawn on, from src/tokens.css (a see-through background is laid over what's
// under it). 4.5:1, or 3:1 for text drawn at 18px and up (or 14px bold, as the pixel font's headings are). Inside .card the
// inventory's tokens take the card's values (src/components.css), so those pairs are the card's.
const tokens = {};
for (const m of readFileSync(join(root, "src", "tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
const resolve = v => { for (let i = 0; i < 10 && /var\(/.test(v); i++) v = v.replace(/var\((--[a-z0-9-]+)\)/g, (_, n) => tokens[n] ?? "?"); return v; };
const rgba = v => {
  v = resolve(v);
  let m = v.match(/^#([0-9a-f]{3,8})$/i);
  if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(c => c + c).join(""); const n = parseInt(h.slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1]; }
  m = v.match(/^rgba?\(([^)]+)\)$/);
  if (m) { const p = m[1].split(",").map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; }
  throw new Error(`can't read color ${v}`);
};
const over = (top, under) => { const a = top[3]; return [0, 1, 2].map(i => top[i] * a + under[i] * (1 - a)).concat(1); };
const lum = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const ratio = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
// [text tokens, background tokens (each laid over the next), large?]
const PAIRS = [
  // The card (and the inventory's tokens inside it).
  [["--c-card-ink", "--c-card-ink-2", "--c-card-mute", "--c-accent", "--c-card-bad", "--c-card-good", "--c-card-gold"],
   [["--c-card", "--c-page"], ["--c-card-raise"], ["--c-card-hover"], ["--c-card-picked"]]],
  // The inventory panel: its text on the panel, its wells, a hover and the picked purple.
  [["--c-inv-ink", "--c-inv-mute", "--c-bad-ink", "--c-fx-good", "--c-best-ink"], [["--c-inv"], ["--c-well"], ["--c-hover"], ["--c-picked"]]],
  // Light text on the game's buttons, slots, plates, the field, the tooltip and the anvil's stat box.
  [["--c-light-ink"], [["--c-btn"], ["--c-on"], ["--c-btn-lo"], ["--c-slot-lo"], ["--c-plate"], ["--c-field"], ["--c-tip-bg"], ["--c-chrome-tile"]]],
  [["--c-plate-mute", "--c-pack"], [["--c-plate"], ["--c-plate-glass", "--c-page"]]],
  // The chrome: the sidebar, the phone bar, its sheet and tiles.
  [["--c-chrome-ink", "--c-chrome-mute"], [["--c-chrome", "--c-page"], ["--c-chrome-solid"], ["--c-chrome-tile"]]],
  // The game's tooltip.
  [["--c-tip-name", "--c-tip-text", "--c-tip-foot", "--c-tip-curse", "--c-tip-good", "--c-tip-uncommon"], [["--c-tip-bg"]]],
  // The search field's placeholder; the warning box; the anvil's stat box; the world list's sub-line; level badges.
  [["--c-field-mute"], [["--c-field"]]],
  [["--c-warn-ink"], [["--c-warn-bg"]]],
  [["--c-stat-label", "--c-xp"], [["--c-slot-lo"]]],
  [["--c-world-mute"], [["--c-world-pic"], ["--c-dark-55", "--c-inv"]]],
  [["--c-badge-ink"], [["--c-badge-0"], ["--c-badge-1"], ["--c-badge-2"], ["--c-badge-3"], ["--c-badge-4"]]],
  // Big text only: the game's red "Too Expensive!" and XP on the panel's dark plate are 18px and up.
  [["--c-bad"], [["--c-slot-lo"]], true],
];
let fails = 0, pairs = 0;
const lines = [];
for (const [fgs, bgs, large] of PAIRS) for (const fg of fgs) for (const stack of bgs) {
  let bg = [0, 0, 0, 1];
  for (const t of [...stack].reverse()) bg = over(rgba(`var(${t})`), bg);
  const r = ratio(over(rgba(`var(${fg})`), bg), bg), need = large ? 3 : 4.5;
  pairs++;
  if (r < need) { fails++; lines.push(`  FAIL ${fg} on ${stack.join(" over ")}: ${r.toFixed(2)} (needs ${need})`); }
  else if (list) lines.push(`  ok   ${fg} on ${stack.join(" over ")}: ${r.toFixed(2)}`);
}
console.log(`\ncontrast: ${pairs} text pairs, ${fails} under the minimum`);
lines.forEach(l => console.log(l));
if (sharedRaw || fails) process.exitCode = 1;
