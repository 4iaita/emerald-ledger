// Screenshots of the Fireworks tab's card (and play area) for a few views, at 1400 and 390, both editions (redesign step 4, Fireworks):
//   node tools/design/firework-shots.mjs <index.html> <dir> [view ...]
// A view is <rocket>/<section> (ROCKETS in firework-views.mjs); <rocket>/play shoots the play area instead of the card.
import { open } from "./cdp.mjs";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { setRocket } from "./firework-views.mjs";
const [page, dir, ...picked] = process.argv.slice(2);
const VIEWS = picked.length ? picked : ["several2/about", "several2/craft", "several2/uses", "undyed/about", "undyed/craft", "none/about",
  "none/play", "several2/play", "undyed/play", "maxdyes/play", "maxstars1/play"];
mkdirSync(dir, { recursive: true });
let errors = 0;
for (const width of [1400, 390]) {
  const p = await open(resolve(page), { width });
  await p.go(`file://${resolve(page)}#fireworks`);
  for (const ed of ["java", "bedrock"]) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    for (const v of VIEWS) {
      const [r, s] = v.split("/");
      await p.run(setRocket(r, s === "play" ? "about" : s));
      await p.run(`showFirework()`);
      await p.sleep(150);
      const over = await p.run(`document.documentElement.scrollWidth > innerWidth`);
      if (over) console.log("sideways scroll:", width, ed, v);
      await p.shot(`${dir}/${width}-${ed}-${v.replace(/\//g, "-")}.png`, s === "play" ? "#view-fireworks .play" : "#firework-result");
    }
  }
  errors += p.errors.length;
  if (p.errors.length) console.log(p.errors.slice(0, 3));
  await p.close();
}
console.log("done;", errors, "errors");
