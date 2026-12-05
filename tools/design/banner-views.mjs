// The Banners tab's views for the design tools (redesign step 4, Banners): a set of designs, each section, the Banner and Shield
// views and both editions. Each view is set straight on `bnr` and drawn by the tab's own render functions (not the stage).
export const DESIGNS = {
  plain: { base: "white", layers: [] },
  one: { base: "red", layers: [["stripe_bottom", "black"]] },
  mixed: { base: "light blue", layers: [["bricks", "orange"], ["creeper", "black"], ["border", "yellow"]] },
  items: { base: "black", layers: [["globe", "lime"], ["flow", "cyan"], ["guster", "white"], ["piglin", "pink"], ["mojang", "red"], ["skull", "gray"]] },
  full: { base: "green", layers: [["half_horizontal", "purple"], ["circle", "yellow"], ["curly_border", "brown"], ["flower", "magenta"], ["small_stripes", "light gray"], ["diagonal_left", "blue"]] },
  halves: { base: "gray", layers: [["diagonal_up_right", "white"], ["square_top_left", "red"]] },
  ominous: "ominous",
};
export const SECTIONS = ["about", "loom", "items", "uses"];
export const VIEWS = ["banner", "shield"];
// JS (run in the page) that sets a design: name a key of DESIGNS.
export const setDesign = (d, view, section) => `(() => {
  const d = ${JSON.stringify(DESIGNS[d])};
  if (d === "ominous") Object.assign(bnr, { base: "white", layers: OMINOUS_LAYERS.map(l => [...l]), ominous: true });
  else Object.assign(bnr, { base: d.base, layers: d.layers.map(l => [...l]), ominous: false });
  Object.assign(bnr, { view: ${JSON.stringify(view)}, section: ${JSON.stringify(section)}, ink: "red" });
  renderBannerLayers(); renderBannerPicker(); renderBannerResult();
})()`;
