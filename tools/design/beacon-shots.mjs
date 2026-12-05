// Screenshots of the Beacon tab's card (and play area) for a few views, at 1400 and 390, both editions (redesign step 4, Beacon):
//   node tools/design/beacon-shots.mjs <index.html> <dir> [view ...]
// A view is <plan>/<section>, a plan from PLANS below; <plan>/play shoots the play area instead of the card.
import { open } from "./cdp.mjs";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { setBeacon, plan } from "./beacon-views.mjs";
const PLANS = { full: plan(4, "haste", "regeneration", "mixed", "mix"), small: plan(1, null, null, "none"), off: plan(3, "strength", null, "tinted"), two: plan(4, "speed", "two", "one") };
const [page, dir, ...picked] = process.argv.slice(2);
const VIEWS = picked.length ? picked : ["full/about", "full/pyramid", "full/powers", "full/beam", "full/uses", "small/about", "small/beam", "off/about",
  "off/beam", "two/powers", "full/play", "small/play"];
mkdirSync(dir, { recursive: true });
let errors = 0;
for (const width of [1400, 390]) {
  const p = await open(resolve(page), { width });
  await p.go(`file://${resolve(page)}#beacon`);
  for (const ed of ["java", "bedrock"]) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    for (const v of VIEWS) {
      const [r, s] = v.split("/");
      await p.run(setBeacon(PLANS[r], s === "play" ? "about" : s));
      await p.run(`showBeacon()`);
      await p.sleep(300);
      const over = await p.run(`document.documentElement.scrollWidth > innerWidth`);
      if (over) console.log("sideways scroll:", width, ed, v);
      await p.shot(`${dir}/${width}-${ed}-${v.replace(/\//g, "-")}.png`, s === "play" ? "#view-beacon .play" : "#beacon-result");
    }
  }
  errors += p.errors.length;
  if (p.errors.length) console.log(p.errors.slice(0, 3));
  await p.close();
}
console.log("done;", errors, "errors");
