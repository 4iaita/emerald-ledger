// The Fireworks tab's views for the design tools (redesign step 4, Fireworks): a set of rockets, each section and both editions. Each
// view is set straight on `fw` and drawn by the tab's own render functions.
const st = (colors, o = {}) => ({ colors, fades: [], shape: "small_ball", trail: false, twinkle: false, ...o });
const SEVERAL = [st(["red", "blue"], { shape: "large_ball", fades: ["white"], trail: true }), st(["yellow"], { shape: "star", twinkle: true }),
  st(["yellow"], { shape: "star", twinkle: true }), st(["lime", "lime"], { shape: "creeper", fades: ["green", "black"], trail: true, twinkle: true })];
export const ROCKETS = {
  none: { stars: [], flight: 1 },
  one: { stars: [st(["red"])], flight: 1 },
  undyed: { stars: [st(["orange"]), st([])], flight: 2, pick: 1 },
  burst: { stars: [st(["pink", "purple"], { shape: "burst", fades: ["magenta"] })], flight: 3 },
  several1: { stars: SEVERAL, flight: 1 },
  several2: { stars: SEVERAL, flight: 2, pick: 3 },
  several3: { stars: SEVERAL, flight: 3, pick: 2 },
  maxdyes: { stars: [st(["white", "light gray", "gray", "black", "brown", "red", "orange", "yellow"], { fades: ["lime", "green", "cyan", "light blue", "blue", "purple", "magenta", "pink"] }),
    st(["cyan", "blue", "purple", "magenta", "pink"], { shape: "creeper", trail: true, twinkle: true })], flight: 1 },
  maxstars1: { stars: Array.from({ length: 7 }, (_, i) => st([["red", "blue", "green", "yellow", "white", "black", "pink"][i]])), flight: 1, pick: 6 },
  maxstars3: { stars: Array.from({ length: 5 }, () => st(["cyan"], { shape: "burst" })), flight: 3 },
};
export const SECTIONS = ["about", "craft", "uses"];
// JS (run in the page) that sets a rocket: name a key of ROCKETS.
export const setRocket = (r, section) => `(() => {
  const r = ${JSON.stringify(ROCKETS[r])};
  Object.assign(fw, { stars: r.stars.map(s => JSON.parse(JSON.stringify(s))), flight: r.flight, pick: r.pick || 0, section: ${JSON.stringify(section)}, query: "" });
  renderFireworkRocket(); renderFireworkPicker(); renderFireworkResult(); renderFireworkSearch();
})()`;
export const QUERIES = ["", "creeper", "trail", "twinkle", "feather", "skull", "lime", "fade", "small ball explosion", "zzz"];
