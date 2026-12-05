// Screenshots of the Banners tab's card (and play area) for a few views, at 1400 and 390, both editions (redesign step 4, Banners):
//   node tools/design/banner-shots.mjs <index.html> <dir> [view ...]
// A view is <design>/<banner|shield>/<section> (DESIGNS in banner-views.mjs); "play" shoots the play area instead of the card.
import { open } from "./cdp.mjs";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { setDesign } from "./banner-views.mjs";
const [page, dir, ...picked] = process.argv.slice(2);
const VIEWS = picked.length ? picked : ["mixed/banner/about", "mixed/banner/loom", "mixed/shield/loom", "ominous/banner/loom", "ominous/shield/loom",
  "items/banner/items", "mixed/banner/uses", "ominous/banner/about", "mixed/banner/play"];
mkdirSync(dir, { recursive: true });
let errors = 0;
for (const width of [1400, 390]) {
  const p = await open(resolve(page), { width });
  await p.go(`file://${resolve(page)}#banners`);
  await p.run(`bannerArtReady`);
  for (const ed of ["java", "bedrock"]) {
    await p.run(`document.querySelector('#edition button[data-ed=${ed}]').click()`);
    for (const v of VIEWS) {
      const [d, view, s] = v.split("/");
      await p.run(setDesign(d, view, s === "play" ? "about" : s));
      await p.run(`showBanner()`);
      await p.sleep(150);
      const over = await p.run(`document.documentElement.scrollWidth > innerWidth`);
      if (over) console.log("sideways scroll:", width, ed, v);
      await p.shot(`${dir}/${width}-${ed}-${v.replace(/\//g, "-")}.png`, s === "play" ? "#view-banners .play" : "#banner-result");
    }
  }
  errors += p.errors.length;
  if (p.errors.length) console.log(p.errors.slice(0, 3));
  await p.close();
}
console.log("done;", errors, "errors");
