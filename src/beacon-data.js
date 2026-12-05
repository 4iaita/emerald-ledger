/* ---------- Beacon: what the tab knows ----------
 * From the games' own files (Java 26.3's from misode/mcmeta 26.3-data: the tags block/beacon_base_blocks and item/beacon_payment_items,
 * the recipe beacon; Bedrock's from Mojang/bedrock-samples: recipes/beacon.json) and the Minecraft Wiki (Beacon, Tinted Glass, Nether
 * Star): tiers, ranges, durations, the powers, the beam and its colors. The textures are the pack's (art/beacon, beacon_beam, the
 * mineral blocks and stained glass). The colors stained glass gives the beam are the dyes' (the Dye page's, DyeColor's in Java's code).
 */

// The pyramid's layers, top first: each a square this many blocks across. A tier is that many layers.
const BEACON_LAYERS = [3, 5, 7, 9];
const beaconBlocks = tier => BEACON_LAYERS.slice(0, tier).reduce((n, w) => n + w * w, 0);

// The base blocks (the tag beacon_base_blocks, the same in both editions), each with the item it's made of (9 a block) and that
// item's place in the payment tag. In the game's order, cheapest first here.
const BEACON_BASES = [
  { k: "iron", n: "Block of Iron", tex: "iron_block", item: "iron_ingot", itemN: "Iron Ingot" },
  { k: "gold", n: "Block of Gold", tex: "gold_block", item: "gold_ingot", itemN: "Gold Ingot" },
  { k: "emerald", n: "Block of Emerald", tex: "emerald_block", item: "emerald", itemN: "Emerald" },
  { k: "diamond", n: "Block of Diamond", tex: "diamond_block", item: "diamond", itemN: "Diamond" },
  { k: "netherite", n: "Block of Netherite", tex: "netherite_block", item: "netherite_ingot", itemN: "Netherite Ingot" },
];
const beaconBase = k => BEACON_BASES.find(b => b.k === k) || BEACON_BASES[0];

// Range: how far the effects reach out from the beacon, each way (not counting its own block). Java's is 10 + 10 a tier; in Bedrock
// it reaches a block further north and west than south and east. Up, it reaches the range plus the world's height.
const beaconRange = (tier, edition) => (edition === "bedrock" ? { near: 10 + 10 * tier, far: 11 + 10 * tier } : { near: 10 + 10 * tier, far: 10 + 10 * tier });
// How long an effect lasts each time it's given (it's given again every 4 seconds): Java 9 + 2 a tier, Bedrock a second less.
const beaconSeconds = (tier, edition) => 9 + 2 * tier - (edition === "bedrock" ? 1 : 0);

// The powers. tier: the pyramid it needs. Primary at level I; at tier 4 the secondary is Regeneration I or the primary at II.
const BEACON_POWERS = [
  { k: "speed", n: "Speed", tier: 1, fx: "Speed", say: "Walk, run and swim 20% faster a level." },
  { k: "haste", n: "Haste", tier: 1, fx: "Haste", say: "Mine 20% faster a level, and swing faster too." },
  { k: "resistance", n: "Resistance", tier: 2, fx: "Resistance", say: "Take 20% less damage a level." },
  { k: "jump_boost", n: "Jump Boost", tier: 2, fx: "Jump Boost", say: "Jump higher, and take less damage from falls." },
  { k: "strength", n: "Strength", tier: 3, fx: "Strength", say: "Melee hits do 3 more damage a level." },
];
const BEACON_REGEN = { k: "regeneration", n: "Regeneration", tier: 4, fx: "Regeneration", say: "Heal half a heart every 2.5 seconds." };
const beaconPower = k => BEACON_POWERS.find(p => p.k === k) || (k === "regeneration" ? BEACON_REGEN : null);

// The payment items (the tag beacon_payment_items, the same in both editions): one is used up each time the powers are set.
const BEACON_PAYMENTS = ["netherite_ingot", "emerald", "diamond", "gold_ingot", "iron_ingot"];
const BEACON_PAYMENT_N = { netherite_ingot: "Netherite Ingot", emerald: "Emerald", diamond: "Diamond", gold_ingot: "Gold Ingot", iron_ingot: "Iron Ingot" };

