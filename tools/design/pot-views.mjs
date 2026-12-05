// The Decorated Pots tab's views for the design tools (redesign step 4, Pots): a set of pots, each side picked, each section and both
// editions, and every sherd on every side. Each view is set straight on `pot` and drawn by the tab's own render functions.
const S = (back, left, right, front) => ({ back, left, right, front });
export const POTS = {
  plain: S("brick", "brick", "brick", "brick"),
  one: S("brick", "brick", "brick", "archer"),
  two: S("flow", "brick", "brick", "skull"),
  mixed: S("flow", "brick", "skull", "skull"),
  four: S("angler", "blade", "burn", "guster"),
  same: S("heart", "heart", "heart", "heart"),
  trial: S("flow", "guster", "scrape", "brick"),
};
export const SIDES = ["back", "left", "right", "front"];
export const SECTIONS = ["about", "craft", "sherds", "uses"];
export const SHERD_KEYS = ["angler", "archer", "arms_up", "blade", "brewer", "burn", "danger", "explorer", "flow", "friend", "guster", "heart",
  "heartbreak", "howl", "miner", "mourner", "plenty", "prize", "scrape", "sheaf", "shelter", "skull", "snort"];
// JS (run in the page) that sets a pot: sides an object of side -> brick or a sherd's k.
export const setPot = (sides, side, section) => `(async () => {
  await potArtReady;
  Object.assign(pot, { sides: ${JSON.stringify(sides)}, side: ${JSON.stringify(side)}, section: ${JSON.stringify(section)}, query: "" });
  renderPotSides(); renderPotPicker(); renderPotResult(); renderPotSearch();
})()`;
export const QUERIES = ["", "creeper", "bow", "desert", "trail ruins", "gravel", "trial", "brick", "clay", "warden", "zzz"];
