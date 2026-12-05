// The Beacon tab's views for the design tools (redesign step 4, Beacon): every tier, primary and secondary power, a set of glass
// stacks and layer mixes, each section and both editions. Each view is set straight on `bcn` and drawn by the tab's own render
// functions, without the stage (its drawing is the stage's own and slow).
export const TIERS = [1, 2, 3, 4];
export const PRIMARIES = [null, "speed", "haste", "resistance", "jump_boost", "strength"];
export const SECONDARIES = [null, "regeneration", "two"];
export const STACKS = {
  none: [],
  one: ["red"],
  plain: ["glass"],
  mixed: ["glass", "red", "blue", "glass", "yellow"],
  tinted: ["red", "tinted", "blue"],
  full: ["white", "light_gray", "gray", "black", "brown", "orange", "lime", "magenta"],
};
export const LAYERS = {
  iron: ["iron", "iron", "iron", "iron"],
  mix: ["netherite", "diamond", "emerald", "gold"],
};
export const SECTIONS = ["about", "pyramid", "powers", "beam", "uses"];
export const QUERIES = ["", "haste", "diamond", "red", "glass", "tinted", "regen", "faster", "zzz"];
// JS (run in the page) that sets a plan and draws everything but the stage.
export const setBeacon = (v, section) => `(() => {
  Object.assign(bcn, ${JSON.stringify(v)}, { section: ${JSON.stringify(section)}, query: "" });
  bcn.layers = [...bcn.layers]; bcn.stack = [...bcn.stack];
  renderBeaconBars(); renderBeaconPicker(); renderBeaconResult(); renderBeaconSearch();
})()`;
export const plan = (tier, primary, secondary, stack, layers = "iron") => ({ tier, primary, secondary, stack: STACKS[stack], layers: LAYERS[layers] });