// The glass that can go in the beam: plain glass (no color), the 16 stained glasses (their dye's color, as the game mixes it), and
// tinted glass, which stops it. tex: the pack's texture in art/.
const BEACON_GLASS = [
  { k: "glass", n: "Glass", tex: "glass" },
  { k: "white", n: "White Stained Glass", tex: "glass_white", rgb: 0xf9fffe },
  { k: "light_gray", n: "Light Gray Stained Glass", tex: "glass_silver", rgb: 0x9d9d97 },
  { k: "gray", n: "Gray Stained Glass", tex: "glass_gray", rgb: 0x474f52 },
  { k: "black", n: "Black Stained Glass", tex: "glass_black", rgb: 0x1d1d21 },
  { k: "brown", n: "Brown Stained Glass", tex: "glass_brown", rgb: 0x835432 },
  { k: "red", n: "Red Stained Glass", tex: "glass_red", rgb: 0xb02e26 },
  { k: "orange", n: "Orange Stained Glass", tex: "glass_orange", rgb: 0xf9801d },
  { k: "yellow", n: "Yellow Stained Glass", tex: "glass_yellow", rgb: 0xfed83d },
  { k: "lime", n: "Lime Stained Glass", tex: "glass_lime", rgb: 0x80c71f },
  { k: "green", n: "Green Stained Glass", tex: "glass_green", rgb: 0x5e7c16 },
  { k: "cyan", n: "Cyan Stained Glass", tex: "glass_cyan", rgb: 0x169c9c },
  { k: "light_blue", n: "Light Blue Stained Glass", tex: "glass_light_blue", rgb: 0x3ab3da },
  { k: "blue", n: "Blue Stained Glass", tex: "glass_blue", rgb: 0x3c44aa },
  { k: "purple", n: "Purple Stained Glass", tex: "glass_purple", rgb: 0x8932b8 },
  { k: "magenta", n: "Magenta Stained Glass", tex: "magenta_glass", rgb: 0xc74ebd },
  { k: "pink", n: "Pink Stained Glass", tex: "glass_pink", rgb: 0xf38baa },
  { k: "tinted", n: "Tinted Glass", tex: "tinted_glass", stops: true },
];
const beaconGlass = k => BEACON_GLASS.find(g => g.k === k);
const BEAM_WHITE = 0xffffff;
// The beam's color going up through a stack of glass (bottom first): white until the first stained glass, which gives its own color;
// each one after that averages its color with the beam's so far, channel by channel. Plain glass changes nothing; tinted glass stops
// the beam (null from there up). Each block's beam, as [color, glass].
function beamColors(stack) {
  let color = BEAM_WHITE, colored = false;
  return stack.map(k => {
    const g = beaconGlass(k);
    if (color === null || g.stops) return [(color = null), g];
    if (g.rgb !== undefined) {
      color = colored ? [16, 8, 0].reduce((c, s) => c | (((color >> s & 255) + (g.rgb >> s & 255)) >> 1) << s, 0) : g.rgb;
      colored = true;
    }
    return [color, g];
  });
}
const beamHex = c => `#${c.toString(16).padStart(6, "0")}`;

// Blocks of text for prose() (src/ui.js): a string under about 25 words, or { lead, keys, points }; {item} is an item with its icon,
// [[mob]] a mob. { java, bedrock } where the editions differ (bcnText picks one; "" leaves the row out).
const BEACON_FACTS = {
  recipe: { lead: "Made on a {crafting_table}.", keys: [["5", "glass"], ["1", "nether star"], ["3", "obsidian"]],
    points: ["{glass|Glass} across the top and down the sides.", "The {nether_star} in the middle.", "{obsidian|Obsidian} along the bottom."] },
  star: {
    java: { lead: "The {nether_star} is the [[wither]]’s drop, one each.", points: ["It’s safe from explosions.", "{cactus|Cactus}, fire, lava and the void destroy it.", "Dropped by the wither, it lasts 10 minutes on the ground."] },
    bedrock: { lead: "The {nether_star} is the [[wither]]’s drop, one each.", points: ["It’s safe from explosions.", "{cactus|Cactus}, fire, lava and the void destroy it.", "Dropped, it never despawns."] },
  },
  base: { lead: "Any mix of {iron_block|iron}, {gold_block|gold}, {emerald_block|emerald}, {diamond_block|diamond} and {netherite_block|netherite} blocks works, in any layout.",
    points: ["Every layer must be full.", "Which blocks they are changes nothing but the look."] },
  share: { lead: "Several beacons can share one pyramid.", points: ["They stand side by side on a wider top layer, each counting it as theirs.", "A shared pyramid needn’t be symmetrical."] },
  sky: { lead: "The beam needs a clear way up to the sky.", points: ["Any fully opaque block over it switches the beacon off.", "{bedrock|Bedrock} doesn’t, so it works under the Nether’s roof.",
    "{glass|Glass}, panes, water and lava let it through."] },
  tinted: "{tinted_glass|Tinted glass} stops the beam, though it looks see-through: the beacon goes off.",
  panes: "Stained glass panes color the beam as their glass does.",
  mixing: { lead: "The first stained glass over the beacon gives the beam its color.", points: ["Every one after averages its color with the beam’s so far.",
    "So the higher a glass is, the more it counts: the top one is half the color."] },
  beaconsTint: { java: "A beacon in another beacon’s beam colors it as white stained glass does.", bedrock: "" },
  height: { java: "The beam goes 2,048 blocks up and can be seen from up to 512 blocks away.", bedrock: "The beam goes 2,048 blocks up and can be seen from as far as any loaded chunk, up to 2,048 blocks away." },
  pay: { lead: "One payment item is used up each time the powers are set (pressing Done).", points: ["Which one makes no difference.",
    "A pyramid that’s broken and mended gets its powers back without paying again."] },
  reapply: ["Every 4 seconds the effects are given again to every player in range.", "So they last a little after leaving it."],
  players: "Only players get the effects: not tamed animals or other mobs.",
  light: "A beacon gives light level 15 and melts {snow} and {ice} near it, beam or not.",
  pistons: "Pistons can’t move a beacon. It drops itself when mined with anything, by hand too, and when blown up.",
  update: { java: "The beam changes color a little after the glass does: a tick for every 10 blocks up to the top glass.", bedrock: "The beam and the effects are checked every 4 seconds." },
  advance: "Bring Home the Beacon (build one and stand by it) and Beaconator (the same on a full 4-layer pyramid).",
  // The Pyramid section's lead, and the range's fact row (the Overview's).
  layers: { lead: "The beacon stands on the middle of the top layer.", points: ["Each layer under it is a block wider every way.",
    "A block takes 9 ingots, emeralds or diamonds to make."] },
  range: "A box round the beacon, reaching that far out each way and down, and up to the top of the world.",
};
