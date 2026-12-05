// Screenshots of the Decorated Pots tab's card (and play area) for a few views, at 1400 and 390, both editions (redesign step 4, Pots):
//   node tools/design/pot-shots.mjs <index.html> <dir> [view ...]
// A view is <pot>/<section> (POTS in pot-views.mjs); <pot>/play shoots the play area instead of the card.
import { open } from "./cdp.mjs";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { POTS, setPot } from "./pot-views.mjs";
const [page, dir, ...picked] = process.argv.slice(2);
const VIEWS = picked.length ? picked : ["mixed/about", "mixed/craft", "mixed/sherds", "mixed/uses", "plain/about", "plain/craft", "plain/sherds",
  "plain/play", "mixed/play"];
mkdirSync(dir, { recursive: true });
let errors = 0;
for (const width of [1400, 390]) {
  const p = await open(resolve(page), { width });
  await p.go(`file://${resolve(page)}#pots`);
  for (const ed of ["java", "bedrock"]) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    for (const v of VIEWS) {
      const [r, s] = v.split("/");
      await p.run(setPot(POTS[r], "front", s === "play" ? "about" : s));
      await p.run(`showPot()`);
      await p.sleep(200);
      const over = await p.run(`document.documentElement.scrollWidth > innerWidth`);
      if (over) console.log("sideways scroll:", width, ed, v);
      await p.shot(`${dir}/${width}-${ed}-${v.replace(/\//g, "-")}.png`, s === "play" ? "#view-pots .play" : "#pot-result");
    }
  }
  errors += p.errors.length;
  if (p.errors.length) console.log(p.errors.slice(0, 3));
  await p.close();
}
console.log("done;", errors, "errors");
