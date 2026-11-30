/* ---------- Structures tab: what's in each dimension ----------
 * Loot comes from src/structure-loot.js (tools/structure-loot.py works it out from Java 26.3's and Bedrock 1.26.60's loot tables);
 * which containers a structure has, and in which rooms, from Java's structure pieces (misode/mcmeta 26.3-data: structure/*.nbt, walked from
 * each structure's start pool through its template pools); where it generates from Java's worldgen (structure, structure_set and the
 * has_structure biome tags); its mobs from Java's trial_spawner and structure spawn_overrides; trades from Java's villager_trade and
 * Bedrock's trading files. What neither edition's files say is from the Minecraft Wiki.
 */

const STRUCTURE_DIMS = [
  { k: "overworld", n: "Overworld", icon: "ui:grass" },
  { k: "nether", n: "The Nether", icon: "st:netherrack" },
  { k: "end", n: "The End", icon: "st:end_stone" },
];

// Which background each dimension and structure (or kind of one) stands on: a scene of the Mobs tab's (BACKDROPS in
// src/backdrop.js). plug(...) marks one that hasn't a scene of its own yet and borrows another; giving it its own scene is
// adding that scene to BACKDROPS and changing its line here to the scene's name. Only the ruined portal's nether kind is on one.
const plug = biome => ({ biome, plug: true });
const STRUCTURE_SCENES = {
  overworld: "plains", nether: "nether", end: "end",
  trial_chambers: "trial_chamber",
  fortress: "nether_fortress",
  bastion_remnant: "bastion_remnant",
  end_city: "end_city",
  ancient_city: "deep_dark",
  stronghold: "stronghold",
  mineshaft: "mineshaft",
  woodland_mansion: "mansion",
  ocean_monument: "ocean_monument",
  pillager_outpost: "pillager_outpost",
  // A village: each kind on a scene of its own (the plains kind on the Mobs tab's plains village, village_plains).
  "village/desert": "village_desert",
  "village/savanna": "village_savanna",
  "village/taiga": "village_taiga",
  "village/snowy": "village_snowy",
  village: "village_plains",
  // A shipwreck: each kind on a scene of its own, an overturned wreck underwater and one run aground on a beach.
  "shipwreck/ocean": "shipwreck_ocean",
  shipwreck: "shipwreck_ocean",
  "shipwreck/beached": "shipwreck_beached",
  // The ocean ruins: each kind on a scene of its own, a big ruin underwater (the warm kind's is the structure's too).
  "ocean_ruins/warm": "ocean_ruin_warm",
  ocean_ruins: "ocean_ruin_warm",
  "ocean_ruins/cold": "ocean_ruin_cold",
  // The trail ruins: its tower half dug out, a pit beside it.
  trail_ruins: "trail_ruins",
  // The desert pyramid: its front close up, its doorway behind the mob.
  desert_pyramid: "desert_pyramid",
  // The jungle pyramid: its front close up, its doorway behind the mob.
  jungle_pyramid: "jungle_pyramid",
  // The swamp hut: the swamp's scene (named swamp_hut for it), its hut on stilts over a pool.
  swamp_hut: "swamp_hut",
  // The igloo: the snowy plains' scene (named igloo for it), a small igloo on its left.
  igloo: "igloo",
  // The ruined portal: a giant one close up, the mob in its frame (the user's pick of two), for every Overworld kind; the nether kind on
  // the nether's scene, a plug.
  ruined_portal: "ruined_portal",
  "ruined_portal/nether": plug("nether"),
  // The buried treasure: a pit dug in a beach down to its chest, left of the mob (the user's pick of three depths).
  buried_treasure: "buried_treasure",
  // The nether fossil: a soul sand valley, fossil_11's ribcage behind the mob (the user's pick of three).
  nether_fossil: "nether_fossil",
  // The abandoned camp: a taiga camp's tent and cold campfire on the left (the user's pick of three).
  abandoned_camp: "abandoned_camp",
  // The dungeon: its room broken into from a cave, on the left (the user's pick of three).
  dungeon: "dungeon",
};
const sceneOf = k => { const s = STRUCTURE_SCENES[k]; return s ? (typeof s === "string" ? s : s.biome) : null; };

// The containers' blocks, as icons.
const ST_BLOCKS = {
  chest: "ui:logo", barrel: "st:barrel", vault: "st:vault", ominous_vault: "st:vault", dispenser: "st:dispenser", pot: "ui:pot",
  spawner: "st:trial_spawner", ominous_spawner: "st:trial_spawner",
  chest_minecart: "st:chest_minecart", rail: "st:rail",
  gold_block: "st:gold_block", wet_sponge: "st:wet_sponge", prismarine_bricks: "st:prismarine_bricks", elder_guardian: "mob:elder_guardian",
  suspicious_sand: "st:suspicious_sand", suspicious_gravel: "st:suspicious_gravel",
  bone_block: "st:bone_block", oxidized_copper_chest: "st:oxidized_copper_chest", item_frame: "st:item_frame", dragon_head: "st:dragon_head", diamond_block: "st:diamond_block", brewing_stand: "st:brewing_stand", furnace: "st:furnace",
};

/* Each structure: its containers (loot), its mobs, and where it is.
 *   loot: { k, n, block, where, table } or pick: [[table, weight], ...] when one of several tables is rolled (a spawner's key or
 *     its food); table can be { java, bedrock } where the editions' paths differ. rows: what's always in it, as a table's rows
 *     ([id, kind, least, most, chance]), for what's placed with the structure and not rolled (the end ship's elytra); note: the line
 *     under its list, if not the chance's; ed: only in that edition (the village's fisher cottage chest, Java's alone).
 *   lootFacts: [label, text] under the containers: what else can be had there (blocks of gold).
 *   mobs: { mob (MOBS' key), variant (MOB_VARIANTS' key, picked when it's opened in the Mobs tab), how, chance (how many of these structures have it, or how many it has), ed (only in that edition), near
 *     (it spawns there only as in the biome round it, not because of the structure: listed apart, under its own label) }.
 *   kinds: a structure made as one of several kinds (the bastion's four), each { k, n, icon, say } with its own loot, lootFacts, mobs
 *     and mobFacts where they differ: picked in the Structures section's dropdown, and laid over the structure's own. A kind with dim
 *     is in that dimension (the ruined portal's nether kind): the structure is listed there too, with only that dimension's kinds.
 *   where: facts for the Where it is section; both(java, bedrock) where the editions differ.
 */
// The village's kinds share their mob rows and where-it-is facts, with each kind's own numbers (tools/structure-pieces.py --village).
//   v: villagers [mean, 5%, 95%], babies and nitwits (means), cats [mean, 5%, 95%], golem (the share with one), pens: [mob, mean, share]
//   of the animals placed in its pens and stables, zombies [mean, 5%, 95%] in an abandoned one.
function villageMobs(v) {
  const n = x => (x < 0.95 ? `${Math.round(x * 10) / 10}` : `${Math.round(x)}`);
  return [
    { mob: "villager", how: both(`Placed as it’s made, about ${n(v.villagers[0])} (${v.villagers[1]} to ${v.villagers[2]} in 9 villages in 10): round the meeting point and in the houses. They have no job until each claims a free job site block; nitwits (about ${n(v.nitwits)} a village) never take one.`,
      `Placed as it’s made, about ${n(v.villagers[0])} (${v.villagers[1]} to ${v.villagers[2]} in 9 villages in 10): round the meeting point and in the houses. 1 in 20 is a baby; of the adults 1 in 10 is a nitwit, who never takes a job, and the rest have none until each claims a free job site block.`),
      chance: `About ${n(v.villagers[0])}` },
    { mob: "villager", baby: true, how: both(`Placed as it’s made, about ${n(v.babies)} a village${v.babyNote || ""}. It grows up in 20 minutes.`, "1 in 20 of the villagers placed as it’s made. It grows up in 20 minutes."),
      chance: both(`About ${n(v.babies)}`, "1 in 20") },
    { mob: "iron_golem", how: `${v.golem >= 0.995 ? "One, placed by the meeting point as it’s made, in every village" : v.golemNote}. It never despawns. More come as the villagers call them (see below).`,
      chance: v.golem >= 0.995 ? "Every one" : `${Math.round(v.golem * 100)}%` },
    { mob: "cat", how: both(`Placed as it’s made, about ${n(v.cats[0])} (${v.cats[1]} to ${v.cats[2]}), round the meeting point and in some houses: they never despawn. More come where 5 beds are claimed (see below).`,
      `Placed as it’s made, about ${n(v.cats[0])} (${v.cats[1]} to ${v.cats[2]}), round the meeting point and in some houses: they never despawn. More come, one for every 4 claimed beds (see below).`),
      chance: `About ${n(v.cats[0])}` },
    ...(v.camel ? [{ mob: "camel", how: "One, placed as it’s made, tied up by the meeting point. It never despawns.", chance: "Every one" }] : []),
    ...v.pens.map(([mob, mean, share]) => ({ mob, how: `Placed as it’s made, in its animal pens and stables, ${mob === "horse" ? "1 or 2" : "2"} at a time: about ${n(mean / share)} in a village that has any.`, chance: `${Math.round(share * 100)}%` })),
    { mob: "zombie_villager", how: both(`Only in an abandoned village (2 in 100), in its villagers’ place: about ${n(v.zombies[0])} (${v.zombies[1]} to ${v.zombies[2]}), and no iron golem. They never despawn, and burn by day.`,
      `Only in an abandoned village (2 in 100), in its villagers’ place: about ${n(v.zombies[0])} (${v.zombies[1]} to ${v.zombies[2]}), and no iron golem. They never despawn; by day they look for shade, as they burn in the sun.`), chance: "2%" },
  ];
}
// How to find one of a kind: the cartographers that sell its map (Java's villager_trade/cartographer/2 and Bedrock's economy trades: by the
// cartographer's own kind).
const villageFind = (kind, sellers) => `A ${kind} Village Map leads to the nearest ${kind.toLowerCase()} village: apprentice cartographers of the ${sellers} kinds can sell one, for 8 emeralds and a compass, up to 12 times before restocking (each offers 2 of the 8 trades of its level). No chest or camp map leads to one. Otherwise look over the biome for paths, farms and roofs, and at night for torches.`;
const VILLAGE_WHERE = {
  often: both("The Overworld is split into regions of 34 by 34 chunks (544 blocks square), each with one try at a village in its first 26 by 26 chunks, so two are at least 8 chunks apart. Its kind is that of the biome at its middle, and the try fails where that’s no village biome. 2 in 100 are abandoned. A pillager outpost is never within 10 chunks (160 blocks) of a spot where a village could start.",
    "They’re spread over the village biomes, close to one another where the biome is wide. 2 in 100 are abandoned. A pillager outpost can stand near one, even in it."),
  danger: both("Raids: walk in with Bad Omen and a raid starts. Zombie sieges: now and then at midnight up to 20 zombies spawn in the village while you’re there. Zombies at night break its wooden doors on Hard and turn villagers into zombie villagers (half of them on Normal, all on Hard). Hit a villager and its iron golem turns on you. Lightning turns a villager into a witch. Pillager patrols come by. An abandoned village is full of zombie villagers, and has no golem.",
    "Raids: walk in with Bad Omen and a raid starts. Zombies at night break its wooden doors on Hard and turn villagers into zombie villagers (half of them on Normal, all on Hard). Hit a villager and its iron golem turns on you. Lightning turns a villager into a witch. Pillager patrols come by. An abandoned village is full of zombie villagers, and has no golem."),
};
const villageWhere = (o, about) => ({
  biomes: o.biomes,
  height: `On the surface, wherever the ground is: its streets and farms follow the ground, its houses stand level on foundations, the land round them smoothed in. About ${o.across} blocks across (at most 161: 80 each way from its middle), round a meeting point with its bell.`,
  often: VILLAGE_WHERE.often, find: o.find, danger: VILLAGE_WHERE.danger, about,
});
// The farms' crops: each wheat block of a farm becomes another crop by the kind's farm processor (farm_<kind>: carrots 3 in 10, else
// potatoes 2 in 10...), so a farm is a mix. As shares of the blocks; Bedrock's crops grow full grown, Java's are planted (the wiki).
const villageCrops = crops => both(`Its farms are of ${crops}, each block picked on its own, so a farm is a mix; and composters beside them. The crops are planted, not grown.`,
  `Its farms are of ${crops}, each block picked on its own, so a farm is a mix; and composters beside them. The crops are fully grown.`);
// An abandoned one of each kind: 2 in 100 of its start pool's meeting points are under village/<kind>/zombie (plains 4 of 204, desert 5
// of 250, savanna 9 of 459, snowy 6 of 306, taiga 2 of 100), its pieces through zombie_<kind>'s rules; its figures from --village's
// abandoned builds.
const villageAbandoned = (kind, o) => `Any kind can be abandoned: 2 in 100 ${kind} villages are. The same houses and chests, but ${o.look}, with about ${o.webs} cobwebs; about ${o.zombies} zombie villagers in the villagers’ place, no iron golem, and about ${o.cats} cats still.${o.more ? ` ${o.more}` : ""}`;

// The ruined portal's kinds share its chest, its gold and its frame; each has its own biomes, height and blocks. Figures from
// tools/structure-pieces.py --ruined-portal (the frames: 20000 of the standard kind, with Java's 15% crying obsidian and Bedrock's 20%).
const RP_LOOT_FACTS = [
  ["The frame", both("Never whole. A small one (19 in 20) lacks 1 to 6 of the 10 obsidian a frame needs (its corners aren’t), and each obsidian in it is crying 15% of the time, which won’t do in a frame and must be swapped: about 4 to finish one (2 to 7 in 9 portals in 10). A giant one (1 in 20), its frame 8 by 10, lacks about 13 (9 to 17). In 1 small portal in 10 the frame has fallen and lies flat on the ground: build it again.",
    "Never whole. A small one (19 in 20) lacks 1 to 6 of the 10 obsidian a frame needs (its corners aren’t), and each obsidian in it is crying 1 time in 5, which won’t do in a frame and must be swapped: about 4 or 5 to finish one (2 to 7 in 9 portals in 10). A giant one (1 in 20), its frame 8 by 10, lacks about 14 (10 to 18). In 1 small portal in 10 the frame has fallen and lies flat on the ground: build it again.")],
  ["Obsidian to hand", both("About 12 obsidian lie about it (8 to 17 in 9 portals in 10), in its frame and fallen beside it, and about 2 crying obsidian: mining either takes a diamond pickaxe. The chest has 1 or 2 more 46% of the time. Without a diamond pickaxe, make it where it stands: pour water over still lava (its own pool, in 2 portals in 3) in the frame’s shape.",
    "About 11 obsidian lie about it (7 to 18 in 9 portals in 10), in its frame and fallen beside it, and about 3 crying obsidian: mining either takes a diamond pickaxe. The chest has 1 or 2 more 46% of the time. Without a diamond pickaxe, make it where it stands: pour water over still lava (its own pool, in 2 portals in 3) in the frame’s shape.")],
  ["Lighting it", "Once the frame is whole, light it inside: the chest has a flint and steel 46% of the time and a fire charge 46%, and its flint and iron nuggets (9 make an ingot) craft one. Its lava sets the frame alight too, with a block of something that burns beside it."],
];
const RP_SIZE = " A small portal is 5 to 14 blocks across and 7 to 12 high; 1 in 20 is a giant one, 11 to 16 across and 16 or 17 high. Netherrack spreads over the ground round it, thinning outward, and down in columns under it.";
const RP_ABOUT = both("An early portal to the Nether: a few obsidian short, and the chest often lights it. The chest’s golden apple (20.5%) and, rarely, an enchanted golden apple (1.5%); enchanted golden gear, each piece 20.5% (gold armor keeps piglins from attacking); gold to barter with piglins, a clock, a bell; a lodestone in 2 chests in 3. Blocks of gold in 4 portals in 5. Its crying obsidian makes respawn anchors.",
  "An early portal to the Nether: a few obsidian short, and the chest often lights it. The chest’s golden apple (20.5%) and, rarely, an enchanted golden apple (1.5%); enchanted golden gear, each piece 20.5% (gold armor keeps piglins from attacking); gold to barter with piglins, a clock, a bell; a lodestone in 2 chests in 3. Blocks of gold in 4 portals in 5. Its crying obsidian makes respawn anchors.");
const RP_DANGER = "Its lava, in 2 portals in 3, often under or beside the netherrack: keep a water bucket. Magma blocks burn to stand on, unless you sneak. A buried one lies among caves, in the dark.";
const RP_OFTEN = "The Overworld and the Nether are each split into regions of 40 by 40 chunks (640 blocks square), each with one try at a ruined portal in its first 25 by 25 chunks, so two are at least 15 chunks apart. The try takes whichever of the seven kinds has the biome at the spot (they’re tried in a random order), and fails only in the deep dark. So there’s about one every 640 blocks, nearly everywhere.";
const RP_FIND = " No map, trade or chest leads to one, in either edition.";
// The abandoned camps' biomes: Java's has_structure/abandoned_camp_* (one each), the same 18 as Bedrock's has_structure_abandoned_camp.
const ABANDONED_CAMP_BIOMES = ["forest", "birch_forest", "old_growth_birch_forest", "flower_forest", "dappled_forest", "windswept_forest", "taiga", "snowy_taiga",
  "old_growth_pine_taiga", "old_growth_spruce_taiga", "sparse_jungle", "bamboo_jungle", "cherry_grove", "meadow", "pale_garden", "savanna", "swamp", "wooded_badlands"];

function rpKind(k, n, icon, o) {
  return {
    k, n, icon, ...(o.dim ? { dim: o.dim } : {}), say: o.say,
    lootFacts: [...RP_LOOT_FACTS, ["Its blocks", o.blocks]],
    biomeMobs: { java: o.biomes, bedrock: o.biomes, ...(o.water ? { water: true } : {}) },
    where: { biomes: o.where, height: o.height + RP_SIZE, often: RP_OFTEN, find: o.find + RP_FIND, danger: o.danger || RP_DANGER, about: o.about || RP_ABOUT },
  };
}

// The shipwreck's kinds share their chests and much of their facts. Its chests: the chance a wreck of the kind has each (the share of its
// templates with that data marker, tools/structure-pieces.py --shipwreck).
const SHIPWRECK_CHESTS = c => [
  { k: "map", n: "Map chest", block: "chest", table: { java: "chests/shipwreck_map", bedrock: "chests/shipwreck" },
    where: `In the stern, on its lower deck: in every wreck that has its stern${c.upside ? ", and in the upside-down bows" : ""}, so ${Math.round(c.map * 100)}% of them. It always holds a buried treasure map.` },
  { k: "supply", n: "Supply chest", block: "chest", table: { java: "chests/shipwreck_supply", bedrock: "chests/shipwrecksupply" },
    where: `In the bow: in every wreck that has its bow, so ${Math.round(c.supply * 100)}% of them. Food, coal, paper and gunpowder for the voyage, and now and then enchanted leather armor.` },
  { k: "treasure", n: "Treasure chest", block: "chest", table: { java: "chests/shipwreck_treasure", bedrock: "chests/shipwrecktreasure" },
    where: `In the stern, in the room up under its deck: in every wreck that has its stern, so ${Math.round(c.treasure * 100)}% of them. Iron, gold, emeralds, lapis and now and then a diamond.` },
];
// Java's has_structure/shipwreck: #is_ocean.
const SHIPWRECK_OCEANS = ["ocean", "deep_ocean", "cold_ocean", "deep_cold_ocean", "frozen_ocean", "deep_frozen_ocean", "lukewarm_ocean", "deep_lukewarm_ocean", "warm_ocean"];
// Its woods: the template's 8 palettes, a hull wood (logs, planks, stairs, trapdoors, doors) and a trim wood (more planks, slabs, fences and
// stairs). Bedrock's acacia and stripped logs are the Minecraft Wiki's.
const SHIPWRECK_WOOD = ["Its woods", both("Two woods a wreck, one of 8 pairs as likely each: a hull of oak, spruce, dark oak or jungle (its logs, most of its planks and stairs, its trapdoors and doors) and trim of another (more planks, its slabs and fences): oak with spruce or birch trim, spruce with oak, jungle or dark oak, dark oak with spruce or jungle, jungle with spruce. 3 wrecks in 4 have some spruce.",
  "Two woods a wreck: a hull of oak, spruce, dark oak or jungle (its logs, most of its planks and stairs, its trapdoors and doors) and trim of another (more planks, its slabs and fences): oak with spruce or birch trim, spruce with oak, jungle or dark oak, dark oak with spruce or jungle, jungle with spruce, and acacia trim too. Its logs can be stripped.")];
const SHIPWRECK_SIZE = "A wreck is 9 blocks wide and 9 high (21 with its mast), and 16 to 28 long: 28 whole, 22 to 24 a bow, 16 or 17 a stern.";
const SHIPWRECK_OFTEN = "The Overworld is split into regions of 24 by 24 chunks (384 blocks square), each with one try at a shipwreck in its first 20 by 20 chunks, so two are at least 4 chunks apart. Where that spot is ocean it’s an ocean wreck, where it’s a beach a beached one, and elsewhere there’s none: so over open ocean there’s about one every 384 blocks, and beaches have fewer.";
const SHIPWRECK_DROWNED = ["The drowned", `${MOB_INFO.drowned.hp} health; they hit for ${MOB_INFO.drowned.attack.replace(/\.$/, "")}. Some hold a trident (dropped 8.5% of the times you kill one), a fishing rod or a nautilus shell (always dropped). They come out onto land at night, and burn in the sun.`];

// The ocean ruins' kinds share their containers and much of their facts. Every figure is from tools/structure-pieces.py --ocean-ruin
// (20000 sites of each kind); the chests' and the brushed blocks' loot from each edition's own tables (the same in both).
//   o: sus (the block), table ({java, bedrock} archaeology table), each (how many a ruin: [small, big]), mean (a site)
const RUIN_CHESTS = [
  { k: "small", n: "Small ruin chest", block: "chest", table: "chests/underwater_ruin_small",
    where: "One in every small ruin, on or in its floor: so in every site of a small ruin alone (7 in 10), and in 9 in 10 of the big ones, round which stand 3 to 8 small ruins (about 5.5). About 2.2 a site." },
  { k: "big", n: "Big ruin chest", block: "chest", table: "chests/underwater_ruin_big",
    where: "One in every big ruin: 3 sites in 10 have one, with the small ruins’ chests round it. A big ruin’s chest gives fewer finds than a small one’s, but now and then an enchanted book or a golden apple." },
];
const ruinBrushed = o => ({ k: o.sus, n: o.sus === "suspicious_sand" ? "Suspicious sand" : "Suspicious gravel", block: o.sus, table: o.table, where: o.where,
  note: "Brushed, a block gives one find: the chance is that one block gives it. Mined or broken by water or falling, it gives nothing." });
// The structure set, ocean_ruins: spacing 20, separation 8, its two structures 1 to 1, each only in its own biomes.
const RUIN_OFTEN = "The Overworld is split into regions of 20 by 20 chunks (320 blocks square), each with one try at an ocean ruin in its first 12 by 12 chunks, so two are at least 8 chunks apart. Where that spot is a warm ocean it’s a warm ruin, where it’s another ocean a cold one: so over the sea there’s about one every 320 blocks. 3 in 10 are a big ruin, and 9 in 10 of those have a cluster of small ones round them; the rest are one small ruin.";
const RUIN_SIZE = "A small ruin is at most 6 by 7 blocks and 7 high; a big one 16 by 16 and up to 16 high (a chunk across), with 3 to 8 small ones close round it in 9 big ones in 10.";
const RUIN_FIND = "Feed a dolphin raw cod or salmon and follow it: it leads to the nearest shipwreck or ocean ruin. Otherwise swim or sail over the sea and look down for stone or sandstone walls on the floor. A Night Vision potion helps.";
const RUIN_DROWNED = n => ({ mob: "drowned", how: `Placed as it’s made, at its pieces’ drowned markers: about ${n.site} a site, ${n.small} at a small ruin alone and ${n.big} at a big one with its cluster. They never despawn, and they’re there by day too.`, chance: `About ${n.site}` });
const RUIN_NAUTILUS = { mob: "zombie_nautilus", ed: "java", how: "Now and then one of the drowned placed with it holds a trident and rides one. It never despawns either.", chance: "Rare" };
const RUIN_MOB_FACTS = [
  ["Its drowned", "They’re the ruin’s own: placed with it, persistent, and not the ocean’s, so they’re there in daylight too. More drowned spawn round it in the dark as anywhere in the ocean."],
  SHIPWRECK_DROWNED,
  ["Dolphins", "Fed raw cod or salmon, a dolphin leads to the nearest shipwreck or ocean ruin."],
  ["The share", "For what spawns round it: of that biome’s spawns of the same kind, monsters with monsters, fish with fish, and so on."],
];
const RUIN_DANGER = "Drowned: its own are there by day as well as by night, and more come in the dark, some throwing tridents. Drowning: carry Water Breathing, a turtle shell or Respiration, or place a door and stand in it to breathe. Magma blocks in its floor burn you and pull you down in a bubble column. Guardians, if it lies by an ocean monument.";
const RUIN_WARM_OCEANS = ["warm_ocean", "lukewarm_ocean", "deep_lukewarm_ocean"];
const RUIN_COLD_OCEANS = ["ocean", "deep_ocean", "cold_ocean", "deep_cold_ocean", "frozen_ocean", "deep_frozen_ocean"];

// The trail ruins' suspicious gravel: one box for each table, as each piece's processor list makes them (trail_ruins_houses_archaeology:
// 6 common and then 3 rare a piece; _roads_ and _tower_top_: 2 common). Figures from tools/structure-pieces.py --trail-ruins (2000 ruins).
const trailBrushed = (k, n, table, where) => ({ k, n, block: "suspicious_gravel", table: { java: `archaeology/trail_ruins_${table}`, bedrock: `entities/trail_ruins_brushable_block_${table}` },
  where, note: "Brushed, a block gives one find: the chance is that one block gives it. Mined, or broken as it falls, it gives nothing." });
const TRAIL_BIOMES = ["taiga", "snowy_taiga", "old_growth_pine_taiga", "old_growth_spruce_taiga", "old_growth_birch_forest", "jungle"];

const CITY_SHIP = 0.533;
const CITY_CENTRE_2 = 1 / 3;
const STRUCTURES = [
  {
    k: "trial_chambers", n: "Trial Chambers", dim: "overworld", icon: "st:trial_spawner",
    say: "Tuff and copper halls deep underground, full of trial spawners that reward a beaten trial with keys for its vaults.",
    loot: [
      { k: "vault", n: "Vault", block: "vault", table: "chests/trial_chambers/reward",
        where: "In the reward spots about the chambers. A trial key opens it, once for each player, and it gives 2 to 5 stacks." },
      { k: "ominous_vault", n: "Ominous vault", block: "ominous_vault", table: "chests/trial_chambers/reward_ominous",
        where: "Beside the vaults. An ominous trial key opens it, once for each player." },
      { k: "reward_chest", n: "Reward chests", block: "chest", table: "chests/trial_chambers/reward",
        where: "A vault’s loot in a plain chest: one hidden in a room off an entrance corridor, and one at the dead end of a collapsed hallway." },
      { k: "spawner", n: "Trial spawner", block: "spawner", pick: [["spawners/trial_chamber/key", 1], ["spawners/trial_chamber/consumables", 1]],
        where: "What it gives each player once its mobs are beaten: a trial key, or else food or a potion. A key comes for every player." },
      { k: "ominous_spawner", n: "Ominous trial spawner", block: "ominous_spawner", pick: [["spawners/ominous/trial_chamber/key", 3], ["spawners/ominous/trial_chamber/consumables", 7]],
        where: "The same once it’s ominous: an ominous trial key for every player, or else food or a potion." },
      { k: "ominous_drops", n: "Ominous spawner’s drops", block: "ominous_spawner", table: "spawners/trial_chamber/items_to_drop_when_ominous",
        where: "What an ominous trial spawner drops on you or its mobs every 8 seconds while it fights. They shatter or fly; they aren’t kept." },
      { k: "supply", n: "Supply chests", block: "chest", table: "chests/trial_chambers/supply", where: "In the supply room." },
      { k: "entrance", n: "Entrance chests", block: "chest", table: "chests/trial_chambers/entrance", where: "Along the entrance corridors." },
      { k: "intersection", n: "Intersection chests", block: "chest", table: "chests/trial_chambers/intersection", where: "At a corridor’s end." },
      { k: "intersection_barrel", n: "Intersection barrels", block: "barrel", table: "chests/trial_chambers/intersection_barrel", where: "In the intersections." },
      { k: "corridor", n: "Corridor barrels", block: "barrel", table: "chests/trial_chambers/corridor", where: "Standing about the corridors: 2 in 45 of their decorations." },
      { k: "pot", n: "Decorated pots", block: "pot", table: "pots/trial_chambers/corridor",
        where: "Standing about the corridors, one find in each. 1 in 13 has a Flow, Guster or Scrape sherd on its back." },
      { k: "chamber_dispenser", n: "Chamber dispensers", block: "dispenser", table: "dispensers/trial_chambers/chamber", where: "In the chambers’ walls and floors, fired by a button or a plate." },
      { k: "arrow_dispenser", n: "Arrow traps", block: "dispenser", table: "dispensers/trial_chambers/corridor", where: "Dispensers on tripwires in the corridors." },
    ],
    mobs: [
      { mob: "breeze", how: "Its own trial spawner in the chambers: 2 breezes, 1 more for each player more.", chance: "Every one" },
      { mob: "zombie", how: "Melee trial spawners, one of three mobs picked for the whole structure.", chance: "1 in 3" },
      { mob: "husk", how: "Melee trial spawners.", chance: "1 in 3" },
      { mob: "spider", how: "Melee trial spawners.", chance: "1 in 3" },
      { mob: "zombie", baby: true, how: "Small melee trial spawners: baby zombies. One of four mobs picked for the whole structure.", chance: "1 in 4" },
      { mob: "cave_spider", how: "Small melee trial spawners.", chance: "1 in 4" },
      { mob: "silverfish", how: "Small melee trial spawners.", chance: "1 in 4" },
      { mob: "slime", how: "Small melee trial spawners: small slimes, now and then a middle-sized one.", chance: "1 in 4" },
      { mob: "skeleton", how: "Ranged and slow ranged trial spawners, both the same mob, picked for the whole structure.", chance: "1 in 3" },
      { mob: "stray", how: "Ranged and slow ranged trial spawners.", chance: "1 in 3" },
      { mob: "bogged", how: "Ranged and slow ranged trial spawners.", chance: "1 in 3" },
    ],
    mobFacts: [
      ["No other mobs", "Nothing spawns there on its own: every mob comes out of a trial spawner."],
      ["Trial spawners", "A spawner wakes when a player comes within 14 blocks in sight of it. It sends 6 mobs, 2 more for each player more, up to 3 at a time, then gives its reward and sleeps 30 minutes."],
      ["Ominous", "A player with Bad Omen turns it into Trial Omen near a spawner (15 minutes for each level), and an ominous spawner sends more mobs, armored and armed, while it drops potions and arrows on you."],
      ["Their gear", both("An ominous spawner’s zombies, husks and skeletons wear a chainmail, iron or diamond helmet and chestplate with copper trims and Protection IV. They don’t drop them.", "An ominous spawner’s zombies, husks and skeletons wear a chainmail, iron or diamond helmet and chestplate with copper trims and Protection IV.")],
    ],
    where: {
      biomes: "Every Overworld biome but the deep dark.",
      height: "Underground: its first room is at Y −40 to −20, most of it a little higher.",
      often: "One in every 34 by 34 chunks (544 blocks square), at least 12 chunks from the next. They’re in the same places in both editions.",
      find: "A Trial Chambers map: 2 in 3 journeyman cartographers sell one for 12 emeralds and a compass. An abandoned camp’s secret chest can have one too. Underground, look for tuff and copper.",
      danger: "Breezes knock you back and off ledges, and turn your arrows aside. Arrow traps wait on tripwires in the corridors. In an ominous trial lingering potions and arrows fall on you every 8 seconds.",
    },
  },
  {
    // How many of each: from Java's pieces (tools/structure-pieces.py --counts ancient_city builds 2000 cities as JigsawPlacement does,
    // round its city_anchor at Y -27); the chests' loot from each edition's own tables. Its three city centres are as likely, and only
    // the second has the hidden chest and furnace (CITY_CENTRE_2): what's in them is placed with it, not rolled.
    k: "ancient_city", n: "Ancient City", dim: "overworld", icon: "st:reinforced_deepslate",
    say: "A sunken city of deepslate deep in the deep dark, round a great frame of reinforced deepslate, where sculk shriekers call the warden.",
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/ancient_city",
        where: "About 22 a city (10 to 39), in the buildings along its walls: 1 in each small chamber (about 11 of them a city), 2 in each barracks (about 3 of them), 1 or 2 up each tall ruined tower (about 4 of them), and 3 in a sauna (1 city in 4 has one)." },
      { k: "ice_box", n: "Ice box chest", block: "chest", table: "chests/ancient_city_ice_box",
        where: "In the ice box, a room of packed and blue ice: about half the cities (54%) have one, a few have more." },
      { k: "hidden_chest", n: "Hidden chest", block: "chest", rows: [["golden_apple", "", 1, 1, CITY_CENTRE_2]],
        where: "In the hidden rooms under the city centre’s frame, behind a piston door, in 1 of its 3 kinds of city centre.",
        note: "The chance is that a city has it: one golden apple, not enchanted, the same in every one." },
      { k: "furnace", n: "Hidden furnace", block: "furnace", rows: [["wooden_shovel", "", 1, 1, CITY_CENTRE_2], ["deepslate", "", 24, 24, CITY_CENTRE_2]],
        where: "In the same hidden rooms as the hidden chest: a wooden shovel in its fuel slot and 24 deepslate it has smelted, as if someone had lived there.",
        note: "The chance is that a city has it. Taking the deepslate out gives the experience of smelting it." },
    ],
    lootFacts: [
      ["The frame", "56 blocks of reinforced deepslate in the city centre, shaped like a portal: found nowhere else. It drops nothing when mined, so it can’t be taken in Survival."],
      ["Blocks to take", "About 140 soul lanterns and 170 candles, 4 skeleton skulls, packed and blue ice in the ice box, and the sculk: sculk, sculk sensors, sculk catalysts and sculk shriekers keep themselves only with Silk Touch (else experience). Shriekers mined, even with Silk Touch, can’t summon wardens again."],
      ["Redstone", "Under the frame, behind a piston door that a sculk sensor opens, are hidden rooms with redstone lamps and a lectern."],
    ],
    mobs: [
      { mob: "warden", how: "Summoned by the city’s sculk shriekers: the fourth time you set them off it digs out of the ground beside the shrieker, and every time after. It digs back down after a minute of quiet.", chance: "Summoned" },
      { near: true, mob: "glow_squid", ed: "bedrock", how: "In the city’s water, below Y 30: the deep dark’s only spawn.", chance: "Spawns" },
    ],
    mobFacts: [
      ["No spawns", both("Nothing spawns inside the city: it stops every kind of spawning in its whole box, and the deep dark round it has no spawns either. Its only mob is the warden.",
        "Nothing spawns in the deep dark but glow squid in water, so the city’s only monster is the warden.")],
      ["Shriekers", "About 16 sculk patches a city (5 to 29), each with 1 to 3 sculk shriekers where there’s floor beside it, and a sculk catalyst half the time. Every shrieker made with the world can summon wardens, here and in the rest of the deep dark; one a player places or a catalyst grows can’t."],
      ["Warnings", "Stepping on a shrieker, even sneaking, or a sculk sensor within 8 blocks hearing you sets it off: it shrieks 4.5 seconds, players within 40 blocks get 12 seconds of Darkness, and your warning level goes up by 1, at most once every 10 seconds. At the fourth a warden comes, within a few blocks of the shrieker, unless another is within 24 blocks. The level goes down by 1 every 10 minutes. None come on Peaceful."],
      ["The warden", "500 health, and no knockback moves it. Its punch does 30 on Normal (16 Easy, 45 Hard) and disables a shield for 5 seconds; out of reach it fires a sonic boom, 10 on Normal (6 Easy, 15 Hard), through walls, armor, shields and Protection, up to 14 blocks away (20 up or down). Every 6 seconds it gives players within 20 blocks 13 seconds of Darkness."],
      ["How it finds you", both("It’s blind: it hears vibrations within 15 blocks and sniffs the air every 5 to 10 seconds, smelling you even while you sneak. Sneaking makes no vibrations, nor does walking on wool or carpet; an arrow or snowball landing elsewhere draws it there. Bumping into it angers it a little, hitting it at once.",
        "It’s blind: it hears vibrations within 15 blocks and sniffs the air every 5 to 10 seconds, smelling you even while you sneak. Sneaking makes no vibrations, nor does walking on wool or carpet; an arrow or snowball landing elsewhere draws it there. Bumping into it angers it at once, as hitting it does.")],
    ],
    where: {
      biomes: "Only the deep dark, the cave biome deep under mountains and hills: the city’s middle has to be in it at Y −27.",
      height: "Its floor is at Y −51, and the city centre rises to about Y −21. It spreads up to 116 blocks each way from its middle, so a big one is about 230 blocks across.",
      often: "The Overworld is split into regions of 24 by 24 chunks (384 blocks square), each with one try at a city in its first 16 by 16 chunks, so two are at least 8 chunks apart. The try fails where its middle isn’t in the deep dark, so most regions have none.",
      find: "Go down to about Y −51 under mountains: the deep dark is darker than the caves round it, with sculk spreading over the deepslate. An abandoned camp’s secret chest has an Ancient City map 1 time in 7. No compass leads to one: a recovery compass only points to where you last died.",
      danger: "The warden: ordinary gear can’t beat it, and its sonic boom goes through walls and shields. Sneak everywhere, walk on wool or carpet, and step round the shriekers: the fourth warning brings it. Sculk sensors along the paths hear you and set off shriekers within 8 blocks; a wool block between them stops that. Throw a snowball or an arrow to draw it away, and if it comes, leave; it digs back down after a minute of quiet.",
      about: "Swift Sneak: found nowhere else, on books in 1 chest in 4. Echo shards (3 chests in 10), also only here: eight and a compass make a recovery compass. Disc fragments 5, also only here: nine make Music Disc 5. Enchanted golden apples, diamond leggings and hoes enchanted at levels 30 to 50, and Music Disc Otherside (also in dungeons and stronghold corridors). And the Ward and Silence armor trims; Silence is the rarest template.",
    },
  },
  {
    // How many of each: from Java's StrongholdPieces (tools/structure-pieces.py --stronghold builds 5000 strongholds as it does); the
    // chests' loot from each edition's own tables. Bedrock's layout isn't in its files: it's shown as Java's, but for its prison cells
    // (no iron doors, from the Minecraft Wiki).
    k: "stronghold", n: "Stronghold", dim: "overworld", icon: "st:end_portal_frame",
    say: "A buried maze of stone bricks: corridors, libraries and prison cells round the only end portal in the Overworld, which an eye of ender leads you to.",
    loot: [
      { k: "library", n: "Library chests", block: "chest", table: "chests/stronghold_library",
        where: "In the libraries: one on the floor among the middle shelves, and in a tall library a second up on its gallery. About 2 libraries a stronghold (97% have 2), 6 in 7 of them tall: so about 3.6 library chests (72% have 4)." },
      { k: "corridor", n: "Corridor chests", block: "chest", table: "chests/stronghold_corridor",
        where: "In the chest corridors, one in each, on a step of stone brick slabs: about 4 a stronghold (19 in 20 have 4)." },
      { k: "crossing", n: "Storeroom chests", block: "chest", table: "chests/stronghold_crossing",
        where: "In a room crossing made as a storeroom, up on its wooden gallery by a ladder. 1 room crossing in 5 is one, of about 6 a stronghold: so about 1 a stronghold (0 to 5), and 3 strongholds in 10 have none." },
    ],
    lootFacts: [
      ["The end portal", "12 end portal frames round a pool of lava, up stone brick stairs with the silverfish spawner on them. Each frame already has an eye of ender 1 time in 10. The frames can’t be mined in Survival, and an eye can’t be taken back out."],
      ["Enchanted books", "Enchanted at level 30, the enchanting table’s best; they can be Mending, Frost Walker or a curse too."],
      ["Blocks to take", both("About 440 bookshelves and 57 cobwebs in the libraries (Silk Touch keeps a bookshelf, else it gives 3 books; shears or Silk Touch keep a cobweb, a sword gives string), about 330 iron bars, 27 oak doors, 37 iron doors (10 of them in the prison cells) with 55 stone buttons, and ladders and torches.",
        "About 440 bookshelves and 57 cobwebs in the libraries (Silk Touch keeps a bookshelf, else it gives 3 books; shears or Silk Touch keep a cobweb, a sword gives string), about 330 iron bars, 27 oak doors and 27 iron doors with 55 stone buttons (the prison cells have none), and ladders and torches.")],
      ["Infested stone bricks", "About 1,000 of its walls’ stone bricks, 1 in 20, hide a silverfish: mined, it comes out, unless with Silk Touch, which gives a plain stone brick. Of the rest, 3 in 10 are mossy and 1 in 5 cracked."],
    ],
    mobs: [
      { mob: "silverfish", how: "From the spawner on the portal room’s stairs, and out of the infested stone bricks in its walls when they’re mined: about 1,000 a stronghold.", chance: "Spawner" },
      { near: true, mob: "zombie", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, 2 to 4 together."), chance: "Common" },
      { near: true, mob: "skeleton", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 6 of its monster spawns, 1 or 2 together."), chance: "Common" },
      { near: true, mob: "creeper", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "spider", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "slime", how: both("Only where the stronghold is in a slime chunk (1 in 10), below Y 40, in any light.", "Only where the stronghold is in a slime chunk, below Y 40, in any light."), chance: "Slime chunks" },
      { near: true, mob: "enderman", how: both("In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 to 4 together.", "In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 or 2 together."), chance: "Rare" },
      { near: true, mob: "zombie_villager", how: both("In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", "In the dark: 1 in 20 of the zombies that spawn."), chance: "Rare" },
      { near: true, mob: "witch", how: "In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", chance: "Rare" },
      { near: true, mob: "drowned", how: "In water, in the dark, where the stronghold is in dripstone caves: 1 in 6 of their monster spawns.", chance: "Dripstone caves" },
    ],
    mobFacts: [
      ["No spawns of its own", "The stronghold doesn’t change what spawns: the biome round it, often a cave biome at that depth, spawns its monsters in the dark on its floors, as in any cave. In the deep dark nothing does. Bats don’t spawn on stone bricks, only in caves cutting through."],
      ["The spawner", "One, on the stairs up to the end portal: up to 4 silverfish at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. Light doesn’t stop silverfish: break it with a pickaxe to stop it."],
      ["Calling for help", "A silverfish hurt without being killed calls others out of the infested blocks round it, and one can crawl into a stone or stone brick block and hide there, infesting it."],
    ],
    where: {
      biomes: both("Any Overworld biome, even under the sea. Where its ring puts it, it’s moved up to 112 blocks to a biome it prefers: any but oceans, rivers, beaches, swamps, the dappled forest and the deep dark.",
        "Any Overworld biome, deep underground; three are made under the meeting points of villages."),
      height: "Underground. It’s about 32 blocks high (23 to 43) and 130 across (95 to 175). Its top, nearly always the spiral staircase where it starts, is at Y 52 at most and usually between Y −10 and 32; its lowest rooms can reach the bedrock. The portal room’s floor is usually between Y −25 and 17.",
      often: both("128 in a world, no more, in 8 rings round 0, 0, spread evenly round each ring: 3 at 1,280 to 2,816 blocks out, 6 at 4,352 to 5,888, then 10, 15, 21, 28 and 36 in rings about 3,000 blocks further out each, and the last 9 at 22,784 to 24,320.",
        "No limit: they’re scattered through the world, none within 160 blocks of 0, 0. And 3 more are made under the meeting points of villages, at least 453 blocks from 0, 0, most of them near that."),
      find: both("Throw an eye of ender (an ender pearl and blaze powder): it flies about 12 blocks toward the nearest stronghold’s spiral staircase, rising while that’s further off and dropping once you’re near. 1 in 5 shatters; pick up the rest. To save eyes, throw two far apart and draw their lines: they cross over it. The first ring’s three are a third of a turn apart, 1,280 to 2,816 blocks from 0, 0. Dig down to the staircase; the portal room is usually 25 to 45 blocks from it, at least six rooms in.",
        "Throw an eye of ender (an ender pearl and blaze powder): it flies about 12 blocks toward the nearest stronghold’s spiral staircase, rising while that’s further off and dropping once you’re near. 1 in 5 shatters; pick up the rest. To save eyes, throw two far apart and draw their lines: they cross over it. Three are under villages’ meeting points not far from 0, 0. Dig down to the staircase; the portal room is usually 25 to 45 blocks from it, at least six rooms in."),
      danger: "Silverfish: the spawner on the portal room’s stairs, and the infested stone bricks, which let one out when mined: mine its walls with Silk Touch, or not at all. Getting lost: about 150 rooms over 130 blocks, on several levels; mark your way. Lava in the portal room, by its stairs and under the portal. Caves and mineshafts cut through it, bringing their monsters, cave spiders from a mineshaft’s spawners, and lava. And the portal: go in only ready to fight the ender dragon, as the way back is killing it, or dying.",
      about: both("The End: the only end portal in the Overworld, its 12 frames waiting for eyes of ender. Each already has one 1 time in 10: about 1.2 a stronghold; 28% have none, 38% one, 23% two, 11% three or more, and all 12, the portal open, one in a trillion. The Eye armor trim: in every library chest (about 3.6 a stronghold) and 1 corridor chest in 10, and nowhere else. Enchanted books at level 30, in 2 library chests in 3. Ender pearls in 1 corridor chest in 4. About 440 bookshelves for an enchanting table. And Music Disc Otherside (also in dungeons and ancient cities).",
        "The End: the only end portal in the Overworld, its 12 frames waiting for eyes of ender. Each already has one 1 time in 10: about 1.2 a stronghold; 28% have none, 38% one, 23% two, 11% three or more, and all 12, the portal open, one in a trillion. The Eye armor trim: in every library chest (about 3.6 a stronghold) and 1 corridor chest in 10, and nowhere else. Enchanted books at level 30, in nearly 3 library chests in 4. Ender pearls in 1 corridor chest in 4. About 440 bookshelves for an enchanting table. And Music Disc Otherside (also in dungeons and ancient cities)."),
    },
  },
  {
    // How many of each: from Java's MineshaftPieces (tools/structure-pieces.py --mineshaft builds 5000 mineshafts as it does, as if in
    // solid stone); the chest minecarts' loot from each edition's own table (the same but for the order). The badlands kind (Java's
    // mineshaft_mesa, Bedrock's surface_mineshaft biomes) has the same pieces, loot and spawners, so it's told in facts, not as a kind
    // (the user's choice). Bedrock's layout isn't in its files: it's shown as Java's.
    k: "mineshaft", n: "Mineshaft", dim: "overworld", icon: "st:rail",
    say: "Abandoned tunnels propped up with wooden supports, branching for 150 blocks underground, with rails, chest minecarts, and cobwebs hiding cave spider spawners.",
    loot: [
      { k: "minecart", n: "Chest minecarts", block: "chest_minecart", table: "chests/abandoned_mineshaft",
        where: "About 5 a mineshaft (1 to 10 in 9 mineshafts in 10; 1 in 40 has none), along the corridors: beside each support, 1 time in 100 on either side, each on a rail of its own. In sulfur caves a Music Disc Bounce takes some of its rails’ and torches’ rolls: there rails come in 70% of them, torches 58%, powered rails 23%." },
      { k: "corridors", n: "Along the corridors", block: "rail",
        rows: [["rail", "", 126, 495, 0.999], ["torch", "", 7, 32, 0.999], ["cobweb", "", 94, 472, 0.999], ["oak_fence", "", 464, 1592, 0.999], ["oak_planks", "", 476, 1752, 0.999]],
        where: "About 1,240 blocks of corridor a mineshaft, in about 90 corridors, 25 crossings and 10 stairs round the room it starts from. 1 corridor in 3 has rails, along 7 in 10 of its middle blocks. Every 5 blocks a support of two fences and a beam of planks, now and then with a torch on it; a pillar of planks in each corner of a crossing; and cobwebs round the supports and filling the spider corridors.",
        note: "Placed with it, not rolled: × is how many a mineshaft has, 9 in 10 between these, and the chance is that one has any. Fewer where caves or the open air cut through it. In the badlands they’re dark oak fences and planks." },
    ],
    lootFacts: [
      ["Cave spider spawners", "About 2.6 a mineshaft (0 to 12; 9 in 10 have one), one in each spider corridor. A spawner can’t be taken, even with Silk Touch: mined with a pickaxe it gives 15 to 43 experience."],
      ["String", "A sword breaks a cobweb into 1 string; shears keep the cobweb. About 260 cobwebs a mineshaft."],
      ["Over caves", "Where a corridor crosses a cave or a ravine its floor is filled with planks, held up by logs down to the ground or iron chains from the roof."],
      ["The badlands kind", "Built of dark oak: dark oak fences, planks and logs where any other mineshaft has oak. Its loot, rails and spawners are the same."],
    ],
    mobs: [
      { mob: "cave_spider", how: both("From the spawners in its spider corridors, in complete darkness: up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. And where it’s in sulfur caves, in the dark, alone: 1 in 16 of their monster spawns.",
        "From the spawners in its spider corridors, in complete darkness: up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. And where it’s in sulfur caves, in the dark, alone: 1 in 22 of their monster spawns."), chance: "Spawners" },
      { near: true, mob: "zombie", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, 2 to 4 together."), chance: "Common" },
      { near: true, mob: "skeleton", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 6 of its monster spawns, 1 or 2 together."), chance: "Common" },
      { near: true, mob: "creeper", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "spider", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4. Not in sulfur caves.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, alone. Not in sulfur caves."), chance: "Common" },
      { near: true, mob: "bat", how: both("In its dark corridors below sea level, as in any cave: in light 3 or less (7 around Halloween), on stone, deepslate or tuff.", "In its dark corridors, as in any cave: in light 4 or less, on stone, deepslate or tuff."), chance: "Caves" },
      { near: true, mob: "slime", how: both("Only where the mineshaft is in a slime chunk (1 in 10), below Y 40, in any light.", "Only where the mineshaft is in a slime chunk, below Y 40, in any light."), chance: "Slime chunks" },
      { near: true, mob: "sulfur_cube", how: both("Where it’s in sulfur caves, in the dark: about 1 in 3 of their monster spawns, 2 to 4 together.", "Where it’s in sulfur caves, in any light, on Peaceful too: about 1 in 3 of their monster spawns, 2 to 4 together."), chance: "Sulfur caves" },
      { near: true, mob: "enderman", how: both("In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 to 4 together.", "In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 or 2 together."), chance: "Rare" },
      { near: true, mob: "zombie_villager", how: both("In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", "In the dark: 1 in 20 of the zombies that spawn."), chance: "Rare" },
      { near: true, mob: "witch", how: "In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", chance: "Rare" },
      { near: true, mob: "drowned", how: "In water, in the dark, where the mineshaft is in dripstone caves: 1 in 6 of their monster spawns.", chance: "Dripstone caves" },
    ],
    mobFacts: [
      ["No spawns of its own", "The mineshaft doesn’t change what spawns: the biome round it, often a cave biome at that depth, spawns its monsters in the dark of its corridors, as in any cave. Where it reaches the deep dark nothing does."],
      ["Spider corridors", "1 corridor in 35 (1 in 23 of those without rails): 3 in 5 of its lower blocks are cobwebs, about 44, and a cave spider spawner sits in the middle of its floor. Its spiders only spawn in complete darkness, so one torch beside it stops it; or break it with a pickaxe."],
      ["Cave spiders", "Their bite poisons you on Normal (7 seconds) and Hard (15 seconds), down to half a heart; not on Easy. They fit through gaps a block wide and half a block high, and climb walls."],
    ],
    where: {
      biomes: "Every Overworld biome but the deep dark: the biome at Y 50 in the chunk where it starts must be one, so a cave biome there counts, and it runs on under oceans, rivers and mountains. In the badlands, eroded badlands and wooded badlands it’s the badlands kind, of dark oak.",
      height: "Underground: its top is at Y 52 at most, usually between Y −17 and 29, and its lowest corridors can reach Y −62. It’s about 22 blocks high (14 to 31) and 150 across (110 to 180), and the room it starts from is usually between Y −29 and 17. The badlands kind is moved up instead: its middle anywhere from sea level (Y 63) up to the ground there, so it’s often half in the open, its corridors sticking out of the hillsides.",
      often: "Each chunk has a 4 in 1,000 chance of one starting in it: about one for every 16 by 16 chunks (256 blocks square). Nothing keeps them apart, so two can start side by side and run into each other, and they cut through caves, strongholds and other structures.",
      find: "Explore caves and ravines: look for wooden fences and planks in their walls, rails and cobwebs; ravines often cut through one. In the badlands look for dark oak supports sticking out of the hills. An abandoned camp’s secret chest has a Buried Mineshaft Map 1 time in 7, which leads to one (never a badlands one). No eye or compass leads to one.",
      danger: "Cave spiders: their spawners hide in cobwebs, which slow you to a crawl, and their poison takes you down to half a heart. Cut the webs with a sword or shears, then light up or break the spawner. Caves and ravines cut through it, so floors end over long drops, with lava and water from the caves below. Getting lost: about 90 corridors over 150 blocks, on several levels; mark your way. And the biome’s monsters in its dark corridors.",
      about: "Name tags: in 42% of its chest minecarts, so 5 mineshafts in 6 have one: the best place to find them. Golden apples (28% of the minecarts) and enchanted golden apples (1.4%, so about 1 mineshaft in 15). Rails: about 300 on its tracks to take with any tool, and powered, detector and activator rails in its minecarts. String: about 260 cobwebs, a string each with a sword. Music Disc Bounce, only in mineshafts in sulfur caves, in 42% of their minecarts. And about 1,000 fences and 1,000 planks.",
    },
  },
  {
    // How many of each: from Java's WoodlandMansionPieces (tools/structure-pieces.py --mansion builds 5000 mansions as it does, and with
    // src/structure-loot.js gives the chance a mansion's chests hold each find) and the data markers and chests in its room templates; the
    // chests' loot from each edition's own table. Bedrock's layout isn't in its files: it's shown as Java's.
    k: "woodland_mansion", n: "Woodland Mansion", dim: "overworld", icon: "st:dark_oak_log",
    say: "A huge house of dark oak and cobblestone in the dark forest, three floors of rooms and secret rooms, held by vindicators and evokers, the only illagers that drop a totem of undying.",
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/woodland_mansion",
        where: "About 4 a mansion (1 to 8 in 9 mansions in 10; 98% have one), each in a room of its own kind: the checkerboard room (over its door), the gray banner room (behind its altar), the end of the wood arch hallway, the top of the winding stairway, the lofts of the bedroom with a loft and the arena room, and the secret rooms: two up in the attic room, one in the X room and one in the clean chest room." },
      { k: "placed", n: "Filled chests", block: "chest",
        rows: [["allium", "", 8, 8, 0.648], ["iron_axe", "set:efficiency:1-1", 1, 1, 0.394], ["dark_oak_sapling", "", 28, 28, 0.391], ["ender_pearl", "", 2, 2, 0.063]],
        where: "Chests that come filled, the same in every one: 8 alliums in the allium room’s, an iron axe with Efficiency I in the tree-chopping room’s, 28 dark oak saplings in the sapling farm’s, and 2 ender pearls in the fake End portal room’s trapped chest, between two TNT.",
        note: "Placed with it, not rolled: the chance is that a mansion has one; × is how many in its chest. The trapped chest sets off the TNT when opened." },
      { k: "secret", n: "Secret rooms", block: "diamond_block",
        rows: [["diamond_block", "", 1, 1, 0.177], ["obsidian", "", 19, 110, 0.177], ["glass", "", 99, 99, 0.037], ["cobweb", "", 95, 95, 0.141], ["tnt", "", 2, 2, 0.063]],
        where: "Rooms with no door, walled in among the others: 7 mansions in 10 have one or more. The obsidian room (15% of mansions) hides a block of diamond in obsidian, the lava room (4%) one under lava in a case of glass and obsidian; the spider room (14%) is full of cobwebs round a spider spawner; the X room (14%) has a chest among cobblestone walls, the clean chest room (7%) a chest between torches; the fake End portal room (6%) a trapped chest of ender pearls between two TNT, over lava and among infested cobblestone; the birch pillar room (15%) nothing. On the upper floors, the attic room (36%) has a hidden loft with two chests. The 1 by 1 rooms can be on any floor, the clean chest and fake End portal rooms only on the first.",
        note: "Built with it, not rolled: the chance is that a mansion has them; × is how many in one room. Obsidian needs a diamond pickaxe." },
    ],
    lootFacts: [
      ["Empty chests", "About 42 empty chests a mansion, to take for storage: shelves of 42 single chests in the small storage room (39% of mansions) and 13 double chests in the large one (58%), and one in the mushroom farm."],
      ["Blocks to take", "Dark oak: about 17,000 planks, 2,600 logs, 1,900 stairs and 400 fences in its walls and roofs. About 3,800 cobblestone (and more in the foundation), 9,400 birch planks in its floors, 1,600 red and 1,300 white carpet along its corridors, 670 glass panes, 230 bookshelves (in its libraries), 145 torches, and about 130 white wool and 180 light gray wool in its statues and beds."],
      ["Its beds", "Wool and carpet, made to look like beds: there's no real bed in a mansion to sleep in or set your spawn."],
      ["Statues", "Wool statues of a cat, a chicken and an illager’s head; the big illager statue room (57% of mansions) has a block of lapis lazuli inside the head."],
      ["Rooms", "About 34 rooms a mansion: 13 on each of the first two floors (9 to 20) and 7 on the smaller third (1 to 15), with farms, jails, libraries, bedrooms, dining rooms and storage rooms, each kind on its own floor. A staircase room on the second floor leads up to the third."],
    ],
    mobs: [
      { mob: "vindicator", how: "Placed as it’s made, about 16 (8 to 25 in 9 mansions in 10): one or more in most rooms with a door, the jails, farms, storage rooms and forge among them, three in the triple bed bedroom, and two with each evoker. They never despawn, and none come back once killed.", chance: "About 16" },
      { mob: "evoker", how: "Placed as it’s made, about 3 (0 to 11; 1 mansion in 40 has none), on the upper floors: one in each ritual room, large dining room, conference room and map room, each with two vindicators. They never despawn, and none come back once killed.", chance: "About 3" },
      { mob: "vex", how: "Summoned by the evokers, 3 at a time, every 17 seconds while fewer than 8 are within 16 blocks of it. They fly through walls, and start dying 30 to 119 seconds after.", chance: "Summoned" },
      { mob: "allay", how: "Held in the large jail’s four cells: each cell half the times has 1 to 3. 57% of mansions have a large jail and 55% some allays, about 6 where they do.", chance: "55%" },
      { mob: "spider", how: both("From the spawner in the spider room (1 mansion in 7): up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. And in the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.",
        "From the spawner in the spider room (1 mansion in 7): up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. And in the dark, as in the biome round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "zombie", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, 2 to 4 together."), chance: "Common" },
      { near: true, mob: "skeleton", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 6 of its monster spawns, 1 or 2 together."), chance: "Common" },
      { near: true, mob: "creeper", how: both("In the dark, as in the biome round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the biome round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { mob: "silverfish", how: "Out of the fake End portal room’s 24 infested cobblestone (1 mansion in 16), when its trap goes off, or when they’re mined without Silk Touch.", chance: "6%" },
      { near: true, mob: "enderman", how: both("In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 to 4 together.", "In the dark, as in the biome round it: 1 in 50 of its monster spawns, 1 or 2 together."), chance: "Rare" },
      { near: true, mob: "zombie_villager", how: both("In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", "In the dark: 1 in 20 of the zombies that spawn."), chance: "Rare" },
      { near: true, mob: "witch", how: "In the dark, as in the biome round it: 1 in 100 of its monster spawns, alone.", chance: "Rare" },
    ],
    mobFacts: [
      ["What it’s made with", "Its vindicators, evokers and allays come with it and stay: they never despawn, even far from you. No illager spawns there again: once they’re killed, it’s only the dark forest’s or pale garden’s monsters, in its dark rooms and corridors."],
      ["Totems of undying", both("Every evoker drops one however it dies, and a mansion has about 3: nearly every one has at least one. The only other evokers are in raids. It also drops 0 to 1 emerald when you kill it (Looting adds up to 1 more), and 10 experience.",
        "Every evoker drops one however it dies, and a mansion has about 3: nearly every one has at least one. The only other evokers are in raids. It also drops 0 to 1 emerald (Looting adds up to 1 more) and 10 experience however it dies.")],
      ["Evokers’ fangs", both("Fangs snap up out of the floor: a line of 16 toward you, or two rings round the evoker when you’re within 3 blocks, 6 damage on Normal (4 Easy, 9 Hard). It casts every 5 seconds.",
        "Fangs snap up out of the floor: a line of 16 toward you, or two rings round the evoker when you’re within 3 blocks, 6 damage on every difficulty. It casts every 5 seconds.")],
      ["Vindicators", "Each carries an iron axe: 13 damage on Normal (7.5 Easy, 19.5 Hard), and it drops it 8.5% of the times you kill it. They go for players, villagers and iron golems on sight."],
      ["Illusioners", "None: no mansion has one, in either edition. Java’s illusioner only comes from commands, and Bedrock hasn’t one."],
    ],
    where: {
      biomes: both("Dark forests and pale gardens.", "Dark forests and pale gardens. Its rules also allow lush caves, dripstone caves and sulfur caves under them, but it rarely ends up there."),
      height: "On the surface, only where the land is at Y 60 or more round its middle. Three floors, the first 8 blocks high and the second 11, and a third about 2 in 5 their size over part of them (every mansion has one); its roofs reach about 32 blocks over the ground. Cobblestone fills under the first floor down to the land. It’s about 9 rooms by 7, 8 blocks each: some 70 by 56 blocks.",
      often: "The Overworld is split into regions of 80 by 80 chunks (1,280 blocks square), each with one try at a mansion in its first 60 by 60 chunks, most often near their middle, so two are at least 20 chunks apart. The try fails where it isn’t a dark forest or pale garden, so most regions have none: they’re often thousands of blocks apart.",
      find: "A Woodland Explorer Map leads to the nearest mansion: every master cartographer sells one, for 14 emeralds and a compass, up to 12 times before restocking. An abandoned camp’s secret chest has one 1 time in 7. Otherwise look over dark forests for its dark oak roofs and cobblestone walls, bigger than anything round them.",
      danger: "Evokers: their fangs bite up from the floor and their vexes fly through walls; kill the evoker and the vexes waste away. Vindicators hit hard with their axes, two beside each evoker. Getting lost: about 34 rooms on three floors, along corridors that look alike; mark your way. The secret rooms: the fake End portal room’s trapped chest sets off TNT and lets out silverfish, the spider room’s spawner sits in cobwebs, and the lava room’s diamond is under lava. And the biome’s monsters in its dark rooms.",
      about: both("Totems of undying: one from every evoker, about 3 a mansion; the only other source is raids. The Vex armor trim: found nowhere else, in half its chests, so 88% of mansions have one. Allays in the large jail’s cells (55% of mansions). Enchanted golden apples (1 mansion in 7), diamond hoes and chestplates, Music Discs 13 and Cat, and enchanted books (54% of mansions). Dark oak: about 17,000 planks and 2,600 logs, white and red carpet, wool, about 42 empty chests, and now and then a block of diamond in a secret room (1 mansion in 6).",
        "Totems of undying: one from every evoker, about 3 a mansion; the only other source is raids. The Vex armor trim: found nowhere else, in half its chests, so 88% of mansions have one. Allays in the large jail’s cells (55% of mansions). Enchanted golden apples (1 mansion in 7), diamond hoes and chestplates, Music Discs 13 and Cat, and enchanted books with treasure enchantments (59% of mansions). Dark oak: about 17,000 planks and 2,600 logs, white and red carpet, wool, about 42 empty chests, and now and then a block of diamond in a secret room (1 mansion in 6)."),
    },
  },
  {
    // How many of each: from Java's OceanMonumentPieces (tools/structure-pieces.py --monument builds 5000 monuments as it does, and with
    // both editions' files gives the elder guardians' drops). Its blocks are placed with it, not rolled: boxes of rows, × how many a
    // monument has (9 in 10 of those with any between these). Bedrock's layout isn't in its files: it's shown as Java's. Guardians'
    // spawning is Java's spawn_overrides and its code (Guardian.checkGuardianSpawnRules); Bedrock's is in its code, shown as Java's.
    k: "ocean_monument", n: "Ocean Monument", dim: "overworld", icon: "st:prismarine_bricks",
    say: "A great temple of prismarine on the floor of the deep ocean, lit by sea lanterns, held by guardians and three elder guardians, with eight blocks of gold at its heart and rooms of wet sponges.",
    loot: [
      { k: "gold", n: "Gold blocks", block: "gold_block", rows: [["gold_block", "", 8, 8, 1]],
        where: "In the core room, the treasure room at the back of the building, two rooms wide and two floors high: 8 blocks of gold, 2 by 2 by 2, inside a block of dark prismarine with sea lanterns at its corners. Every monument has one; it’s one of four places along the back, so it can open onto the corridor round the building.",
        note: "Built with it, not rolled: the chance is that a monument has them; × is how many. Mine the dark prismarine round them with a pickaxe." },
      { k: "sponges", n: "Sponge rooms", block: "wet_sponge", rows: [["wet_sponge", "", 25, 121, 0.766]],
        where: "Small rooms on the second or third floor, entered only through a hole in the floor, their ceilings hung with wet sponges: about 30 in a room (23 to 37 in 9 rooms in 10). 77% of monuments have one or more, about 2 where they do (1 to 4); 23% have none.",
        note: "Built with it, not rolled: × is how many wet sponges a monument has, 9 in 10 of those with any between these; the chance is that it has any. Anything mines them, fastest with a hoe." },
      { k: "elders", n: "Elder guardians", block: "elder_guardian",
        rows: [["wet_sponge", "", 3, 3, 1], ["prismarine_shard", "", 1, 6, 0.963], ["cod", "", 1, 6, 0.8805], ["prismarine_crystals", "", 1, 3, 0.7037],
          ["tide_armor_trim_smithing_template", "", 1, 3, 0.488], ["salmon", "", 1, 3, 0.0186], ["pufferfish", "", 1, 3, 0.0097], ["tropical_fish", "", 1, 3, 0.0015]],
        where: "What the monument’s three elder guardians drop between them, killed by a player without Looting: each a wet sponge, 0 to 2 prismarine shards, a raw cod (1 in 2) or prismarine crystals (1 in 3), a Tide armor trim template 1 time in 5, and 1 time in 40 a fish as if fished.",
        note: "The chance is that the three together drop at least one; × is how many. The wet sponges come only from a player’s kill (the template from any); Looting adds shards, cod and crystals. They never come back." },
      { k: "blocks", n: "Its blocks", block: "prismarine_bricks",
        rows: [["prismarine", "", 6491, 6889, 0.999], ["prismarine_bricks", "", 6004, 6322, 0.999], ["dark_prismarine", "", 207, 447, 0.999], ["sea_lantern", "", 106, 140, 0.999]],
        where: "What it’s built of: prismarine in its floors, roofs and walls, prismarine bricks in its trims and pillars, dark prismarine in its dark rooms and round the gold, and about 120 sea lanterns lighting its rooms, wings, entrance and roof.",
        note: "Built with it, not rolled: × is how many a monument has, 9 in 10 between these. Under it are its pillars (368 more prismarine bricks a block of their height). All need a pickaxe." },
    ],
    lootFacts: [
      ["No chests", "A monument has no chest or container of any kind: its riches are the gold, the sponges and the elder guardians’ drops."],
      ["Sea lanterns", "Mined without Silk Touch a sea lantern breaks into 2 or 3 prismarine crystals (Fortune gives more, up to 5). Five crystals and four shards make a new one."],
      ["Wet sponges", "Dry one in a furnace (it leaves a bucket of water in an empty bucket in the fuel slot), or place it in the Nether, where it dries at once. A dry sponge soaks up the water round it, up to 65 blocks within 7: the way to drain the monument."],
      ["The pillars", "23 pillars of prismarine bricks, 4 by 4 each, hold it up from the sea floor: round its edge, but for the entrance."],
      ["Rooms", "About 27 rooms a monument round its entrance, on three floors: small ones of three designs (with sea lanterns in their corners, in four pillars, or dark), double ones two rooms long or high (about 10), the core room, and the sponge rooms. Over them all the penthouse, and on each side of the entrance a wing, one of two designs each."],
    ],
    mobs: [
      { mob: "elder_guardian", how: "Placed as it’s made: one in each wing and one in the penthouse at the top. They never despawn, and none come back once killed.", chance: "3" },
      { mob: "guardian", how: both("Every monster that spawns in the monument’s box (58 by 58 blocks, Y 39 to 61) is a guardian, 2 to 4 together: in water over water, in any light, not on Peaceful; where the sky shows through the water, only 1 try in 20. Nowhere else.",
        "Every monster that spawns in the monument’s box (58 by 58 blocks, from its base to its roof) is a guardian, 2 to 4 together: in water over water, in any light, not on Peaceful; where the sky shows through the water, only 1 try in 20. Nowhere else."), chance: "2–4" },
      { near: true, mob: "drowned", how: both("In the ocean round it, in the dark: not in the monument’s box, where guardians take their place.", "In the ocean round it, in light 7 or less, 2 to 4 together; now and then one rides a zombie nautilus."), chance: "Round it" },
      { near: true, mob: "squid", how: both("In its water and round it, as in any deep ocean: between Y 50 and 63, 1 to 4 together.", "In its water and round it, as in any deep ocean: 2 to 4 together."), chance: "Common" },
      { near: true, mob: "cod", how: both("In its water and round it, in the deep ocean, deep cold and deep lukewarm oceans: between Y 50 and 63, 3 to 6 together.", "In its water and round it, in every deep ocean: between Y 0 and 64, 4 to 7 together."), chance: "Common" },
      { near: true, mob: "salmon", how: both("In its water and round it, in the deep cold and deep frozen oceans: between Y 50 and 63, 1 to 5 together.", "In its water and round it, in every deep ocean: between Y 0 and 64, 3 to 5 together."), chance: both("Cold seas", "Common") },
      { near: true, mob: "nautilus", how: both("In its water and round it, in every deep ocean: alone.", "In its water and round it, in every deep ocean: between Y 38 and 58, alone."), chance: "Common" },
      { near: true, mob: "dolphin", how: both("Round it, in the deep ocean and deep lukewarm ocean: between Y 50 and 63, 1 or 2 together.", "Round it, in the deep ocean and deep lukewarm ocean: between Y 0 and 64, 3 to 5 together."), chance: "Round it" },
      { near: true, mob: "tropicalfish", how: both("In the deep lukewarm ocean: between Y 50 and 63, 8 together.", "In the deep lukewarm ocean: between Y 0 and 64, 1 to 5 together."), chance: "Warm seas" },
      { near: true, mob: "pufferfish", how: both("In the deep lukewarm ocean: between Y 50 and 63, 1 to 3 together.", "In the deep lukewarm ocean: between Y 0 and 64, 3 to 5 together."), chance: "Warm seas" },
    ],
    mobFacts: [
      ["Guardians only", both("Inside its box guardians take the place of every other monster, and no glow squid or axolotls spawn there; fish, squid, dolphins and nautiluses do, as in the ocean round it.",
        "Inside its box guardians take the place of every other monster; fish, squid, dolphins and nautiluses spawn there as in the ocean round it.")],
      ["Mining Fatigue", "Every minute each elder guardian gives every player within 50 blocks Mining Fatigue III for 5 minutes, even through walls, with its ghost flashing before your eyes: you can barely mine, and you swing slower. It isn’t given again while you have more than a minute of it left. Milk clears it; killing all three ends it."],
      ["The elder guardian", `${MOB_INFO.elder_guardian.hp} health. Its laser charges for 3 seconds, then hits: ${MOB_INFO.elder_guardian.attack.replace("Laser: ", "")}. It never swims away, as guardians do, and it’s 10 experience.`],
      ["Guardians", `${MOB_INFO.guardian.hp} health. Their laser charges for 4 seconds while they keep their distance, then hits: ${MOB_INFO.guardian.attack.replace("Laser: ", "")}. Out of sight, it breaks off. Their spikes hurt whatever hits them while they’re out. Out of water they flop about.`],
      ["Their drops", "Elder guardian: a wet sponge (killed by a player), 0 to 2 prismarine shards, a raw cod (1 in 2) or prismarine crystals (1 in 3), a Tide armor trim template 1 time in 5, and 1 time in 40 a fish as if fished (killed by a player). Guardian: 0 to 2 prismarine shards, a raw cod or prismarine crystals (2 in 5 each), and the same 1 in 40 fish."],
    ],
    where: {
      biomes: both("Deep oceans: the deep ocean, deep cold, deep frozen and deep lukewarm oceans. Its middle must be in one, and everything within 29 blocks of it ocean or river.",
        "Deep oceans, the deep warm ocean too: everything within 16 blocks of its middle must be deep ocean, and within 29 blocks ocean or river."),
      height: both("On the sea floor, its base at Y 39 and its roof’s top at Y 60, just under the surface. 58 by 58 blocks and 22 high, on pillars down to the floor; where the floor is higher it’s cut away, and the water round it is cleared down to it.",
        "On the sea floor, its roof’s top always at Y 56. 58 by 58 blocks and 22 high, on pillars down to the floor; where the floor is higher it’s cut away, and the water round it is cleared down to it."),
      often: "The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at a monument in its first 27 by 27 chunks, most often near their middle, so two are at least 5 chunks apart. The try fails where the ocean isn’t deep and wide enough, so only regions of open deep ocean have one: there, about one every 512 blocks.",
      find: "An Ocean Monument Map leads to the nearest monument: 2 in 3 journeyman cartographers sell one, for 13 emeralds and a compass, up to 12 times before restocking. No chest has one. Otherwise sail over deep ocean, the darkest water, and look down for the glow of sea lanterns.",
      danger: "Mining Fatigue III from the elder guardians, every minute within 50 blocks, so you can hardly break anything until they’re dead. Guardians’ lasers from across the water, and their spikes when you hit them. Drowning: bring Water Breathing, a turtle shell, Respiration and Aqua Affinity, or a conduit. Getting lost in its dark, alike rooms on three floors. And drowned in the ocean round it.",
      about: "Wet sponges: the only place they’re found, in its sponge rooms (77% of monuments, about 44 each) and from its three elder guardians, one each. The Tide armor trim: only from elder guardians, 1 time in 5 each, so half the monuments (49%) give one; seven diamonds and a block of prismarine copy it. 8 blocks of gold, 72 ingots. About 6,700 prismarine, 6,200 prismarine bricks, 320 dark prismarine and 120 sea lanterns to build with. And a guardian farm: once the elders are dead, guardians spawn all through its box in any light, for prismarine shards, crystals, cod and experience.",
    },
  },
  {
    // How many of each: from Java's templates (structure/shipwreck/*.nbt: their data markers name each chest's table, their 8 palettes the
    // woods) and Java's ShipwreckPieces, from memory: a template picked uniformly from the kind's list (the beached kind's 11, never upside
    // down; the ocean kind's all 20), a beached one sunk half its height and 0 to 2 more under the lowest ground under it. Every figure is
    // from tools/structure-pieces.py --shipwreck (5000 of each kind, and exactly from the template lists); the chests' loot from each
    // edition's own tables. Java's structure set tries the two kinds in a random order, each needing its own biomes (ChunkGenerator, from
    // memory). Bedrock's wrecks are built from pieces that aren't in its files: shown as Java's but for their biomes and woods (the
    // Minecraft Wiki).
    k: "shipwreck", n: "Shipwreck", dim: "overworld", icon: "st:oak_boat",
    say: "The wreck of a wooden ship, sunk on the sea floor or run aground on a beach, with up to three chests: supplies, treasure, and a map to buried treasure.",
    kinds: [
      {
        k: "ocean", n: "Ocean shipwreck", icon: "st:kelp",
        say: "Sunk on the sea floor: whole, its bow or its stern, upright, on its side or upside down, now and then with its mast still standing.",
        loot: SHIPWRECK_CHESTS({ map: 0.8, supply: 0.7, treasure: 0.7, upside: true }),
        lootFacts: [
          ["Its shape", "One of 20 shapes, as likely each: upright, on its side or upside down (3 in 10 each), or upright with its mast still standing (1 in 10, 21 blocks high). 4 in 10 are whole, 3 in 10 only the bow and 3 in 10 only the stern; and half of them are broken up, their hulls holed."],
          ["How many chests", "4 wrecks in 10 have 3 (the whole ones), 4 in 10 have 2 (the sterns, and the upside-down bows) and 2 in 10 have 1 (the upright and sideways bows): about 2.2 a wreck."],
          SHIPWRECK_WOOD,
          ["Blocks to take", "About 250 planks, 140 stairs, 20 fences, 11 logs and 9 trapdoors a wreck, and in half of them about 30 slabs; 4 in 10 have a pair of doors. None needs a tool; an axe is fastest."],
        ],
        mobs: [
          { near: true, mob: "zombie_nautilus", ed: "java", how: "In the ocean round it, as everywhere in the oceans: half the drowned that spawn holding a trident ride one. In warm oceans it’s the coral kind.", chance: "Rare" },
        ],
        biomeMobs: { java: SHIPWRECK_OCEANS, bedrock: SHIPWRECK_OCEANS, water: true },
        mobFacts: [
          ["Underwater", "Of the ocean’s monsters only the drowned spawn in water: the rest need dry ground. So by a sunken wreck the drowned are the only danger, where it’s dark: at night, or deep down."],
          SHIPWRECK_DROWNED,
          ["Dolphins", "Feed one raw cod or salmon and it swims off to the nearest shipwreck or ocean ruin, beached wrecks too: follow it."],
        ],
        where: {
          biomes: both("Every ocean: ocean, deep, cold, deep cold, frozen, deep frozen, lukewarm, deep lukewarm and warm ocean.",
            "Every ocean, the deep warm ocean too."),
          height: "On the sea floor, at the mean height of the floor under it: on a slope one end digs in and the other stands clear, and in shallow water its top can show over the surface. Now and then it ends up in an iceberg, an ocean ruin, a monument or a ravine. " + SHIPWRECK_SIZE,
          often: SHIPWRECK_OFTEN,
          find: "No map, trade or chest leads to one. Feed a dolphin raw cod or salmon and follow it: it leads to the nearest shipwreck or ocean ruin. Otherwise swim or sail over the sea and look down for dark wood on the floor; a mast can reach up near the surface. A Night Vision potion helps.",
          danger: "Drowned: in the dark they come up from the deep, some throwing tridents. Drowning: carry Water Breathing, a turtle shell or Respiration, or place a door and stand in it to breathe. In deep water its chests are hard to reach in time; mine round them. Guardians, if it lies by an ocean monument.",
          about: both("The buried treasure map: 80% of wrecks have one, the way to a heart of the sea (it’s found nowhere but buried treasure), which makes a conduit. The Coast armor trim, found nowhere else: 2 at a time in 32% of wrecks; 7 diamonds and a cobblestone copy one. Iron (68%), emeralds (52%), lapis (43%), a diamond and a bottle o’ enchanting (10% each). Nautilus armor (copper 22%, iron 11%, gold 6%, diamond 2.4%). Suspicious stew (38%), and poisonous potatoes and pumpkins, which no other chest has. Wood to build with: two kinds, about 250 planks.",
            "The buried treasure map: 80% of wrecks have one, the way to a heart of the sea (it’s found nowhere but buried treasure), which makes a conduit. The Coast armor trim, found nowhere else: 2 at a time in 32% of wrecks; 7 diamonds and a cobblestone copy one. Iron (68%), emeralds (52%), lapis (43%), a diamond and a bottle o’ enchanting (10% each). Nautilus armor, only in the supply chest (copper 7.6%, iron 3.8%, gold 1.9%, diamond 0.8%). Suspicious stew (38%), and poisonous potatoes and pumpkins, which no other chest has. Wood to build with: two kinds, about 250 planks."),
        },
      },
      {
        k: "beached", n: "Beached shipwreck", icon: "st:sand",
        say: "Run aground and half buried in the sand of a beach: whole, its bow or its stern, upright or on its side, never upside down.",
        loot: SHIPWRECK_CHESTS({ map: 8 / 11, supply: 8 / 11, treasure: 8 / 11 }),
        lootFacts: [
          ["Its shape", "One of 11 shapes, as likely each: upright (6 in 11), on its side (3 in 11) or with its mast still standing (2 in 11, 21 blocks high); never upside down. About 5 in 11 are whole, 3 in 11 only the bow and 3 in 11 only the stern; 4 in 11 are broken up, all of them upright ones."],
          ["How many chests", "5 wrecks in 11 have 3 (the whole ones), 3 in 11 have 2 (the sterns) and 3 in 11 have 1 (the bows): about 2.2 a wreck. Some can be under the sand."],
          SHIPWRECK_WOOD,
          ["Blocks to take", "About 260 planks, 150 stairs, 25 fences, 13 logs and 9 trapdoors a wreck, and in half of them about 40 slabs; 7 in 10 have a pair of doors. Some of it is buried. None needs a tool; an axe is fastest."],
        ],
        mobs: [
          { near: true, mob: "drowned", how: "In the sea beside it, in the dark, as anywhere in the ocean; not on the beach itself.", chance: "Beside it" },
        ],
        biomeMobs: { java: ["beach", "snowy_beach"], bedrock: ["beach", "snowy_beach"] },
        mobFacts: [
          ["On the beach", "At night the beach’s monsters spawn round it and in its dark hull: zombies, skeletons, creepers and spiders. On a sandy beach turtles come by day."],
          SHIPWRECK_DROWNED,
          ["Dolphins", "Fed raw cod or salmon, a dolphin leads to the nearest shipwreck or ocean ruin: that can be a beached one."],
        ],
        where: {
          biomes: "Beaches and snowy beaches; not stony shores.",
          height: "Run aground: its bottom is 4 to 6 blocks under the lowest ground under it (10 to 12 with its mast), so about half of it is buried in the sand, or under the water where the beach meets the sea. " + SHIPWRECK_SIZE,
          often: SHIPWRECK_OFTEN,
          find: "No map, trade or chest leads to one. Walk or sail along beaches and look for a hull or a mast sticking out of the sand. A dolphin fed raw cod or salmon leads to the nearest shipwreck or ocean ruin, beached ones too.",
          danger: "Little: the night’s monsters on the beach and in its dark hull, and drowned in the sea beside it. Its lower chests can be under sand or water.",
          about: both("The buried treasure map: 73% of wrecks have one, the way to a heart of the sea (it’s found nowhere but buried treasure), which makes a conduit; buried treasure lies under beaches. The Coast armor trim, found nowhere else: 2 at a time in 32% of wrecks. Iron (71%), emeralds (54%), lapis (45%), a diamond and a bottle o’ enchanting (10% each). Nautilus armor (copper 22%, iron 11%, gold 6%, diamond 2.3%). Suspicious stew (39%), and poisonous potatoes and pumpkins, which no other chest has. The easiest shipwreck to loot: on dry land.",
            "The buried treasure map: 73% of wrecks have one, the way to a heart of the sea (it’s found nowhere but buried treasure), which makes a conduit; buried treasure lies under beaches. The Coast armor trim, found nowhere else: 2 at a time in 32% of wrecks. Iron (71%), emeralds (54%), lapis (45%), a diamond and a bottle o’ enchanting (10% each). Nautilus armor, only in the supply chest (copper 7.9%, iron 3.9%, gold 2%, diamond 0.8%). Suspicious stew (39%), and poisonous potatoes and pumpkins, which no other chest has. The easiest shipwreck to loot: on dry land."),
        },
      },
    ],
    mobFacts: [
      ["No mobs of its own", "Nothing is placed with a shipwreck and it has no spawner, nor does it change what spawns: what comes round it is the biome’s, as anywhere there."],
      ["The share", "For what spawns round it: of that biome’s spawns of the same kind, monsters with monsters, fish with fish, and so on."],
    ],
  },
  {
    // How many of each: Java's ocean ruins aren't a jigsaw but code (OceanRuinStructure and OceanRuinPieces, from memory: see
    // tools/structure-pieces.py's ocean ruin section) placing its templates (structure/underwater_ruin/*.nbt: their data markers place the
    // chests and drowned); its data are the two structures (ocean_ruin_warm and _cold: large_probability 0.3, cluster_probability 0.9), their
    // set (ocean_ruins: spacing 20, separation 8) and the biome tags (has_structure/ocean_ruin_warm and _cold). Every figure is from
    // tools/structure-pieces.py --ocean-ruin (20000 sites of each kind); the loot from each edition's own tables, which are the same. The
    // warm ocean ruins map is in both editions' abandoned camp secret chest tables, 1 in 7; neither edition's cartographers sell one
    // (Java's villager_trade, Bedrock's trading). Bedrock's ruins are built by code that isn't in its files: shown as Java's (the Minecraft
    // Wiki gives them as Java's: the same biomes, 30% big, 90% clusters of 4 to 8, the same integrity, persistent drowned).
    k: "ocean_ruins", n: "Ocean Ruins", dim: "overworld", icon: "st:suspicious_sand",
    say: "Broken walls of sandstone or stone bricks on the sea floor, alone or a big one ringed with small ones: a chest in each, drowned that never leave, and suspicious sand or gravel to brush for sherds, and in warm seas a sniffer egg.",
    kinds: [
      {
        k: "warm", n: "Warm ocean ruins", icon: "st:chiseled_sandstone",
        say: "Sandstone ruins in warm and lukewarm oceans, half buried in sand: their suspicious sand holds the sniffer egg.",
        loot: [...RUIN_CHESTS, ruinBrushed({ sus: "suspicious_sand", table: { java: "archaeology/ocean_ruin_warm", bedrock: "entities/warm_ocean_ruins_brushable_block" },
          where: "In the sand on and round its floor: 5 in every ruin, so 5 in a site of a small ruin alone and about 30 round a big one with its cluster (about 12.5 a site). Brush it: mining it breaks it." })],
        lootFacts: [
          ["Big or small", "7 sites in 10 are one small ruin, of 8 shapes; 3 in 10 a big one, of 4 shapes, and 9 in 10 of those have 3 to 8 small ruins round them (about 5.5): about 2.5 ruins a site. A ruin keeps 9 in 10 of its blocks if big and 8 in 10 if small, the rest gone at random."],
          ["Blocks to take", "About 87 cut sandstone, 8 polished granite, 3 sandstone stairs, 3 chiseled sandstone and 1 light blue terracotta a site, in about 120 sand; magma blocks (3 a site) in 6 sites in 10, and a sea lantern or two in 3 in 10."],
        ],
        mobs: [RUIN_DROWNED({ site: "2.4", small: "about 0.75 (0 to 2)", big: "about 6.6" }), RUIN_NAUTILUS],
        biomeMobs: { java: RUIN_WARM_OCEANS, bedrock: RUIN_WARM_OCEANS, water: true },
        mobFacts: RUIN_MOB_FACTS,
        where: {
          biomes: "Warm, lukewarm and deep lukewarm oceans; now and then on land by a beach.",
          height: "On the sea floor: each ruin of a site on the floor under it, sunk into the sand where the floor falls away, so often partly buried. " + RUIN_SIZE,
          often: RUIN_OFTEN,
          find: "A Warm Ocean Ruins Map leads to the nearest: 1 in 7 secret chests of abandoned camps holds one. No villager sells one. " + RUIN_FIND,
          danger: RUIN_DANGER,
          about: "The sniffer egg: found nowhere else, in 45% of sites (1 brushed block in 15 gives one); it hatches a sniffer, which digs up torchflower seeds and pitcher pods. The Angler, Shelter and Snort pottery sherds, found nowhere else, each in 45% of sites. A buried treasure map in 57% of sites, the way to a heart of the sea. Emeralds (70% of sites), an iron axe (45%), an enchanted fishing rod (56%), nautilus armor (copper 22%, iron 12%, gold 6.4%, diamond 2.6%); in a big ruin now and then an enchanted book (6.6% of sites) or a golden apple (1.3%).",
        },
      },
      {
        k: "cold", n: "Cold ocean ruins", icon: "st:mossy_stone_bricks",
        say: "Stone brick ruins, mossy and cracked, in every other ocean, half buried in gravel: more drowned, and suspicious gravel with sherds of their own.",
        loot: [...RUIN_CHESTS, ruinBrushed({ sus: "suspicious_gravel", table: { java: "archaeology/ocean_ruin_cold", bedrock: "entities/cold_ocean_ruins_brushable_block" },
          where: "In the gravel on and round its floor: 5 to 10 in a small ruin (about 7.5), and about 45 round a big one with its cluster (about 19 a site). Brush it: mining it breaks it." })],
        lootFacts: [
          ["Big or small", "7 sites in 10 are one small ruin, of 8 shapes; 3 in 10 a big one, of 4 shapes, and 9 in 10 of those have 3 to 8 small ruins round them (about 5.5): about 2.5 ruins a site."],
          ["Brick, cracked and mossy", "Each ruin is three of the same shape laid over one another: in stone bricks, cracked and mossy, each missing more blocks (it keeps 9 in 10 of them in a big ruin and 8 in 10 in a small one, 7 in 10 cracked, half mossy). So of 10 places where all three have a block, 5 are mossy, 2 cracked, 2 plain stone bricks (1 in a small ruin) and the rest gone."],
          ["Blocks to take", "About 68 mossy stone bricks, 28 cracked, 19 plain, 12 chiseled and 11 mossy cobblestone a site, and 6 stone brick stairs, in about 110 gravel; magma blocks (3 a site) in 3 sites in 4, dark oak planks in 4 in 10, sea lanterns in 1 in 3 and prismarine in 1 in 6."],
        ],
        mobs: [RUIN_DROWNED({ site: "5.6", small: "about 1.9 (0 to 5)", big: "about 15" }), RUIN_NAUTILUS],
        biomeMobs: { java: RUIN_COLD_OCEANS, bedrock: RUIN_COLD_OCEANS, water: true },
        mobFacts: RUIN_MOB_FACTS,
        where: {
          biomes: "Ocean, cold and frozen ocean, and their deep kinds; now and then on land by a beach.",
          height: "On the sea floor: each ruin of a site on the floor under it, sunk into the gravel where the floor falls away, so often partly buried. " + RUIN_SIZE,
          often: RUIN_OFTEN,
          find: "No map leads to one: the explorer map in abandoned camps is for warm ruins only. " + RUIN_FIND,
          danger: RUIN_DANGER + " A cold ruin has about twice the drowned of a warm one.",
          about: "The Blade, Explorer, Mourner and Plenty pottery sherds, found nowhere else, each in 55% of sites (1 brushed block in 15 gives each). A buried treasure map in 56% of sites, the way to a heart of the sea. Emeralds (79% of sites), an iron axe (55%), an enchanted fishing rod (56%), nautilus armor (copper 22%, iron 12%, gold 6.4%, diamond 2.6%); in a big ruin now and then an enchanted book (6.5% of sites) or a golden apple (1.3%). No sniffer egg: that’s the warm ruins’.",
        },
      },
    ],
  },
  {
    // How many of each: from Java's pieces (tools/structure-pieces.py --trail-ruins builds 2000 as JigsawPlacement does, each piece's
    // blocks through its processor list: the gravel left after its dirt and coarse dirt rules becomes suspicious gravel, up to each list's
    // caps); the finds from each edition's own tables (the same in both). Its depth: Java's JigsawPlacement puts the tower's bottom 15
    // under the ground's top block (start_height -15 over the heightmap, less its ground level delta of 1: from memory of the code), and
    // terrain_adaptation bury piles the land round it. No template has an entity, a data marker, a chest, a candle or a decorated pot.
    // No map leads to one: no destination tag names it in Java's loot tables or trades, nor any of Bedrock's tables or trades. Bedrock's
    // ruins are built by code that isn't in its files: shown as Java's (the Minecraft Wiki: since 1.20.60 they generate "with the same
    // locations and configurations as in Java Edition").
    k: "trail_ruins", n: "Trail Ruins", dim: "overworld", icon: "st:orange_glazed_terracotta",
    say: "A buried village of terracotta and mud brick in taigas and jungles, only the top of its tower showing: dig it out and brush its suspicious gravel for seven pottery sherds, four armor trims and the Relic disc, found nowhere else.",
    loot: [
      trailBrushed("common", "Suspicious gravel (common)", "common",
        "About 72 a ruin (60 to 90 in 9 ruins in 10): 6 in each piece of the tower, the rooms built on to it, its houses and the walls along its road, and 2 in each of its 8 road pieces and in the tower’s top. Most lie 12 to 14 blocks under the ground."),
      trailBrushed("rare", "Suspicious gravel (rare)", "rare",
        "About 26 a ruin (20 to 36 in 9 ruins in 10): 3 more in each piece of the tower, its rooms, its houses and the walls along its road; none in the road itself or the tower’s top. Every rare find is in 89% of ruins, about 2 of each a ruin."),
    ],
    lootFacts: [
      ["Its pieces", "About 18 a ruin (16 to 21 in 9 in 10): the tower (13 blocks high, of 5 kinds) with its top; 3 or 4 rooms built on to it (halls, stables, platforms and small rooms); one road of 8 pieces of cobblestone and stone running out from it, a dead end on one side and 6 sections on the other, stepping down a block now and then; 2 or 3 houses along the road (in 1 ruin in 13 a big one with 4 rooms round it) and about 2 walls of mud brick and terracotta on its other side. About 51 blocks from end to end."],
      ["Solid", "Every piece is filled: its rooms are packed with gravel, dirt and coarse dirt (the game turns 2 gravel blocks in 10 to dirt and 1 in 12 to coarse dirt), so there’s nothing to walk into until it’s dug out."],
      ["Blocks to take", "About 1,080 gravel, 420 cobblestone, 380 mud bricks and 55 packed mud, 260 bricks, 360 terracotta in nine colors (most white, blue, cyan and red), 42 glazed terracotta (light gray, yellow, orange, black and light blue), 100 stone and 65 stone bricks, half of them cracked."],
      ["Job sites", "A loom in 64% of ruins, a crafting table in 57%, a grindstone in 52%, a cauldron in 51%, a blast furnace in 37%, a smithing table, a furnace and a cartography table in 28% each, and a campfire in 25%; a damaged anvil and a composter in 1 in 60."],
      ["No candles or pots", "Its candles come only out of its gravel: none are placed in it, and it has no decorated pots, chests or spawners."],
    ],
    mobs: [],
    biomeMobs: { java: TRAIL_BIOMES, bedrock: TRAIL_BIOMES },
    mobFacts: [
      ["None of its own", "No mob is placed with it, and it has no spawner: what’s there is what spawns in the biome over it."],
      ["Underground", "It’s solid, so nothing spawns inside it until you dig it out; then it’s dark, and the biome’s monsters can spawn in what you’ve dug, by day too. Light it up as you go."],
      ["The share", "For what spawns round it: of that biome’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Taigas (snowy, old growth pine and old growth spruce taigas too), old growth birch forests and jungles.",
      height: "Buried: the tower’s bottom is 15 blocks under the ground where it stands, and the land is piled up round it. Only the tower’s top shows, its highest block 1 over the ground; the rest lies from about 3 to 20 blocks down (its lowest blocks 16 to 29 down), most of the suspicious gravel 12 to 14. Its pieces keep their heights against the tower’s whatever the land does, so on a slope part of it lies deeper, or nearer the surface.",
      often: "The Overworld is split into regions of 34 by 34 chunks (544 blocks square), each with one try at trail ruins in its first 26 by 26 chunks, so two are at least 8 chunks apart; the try fails where the biome isn’t right. So in a wide taiga or jungle there’s about one every 544 blocks.",
      find: "No map, trade or chest leads to one. Look over taigas, old growth birch forests and jungles for a few blocks of terracotta and glazed terracotta in the ground: the top of its tower. Dig down round it; its road runs about 50 blocks out from the tower.",
      danger: "Digging: its gravel falls when you dig under it, and suspicious gravel that falls breaks, losing its find; mined, suspicious gravel gives nothing. Dig round it, and brush each block from beside or above. Monsters spawn in the dark you dig out, and caves can open into it. And the night’s monsters over it.",
      about: "The Burn, Danger, Friend, Heart, Heartbreak, Howl and Sheaf pottery sherds, the Wayfinder, Raiser, Shaper and Host armor trims, and the Relic music disc: found nowhere else, each in 89% of ruins (1 rare block in 12 gives each). 7 diamonds and a terracotta copy a trim. Emeralds and red, green, purple and brown candles (each in 96% of ruins), dyes, stained glass panes and hanging signs. A brush (a feather, a copper ingot and a stick) is all it takes.",
    },
  },
  {
    // How many of each: from Java's code (tools/structure-pieces.py --desert-pyramid builds 2000 as DesertPyramidPiece and
    // DesertPyramidStructure do, from memory of that code: one piece, no templates, its blocks counted as they end up on level ground);
    // the finds from each edition's own tables (the same in both, as the pyramid's two tables are). Its suspicious sand: 5 to 7 among its
    // cellar's sand (nextInt(5, 8)) and 1 in its collapsed roof, so 6 to 8, as the Minecraft Wiki says. Nothing is placed with it and
    // spawn_overrides is empty: its mobs are the desert's. Bedrock's pyramid is built by code that isn't in its files: shown as Java's (the
    // wiki gives no difference in its layout), but for how often (the wiki: more often in Bedrock, without numbers). Its map is in both
    // editions' abandoned camp secret chests, 1 in 7 (Java's destination tag on_desert_pyramid_maps names only it); neither edition's
    // cartographers sell one.
    k: "desert_pyramid", n: "Desert Pyramid", dim: "overworld", icon: "st:tnt",
    say: "A sandstone pyramid in the desert with a trapped treasure room under its floor: four chests over nine TNT, and a buried cellar of suspicious sand with four pottery sherds found nowhere else.",
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/desert_pyramid",
        where: "Four in every pyramid, in its treasure room 11 blocks under the middle of its floor: one in each of the room’s four alcoves, round the pressure plate. The chance is one chest’s." },
      { k: "suspicious_sand", n: "Suspicious sand", block: "suspicious_sand", table: { java: "archaeology/desert_pyramid", bedrock: "entities/desert_pyramid_brushable_block" },
        where: "6 to 8 a pyramid (a third each): 5 to 7 in its cellar, a room 5 by 5 under the back of its floor on one side, filled with sand; and 1 in the sand of the collapsed floor over the cellar, showing at the floor’s level.",
        note: "Brushed, a block gives one find: the chance is that one block gives it. Mined, or broken as it falls, it gives nothing." },
    ],
    lootFacts: [
      ["The trap", "Under the treasure room’s floor, 9 TNT in a 3 by 3, set off by the stone pressure plate in the middle of the floor. Mine the plate first and the TNT can be dug out and kept."],
      ["The cellar", "Reached by sandstone stairs from the floor, buried in sand: dig down where the floor is sand, at the back on one side. Its walls are cut and chiseled sandstone, and it’s filled with sand, the suspicious sand among it."],
      ["Blocks to take", "About 2,900 sandstone (its steps and walls, and the 5 layers of foundation under its floor), 240 cut sandstone, 63 chiseled sandstone, 54 orange terracotta and 1 blue (the wind rose in the middle of its floor and the stripes on its towers), 17 sandstone stairs, 2 sandstone slabs and about 100 sand."],
    ],
    mobs: [],
    biomeMobs: { java: ["desert"], bedrock: ["desert"] },
    mobFacts: [
      ["None of its own", "No mob is placed with it, and it has no spawner: what’s there is what spawns in the desert round it."],
      ["Inside", "Its treasure room is dark, so the desert’s monsters can spawn in it by day too (not husks, which spawn only on the surface); and a mob that spawns there can step on the plate and set off the TNT, chests and all."],
      ["The share", "For what spawns round it: of the desert’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Deserts.",
      height: "On the surface: its floor at the lowest ground under it, or 1 or 2 blocks lower (a third each), so among dunes much of it can be buried in sand, its top still showing. It’s 21 by 21 blocks, 10 high over its floor and its two towers 11. Under the floor its foundation of sandstone, 5 blocks deep, reaches down to the ground over a cave or ravine. The treasure room is 11 blocks under the floor, the TNT 13; the cellar 1 to 3.",
      often: both("The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at a desert pyramid in its first 24 by 24 chunks, so two are at least 8 chunks apart; the try fails where it isn’t desert. So in a wide desert there’s about one every 512 blocks.",
        "They’re spread over deserts, more often than in Java: in a wide desert they’re closer together than one every 512 blocks."),
      find: "A Desert Pyramid Map leads to the nearest one: an abandoned camp’s secret chest has one 1 time in 7. No cartographer sells one. Otherwise look over deserts for its two towers striped in orange terracotta, over the dunes.",
      danger: "The TNT trap: step on the pressure plate in the middle of the treasure room and 9 TNT under it blow up the room, its chests and you. Don’t drop down the shaft onto it: dig down beside the shaft into the room, and mine the plate before you step on it. Husks: they don’t burn in the sun, so they’re about by day too, and their hits make you hungry. Suspicious sand: mined it gives nothing, and the cellar’s sand falls when you dig under it, breaking any suspicious sand that falls. Brush each block from beside or above.",
      about: "The Archer, Miner, Prize and Skull pottery sherds, found nowhere else, each in 60.5% of pyramids (1 suspicious sand in 8 gives each). The Dune armor trim, found nowhere else: 2 at a time, in 46% of pyramids (1 chest in 7); 7 diamonds and a block of sandstone copy one. An enchanted golden apple in 9.3% of pyramids, golden apples and enchanted books in 63%, diamonds in 69% (chests and sand), emeralds in 81%; horse armor of copper and iron (each 53%), gold (39%) and diamond (22%). Gunpowder in nearly every one, and the trap’s 9 TNT.",
    },
  },
  {
    // How many of each: from Java's code (tools/structure-pieces.py --jungle-pyramid builds 2000 as JungleTemplePiece does, from memory of
    // that code: one piece, no templates, every cobblestone block a coin of 2 in 5 for plain against mossy); the finds from each edition's
    // own tables (chests/jungle_temple in both; the dispensers' chests/jungle_temple_dispenser in Java, 1 or 2 stacks of arrows, and
    // chests/dispenser_trap in Bedrock, always 2). Nothing is placed with it and spawn_overrides is empty: its mobs are the jungle's.
    // Bedrock's temple is built by code that isn't in its files: shown as Java's (the wiki gives no difference in its layout). Its map:
    // apprentice cartographers of the desert, savanna and swamp kinds in both (Java's villager_trade/cartographer/2, Bedrock's
    // cartographer_trades mark variants 1, 3 and 5), and both editions' abandoned camp secret chests, 1 in 7. Its biomes: Java's
    // has_structure/jungle_temple; Bedrock's from the wiki (jungles, not bamboo jungles).
    k: "jungle_pyramid", n: "Jungle Pyramid", dim: "overworld", icon: "st:mossy_cobblestone",
    say: "A small temple of cobblestone and mossy cobblestone deep in the jungle: two chests in its basement, one past two tripwires wired to dispensers of arrows and one behind a lever puzzle, and the Wild armor trim, found nowhere else.",
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/jungle_temple",
        where: "Two in every temple, both in its basement: one at the end of the corridor, past the two tripwires, and one hidden behind the lever puzzle. The chance is one chest’s." },
      { k: "dispenser", n: "Dispensers", block: "dispenser", table: { java: "chests/jungle_temple_dispenser", bedrock: "chests/dispenser_trap" },
        where: both("Two in every temple, the arrow traps in its basement corridor, each fired by a tripwire. Each holds 1 or 2 stacks of 2 to 7 arrows: 2 to 14, about 7.",
          "Two in every temple, the arrow traps in its basement corridor, each fired by a tripwire. Each holds 2 stacks of 2 to 7 arrows: 4 to 14, about 9.") },
    ],
    lootFacts: [
      ["The arrow traps", "Down the stairs from the ground floor, the basement corridor has two tripwires across it, each hidden behind vines and wired to a dispenser of arrows: one in the middle of the corridor, one round the corner in front of the first chest. Cut a tripwire with shears and it doesn’t fire; break it any other way, or walk through it, and it does. Mine the dispensers and you keep their arrows."],
      ["The lever puzzle", "Three levers on chiseled stone bricks in the basement, wired to sticky pistons that hide the second chest. Pull the lever furthest from the stairs, then the nearest, then the nearest back, then the furthest back: a block of the floor slides away and the chest is there. Or dig to it."],
      ["Blocks to take", "About 1,160 cobblestone, 3 in 5 of it mossy (about 460 plain, 700 mossy), 24 cobblestone stairs, 3 chiseled stone bricks, 3 levers, 3 sticky pistons, a repeater, 15 redstone dust, 4 tripwire hooks, 5 string (its tripwires), 2 dispensers and 3 vines."],
    ],
    mobs: [],
    biomeMobs: { java: ["jungle", "bamboo_jungle"], bedrock: ["jungle"] },
    mobFacts: [
      ["None of its own", "No mob is placed with it, and it has no spawner: what’s there is what spawns in the jungle round it."],
      ["Inside", "Its basement is dark and its ground floor dim, so monsters can spawn in it by day too, the hidden chest’s room among them."],
      ["The share", "For what spawns round it: of the jungle’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: both("Jungles and bamboo jungles: not sparse jungles.", "Jungles: not sparse or bamboo jungles."),
      height: "On the surface, at the average height of the ground under it, so on a slope one side is buried and the other stands out. It’s 12 by 15 blocks and 10 high over its floor, three floors in all: the ground floor, an upper storey and the basement, 3 blocks under the floor. Nothing is built under it: over a cave or a dip, its floor’s underside shows.",
      often: "The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at a jungle pyramid in its first 24 by 24 chunks, so two are at least 8 chunks apart; the try fails where it isn’t jungle. So in a wide jungle there’s about one every 512 blocks.",
      find: "A Jungle Explorer Map leads to the nearest one: apprentice cartographers of the desert, savanna and swamp kinds can sell one, for 8 emeralds and a compass, up to 12 times before restocking (each offers 2 of the 8 trades of its level); and an abandoned camp’s secret chest has one 1 time in 7. Otherwise look over the jungle’s canopy for a gray stone roof among the leaves.",
      danger: "The two arrow traps in the basement corridor: look for vines across the way and cut the string behind them with shears, or step over it. Monsters that spawn in its dark basement, by day too. Getting there: the jungle’s thick leaves and tall trees make it easy to get lost, and creepers and spiders hard to see.",
      about: both("The Wild armor trim, found nowhere else: 2 at a time, in 55.6% of temples (1 chest in 3); 7 diamonds and a mossy cobblestone copy one. Diamonds in 24% of temples, emeralds in 17%, an enchanted book in 9%, horse armor of copper, iron, gold and diamond in 9% each; gold and bamboo in 76%, iron in 60%, and arrows in every one. Its 3 sticky pistons, 15 redstone dust and repeater are an early start at redstone.",
        "The Wild armor trim, found nowhere else: 2 at a time, in 55.6% of temples (1 chest in 3); 7 diamonds and a mossy cobblestone copy one. Diamonds in 24% of temples, emeralds in 17%, an enchanted book in 10%, horse armor of copper, iron, gold and diamond in 9% each; gold and bamboo in 76%, iron in 60%, and arrows in every one. Its 3 sticky pistons, 15 redstone dust and repeater are an early start at redstone."),
    },
  },
  {
    // How many of each: from Java's code (tools/structure-pieces.py --swamp-hut builds 2000 as SwampHutPiece does, from memory of that
    // code: one piece, no templates, every hut the same but for the way it faces and its stilts' length); the witch's and the cat's drops
    // from each edition's loot tables (the same in both). It has no container: its Loot is facts. Java's spawn_overrides make every monster
    // in its box a witch and every animal a cat (black: tags cats_spawn_in and cats_spawn_as_black); Bedrock's from the wiki (one spawn
    // spot, its cauldron's potions, the witch's 25% potion). Bedrock's hut is built by code that isn't in its files: shown as Java's. Its
    // map: apprentice cartographers of the jungle, snow and taiga kinds in both (Java's villager_trade/cartographer/2, Bedrock's economy
    // cartographer_trades mark variants 2, 4 and 6); no chest has one. Its biomes: Java's has_structure/swamp_hut; Bedrock's from the wiki.
    k: "swamp_hut", n: "Swamp Hut", dim: "overworld", icon: "st:cauldron",
    say: "A witch’s hut of spruce on oak log stilts in the swamp, with a witch and a black cat in it, a cauldron, a crafting table and a potted red mushroom: no chest, but every monster that spawns in it is a witch: the place for a witch farm.",
    loot: [],
    lootFacts: [
      ["In the hut", both("A crafting table and an empty cauldron against the back wall, and a potted red mushroom on a window sill: break the pot and you get a flower pot and the mushroom.",
        "A crafting table and a cauldron against the back wall, and a potted red mushroom on a window sill: break the pot and you get a flower pot and the mushroom. The cauldron holds 1 to 3 bottles of one potion: Healing or Poison (1 in 4 each), Swiftness (15%), Slowness, Weakness or Water Breathing (1 in 10 each) or Fire Resistance (1 in 20). Take them with empty bottles.")],
      ["The witch", both("Killed by a player without Looting, every witch drops 4 to 8 redstone dust (about 6), and 1 to 3 times 0 to 2 of glowstone dust, sugar, a spider eye, a glass bottle, gunpowder or sticks (sticks twice as often): sticks in 33% of kills, each of the others in 18%. If it’s killed drinking a potion, 8.5% of the time that potion too. 5 experience.",
        "Killed by a player without Looting, every witch drops 4 to 8 redstone dust (about 6), and 1 to 3 times 0 to 2 of glowstone dust, sugar, a spider eye, a glass bottle, gunpowder or sticks (sticks twice as often): sticks in 33% of kills, each of the others in 18%. If it’s killed drinking a potion, 25% of the time that potion too. 5 experience.")],
      ["The black cat", "0 to 2 string (1 in 3 nothing). Better tamed: feed it raw cod or salmon. A tamed black cat looks the same, and keeps creepers and phantoms away."],
      ["Its blocks", "84 spruce planks, 26 spruce stairs (the roof’s edge), 16 oak logs (its corners) and 4 more for every block its stilts reach down, 4 oak fences (two windows and the porch’s posts), a crafting table, a cauldron and the potted mushroom."],
    ],
    mobs: [
      { mob: "witch", how: "One, placed in it as it’s made, standing inside. It never despawns. Not on Peaceful.", chance: "1" },
      { mob: "cat", variant: "black", how: "One black cat, placed with the witch. It never despawns; tame it with raw cod or salmon.", chance: "1" },
      { mob: "witch", how: both("Every monster that spawns in the hut’s box (7 by 9 blocks and 7 high, from its stilts’ tops to 2 over its roof) is a witch, alone: in the dark (light 0), not on Peaceful. Round it they’re rare, as in most of the Overworld.",
        "They spawn at one spot inside, 2 blocks in front of the crafting table, alone: in the dark, not on Peaceful. Round it they’re rare, as in most of the Overworld."), chance: "Spawns" },
      { mob: "cat", variant: "black", how: both("Every animal that spawns in its box is a black cat, on grass (so seldom: the hut’s floor is planks). And where no cat is within 16 blocks, a black cat comes back now and then, as a village’s cats do.",
        "Every animal that spawns in its box is a black cat, on grass (so seldom: the hut’s floor is planks). And where no cat is within 16 blocks, a black cat comes back now and then, as a village’s cats do."), chance: "Respawns" },
    ],
    biomeMobs: { java: ["swamp"], bedrock: ["swamp"] },
    mobFacts: [
      ["Its own", "The witch and the black cat placed with it never despawn. Kill the witch and more come: every monster that spawns in the hut is one."],
      ["The witch", `${MOB_INFO.witch.hp} health. It throws splash potions of Harming, Poison, Slowness and Weakness, and drinks Healing, Fire Resistance, Water Breathing and Swiftness to save itself; it takes 85% less damage from magic. Lightning turns a villager into one.`],
      ["The share", "For what spawns round it: of the swamp’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Swamps: not mangrove swamps.",
      height: "On the surface, at the average height of the ground under it, water counting as ground: so over a pool its stilts stand in the water, a block of air between the water and its floor. It’s 7 by 9 blocks and 5 high, a porch at its front; its 4 oak log stilts are filled down to the ground, however far.",
      often: "The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at a swamp hut in its first 24 by 24 chunks, so two are at least 8 chunks apart; the try fails where it isn’t swamp. So in a wide swamp there’s about one every 512 blocks.",
      find: "A Swamp Hut Map leads to the nearest one: apprentice cartographers of the jungle, snow and taiga kinds can sell one, for 8 emeralds and a compass, up to 12 times before restocking (each offers 2 of the 8 trades of its level). No chest has one. Otherwise look over the swamp for a dark wooden hut on stilts over the water.",
      danger: "The witch: its splash potions of Poison and Harming hurt from afar, Slowness and Weakness make it worse, and it heals itself; rush it or keep out of its throw. More witches spawn in the hut at night. Round it the swamp’s slimes on moonlit nights, and bogged, the poisonous skeletons.",
      about: both("A witch farm: every monster that spawns in its box is a witch, so a dark platform over it (the box reaches 2 blocks over the roof) gives a steady supply of redstone, glowstone, sugar, spider eyes, gunpowder and glass bottles. A black cat to tame, and a red mushroom in a pot. 84 spruce planks and 26 spruce stairs to take.",
        "A witch farm: witches spawn at one spot in it, so they can be collected there and dropped to a killing floor, for redstone, glowstone, sugar, spider eyes, gunpowder and glass bottles. The cauldron’s 1 to 3 potions. A black cat to tame, and a red mushroom in a pot. 84 spruce planks and 26 spruce stairs to take."),
    },
  },
  {
    // How many of each: from Java's templates (structure/igloo/top, middle, bottom) placed as IglooPieces does (tools/structure-pieces.py
    // --igloo builds 2000, from memory of that code: half the time a basement, its ladder shaft 3 to 10 middle pieces); the chest's
    // finds from each edition's chests/igloo_chest (the same in both); the brewing stand's potion, the villager and the zombie villager
    // saved in the bottom template. spawn_overrides is empty: its other mobs are the biome's. Bedrock's igloo is built by code that isn't
    // in its files: shown as Java's but for what the wiki gives (packed ice windows; its villagers snowy, of a random profession; a raid).
    // No map leads to one in either edition (Java's villager_trade, Bedrock's cartographer_trades and both editions' chests checked).
    // Its biomes: Java's has_structure/igloo; the wiki gives no other for Bedrock.
    k: "igloo", n: "Igloo", dim: "overworld", icon: "st:ice",
    say: "A small dome of snow blocks in the snowy plains and taigas, with a bed, a furnace and a crafting table; half have a trapdoor down a long ladder to a hidden basement with a villager and a zombie villager in cells, a brewing stand with a splash potion of Weakness and a chest with a golden apple: all it takes to cure the zombie.",
    loot: [
      { k: "chest", n: "Chest", block: "chest", table: "chests/igloo_chest",
        where: "One in every basement, so in half the igloos: at the back, across from the brewing stand.",
        note: "The chance is one chest’s; only half the igloos have one. × is how many come together." },
      { k: "brewing_stand", n: "Brewing stand", block: "brewing_stand", rows: [["splash_potion", "potion:weakness", 1, 1, 1]],
        where: "One in every basement, so in half the igloos: at the back, by the cauldron, one bottle in it.",
        note: "The chance is one stand’s: always the same potion, not rolled. Only half the igloos have one." },
    ],
    lootFacts: [
      ["The basement", "In half the igloos: a trapdoor under the carpet in the middle of the dome opens on a ladder down to it. Two cells behind iron bars (the villager in one, the zombie villager in the other), the brewing stand, a cauldron two thirds full of water, the chest, a potted cactus, a cobweb, 2 red carpets (one over a block of polished andesite), a sign with arrows pointing to the cells, and 3 torches."],
      ["In the dome", both("A red bed, a furnace and a crafting table, a redstone torch, 9 white and 3 light gray carpets, and two windows of ice: a lit furnace melts them to water.",
        "A red bed, a furnace and a crafting table, a redstone torch, 9 white and 3 light gray carpets, and two windows of packed ice.")],
      ["Blocks to take", "94 snow blocks; in the basement 104 stone bricks, 17 mossy, 8 cracked and 7 chiseled stone bricks, 11 stone, 4 iron bars, 2 spruce stairs and a spruce slab, and 12 stone bricks for each of the shaft’s 3 to 10 sections (140 to 224 stone bricks in all). 9 of its stone bricks are infested (6 plain, 2 chiseled, 1 mossy): mining one lets a silverfish out."],
    ],
    mobs: [
      { mob: "villager", how: both("Only in a basement: placed in one of its cells as it’s made, behind iron bars. A cleric of the plains kind, which loses its job at once, as it can’t reach the brewing stand. It never despawns.",
        "Only in a basement: placed in one of its cells as it’s made, behind iron bars. A snowy villager of a random profession. It never despawns."), chance: "50%" },
      { mob: "zombie_villager", how: both("Only in a basement: placed in the other cell, behind iron bars. A cleric of the plains kind; cured, it’s a villager without a job. It never despawns, and has no sun to burn in.",
        "Only in a basement: placed in the other cell, behind iron bars. A zombie villager of a random profession. It never despawns, and has no sun to burn in."), chance: "50%" },
      { mob: "silverfish", how: "Only in a basement: out of its 9 infested stone bricks (6 plain, 2 chiseled, 1 mossy), one as each is mined; a silverfish that’s hurt calls out the others nearby.", chance: "Up to 9" },
    ],
    biomeMobs: { java: ["snowy_plains", "snowy_taiga", "snowy_slopes"], bedrock: ["snowy_plains", "snowy_taiga", "snowy_slopes"] },
    mobFacts: [
      ["Its own", "Only an igloo with a basement has them, half of all. The bars keep the zombie villager from the villager, and from you."],
      ["Curing", `Everything it takes is in the basement: throw the brewing stand’s splash potion of Weakness at the zombie villager, then feed it the chest’s golden apple. It shakes, and a few minutes later it’s a villager. ${MOB_INFO.zombie_villager.about.replace(/^Cure it: [^.]*\. /, "")}`],
      ["The share", "For what spawns round it: of the snowy biome’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Snowy plains and snowy taigas, and seldom snowy slopes.",
      height: "On the surface: its floor replaces the ground’s top block, at the height of the ground at its front. The dome is 7 by 8 blocks and 5 high. Half have a basement 7 by 9 and 6 high: its ladder shaft is 3 to 10 sections of stone bricks (13 to 34 ladders), so its floor is 15 to 36 blocks under the dome’s, each depth 3 apart as likely as the next. Without a basement, a snow block is where the trapdoor would be. On a cliff or over a cave, the shaft or basement can show.",
      often: "The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at an igloo in its first 24 by 24 chunks, so two are at least 8 chunks apart; the try fails where it isn’t one of its snowy biomes. So in a wide snowy plain there’s about one every 512 blocks.",
      find: both("No map leads to one, in either edition: no cartographer sells one and no chest holds one. Look over the snowy plains and taigas for a white dome a little higher than the snow, its doorway and its two ice windows.",
        "No map leads to one, in either edition: no cartographer sells one and no chest holds one. Look over the snowy plains and taigas for a white dome a little higher than the snow, its doorway and its two windows of packed ice."),
      danger: both("The basement’s 9 infested stone bricks: mine the walls carefully, or a silverfish comes out, and others with it. A long fall down the shaft. Round it, the snowy biomes’ strays at night (skeletons with arrows of Slowness), and powder snow on the slopes.",
        "The basement’s 9 infested stone bricks: mine the walls carefully, or a silverfish comes out, and others with it. A long fall down the shaft. With a villager, a bed and a brewing stand, an igloo with a basement counts as a village: walk in with Bad Omen and a raid starts. Round it, the snowy biomes’ strays at night (skeletons with arrows of Slowness), and powder snow on the slopes."),
      about: "Curing a zombie villager: the splash potion of Weakness and the golden apple are in the basement with it, in half the igloos. A bed to sleep in and set your spawn, a furnace and a crafting table on a cold first night. A brewing stand and a cauldron to take, a golden apple, and in 1 chest in 13 an emerald.",
    },
  },
  {
    // How many of each: from Java's templates (structure/ruined_portal/portal_1-10, giant_portal_1-3) placed as RuinedPortalStructure and
    // RuinedPortalPiece do (tools/structure-pieces.py --ruined-portal builds 2000 of each kind on flat ground, from memory of that code: the
    // setups, a giant 1 in 20, the processors: gold 30% gone, lava and netherrack to magma, stone bricks aged by the kind's mossiness,
    // obsidian 15% crying, blackstone in the Nether, vines and leaves); the kinds are Java's seven structures in one set (ruined_portals:
    // spacing 40, separation 15), their setups and biome tags (has_structure/ruined_portal_*). The gold blocks' figures are exact from the
    // templates. The chest's loot from each edition's chests/ruined_portal (the same in both). spawn_overrides are empty. Bedrock's portals
    // are built by code that isn't in its files: shown as Java's but for what the Minecraft Wiki gives (crying obsidian 1 in 5, no jungle
    // leaves). No map leads to one in either edition (Java's villager_trade, Bedrock's cartographer_trades and both editions' chests).
    k: "ruined_portal", n: "Ruined Portal", dim: "overworld", icon: "st:crying_obsidian",
    say: "The broken frame of a nether portal, of obsidian and crying obsidian, on a patch of netherrack, magma and lava, with a chest of gold, flint and steel and obsidian, and blocks of gold: finish the frame and light it for an early way to the Nether. Everywhere but the deep dark, and in the Nether too.",
    loot: [
      { k: "chest", n: "Chest", block: "chest", table: "chests/ruined_portal", where: "One in every ruined portal, beside its frame, in the open or half under its netherrack." },
      { k: "gold", n: "Gold blocks", block: "gold_block", rows: [["gold_block", "", 1, 6, 0.797]],
        where: "Placed with it, round the frame: 1 to 3 in a small portal (one of the ten has none), 2 to 6 in a giant one, each left out 3 times in 10. About 1.3 a portal.",
        note: "The chance is that a portal has at least one. Mining one takes an iron pickaxe or better." },
    ],
    kinds: [
      rpKind("standard", "Standard ruined portal", "st:obsidian", {
        say: "In plains, forests, taigas, snowy plains, savannas, by rivers and beaches, and in caves: half stand on the surface, half are buried deep underground.",
        blocks: "About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 stone bricks, slabs and stairs, half of them weathered: cracked, and 1 in 5 of those mossy. In a snowy biome it’s cold: no magma, and its lava is netherrack.",
        biomes: ["beach", "snowy_beach", "river", "frozen_river", "taiga", "snowy_taiga", "old_growth_pine_taiga", "old_growth_spruce_taiga", "forest", "flower_forest", "birch_forest", "old_growth_birch_forest", "dappled_forest", "dark_forest", "pale_garden", "grove", "mushroom_fields", "ice_spikes", "dripstone_caves", "lush_caves", "sulfur_caves", "savanna", "snowy_plains", "plains", "sunflower_plains"],
        where: "Plains and sunflower plains, forests (birch, flower, dark, dappled and old growth birch forests and the pale garden), taigas and the grove, snowy plains and ice spikes, savannas, rivers and beaches, mushroom fields, and lush, dripstone and sulfur caves.",
        height: "Half are buried, in a pocket of air the shape of the ruin: anywhere from Y −49 to just under the surface, every height as likely, so most lie deep. Half stand on the surface, their floor in place of the ground’s top block.",
        find: "Look over the land for a patch of netherrack and magma round a black frame, often with lava. A buried one shows nothing: it turns up while mining or caving, a pocket of netherrack in the stone.",
      }),
      rpKind("desert", "Desert ruined portal", "st:sandstone", {
        say: "Half buried in the desert’s sand: only its top 2 to 8 layers stick out.",
        blocks: "About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 stone bricks, slabs and stairs, half of them cracked, none mossy. Never cold.",
        biomes: ["desert"], where: "Deserts.",
        height: "Partly buried: sunk into the sand so that only its top 2 to 8 layers are over the ground, every depth as likely. A small one’s frame can be all but buried.",
        find: "Look over the dunes for obsidian, netherrack or stone bricks poking out of the sand: the rest is under it. Dig round the frame for the chest.",
      }),
      rpKind("jungle", "Jungle ruined portal", "st:vine", {
        say: "On the jungle floor, overgrown: mossy stone bricks, vines on every side and jungle leaves over its netherrack.",
        blocks: both("About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 stone bricks, slabs and stairs, 4 in 5 of the weathered ones mossy (about 19 mossy). Vines hang on its blocks (about 15) and jungle leaves grow on half its netherrack. Never cold.",
          "About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 stone bricks, slabs and stairs, 4 in 5 of the weathered ones mossy (about 19 mossy). Vines hang on its blocks (about 15). Never cold."),
        biomes: ["jungle", "sparse_jungle", "bamboo_jungle"], where: "Jungles, sparse jungles and bamboo jungles.",
        height: "On the surface, its floor in place of the ground’s top block.",
        find: both("Hard to see under the canopy and its own leaves: look for netherrack and a black frame on the jungle floor, and for jungle leaves growing out of the ground where there’s no tree.", "Hard to see under the canopy: look for netherrack and a black frame on the jungle floor."),
      }),
      rpKind("swamp", "Swamp ruined portal", "st:lily_pad", {
        say: "On the bottom of the swamp’s water, or on its ground where there’s none: mossy, hung with vines, its lava all turned to magma.",
        blocks: "About 100 netherrack in and under it and about 18 magma: all its lava is magma, so no lava. Some 35 stone bricks, slabs and stairs, half of the weathered ones mossy (about 11 mossy); vines hang on its blocks (about 20). Never cold.",
        biomes: ["swamp", "mangrove_swamp"], where: "Swamps and mangrove swamps.",
        height: "On the floor: under a pool its floor is the pool’s bottom, so its lower part is under water; elsewhere it stands on the ground.",
        find: "Look in the swamp’s shallow water for a black frame and stone bricks under the surface, and for netherrack on its banks.",
      }),
      rpKind("mountain", "Mountain ruined portal", "st:stone", {
        say: "In the mountains, hills and badlands: half on the slopes, half buried inside the mountain in a pocket of air.",
        blocks: "About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 stone bricks, slabs and stairs, half of them weathered: cracked, and 1 in 5 of those mossy. High up, where it snows, it’s cold: no magma, and its lava is netherrack.",
        biomes: ["badlands", "eroded_badlands", "wooded_badlands", "windswept_hills", "windswept_forest", "windswept_gravelly_hills", "savanna_plateau", "windswept_savanna", "stony_shore", "meadow", "frozen_peaks", "jagged_peaks", "stony_peaks", "snowy_slopes", "cherry_grove"],
        where: "Badlands (wooded and eroded too), windswept hills, forests and gravelly hills, savanna plateaus and windswept savannas, stony shores, meadows and cherry groves, and the peaks and snowy slopes.",
        height: "Half are inside the mountain, in a pocket of air the shape of the ruin: anywhere from Y 70 to just under the surface, every height as likely (at the surface where that’s under 70). Half stand on the surface, their floor in place of the ground’s top block.",
        find: "Look over the slopes for netherrack and a black frame. One inside the mountain shows nothing: it turns up while tunnelling, a pocket of netherrack in the rock.",
      }),
      rpKind("ocean", "Ocean ruined portal", "st:magma_block", {
        say: "On the sea floor: mossy, its lava all turned to magma. It can’t be lit until the water is out of its frame.",
        blocks: "About 100 netherrack in and under it and about 18 magma: all its lava is magma, so no lava. Some 35 stone bricks, slabs and stairs, 4 in 5 of the weathered ones mossy (about 18 mossy). In a frozen or cold ocean it’s cold: less magma (about 11, its lava’s), none in its netherrack.",
        biomes: ["ocean", "deep_ocean", "cold_ocean", "deep_cold_ocean", "frozen_ocean", "deep_frozen_ocean", "lukewarm_ocean", "deep_lukewarm_ocean", "warm_ocean"], water: true,
        where: "Every ocean: ocean, deep, cold, deep cold, frozen, deep frozen, lukewarm, deep lukewarm and warm ocean.",
        height: "On the sea floor, its floor in place of the floor’s top block, under all the water over it.",
        find: "Swim or sail over the sea and look down for netherrack and magma on the floor; its magma’s bubbles pull you down. A Night Vision potion helps.",
        danger: "Drowning, and its magma blocks: their bubble columns drag you to the bottom and the blocks burn. Drowned in the dark. To light it, wall it in and pour the water out, or fill the frame with blocks and dig them out.",
      }),
      rpKind("nether", "Nether ruined portal", "st:iron_chain", {
        dim: "nether",
        say: "In the Nether: its stone bricks are blackstone, its iron bars chains. Finished and lit, it leads back to the Overworld.",
        blocks: "About 100 netherrack in and under it, 10 of it magma, and in 2 portals in 3 a pool of lava (about 8 blocks); some 35 polished blackstone bricks, slabs and stairs instead of stone ones, half of them cracked; chains instead of iron bars. Never mossy, never cold.",
        biomes: ["nether_wastes", "crimson_forest", "warped_forest", "soul_sand_valley", "basalt_deltas"],
        where: "Every Nether biome: nether wastes, crimson and warped forests, soul sand valleys and basalt deltas.",
        height: "Half at Y 27 to 29, by the lava sea (its surface is at 31), half anywhere from Y 29 to 100; either way moved down until it rests on the ground.",
        find: "Look for a black frame and polished blackstone among the netherrack; many are down by the lava sea.",
        danger: "Piglins: mine its gold blocks or open its chest where one sees you and they all turn on you; wear a piece of gold armor (the chest may have one) and they leave you be. The lava sea beside many, ghasts over it, and its magma blocks.",
        about: "A way home: finish the frame and light it, and it leads back to the Overworld. Gold to barter with piglins (an ingot each), golden gear so they leave you be, and the chest’s golden apples. Its crying obsidian makes respawn anchors.",
      }),
    ],
    mobs: [],
    mobFacts: [
      ["None of its own", "No mob is placed with it and it has no spawner: what comes round it is the biome’s. Its netherrack and magma bring no Nether mobs."],
      ["Once lit", "Finish the frame and light it, and in the Overworld its portal blocks now and then let a zombified piglin through, on Normal and Hard; mobs can walk through it either way."],
      ["The share", "For what spawns round it: of that biome’s spawns of the same kind, monsters with monsters, animals with animals, and so on."],
    ],
  },
  {
    // How many of each: from Java's code and data (tools/structure-pieces.py --buried-treasure: the structure, its set (buried_treasures:
    // random_spread, spacing 1, frequency 0.01, locate_offset 9 0 9) and its biome tag (is_beach); where the chest goes from memory of
    // BuriedTreasurePieces: down its column to the first block over sandstone or stone, what's round it filled in); the chest's finds from
    // each edition's own table (chests/buried_treasure, Bedrock's chests/buriedtreasure: the same but for its TNT, 1 to 5 a stack). No mob
    // is placed with it and spawn_overrides is empty. Bedrock's from the Minecraft Wiki: stony shores too, the chest at the chunk's 8, 8,
    // far more common (no numbers), the map's arrow over the X. Its map: both editions' shipwreck map chests (always) and ocean ruin chests
    // (41.7% small, 43.5% big); no cartographer sells one (Java's villager_trade, Bedrock's cartographer_trades).
    k: "buried_treasure", n: "Buried Treasure", dim: "overworld", icon: "st:heart_of_the_sea",
    say: "A single chest buried under a beach, a few blocks down: always a heart of the sea, found nowhere else, with iron, gold, emeralds and diamonds. A buried treasure map, from a shipwreck or an ocean ruin, marks it with a red X.",
    loot: [
      { k: "chest", n: "Chest", block: "chest", table: { java: "chests/buried_treasure", bedrock: "chests/buriedtreasure" },
        where: both("The only thing it has: one chest, at the chunk’s block 9, 9 (right under the map’s X), lying on the first sandstone or stone under the sand.",
          "The only thing it has: one chest, at the chunk’s block 8, 8 (under the map’s X), lying on the first sandstone or stone under the sand.") },
    ],
    mobs: [],
    biomeMobs: { java: ["beach", "snowy_beach"], bedrock: ["beach", "snowy_beach", "stony_shore"] },
    mobFacts: [
      ["None of its own", "No mob is placed with it and it has no spawner: what comes round it is the beach’s."],
      ["Under the sea", "Where its spot is under water, drowned come from the sea beside it at night: the chest holds 0 to 2 potions of Water Breathing for the dig."],
      ["The share", "For what spawns round it: of the beach’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: both("Beaches and snowy beaches: the chunk’s middle must be beach, so the chest itself can be a block or two into the sea.",
        "Beaches, snowy beaches and stony shores."),
      height: "Buried: going down from the top of the ground (or of the sea floor) at its spot, the chest lies on the first sandstone, stone, andesite, granite or diorite. A beach’s sand is 3 or 4 deep over sandstone, so it’s usually 2 or 3 blocks down, in the sand; on a gravelly shore, in the gravel over stone. Any air or water round it is filled in with the block it replaced, so it’s never in the open; still touching water, it’s waterlogged. Over a cave it can lie much deeper. Nothing else is built: it’s the smallest structure, one chest.",
      often: both("Every chunk whose middle is beach gets a try, which passes 1 time in 100: about one in every 100 chunks of beach (25,600 square blocks). A stretch of 69 beach chunks has one half the time, 300 chunks 95% of the time; two can be in chunks side by side.",
        "Every chunk whose middle is beach can have one, far more often than in Java’s 1 in 100: beaches have them close together."),
      find: both("A buried treasure map leads to the nearest one: every shipwreck’s map chest holds one (73% of beached wrecks and 80% of sunken ones have that chest), and so do 41.7% of small and 43.5% of big ocean ruin chests. No cartographer sells one. Go to the red X: the chest is at the chunk’s block 9, 9, right under the X’s middle (x and z each 9 past a multiple of 16), 2 or 3 blocks down. Your arrow is drawn under the X when you stand on it. A map leads to the nearest treasure, found or not, so maps from one place lead to the same one.",
        "A buried treasure map leads to the nearest one: every shipwreck’s map chest holds one (73% of beached wrecks and 80% of sunken ones have that chest), and so do 41.7% of small and 43.5% of big ocean ruin chests. No cartographer sells one. Go to the red X: the chest is at the chunk’s block 8, 8 (x and z each 8 past a multiple of 16), 2 or 3 blocks down. Your arrow is drawn over the X when you stand on it. A map leads to the nearest treasure, found or not, so maps from one place lead to the same one."),
      danger: "Little: digging down in sand or gravel, which falls in from the sides; under the sea, drowning (the chest’s potions of Water Breathing help on the way out) and the drowned at night. Its TNT doesn’t go off by itself.",
      about: both("The heart of the sea: one in every chest, found nowhere else. With 8 nautilus shells round it, it crafts a conduit, which gives Conduit Power underwater (breathing, seeing and mining as on land) and strikes hostile mobs near it. Iron (99%, about 9 ingots), gold (88%, about 5), emeralds and diamonds (53% each), TNT (63%), potions of Water Breathing (67%), cooked cod and salmon, an iron sword, an iron spear or a leather tunic (1 in 6 each), and nautilus armor in 1 chest in 5.",
        "The heart of the sea: one in every chest, found nowhere else. With 8 nautilus shells round it, it crafts a conduit, which gives Conduit Power underwater (breathing, seeing and mining as on land) and strikes hostile mobs near it. Iron (99%, about 9 ingots), gold (88%, about 5), emeralds and diamonds (53% each), TNT (63%, up to 5 a stack), potions of Water Breathing (67%), cooked cod and salmon, an iron sword, an iron spear or a leather tunic (1 in 6 each), and nautilus armor in 1 chest in 5."),
    },
  },
  {
    // How many of each: from Java's pieces (tools/structure-pieces.py --outpost builds 5000 outposts as JigsawPlacement does, with its
    // use_expansion_hack, the overgrown tower's 1 in 20 laid over the tower block by block, as if on flat land); the chest's loot from each
    // edition's own table; its only container is that chest (the user's choice: its features and blocks are told in facts, not boxes). Bedrock's layout isn't in its files: it's shown as
    // Java's but for its foundations (from the Minecraft Wiki). Spawning: Java's spawn_overrides and its code (PatrollingMonster's spawn
    // rule, the 6% captains of finalizeSpawn), from memory; Bedrock's is in its code: where and how many from the Minecraft Wiki, the light
    // and captains shown as Java's.
    k: "pillager_outpost", n: "Pillager Outpost", dim: "overworld", icon: "st:crossbow",
    say: "A dark oak watchtower flying ominous banners, with cages, tents and targets round it, where pillagers keep spawning by day and night and their captains carry the bottles that start raids.",
    loot: [
      { k: "chest", n: "Watchtower chest", block: "chest", table: "chests/pillager_outpost",
        where: "One in every outpost, the only container it has: on the watchtower’s top floor, 14 blocks up, under its roof." },
    ],
    lootFacts: [
      ["Round the tower", "About 11 features an outpost (9 to 14): cages, tents, targets and log piles, on three sides of the tower, each standing on the ground where it is. Each of 45 spots tries for one, 7 in 13 of the time, and keeps it if it fits."],
      ["Foundations", both("", "Its tower’s foot reaches down to the ground in cobblestone and dark oak planks, its tents’ and cages’ in dark oak planks, its log piles’ in dark oak logs and its targets’ in cobblestone.")],
      ["Blocks to take", "About 350 dark oak planks, 290 birch planks, 200 cobblestone, 220 dark oak logs (with the cages’ and the log piles’) and 200 dark oak fences, and its white wool, pumpkins, hay and crafting tables."],
    ],
    mobs: [
      { mob: "pillager", how: both("Every monster that spawns in its box (72 by 72 blocks round the tower, from 12 under its foot to 12 over its roof) is a pillager, alone: in block light 8 or less, so by day too; not on Peaceful. They keep coming while you’re near, as many as the monster cap allows, and despawn as other monsters do. 6% are captains.",
        "At a few spots by the tower: 1 to 4 columns 8 blocks apart, by which way its door faces, on the highest free block up to 18 blocks over its bottom floor, with a clear space 2 by 2 by 2. At most 8 at a time, in block light 8 or less, so by day too; not on Peaceful. 6% are captains."), chance: both("Spawns", "Up to 8") },
      { mob: "allay", how: "Placed as it’s made: 2 in each allay cage, behind its fences. 80% of outposts have an allay cage, about 1.9 where they do (1 to 4), so about 4 allays. They never despawn.", chance: "80%" },
      { mob: "iron_golem", how: "Placed as it’s made: 1 in each iron golem cage. 79% of outposts have one, about 1.9 where they do (1 to 4). It punches pillagers through the fences, and fights them once let out. It never despawns.", chance: "79%" },
      { near: true, mob: "zombie", how: both("Round it in the dark, as in the biome: about 1 in 5 of its monster spawns, in groups of 4. Not in its box.", "Round it in the dark, as in the biome: 1 in 5 of its monster spawns, 2 to 4 together. Not in its box."), chance: "Round it" },
      { near: true, mob: "skeleton", how: both("Round it in the dark, as in the biome: about 1 in 5 of its monster spawns, in groups of 4. Not in its box.", "Round it in the dark, as in the biome: 1 in 6 of its monster spawns, 1 or 2 together. Not in its box."), chance: "Round it" },
      { near: true, mob: "creeper", how: both("Round it in the dark, as in the biome: about 1 in 5 of its monster spawns, in groups of 4. Not in its box.", "Round it in the dark, as in the biome: 1 in 5 of its monster spawns, alone. Not in its box."), chance: "Round it" },
      { near: true, mob: "spider", how: both("Round it in the dark, as in the biome: about 1 in 5 of its monster spawns, in groups of 4. Not in its box.", "Round it in the dark, as in the biome: 1 in 5 of its monster spawns, alone. Not in its box."), chance: "Round it" },
      { near: true, mob: "enderman", how: both("Round it in the dark, as in the biome: 1 in 50 of its monster spawns, 1 to 4 together. Not in its box.", "Round it in the dark, as in the biome: 1 in 50 of its monster spawns, 1 or 2 together. Not in its box."), chance: "Rare" },
      { near: true, mob: "witch", how: "Round it in the dark, as in the biome: 1 in 100 of its monster spawns, alone. Not in its box.", chance: "Rare" },
    ],
    mobFacts: [
      ["Only pillagers", "Inside its box pillagers take the place of every other monster, by day and by night: the biome’s monsters spawn only round it (husks too in deserts, strays in snowy plains). Its animals still spawn there, as in the biome."],
      ["Captains", both("About 1 pillager in 17 that spawns there (6%) is a captain, an ominous banner on its head. It always drops the banner, and an Ominous Bottle of Bad Omen I to V, at random, however it dies.",
        "About 1 pillager in 17 that spawns there (6%) is a captain, an ominous banner on its head. It always drops the banner, and, killed by a player, an Ominous Bottle of Bad Omen I to V, at random.")],
      ["Bad Omen", both("Killing a captain no longer gives it: drinking its bottle does, for 100 minutes, at the bottle’s level (milk clears it). Walk into a village with it and it turns into Raid Omen, and 30 seconds later a raid starts there; level II or more adds a wave. Walk into trial chambers and it turns into Trial Omen instead, and their spawners turn ominous. On Peaceful no raid starts.",
        "Killing a captain no longer gives it: drinking its bottle does, for 100 minutes, at the bottle’s level (milk clears it). Walk into a village with it and it turns into Raid Omen, and 30 seconds later a raid starts there. Walk into trial chambers and it turns into Trial Omen instead, and their spawners turn ominous. On Peaceful no raid starts.")],
      ["Pillagers", both(`${MOB_INFO.pillager.hp} health. They shoot their crossbows every 3 seconds from up to 8 blocks away, and see you from 32: 2–3 damage on Easy, 3–5 on Normal, 5–7 on Hard.`,
        `${MOB_INFO.pillager.hp} health. They shoot their crossbows every 3 seconds from up to 8 blocks away, and see you from 16: 3–5 damage.`)],
      ["Their drops", both("Killed by a player, 8.5% drop their crossbow (1% more for each level of Looting), worn and now and then enchanted; nothing else but a captain’s banner and bottle. 5 experience, and 1 to 3 more for each piece of gear.",
        "Killed by a player, 8.5% drop their crossbow (1% more for each level of Looting), worn and now and then enchanted, and 0 to 2 arrows (Looting adds up to 1 more); and a captain’s banner and bottle. 5 experience, and 1 to 3 more for each piece of gear.")],
      ["The cages", "Break a fence to let them out. An allay given an item follows you and gathers more of it. An iron golem from a cage isn’t yours: hit it and it fights you. Either can be led away on a lead."],
    ],
    where: {
      biomes: both("Plains, deserts, savannas, snowy plains and taigas, as villages, and up the mountains: meadows, groves, snowy slopes, cherry groves and the jagged, frozen and stony peaks.",
        "Plains and sunflower plains, deserts, savannas, snowy plains, taigas and snowy taigas, and up the mountains: meadows, groves, snowy slopes, cherry groves and the jagged, frozen and stony peaks."),
      height: both("On the surface, wherever the ground is, the land round its tower smoothed in. The watchtower is 15 blocks square and 21 high, four floors, its chest on the top one; its cages, tents, targets and log piles stand round it on three sides, on the ground itself, all of it within about 48 by 48 blocks.",
        "On the surface, wherever the ground is, its tower’s foundations reaching down to it. The watchtower is 15 blocks square and 21 high, four floors, its chest on the top one; its cages, tents, targets and log piles stand round it on three sides, on the ground itself, all of it within about 48 by 48 blocks."),
      often: both("The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at an outpost in its first 24 by 24 chunks, so two are at least 8 chunks apart. Only 1 try in 5 goes ahead, and it fails where the biome isn’t right or a village could start within 10 chunks (160 blocks), so they’re far apart, on average more than 1,000 blocks.",
        "The Overworld is split into regions of 32 by 32 chunks (512 blocks square), each with one try at an outpost in its first 24 by 24 chunks, so two are at least 8 chunks apart. Only 1 try in 5 goes ahead, and it fails where the biome isn’t right, so they’re far apart, on average more than 1,000 blocks. It can be near a village, even in one."),
      find: both("No map, trade or chest leads to one. Look over plains, deserts, savannas, taigas and snowy plains for its dark tower, taller than the trees, ominous banners hanging from it. It’s never within 10 chunks of a village.",
        "No map, trade or chest leads to one. Look over plains, deserts, savannas, taigas and snowy plains for its dark tower, taller than the trees, ominous banners hanging from it; now and then one stands by a village or in it."),
      danger: both("Pillagers: their bolts reach 8 blocks, from the tower’s top and the ground round it, and they spawn by day as by night, more coming while you’re near. A shield stops the bolts; fight from cover, or go up the tower’s stairs fast. Its captains’ bottles start a raid if drunk and carried into a village: hold off until you’re ready. Patrols of pillagers also roam the land, wherever you are. And the night’s monsters round it.",
        "Pillagers: their bolts reach 8 blocks, from the tower’s top and the ground round it, and they spawn by day as by night, up to 8 at a time. A shield stops the bolts; fight from cover, or go up the tower’s stairs fast. Its captains’ bottles start a raid if drunk and carried into a village: hold off until you’re ready. Patrols of pillagers also roam the land, wherever you are. And the night’s monsters round it."),
      about: both("Allays (80% of outposts, about 4 where they are) and iron golems (79%, about 2). The Sentry armor trim: found nowhere else, 2 at a time in 1 chest in 4; 7 diamonds and a block of cobblestone copy one. Goat horns: in half its chests, one of Ponder, Sing, Seek and Feel. A crossbow in half its chests, and now and then from its pillagers. Ominous bottles from its captains, for raids (totems of undying from their evokers, emeralds, and Hero of the Village’s cheaper trades) and ominous trials. 8 ominous banners. And raid farms: pillagers keep spawning in its box, captains with bottles among them.",
        "Allays (80% of outposts, about 4 where they are) and iron golems (79%, about 2). The Sentry armor trim: found nowhere else, 2 at a time in 1 chest in 4; 7 diamonds and a block of cobblestone copy one. Goat horns: in half its chests, one of Ponder, Sing, Seek and Feel. A crossbow in half its chests, and now and then from its pillagers. Ominous bottles from its captains, for raids (totems of undying from their evokers, emeralds, and Hero of the Village’s cheaper trades) and ominous trials. 8 ominous banners. And raid farms: pillagers keep spawning at its spots, captains with bottles among them."),
    },
  },
  {
    // How many of each: from Java's pieces (tools/structure-pieces.py --village builds 2000 villages of each kind, and 1000 abandoned
    // ones, as JigsawPlacement does, with its use_expansion_hack, as if on level ground: there a house whose door is 2 or more blocks
    // up its template never fits); the chests' loot from each edition's own tables, and each find's chance in a village from both.
    // Bedrock's villages are built from pieces that aren't in its files: shown as Java's, but for the fisher cottage (Bedrock has no
    // village_fisher table) and its villagers' babies and nitwits (villager_v2's spawn_from_village). Golem and cat spawning, sieges and
    // raids are Java's code (from memory, checked against the Minecraft Wiki) and the wiki's for Bedrock.
    k: "village", n: "Village", dim: "overworld", icon: "st:bell",
    say: "Houses, farms and job sites round a bell, where villagers live, work and trade, guarded by an iron golem. Each is one of five kinds, by the biome it stands in.",
    kinds: [
      {
        k: "plains", n: "Plains village", icon: "st:oak_log",
        say: "Oak and cobblestone houses round a well or a fountain, among wheat, carrot and potato farms, in plains and meadows.",
        loot: [
          { k: "house", n: "House chests", block: "chest", table: "chests/village/village_plains_house",
            where: "In 3 of its kinds of house: small house 7, the big house and medium house 2, one in each. About 2 a village (1 to 4 in 9 villages in 10 that have any), and 80% have one or more." },
          { k: "tannery", n: "Tannery chest", block: "chest", table: "chests/village/village_tannery", where: "In the tannery, by its cauldrons: 32% of villages have one, now and then two." },
          { k: "cartographer", n: "Cartographer’s chest", block: "chest", table: "chests/village/village_cartographer", where: "In the cartographer’s house, by its cartography table: 25% of villages have one." },
          { k: "weaponsmith", n: "Weaponsmith’s chest", block: "chest", table: "chests/village/village_weaponsmith", where: "In the weaponsmith’s house, by its lava, furnaces and grindstone: 20% of villages have one." },
          { k: "fisher", n: "Fisher’s chest", block: "chest", table: "chests/village/village_fisher", ed: "java",
            where: "In the fisher cottage, by its barrel. Its door is two blocks up its foundation, so it only fits where the ground beside the street is higher than the street: never in a village on level ground, now and then on hills." },
        ],
        lootFacts: [
          ["Job sites", "About 7 job site blocks a village (1 to 24): composters by the farms (about 2), brewing stands in the temples, stonecutters, blast furnaces, lecterns in the libraries, the tannery’s cauldrons and the rest. Most villagers find one, not all."],
          ["Beds", "About 10 a village (4 to 17), in its houses: one for each villager placed, more or less."],
          ["Bells", "One at the meeting point, and another in each meeting point among the houses: 44% of plains villages have two or more."],
          ["Farms", villageCrops("wheat (half the blocks), carrots (3 in 10), potatoes (1 in 7) and beetroots (1 in 18)")],
          ["On hills", "Its fisher cottage and small house 8 only fit where the ground beside the street is higher than the street: on level ground it has neither."],
          ["Abandoned", villageAbandoned("plains", { look: "no doors or torches, mossy cobblestone, and cobwebs in its walls and half its windows", webs: 165, zombies: 7, cats: 1.6 })],
        ],
        mobs: villageMobs({ villagers: [9.9, 5, 16], babies: 0.85, nitwits: 0.81, cats: [2.2, 1, 4], golem: 1,
          pens: [["cow", 1.508, 0.471], ["pig", 1.449, 0.459], ["horse", 0.69, 0.348], ["sheep", 0.542, 0.233]], zombies: [7.3, 3, 13] }),
        biomeMobs: { java: ["plains", "meadow"], bedrock: ["plains", "sunflower_plains", "meadow"] },
        where: villageWhere({ biomes: both("Plains and meadows.", "Plains, sunflower plains and meadows."), across: 140, find: villageFind("Plains", "desert, savanna, snowy and taiga") },
          "Trading: about 10 villagers to give jobs. Beds, about 10, to sleep in and set your spawn. Food: bread in 82% of villages’ chests, apples (73%), potatoes (70%), and the farms. In its chests, as a whole village: emeralds 36%, a saddle 9%, obsidian and iron armor 5%, diamonds 3%, horse armor 1%, and a bundle 57%. The iron golem’s iron, and an iron farm: villagers with beds call up more. Curing zombie villagers for cheap trades."),
      },
      {
        k: "desert", n: "Desert village", icon: "st:smooth_sandstone",
        say: "Sandstone and terracotta houses round a well, with cactus, wheat, beetroot and melon farms and a camel tied by the bell, in deserts.",
        loot: [
          { k: "house", n: "House chests", block: "chest", table: "chests/village/village_desert_house",
            where: "In 4 of its kinds of house: small houses 4 and 6 and medium houses 1 and 2, one in each. About 3 a village (1 to 7 in 9 villages in 10 that have any), and 94% have one or more." },
          { k: "weaponsmith", n: "Weaponsmith’s chest", block: "chest", table: "chests/village/village_weaponsmith", where: "In the weaponsmith’s house, by its lava and grindstone: 17% of villages have one." },
          { k: "temple", n: "Temple chest", block: "chest", table: "chests/village/village_temple", where: "In one of its two temples, by the brewing stand: only 4% of villages have one." },
          { k: "toolsmith", n: "Tool smith’s chest", block: "chest", table: "chests/village/village_toolsmith",
            where: "In the tool smith’s house, by its smithing table. Its door is three blocks up its foundation, so it only fits where the ground beside the street is higher than the street: never in a village on level ground, now and then on dunes." },
        ],
        lootFacts: [
          ["Job sites", "About 5 job site blocks a village (0 to 21): composters by the farms (about 2), cartography tables, lecterns, stonecutters, smokers, blast furnaces, looms, and the fisher’s 6 barrels in 1 village in 8."],
          ["Beds", "About 13 a village (5 to 23), more than any other kind."],
          ["Farms", villageCrops("wheat (7 in 10 blocks), beetroots (2 in 10) and melons (1 in 12)")],
          ["Cactus", "About 4 patches of cactus and 4 piles of hay bales by its streets."],
          ["On hills", "Its large farm (the building it picks most), tannery and tool smith’s house only fit where the ground beside the street is higher than the street: on level ground it has none of them."],
          ["Abandoned", villageAbandoned("desert", { look: "no doors or torches, and cobwebs in its sandstone and terracotta walls", webs: 140, zombies: 10, cats: 5 })],
        ],
        mobs: villageMobs({ villagers: [13, 6, 22], babies: 1.08, nitwits: 1.1, cats: [4.9, 2, 9], golem: 1, camel: true,
          pens: [["sheep", 0.41, 0.189], ["cow", 0.308, 0.148], ["pig", 0.319, 0.147], ["horse", 0.072, 0.049]], zombies: [9.7, 3, 18] }),
        biomeMobs: { java: ["desert"], bedrock: ["desert"] },
        where: villageWhere({ biomes: "Deserts.", across: 105, find: villageFind("Desert", "savanna and jungle") },
          "Trading: about 13 villagers, the most of any kind, and 13 beds. Food: bread in 91% of villages’ chests, the farms’ wheat, beetroots and melons. Cactus and dead bushes in most villages’ chests, and books (36%). In its chests, as a whole village: emeralds 37%, iron armor 4%, a saddle 3%, diamonds 3%, horse armor 1%, and a bundle 66%. A camel by the bell. Curing zombie villagers for cheap trades."),
      },
      {
        k: "savanna", n: "Savanna village", icon: "st:acacia_log",
        say: "Acacia houses with orange terracotta round a well or a fountain, among wide wheat and melon farms, in savannas.",
        loot: [
          { k: "house", n: "House chests", block: "chest", table: "chests/village/village_savanna_house",
            where: "In 5 of its kinds of house: small houses 2, 4 and 7 and medium houses 1 and 2, one in each. About 3 a village (1 to 6 in 9 villages in 10 that have any), and 95% have one or more." },
          { k: "tannery", n: "Tannery chest", block: "chest", table: "chests/village/village_tannery", where: "In the tannery: 57% of villages have one (1 to 3)." },
          { k: "cartographer", n: "Cartographer’s chest", block: "chest", table: "chests/village/village_cartographer", where: "In the cartographer’s house, by its cartography table: 53% of villages have one (1 to 3)." },
          { k: "mason", n: "Mason’s chest", block: "chest", table: "chests/village/village_mason", where: "In the mason’s house, by its stonecutter: 31% of villages have one." },
          { k: "butcher", n: "Butcher’s chest", block: "chest", table: "chests/village/village_butcher", where: "In one of its two butcher’s shops, by the smoker: 21% of villages have one." },
          { k: "weaponsmith", n: "Weaponsmith’s chest", block: "chest", table: "chests/village/village_weaponsmith", where: "In one of its two weaponsmith’s houses: 9% of villages have one." },
        ],
        lootFacts: [
          ["Job sites", "About 8 job site blocks a village (0 to 22): composters by its farms, and the job sites of its many workshops."],
          ["Beds", "About 8 a village (3 to 14)."],
          ["Bells", "One at the meeting point; 12% of savanna villages have a second."],
          ["Farms", villageCrops("wheat (9 in 10 blocks) and melons (1 in 10), in wide fields")],
          ["On hills", "Its shepherd’s house (the building it picks most), fisher cottage, small farm, second large farm and one of its animal pens only fit where the ground beside the street is higher than the street: on level ground it has none of them, so no loom or fisher’s barrel."],
          ["Abandoned", villageAbandoned("savanna", { look: "no doors or torches, and cobwebs in its acacia and terracotta walls and half its windows", webs: 270, zombies: 6, cats: 2.5 })],
        ],
        mobs: villageMobs({ villagers: [8.4, 4, 13], babies: 0.71, nitwits: 0.71, cats: [2.9, 1, 5], golem: 1,
          pens: [["pig", 0.507, 0.224], ["cow", 0.472, 0.212], ["sheep", 0.238, 0.115], ["horse", 0.132, 0.093]], zombies: [6.1, 2, 11] }),
        biomeMobs: { java: ["savanna"], bedrock: ["savanna"] },
        where: villageWhere({ biomes: "Savannas: not savanna plateaus or windswept savannas.", across: 145, find: villageFind("Savanna", "plains, desert and jungle") },
          "Saddles: in 40% of villages’ chests, more than any other kind, and leather armor (24%). Emeralds in 60% of villages’ chests. Food: bread in 97%, and wide wheat fields. In its chests, as a whole village: iron armor 2%, diamonds 1.3%, horse armor 0.4%, a bundle 79%. Trading: about 8 villagers, and many workshops. Curing zombie villagers for cheap trades."),
      },
      {
        k: "snowy", n: "Snowy village", icon: "st:snow",
        say: "Spruce houses lit by lanterns, with packed ice in its paths, among potato farms, in snowy plains.",
        loot: [
          { k: "house", n: "House chests", block: "chest", table: "chests/village/village_snowy_house",
            where: "In 2 of its kinds of house: small houses 5 and 6, one in each. About 2 a village (1 to 5 in 9 villages in 10 that have any), and 86% have one or more." },
          { k: "tannery", n: "Tannery chest", block: "chest", table: "chests/village/village_tannery", where: "In the tannery: 44% of villages have one." },
          { k: "armorer", n: "Armorer’s chest", block: "chest", table: "chests/village/village_armorer", where: "In the armorer’s house, by its blast furnace: 31% of villages have one. Only snowy villages have it." },
          { k: "cartographer", n: "Cartographer’s chest", block: "chest", table: "chests/village/village_cartographer", where: "In the cartographer’s house, by its cartography table: 26% of villages have one." },
          { k: "weaponsmith", n: "Weaponsmith’s chest", block: "chest", table: "chests/village/village_weaponsmith", where: "In the weaponsmith’s house: 23% of villages have one." },
        ],
        lootFacts: [
          ["Job sites", "About 9 job site blocks a village (0 to 25), the most of any kind: composters, smokers, blast furnaces, smithing tables, the tannery’s cauldrons and the rest."],
          ["Beds", "About 12 a village (5 to 20)."],
          ["Farms", villageCrops("potatoes (7 in 10 blocks), wheat (2 in 10) and carrots (1 in 10)")],
          ["Ice and light", "About 70 packed ice in its paths and meeting points (91% of villages), and about 40 lanterns."],
          ["The shepherd’s house", both("It never generates: the jigsaw at its door is misnamed (buidling_entrance), so it can’t join a street, and its shepherd’s chest is never found.", "")],
          ["Abandoned", villageAbandoned("snowy", { look: "no doors, torches or lanterns, and cobwebs in its spruce walls and half its windows", webs: 260, zombies: 7, cats: 5 })],
        ],
        mobs: villageMobs({ villagers: [11, 5, 18], babies: 0.96, nitwits: 0.92, cats: [5.2, 2, 9], golem: 1,
          pens: [["cow", 1.028, 0.39], ["pig", 0.957, 0.365], ["sheep", 0.521, 0.229], ["horse", 0.197, 0.124]], zombies: [7.3, 3, 14] }),
        biomeMobs: { java: ["snowy_plains"], bedrock: ["snowy_plains"] },
        where: villageWhere({ biomes: "Snowy plains.", across: 135, find: villageFind("Snowy", "taiga and swamp") },
          "Iron: iron ingots in 26% of villages’ chests and an iron helmet in 16%. Coal (57%), snow blocks, blue ice (19%), furnaces and beetroot soup in its chests. Emeralds 35%. In its chests, as a whole village: a saddle 13%, iron armor 6%, diamonds 4%, horse armor 1%, a bundle 66%. Cats: about 5, the most of any kind. Trading: about 11 villagers. Curing zombie villagers for cheap trades."),
      },
      {
        k: "taiga", n: "Taiga village", icon: "st:spruce_log",
        say: "Spruce and cobblestone houses among wheat and pumpkin farms, with more weaponsmiths than any other kind, in taigas.",
        loot: [
          { k: "house", n: "House chests", block: "chest", table: "chests/village/village_taiga_house",
            where: "In 4 of its kinds of house: small houses 3 and 5 and medium houses 2 and 3, one in each. About 4 a village (1 to 8 in 9 villages in 10 that have any), and 96% have one or more. A fifth, medium house 1, only fits where the ground beside the street is higher than the street." },
          { k: "weaponsmith", n: "Weaponsmith’s chest", block: "chest", table: "chests/village/village_weaponsmith", where: "In one of its two weaponsmith’s houses: 55% of villages have one (1 to 3)." },
          { k: "cartographer", n: "Cartographer’s chest", block: "chest", table: "chests/village/village_cartographer", where: "In the cartographer’s house, by its cartography table: 44% of villages have one (1 to 3)." },
          { k: "tannery", n: "Tannery chest", block: "chest", table: "chests/village/village_tannery", where: "In the tannery: 23% of villages have one." },
          { k: "toolsmith", n: "Tool smith’s chest", block: "chest", table: "chests/village/village_toolsmith", where: "In the tool smith’s house, by its smithing table: 21% of villages have one." },
          { k: "fletcher", n: "Fletcher’s chest", block: "chest", table: "chests/village/village_fletcher", where: "In the fletcher’s house, by its fletching table: 16% of villages have one. Only taiga villages have it." },
        ],
        lootFacts: [
          ["Job sites", "About 8 job site blocks a village (0 to 26): grindstones (about 3, from its weaponsmiths), composters, blast furnaces, stonecutters and the rest."],
          ["Beds", "About 9 a village (3 to 16)."],
          ["Farms", villageCrops("wheat (a little over half the blocks), pumpkins (3 in 10) and potatoes (1 in 7)")],
          ["On hills", "Its fisher cottage and medium house 1 only fit where the ground beside the street is higher than the street: on level ground it has neither."],
          ["Abandoned", villageAbandoned("taiga", { look: "no doors or torches, its campfires out, mossy cobblestone, and cobwebs in its walls and half its windows", webs: 100, zombies: 6, cats: 2.7, more: "Half of them have no bell." })],
        ],
        mobs: villageMobs({ villagers: [9.4, 5, 15], babies: 2.1, nitwits: 0.66, cats: [2.1, 0, 5], golem: 0.514,
          babyNote: ", more than in other kinds: at the larger of its two meeting points only babies fit, as its spots are too low for an adult",
          golemNote: "Placed by the meeting point as it’s made, in half the villages (51%): at the larger of its two meeting points the golem’s spot is too low to hold one",
          pens: [["sheep", 0.416, 0.189], ["cow", 0.305, 0.131], ["pig", 0.261, 0.118], ["horse", 0.07, 0.046]], zombies: [6.4, 2, 12] }),
        biomeMobs: { java: ["taiga"], bedrock: ["taiga", "snowy_taiga"] },
        where: villageWhere({ biomes: both("Taigas: not snowy or old growth ones.", "Taigas and snowy taigas."), across: 130, find: villageFind("Taiga", "plains, snowy and swamp") },
          both("Diamonds: in 13% of villages’ chests, more than any other kind, and iron armor (17%), an iron pickaxe (25%), horse armor (4%) and a saddle (15%), from its weaponsmiths. Emeralds 53%. Food: bread (96%), potatoes, pumpkin pie, sweet berries (76%), and the farms. A bundle 81%. Trading: about 9 villagers. Curing zombie villagers for cheap trades.",
            "Diamonds: in 13% of villages’ chests, more than any other kind, and iron armor (17%), an iron pickaxe (25%), horse armor (4%) and a saddle (15%), from its weaponsmiths. Emeralds 55%. Food: bread (96%), potatoes, pumpkin pie and the farms. A bundle 81%. Trading: about 9 villagers. Curing zombie villagers for cheap trades.")),
      },
    ],
    mobFacts: [
      ["Jobs", "A villager without a job claims a free job site block nearby and takes its job: a composter makes a farmer, a lectern a librarian, a grindstone a weaponsmith, and so on. Nitwits never do, and babies only once grown. A village has fewer job sites than villagers, so some stay jobless until you place more."],
      ["Iron golems", both("A villager calls one up while gossiping with 4 others, or every 5 seconds while it panics (a zombie or raider near) with 2 others: all within 10 blocks, all having slept in the last 20 minutes, and none having seen a golem in the last 30 seconds. It appears within 8 blocks sideways and 6 up or down. That’s how iron farms work: beds, villagers, and a zombie they can see.",
        "A village with at least 20 beds and 10 villagers, 3 in 4 of them (not counting nitwits) having worked in the last 20 minutes and all with a bed, makes one now and then (1 in 700 a tick, about every 35 seconds) within 8 blocks sideways and 6 up or down of its middle, while a player is near; one more for each 10 villagers more.")],
      ["Cats", both("Every minute one more can spawn in a village with at least 5 claimed beds within 48 blocks, while no more than 4 cats are round it: so up to 5. These can despawn; those placed with it don’t.",
        "Now and then one spawns in a village, 1 for every 4 claimed beds, up to 5 for 20 or more, within 8 blocks of its middle; 1 in 4 is a kitten. These can despawn; those placed with it don’t.")],
      ["Zombie sieges", both("At midnight, 1 night in 10, while you’re in a village (near a claimed bed, bell or job site), not in mushroom fields and not on Peaceful: up to 20 zombies spawn at one spot 32 blocks from you and come for the villagers.", "")],
      ["Raids", both("Bad Omen, from an Ominous Bottle, turns into Raid Omen as you walk into a village, and 30 seconds later a raid starts there: waves of pillagers, vindicators, ravagers, witches and evokers, 3 on Easy, 5 on Normal, 7 on Hard, and one more with Bad Omen II or more. Beat it for Hero of the Village (cheaper trades) and the evokers’ totems of undying.",
        "Bad Omen, from an Ominous Bottle, turns into Raid Omen as you walk into a village, and 30 seconds later a raid starts there: waves of pillagers, vindicators, ravagers, witches and evokers, 3 on Easy, 5 on Normal, 7 on Hard. Beat it for Hero of the Village (cheaper trades) and the evokers’ totems of undying.")],
      ["Abandoned villages", "2 in 100 villages of every kind, with zombie villagers in its villagers’ place and no iron golem. Cure them for villagers: throw a Splash Potion of Weakness and give a golden apple, and the villager it becomes sells to you cheaper."],
      ["The share", "For what spawns round it: of that biome’s spawns of the same kind, monsters with monsters (at night) and animals with animals."],
    ],
  },
  {
    k: "fortress", n: "Nether Fortress", dim: "nether", icon: "st:nether_bricks",
    say: "Nether brick bridges and halls strung out over the lava seas, home to blazes and wither skeletons.",
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/nether_bridge",
        where: "In the corner of a turn in the indoor corridors: a fortress has up to 20 turns, and each has a chest 1 time in 3." },
    ],
    mobs: [
      { mob: "blaze", how: both("Anywhere in the fortress, 2 or 3 together, in light 11 or less; and from its blaze spawners, up to 2 a fortress, each on a fenced platform up three steps.",
        "Anywhere in the fortress, 1 or 2 together, in light 11 or less; and from its blaze spawners, up to 2 a fortress, each on a fenced platform up three steps."), chance: "36%" },
      { mob: "wither_skeleton", how: both("Anywhere in the fortress, 5 together, in light 7 or less.", "Anywhere in the fortress, 2 or 3 together, in light 7 or less."), chance: "29%" },
      { mob: "zombified_piglin", how: both("Anywhere in the fortress, 4 together, in light 11 or less.", "Anywhere in the fortress, alone, in light 11 or less."), chance: "18%" },
      { mob: "magma_cube", how: both("Anywhere in the fortress, 4 together.", "Anywhere in the fortress, 2 or 3 together."), chance: "11%" },
      { mob: "skeleton", how: both("Anywhere in the fortress, 5 together, in light 7 or less.", "Anywhere in the fortress, 2 or 3 together, in light 7 or less."), chance: "7%" },
    ],
    mobFacts: [
      ["The share", "Of the fortress’s spawns: each try picks one of these five by weight, whatever the biome it stands in."],
      ["Where", both("Anywhere inside one of its pieces, on any block; and on nether bricks (not slabs) anywhere within the outline of the whole fortress, so a floor of them built there spawns its mobs too.",
        "Only at the fortress’s own spawn spots, in lines 4 to 11 blocks apart across it, on any block a mob can stand on.")],
      ["Blaze spawners", "Blazes come within 4 blocks of the spawner, in light 11 or less: light 15 on every side of it stops them."],
      ["Faster", both("A fortress in a soul sand valley or a warped forest spawns its mobs much faster.", "")],
    ],
    where: {
      biomes: "Every Nether biome.",
      height: "At about Y 48 to 70, often with some of it over a lava sea. Netherrack can bury parts of it, leaving the inside clear.",
      often: both("The Nether is split into regions of 27 by 27 chunks (432 blocks square), each with a fortress or a bastion remnant, not within 4 chunks of the region’s south and east edges. 2 in 5 are fortresses, and every one in a basalt delta, where bastions don’t generate.",
        "The Nether is split into regions of 30 by 30 chunks (480 blocks square), each with a fortress or a bastion remnant, not within 4 chunks of the region’s south and east edges. 1 in 3 are fortresses, and every one in a basalt delta, where bastions don’t generate."),
      find: "Look across the lava seas for dark red brick bridges and walls; the fog hides anything more than about 12 chunks off, so be ready to go several hundred blocks each way. The four regions around the Nether’s middle (0, 0) each hold a fortress or a bastion: finding a bastion rules out a fortress in that region.",
      danger: "Wither skeletons’ Wither drains your health and can kill; they’re 2.4 blocks tall, so a gap 2 blocks high stops them. Blazes’ fireballs set you on fire (Fire Resistance stops them, not their punches). The bridges’ low walls don’t stop a fall: a blast or a hit can knock you into the lava, which burns everything you carry. Ghasts can spawn in the fortress itself.",
      about: both("A wither skeleton drops its skull 2.5% of the times you kill it, 1% more for each level of Looting: three make the Wither. A blaze drops a blaze rod half the times you kill it, more often with Looting: you need them to brew and for eyes of ender. Nether wart grows on soul sand at the foot of the big stairways, up to two gardens a fortress.",
        "A wither skeleton drops its skull 2.5% of the times you kill it, 2% more for each level of Looting: three make the Wither. A blaze drops a blaze rod half the times you kill it; Looting gives more at once, not more often. You need them to brew and for eyes of ender. Nether wart grows on soul sand at the foot of the big stairways, up to two gardens a fortress."),
    },
  },
  {
    k: "bastion_remnant", n: "Bastion Remnant", dim: "nether", icon: "st:blackstone",
    say: "Ruined blackstone castles of the piglins, guarded by piglin brutes and full of gold. Each is one of four kinds, picked as it’s made.",
    // Each kind's containers and mobs: how many, from Java's structure pieces (tools/structure-pieces.py builds each kind 2000 times as
    // Java's jigsaw placement does); the chests' loot from each edition's own tables.
    kinds: [
      {
        k: "housing", n: "Housing units", icon: "st:polished_blackstone_bricks",
        say: "A walled courtyard with blocks of piglin housing stacked round its middle. 1 in 4 bastions is this kind.",
        loot: [
          { k: "chest", n: "Chests", block: "chest", table: "chests/bastion_other",
            where: "About 10 a bastion (6 to 17): one in the courtyard’s middle, 2 in the outer walls, 3 to 6 up the ramparts, and up to 8 in the housing blocks." },
        ],
        lootFacts: [
          ["Blocks of gold", "About 19 a bastion, set in its walls and floors, and a few on their own in the housing blocks."],
        ],
        mobs: [
          { mob: "piglin", how: "Placed as it’s made, about 21 (11 to 31): about 11 with golden swords and 10 with crossbows.", chance: "About 21" },
          { mob: "piglin_brute", how: "Placed as it’s made, about 8 (1 to 15). They never respawn.", chance: "About 8" },
        ],
      },
      {
        k: "stables", n: "Hoglin stables", icon: "st:cracked_polished_blackstone_bricks",
        say: "Stairways down into stables where the piglins keep hoglins, inside walls and ramparts. 1 in 4 bastions is this kind.",
        loot: [
          { k: "stable_chest", n: "Stable chests", block: "chest", table: "chests/bastion_hoglin_stable",
            where: "About 3 a bastion (0 to 9), in some of the stables down the stairways." },
          { k: "chest", n: "Chests", block: "chest", table: "chests/bastion_other",
            where: "About 8 a bastion (4 to 12): 1 to 3 in the walls, the rest up the ramparts." },
        ],
        lootFacts: [
          ["Blocks of gold", "About 16 a bastion, most in one of its side walls (12) and up its ramparts."],
        ],
        mobs: [
          { mob: "hoglin", how: "Placed as it’s made, about 8 (1 to 14), in the stables. The bastion’s piglins don’t hunt them.", chance: "About 8" },
          { mob: "piglin", how: "Placed as it’s made, about 23 (8 to 42): about 12 with golden swords and 11 with crossbows.", chance: "About 23" },
          { mob: "piglin_brute", how: "Placed as it’s made, about 8 (1 to 17). They never respawn.", chance: "About 8" },
        ],
      },
      {
        k: "treasure", n: "Treasure room", icon: "st:gilded_blackstone",
        say: "A great hall round a lava basin, with a platform of gold blocks and the treasure chest in its middle. 1 in 4 bastions is this kind.",
        loot: [
          { k: "treasure_chest", n: "Treasure chest", block: "chest", table: "chests/bastion_treasure",
            where: "On the gold platform in the middle of the lava basin: one, or two in about 1 bastion in 4. Every one has a Netherite Upgrade." },
          { k: "chest", n: "Chests", block: "chest", table: "chests/bastion_other",
            where: "About 6 a bastion (4 to 10): 4 up the ramparts by the entrance, the rest in the hall’s walls round the basin." },
        ],
        lootFacts: [
          ["Blocks of gold", "About 27 a bastion: 12 to 19 in the platform under the treasure chest, the rest in the entrance and the walls."],
          ["Magma cube spawner", "One, at the bottom of the lava basin, by the platform."],
        ],
        mobs: [
          { mob: "piglin_brute", how: "Placed as it’s made, about 16 (8 to 23), more than in any other kind. They never respawn.", chance: "About 16" },
          { mob: "piglin", how: "Placed as it’s made, about 21 (11 to 30): about 11 with golden swords and 10 with crossbows.", chance: "About 21" },
          { mob: "magma_cube", how: "From the spawner at the bottom of the lava basin, while a player is within 16 blocks: up to 4 at a time every 10 to 40 seconds, until there are 6 round it.", chance: "Spawner" },
        ],
      },
      {
        k: "bridge", n: "Bridge", icon: "st:chiseled_polished_blackstone",
        say: "A big gatehouse with lava falls, walls and ramparts, and a long bridge leading out from it. 1 in 4 bastions is this kind.",
        loot: [
          { k: "bridge_chest", n: "Bridge chest", block: "chest", table: "chests/bastion_bridge",
            where: "Just one, in the gatehouse. It always has a lodestone." },
          { k: "chest", n: "Chests", block: "chest", table: "chests/bastion_other",
            where: "About 4 a bastion (2 to 6), up the ramparts." },
        ],
        lootFacts: [
          ["Blocks of gold", "About 22 a bastion, most along the bridge (16)."],
        ],
        mobs: [
          { mob: "piglin", how: "Placed as it’s made, about 24 (15 to 32): about 12 with golden swords and 12 with crossbows, most of them in the gatehouse.", chance: "About 24" },
          { mob: "piglin_brute", how: "Placed as it’s made, about 6 (0 to 15). They never respawn.", chance: "About 6" },
          { mob: "hoglin", how: "Placed as it’s made, 0 to 2 in the gatehouse: 9 bridges in 10 have one.", chance: "0–2" },
        ],
      },
    ],
    mobFacts: [
      ["What it’s made with", "Its piglins, brutes and hoglins come with it and stay: they never despawn, even far from you, and the piglins don’t hunt its hoglins. Those killed don’t come back."],
      ["Afterwards", "A bastion has no spawns of its own: the biome it stands in goes on spawning inside it, so in a crimson forest hoglins and piglins come back, in a nether wastes zombified piglins, ghasts and piglins, in a soul sand valley skeletons and ghasts, in a warped forest endermen (the Nether’s Mobs section has them all)."],
      ["Guarding the gold", both("Opening or breaking a chest, barrel or shulker box, or breaking a block of gold, gilded blackstone or gold ore, turns every piglin within 16 blocks that sees you on you, gold armor or not.",
        "Breaking a chest, barrel or shulker box, a block of gold, gilded blackstone or gold ore turns every piglin within 16 blocks on you, gold armor or not.")],
      ["Piglin brutes", "Always hostile, whatever gold you wear, and they hit hard with golden axes. They don’t barter, and they ignore gold on the ground."],
    ],
    where: {
      biomes: "Nether wastes, crimson forests, warped forests and soul sand valleys: every Nether biome but the basalt deltas.",
      height: "Built up from Y 32, just over the lava sea, whatever the ground there: often half buried in netherrack, now and then standing in the open over the lava. The treasure room reaches up to about Y 80.",
      often: both("The Nether is split into regions of 27 by 27 chunks (432 blocks square), each with a fortress or a bastion remnant, not within 4 chunks of the region’s south and east edges. 3 in 5 are bastions, but not in a basalt delta, where a fortress is made instead. Each of the four kinds is as likely.",
        "The Nether is split into regions of 30 by 30 chunks (480 blocks square), each with a fortress or a bastion remnant, not within 4 chunks of the region’s south and east edges. 2 in 3 are bastions, but not in a basalt delta, where a fortress is made instead. Each of the four kinds is as likely."),
      find: "Look for the big black walls of blackstone; they stand out against the netherrack, though the fog hides anything more than about 12 chunks off. The four regions around the Nether’s middle (0, 0) each hold a fortress or a bastion: finding a fortress rules out a bastion in that region. Wear a piece of gold armor so its piglins leave you alone.",
      danger: both("Piglin brutes attack on sight and hit hard. Opening a chest or breaking gold turns the piglins on you, gold armor or not, and their crossbows reach far. Hoglins in the stables knock you into the air. The treasure room’s walkways run over its lava basin, and lava falls pour out of the gatehouse’s walls.",
        "Piglin brutes attack on sight and hit hard. Breaking a chest or gold turns the piglins on you, gold armor or not, and their crossbows reach far. Hoglins in the stables knock you into the air. The treasure room’s walkways run over its lava basin, and lava falls pour out of the gatehouse’s walls."),
      about: "Gold: about 16 to 27 blocks of gold a bastion, gilded blackstone, and gold in its chests. Netherite: every treasure chest has a Netherite Upgrade (any other chest 1 in 10), the only place it’s found, and a duplicate takes 7 diamonds; and ancient debris, netherite scrap and now and then an ingot. Lodestones: one in every bridge chest. Pigstep: found nowhere else, in 1 in 18 of its plain chests. And the Snout banner pattern and armor trim.",
    },
  },
  {
    // How many of each: from Java's templates and data (tools/structure-pieces.py --nether-fossil: the 14 templates of bone blocks, the
    // structure (height uniform from Y 32 to 125, beard_thin), its set (nether_fossils: random_spread, spacing 2, separation 1) and its
    // biome tag (soul_sand_valley); where it stands from memory of NetherFossilStructure: down from that height to the first air over a
    // solid block, never at or under the lava sea's Y 32). Nothing in it is rolled: no container, no archaeology. The dried ghast beside
    // 1 in 3 is the Minecraft Wiki's; bartering's 10 in 469 is both editions' files. Bedrock places it as a feature, not a structure (wiki).
    k: "nether_fossil", n: "Nether Fossil", dim: "nether", icon: "st:bone_block",
    say: "The bleached bones of something huge, lying in a soul sand valley: 5 to 26 bone blocks, and a dried ghast beside 1 in 3.",
    loot: [
      { k: "bones", n: "Placed with it", block: "bone_block", rows: [["bone_block", "", 5, 26, 1], ["dried_ghast", "", 1, 1, 1 / 3]],
        where: "Nothing to open: what it’s made of. One of 14 shapes of bone blocks, from a 5-block rib to a 26-block skeleton 7 high, about 13 on average; and beside 1 fossil in 3, a dried ghast on the ground.",
        note: "The chance is that a fossil has it. Bone blocks need a pickaxe (any); a dried ghast breaks by hand." },
    ],
    lootFacts: [
      ["The bones", "Every block of it is placed: none rot away and none turn to ore, as the Overworld’s fossils do. Each bone block crafts into 9 bone meal: 45 to 234 a fossil, about 118."],
      ["The dried ghast", "The only other way to get one is bartering: a piglin gives one for 1 in 47 gold ingots (10 in 469). Put in water, it comes back to life as a ghastling."],
    ],
    mobs: [],
    biomeMobs: { java: ["soul_sand_valley"], bedrock: ["soul_sand_valley"] },
    mobFacts: [
      ["None of its own", "No mob is placed with it and it has no spawner: what comes round it is the soul sand valley’s."],
      ["The ghastling", "The dried ghast becomes one: placed in water it takes about 20 minutes to wake. The ghastling grows into a happy ghast in 20 minutes more (snowballs speed it up), which carries up to four players once it wears a harness."],
      ["The share", "For what spawns round it: of the soul sand valley’s spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Soul sand valleys only.",
      height: "Anywhere from just over the lava sea to near the ceiling: a height is picked from Y 32 to 125, every one as likely, and it goes down from there to the first floor it finds, of soul sand, soul soil or any solid block. So most stand on the valley’s floor, some on ledges and in hollows of its walls, and none at or under the lava sea (Y 32). The ground round it is shaped to it as it’s made.",
      often: "Often: one is tried in every 2 by 2 chunks, and wherever that spot is a soul sand valley with a floor under it, there it is. In a valley they’re about 32 blocks apart.",
      find: "Look for white bones on the soul sand: they stand out from far off in the valley’s blue haze. Two are never in the same 2 by 2 chunks, so they’re spread out evenly through the valley.",
      danger: "The valley more than the fossil: ghasts over it, packs of skeletons, soul sand slowing you (Soul Speed boots help), and blue soul fire on its soul sand and soul soil. Its basalt pillars hide skeletons.",
      about: "Bone meal: 9 a bone block, about 118 a fossil, for crops, trees and white dye. Dried ghasts, for a happy ghast to fly on: here or from bartering. Soul sand round it for nether wart and soul torches.",
    },
  },
  {
    // How many of each: from Java's data and templates (tools/structure-pieces.py --abandoned-camp builds 2000 of each of its 18 structures
    // as JigsawPlacement does: a tent from its biome's 10, the campsite its connector leads to (45 shared, 4 the biome's own), the trees their
    // jigsaws grow; the set abandoned_camp: random_spread, spacing 37, separation 8; one biome tag each). Its containers' finds from each
    // edition's own tables (the same three in both; Bedrock's secret chest gives more ingots and maps, its saddles come 1 or 2). Bedrock's
    // biomes are its own files' (has_structure_abandoned_camp, the same 18); its layout isn't in its files: shown as Java's. From the
    // Minecraft Wiki: camps lie at the same places in both editions; cushions and straw beds. No villager sells a camp map (Java's
    // villager_trade, Bedrock's trading files): only the common chest has one. spawn_overrides are empty.
    k: "abandoned_camp", n: "Abandoned Camp", dim: "overworld", icon: "st:campfire",
    say: "A tent of white wool and the cold campfire it was pitched by, left behind in a forest, taiga, jungle, savanna or swamp: straw beds, cushions round the fire, a chest or barrel of travelling gear, a map to another camp, and now and then a secret chest buried under the campsite.",
    loot: [
      { k: "common", n: "Chest", block: "chest", table: "chests/abandoned_camp_common_chest",
        where: "In 76% of camps, about 1 a camp (up to 5): in the tent in half of them, at the campsite in half. Every one holds a map to another camp." },
      { k: "barrel", n: "Barrel", block: "barrel", table: "barrels/abandoned_camp_barrel",
        where: "In 78% of camps, about 1.3 a camp (up to 6): in the tent in 53% of them, at the campsite in 52%. Food, string and wheat, and now and then a cushion or straw beds." },
      { k: "secret", n: "Secret chest", block: "oxidized_copper_chest", table: "chests/abandoned_camp_secret_chest",
        where: "In 38% of camps, never more than one: an oxidized copper chest buried a block or two under the campsite, most often under its gravel, a barrel or chest, or the campfire itself. Dig round the fire." },
    ],
    lootFacts: [
      ["Placed with it", "A tent roofed with about 43 white wool stairs on fences of the biome’s wood, and in it 1 or 2 straw beds (97% of camps; up to 4); a crafting table in 18%. At the campsite a campfire, never lit, with 1 to 3 cushions round it in any of 16 colors (every camp); an oxidized copper lantern in 15%, an oxidized copper golem statue in 5%, and cobwebs in 36% (about 12 where there are any)."],
      ["The camp map", "Every chest holds one, to the nearest camp of one of 8 kinds (bamboo jungle, birch forest, cherry grove, dappled forest, flower forest, pale garden, swamp or windswept forest), each as likely, never its own biome’s; if none is near enough the map isn’t there. So one camp leads to the next."],
      ["Straw beds", "Sleep in one to skip the night without setting your spawn there; it falls apart when you get up. In the Nether or the End it breaks without exploding."],
    ],
    mobs: [],
    biomeMobs: { java: ABANDONED_CAMP_BIOMES, bedrock: ABANDONED_CAMP_BIOMES },
    mobFacts: [
      ["None of its own", "No mob is placed with it and it has no spawner: what comes round it is its biome’s."],
      ["Its cushions", "Not mobs: things to sit on, placed round the campfire. Anything but a player that hits one breaks it, and it drops itself."],
      ["The share", "For what spawns round it: of its 18 biomes’ spawns of the same kind, monsters with monsters, animals with animals."],
    ],
    where: {
      biomes: "Eighteen biomes, one kind of camp each: forests (forest, birch, old growth birch, flower and dappled forests, windswept forests), taigas (taiga, snowy taiga, old growth pine and spruce taigas), jungles (sparse and bamboo jungles), cherry groves, meadows, the pale garden, savannas, swamps and wooded badlands.",
      height: "On the surface, at the ground’s height where its tent stands, the ground shaped round it. The tent is 8 by 8 (some 6 wide); a dirt path joins it to the campsite beside it, 10 by 10. In 8% of camps the campsite is the biome’s own (its own trees, flowers and look, some over 20 blocks across); the rest have one of 45 shared ones.",
      often: "The Overworld is split into regions of 37 by 37 chunks (592 blocks square), each with one try at a camp in its first 29 by 29 chunks, so two are at least 8 chunks apart. Where that spot is one of its 18 biomes there’s a camp, of that biome’s kind; elsewhere none. Camps lie at the same places in both editions.",
      find: "A camp map leads to the nearest camp of its kind: one is in every camp’s chest, so one camp leads to another. No villager sells one. Otherwise look through the forests and taigas for a small white tent, its roof of wool stairs, by a dead campfire.",
      danger: "Little: cobwebs at some campsites, and its biome’s mobs at night. The campfire is out, but lit it burns.",
      about: "Early gear: copper armor and tools, a bow, a spyglass, a saddle and shears in its chests. The secret chest: a diamond, iron, gold and copper, potions (Healing, Leaping, Night Vision, Swiftness) and a map to one of 7 structures (an ancient city, trial chambers, a mineshaft, a desert or jungle pyramid, warm ocean ruins, a woodland mansion). Straw beds to skip a night, cushions to sit on, and its camp maps to the next camp.",
    },
  },
  {
    // How many of each: from Java's data and code (tools/structure-pieces.py --dungeon: the monster_room feature's two placements, 10 tries
    // a chunk from Y 0 up and 4 from Y -58 to -1, in every Overworld biome's features; 100,000 rooms built as MonsterRoomFeature does, from
    // memory, in stone with 1 to 5 openings: their sizes, chests and blocks, and the chance a dungeon has each find). The spawner's mob from
    // memory of the code (skeleton, zombie, zombie, spider). Its chest is chests/simple_dungeon in both editions (the same rows). It's a
    // feature, not a structure: no structure set, no spawn_overrides. From the Minecraft Wiki: Bedrock's zombie spawners make a zombie
    // villager 1 time in 20, and Bedrock's can stand above sea level; the spawner's range, timing and experience (Monster Spawner page).
    k: "dungeon", n: "Dungeon", dim: "overworld", icon: "st:monster_spawner",
    say: "A small room of cobblestone and mossy cobblestone off a cave, with a monster spawner in the middle (zombies, skeletons or spiders) and one or two chests against its walls: name tags, horse armor, music discs and golden apples.",
    loot: [
      { k: "chest", n: "Chest", block: "chest", table: "chests/simple_dungeon",
        where: "Against its walls, on the floor: 2 chests in 62% of dungeons, 1 in 34%, none in 4% (two tries, each up to 3 spots that touch exactly one wall). Now and then the two stand side by side." },
    ],
    lootFacts: [
      ["The spawner", "In the middle of every one. It can’t be taken, even with Silk Touch: mined with any pickaxe it gives 15 to 43 experience. Kept, it makes an experience farm."],
      ["Its blocks", "About 120 cobblestone in its walls and 48 mossy cobblestone, 3 floor blocks in 4: an early source of mossy cobblestone. Its ceiling is whatever rock was there."],
    ],
    mobs: [
      { mob: "zombie", how: both("From its spawner, in 1 dungeon in 2: in complete darkness, up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it.",
        "From its spawner, in 1 dungeon in 2: in complete darkness, up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it. 1 in 20 of them is a zombie villager."), chance: "1 in 2" },
      { mob: "zombie_villager", ed: "bedrock", how: "From a zombie spawner: 1 in 20 of the zombies it makes.", chance: "Zombie spawners" },
      { mob: "skeleton", how: "From its spawner, in 1 dungeon in 4: in complete darkness, up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it.", chance: "1 in 4" },
      { mob: "spider", how: "From its spawner, in 1 dungeon in 4: in complete darkness, up to 4 at a time every 10 to 40 seconds while you’re within 16 blocks, until 6 are round it.", chance: "1 in 4" },
      { near: true, mob: "zombie", how: both("In the dark, as in the cave round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the cave round it: 1 in 5 of its monster spawns, 2 to 4 together."), chance: "Common" },
      { near: true, mob: "skeleton", how: both("In the dark, as in the cave round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the cave round it: 1 in 6 of its monster spawns, 1 or 2 together."), chance: "Common" },
      { near: true, mob: "creeper", how: both("In the dark, as in the cave round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the cave round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "spider", how: both("In the dark, as in the cave round it: about 1 in 5 of its monster spawns, in groups of 4.", "In the dark, as in the cave round it: 1 in 5 of its monster spawns, alone."), chance: "Common" },
      { near: true, mob: "bat", how: both("In the dark caves round it below sea level: in light 3 or less (7 around Halloween), on stone, deepslate or tuff.", "In the dark caves round it: in light 4 or less, on stone, deepslate or tuff."), chance: "Caves" },
      { near: true, mob: "enderman", how: both("In the dark, as in the cave round it: 1 in 50 of its monster spawns, 1 to 4 together.", "In the dark, as in the cave round it: 1 in 50 of its monster spawns, 1 or 2 together."), chance: "Rare" },
      { near: true, mob: "witch", how: "In the dark, as in the cave round it: 1 in 100 of its monster spawns, alone.", chance: "Rare" },
    ],
    mobFacts: [
      ["The spawner", "Its mob is picked as it’s made: zombies 1 time in 2, skeletons or spiders 1 in 4 each. They only spawn in complete darkness, so one torch beside it stops it; or break it with a pickaxe."],
      ["A mob farm", "Kept and lit only when you want it, it’s an early experience farm: zombies and skeletons burn in the sun, and skeletons drop bones and arrows, spiders string and spider eyes."],
      ["No spawns of its own", "Apart from its spawner, what comes is the cave round it: its biome’s monsters in the dark. Even in mushroom fields, where no monster spawns on its own, its spawner works."],
    ],
    where: {
      biomes: both("Every Overworld biome, the deep dark and mushroom fields too: a dungeon is a feature of the rock, made wherever the room fits.",
        "Every Overworld biome, the deep dark and mushroom fields too: a dungeon is a feature of the rock, made wherever the room fits. In Bedrock it can stand above sea level, in a cliff or out in the open."),
      height: "Underground, from the bottom of the world (Y −58) to the top: it’s tried at heights picked evenly from Y 0 up (10 tries a chunk) and from Y −58 to −1 (4 tries), so most are under the surface, many below Y 0. The room inside is 5 or 7 blocks by 5 or 7 (each as likely) and 4 high, in walls of cobblestone, on a floor mostly of mossy cobblestone.",
      often: "Each chunk gets 14 tries, and a try only makes a room where its whole floor and ceiling are solid rock and its walls have 1 to 5 openings at floor level: so only beside a cave or another hollow, and most tries fail. So they’re common where caves are many, and there are none in solid rock.",
      find: "No map or trade leads to one. Explore caves and listen: a dungeon’s mobs groan and rattle behind the rock. Look for mossy cobblestone in a cave’s wall or floor, and for the spawner’s small flames. Mining deep, below Y 0, you’ll break into them now and then.",
      danger: "Its spawner: up to 4 mobs at a time while you’re near, more as you fight. Light it at once (a torch on it or beside it), or break it, then loot the chests. And the cave round it.",
      about: "Name tags (36% of dungeons), horse armor (copper, iron, gold and diamond), golden apples (28%) and enchanted golden apples (4%), Music Discs 13 and cat (28% each) and otherside (4%), enchanted books (20%); bones, gunpowder, rotten flesh and string in 70%. Mossy cobblestone, and a spawner for an experience farm.",
    },
  },
  {
    // CITY_SHIP: how many cities have an end ship (Java's EndCityPieces, 20,000 built): what's always in a ship is shown as the chance a city has it.
    k: "end_city", n: "End City", dim: "end", icon: "st:purpur_block",
    say: "Towers and houses of purpur on the End’s outer islands, guarded by shulkers, with loot chests at the top, and now and then an end ship moored beside it with an elytra.",
    // How many of each: from Java's EndCityPieces (tools/structure-pieces.py --end-city builds 20,000 cities as it does) and the data
    // markers in its templates; the chests' loot from each edition's own table.
    loot: [
      { k: "chest", n: "Chests", block: "chest", table: "chests/end_city_treasure",
        where: "About 3 a city (0 to 14), in two kinds of rooms: 2 at the top of each fat tower, the widest kind, which 3 cities in 5 have, up a little climb; and 1 in the top floor of a house of three floors, beside an ender chest. 1 city in 5 has none of these." },
      { k: "ship_chest", n: "Ship chests", block: "chest", table: "chests/end_city_treasure",
        where: "2 in the ship’s hold, either side of the elytra. About half the cities have a ship (53%), and never more than one." },
      { k: "elytra", n: "Elytra", block: "item_frame", rows: [["elytra", "", 1, 1, CITY_SHIP]],
        where: "In an item frame on the wall of the ship’s hold, between its two chests: one in every ship, so in about half the cities. It’s found nowhere else.",
        note: "The chance is that a city has it: every ship does, undamaged and unenchanted. Take it out of the frame or break the frame." },
      { k: "dragon_head", n: "Dragon head", block: "dragon_head", rows: [["dragon_head", "", 1, 1, CITY_SHIP]],
        where: "On the ship’s bow, at the far end from the city. The only dragon head in the game: the dragon doesn’t drop one.",
        note: "The chance is that a city has it: every ship does. Mine it with anything to take it." },
      { k: "brewing_stand", n: "Brewing stand", block: "brewing_stand", rows: [["potion", "potion:strong_healing", 2, 2, CITY_SHIP]],
        where: "On a table at the ship’s stern, with two potions in it and no blaze powder.",
        note: "The chance is that a city has them: every ship does. The brewing stand itself can be mined and kept." },
    ],
    lootFacts: [
      ["With a ship", "Cities that have one are bigger on the whole: about 5 chests and 32 shulkers with the ship’s, where a city without has about 2 chests and 15 shulkers."],
      ["Ender chests", "One beside the chest in each three-floor house, about 1 a city: it holds your own ender chest’s things, and needs Silk Touch to keep (else 8 obsidian)."],
      ["Blocks", "Purpur blocks and pillars, end stone bricks, end rods and magenta stained glass: easy to mine for building, as nothing guards them but the shulkers."],
    ],
    mobs: [
      { mob: "shulker", how: "Placed as it’s made, about 24 a city (3 to 96; half have 7 to 35), on the walls, floors and roofs: 2 in each house’s ground floor, 4 up each fat tower, 1 on each tower’s top, and 3 on the ship. They never respawn.", chance: "About 24" },
      { near: true, mob: "enderman", how: both("The End’s own spawns go on round and inside it: groups of 4, where no block light reaches.", "The End’s own spawns go on round and inside it: groups of 4, on the surface, in any light."), chance: "Spawns" },
    ],
    mobFacts: [
      ["No spawns of its own", "Its shulkers come with it and stay: they never despawn, even on Peaceful, and none come back once killed. After that only the End’s own mobs spawn there, endermen."],
      ["Shulkers", both("Hidden as purpur blocks in the walls, they open and fire bullets that follow you: 4 damage and Levitation for 10 seconds. Shut, they have 20 armor and arrows bounce off; hit them when they peek out. A shield stops the bullet.",
        "Hidden as purpur blocks in the walls, they open and fire bullets that follow you: 4 damage and Levitation for 10 seconds. Shut, they have 20 armor and arrows bounce off; hit them when they peek out. A shield stops the damage but not the Levitation.")],
      ["More shulkers", both("A shulker hit by a shulker bullet while it’s open (its own included) and over half its health can teleport away and leave a new shulker where it was: less often the more shulkers are within 8 blocks, never with 6 or more. That’s how shells are farmed.",
        "A shulker hit by a shulker bullet while it’s open and over half its health can teleport away and leave a new shulker where it was: less often the more shulkers are within 8 blocks, never with 6 or more. One killed by a shulker bullet always leaves a new one. That’s how shells are farmed.")],
      ["Shulker shells", both("Half of those you kill drop one, a sixteenth more for each level of Looting.", "Half of those you kill drop one; each level of Looting can add one more.")],
    ],
    where: {
      biomes: both("End highlands and end midlands: the big islands of the outer End, about 1,000 blocks out and further. Never on the main island, the small islands or the barrens.",
        "The End, which in Bedrock is one biome all over: on the big islands of the outer End, about 1,000 blocks out and further, never on the main island."),
      height: "Only where the land reaches Y 60 or more at all four corners of a square 5 blocks wide where it starts, so on the high middles of the big islands. Its towers rise about 80 blocks over that (up to about 140), and its bridges reach out about 90 blocks.",
      often: "The End is split into regions of 20 by 20 chunks (320 blocks square), each with one try at a city in its first 9 by 9 chunks, most often in their middle, so two are at least 11 chunks apart. The try fails where the biome or the land isn’t right, so many regions have none.",
      find: "Kill the ender dragon: a gateway opens on the edge of the main island, 96 blocks from its middle (another each time it’s killed, up to 20). Throw an ender pearl into it to be sent about 1,000 blocks out to the outer islands. From there look for tall purple purpur towers and end rods; fly with an elytra once you have one, or bridge between the islands.",
      danger: "Shulker bullets lift you for 10 seconds, then you fall: off a tower or a bridge that can kill you, and below the islands is the void, which takes you and everything you carry. Drink milk to end Levitation, and carry a Slow Falling potion. Endermen are everywhere: don’t look at them, or fight them under a roof two blocks high, which they can’t get under.",
      about: "Elytra: the only place they’re found, one in each ship, so search cities for a ship. Shulker shells from the shulkers: two and a chest make a shulker box. The dragon head, also only on the ships. Diamond and iron gear enchanted at levels 20 to 39, diamonds, the Spire armor trim (1 chest in 15), and the ship’s two Potions of Healing II.",
    },
  },
];
const structureOf = k => STRUCTURES.find(s => s.k === k);

/* Each dimension's own Mobs section: what spawns there in the open, from src/dimension-spawns.js (tools/dimension-spawns.py works it
 * out from Java 26.3's biomes and Bedrock 1.26.60's spawn rules). Mobs that only come from a structure are the structure's.
 *   DIM_GROUPS: each dimension's groups of biomes, a label each (the Overworld's by family, the user's choice); every biome of a dimension
 *     is in one. DIM_EVERYWHERE: the mobs listed once, over the groups, as found almost everywhere there.
 *   DIM_HOW: the line under a mob's name, by dimension, both(java, bedrock) where they differ; the page adds group sizes, where it isn't
 *     and Bedrock's height filters. From the spawn rules, the block tags (Java's *_spawnable_on) and the dimension types; what's in
 *     Java's code and not its data (heights, the ghast's 1 in 20, drowned, slimes) from the Minecraft Wiki.
 *   DIM_EXTRA: mobs that come another way (nests, hearts, riders, events), with where (biomes, or a group of their own: group) and how
 *     common in a word; ed when only one edition has the row.
 *   DIM_FACTS: rules for the whole dimension, under the list.
 */
const DIM_GROUPS = {
  overworld: [
    ["Plains", ["plains", "sunflower_plains"]],
    ["Forests", ["forest", "flower_forest", "birch_forest", "old_growth_birch_forest", "dark_forest", "dappled_forest", "pale_garden"]],
    ["Taigas", ["taiga", "snowy_taiga", "old_growth_pine_taiga", "old_growth_spruce_taiga"]],
    ["Jungles", ["jungle", "sparse_jungle", "bamboo_jungle"]],
    ["Savannas", ["savanna", "savanna_plateau", "windswept_savanna"]],
    ["Deserts and badlands", ["desert", "badlands", "eroded_badlands", "wooded_badlands"]],
    ["Snowy plains", ["snowy_plains", "ice_spikes"]],
    ["Mountains", ["meadow", "cherry_grove", "grove", "snowy_slopes", "jagged_peaks", "frozen_peaks", "stony_peaks", "windswept_hills", "windswept_gravelly_hills", "windswept_forest"]],
    ["Swamps", ["swamp", "mangrove_swamp"]],
    ["Oceans", ["ocean", "deep_ocean", "cold_ocean", "deep_cold_ocean", "frozen_ocean", "deep_frozen_ocean", "lukewarm_ocean", "deep_lukewarm_ocean", "warm_ocean"]],
    ["Rivers and beaches", ["river", "frozen_river", "beach", "snowy_beach", "stony_shore"]],
    ["Caves", ["lush_caves", "dripstone_caves", "sulfur_caves", "deep_dark"]],
    ["Mushroom fields", ["mushroom_fields"]],
  ],
  nether: [["Nether Wastes", ["nether_wastes"]], ["Crimson Forest", ["crimson_forest"]], ["Warped Forest", ["warped_forest"]],
    ["Soul Sand Valley", ["soul_sand_valley"]], ["Basalt Deltas", ["basalt_deltas"]]],
  end: [["The main island", ["the_end"]], ["The outer islands", ["end_highlands", "end_midlands", "end_barrens", "small_end_islands"]]],
};
const DIM_EVERYWHERE = {
  overworld: ["zombie", "zombie_villager", "skeleton", "creeper", "spider", "enderman", "witch", "slime", "bat", "glow_squid"],
  nether: ["strider"],
  end: [],
};
const ON_GRASS = both("On grass, in light 9 or more.", "On grass, in light 7 or more.");
const IN_DARK = "In the dark.";
const DIM_HOW = {
  overworld: {
    zombie: IN_DARK, skeleton: IN_DARK, creeper: IN_DARK, spider: IN_DARK, enderman: IN_DARK, witch: IN_DARK,
    zombie_villager: both("In the dark, on its own.", "In the dark: 1 in 20 of the zombies that spawn."),
    slime: both("In slime chunks (1 in 10) below Y 40, in any light; and in swamps at night between Y 51 and 69, most at full moon.",
      "In slime chunks below Y 40, in any light; and on the surface of swamps at night, most at full moon."),
    bat: both("In caves below sea level, in light 3 or less (7 around Halloween), on stone, deepslate or tuff.",
      "Underground, in light 4 or less, on stone, deepslate or tuff."),
    glow_squid: both("Underwater at Y 30 or lower, in complete darkness.", "Underwater."),
    sheep: ON_GRASS, pig: ON_GRASS, chicken: ON_GRASS, cow: ON_GRASS, horse: ON_GRASS, donkey: ON_GRASS, llama: ON_GRASS, panda: ON_GRASS,
    armadillo: both("On grass, red sand, coarse dirt or terracotta, in light 9 or more.", "On grass, red sand, coarse dirt or terracotta, in light 7 or more."),
    rabbit: both("On grass, snow or sand, in light 9 or more.", "On grass, snow or sand, in light 7 or more."),
    camel: both("On sand, in light 9 or more.", "On sand, red sand or sandstone, in light 7 or more."),
    parrot: both("On grass, leaves or logs, in light 9 or more.", "On grass, in light 7 or more."),
    ocelot: both("On grass or leaves at sea level or above. Counted with the monsters.", "On grass, in light 7 or more."),
    wolf: both("On grass, snow, coarse dirt or podzol, in light 9 or more.", "On grass (snow, coarse dirt or podzol where it’s cold), in light 7 or more."),
    fox: both("On grass, snow, podzol or coarse dirt, in light 9 or more.", "In light 7 or more."),
    goat: both("On grass, stone, snow, packed ice or gravel, in light 9 or more.", "On stone, snow, powder snow, packed ice or gravel, in light 7 or more."),
    polar_bear: both("On grass, or on ice in frozen oceans, in light 9 or more.", "In light 7 or more; on ice in frozen oceans."),
    mooshroom: both("On mycelium, in light 9 or more.", "In light 9 or more."),
    frog: both("On grass, mud or mangrove roots, in light 9 or more.", "In any light."),
    turtle: both("On sand less than 4 blocks above sea level, in light 9 or more.", "On sand, in light 7 or more."),
    squid: both("In water between Y 50 and 63.", "In water."),
    dolphin: both("In water between Y 50 and 63.", "In water."),
    nautilus: both("In ocean water.", "In water."),
    cod: both("In water between Y 50 and 63.", "In water."),
    salmon: both("In water between Y 50 and 63.", "In water."),
    pufferfish: both("In water between Y 50 and 63.", "In water."),
    tropicalfish: both("In water between Y 50 and 63; in lush caves at any height.", "In water."),
    axolotl: "In water over clay.",
    zombie_horse: both("In the dark, ridden by a zombie.", "In the dark, on grass, ridden by a zombie."),
    husk: both("In the dark, under the open sky.", "On the surface, in the dark."),
    parched: both("In the dark, under the open sky.", "On the surface, in the dark."),
    stray: both("In the dark, under the open sky.", "On the surface, in the dark; 1 in 5 comes as a plain skeleton."),
    bogged: both(IN_DARK, "On the surface, in the dark."),
    drowned: both("In water, in the dark: 1 in 15 of its tries in rivers, 1 in 40 elsewhere and only 5 blocks or more under sea level.", "In water, in the dark."),
    camel_husk: both("", "In the dark, on sand, with a husk riding it and a parched behind."),
    zombie_nautilus: both("", "In the dark, with a drowned riding it: the first of some groups of drowned."),
    sulfur_cube: both("", "In any light, on Peaceful too."),
    cave_spider: IN_DARK,
  },
  nether: {
    strider: both("On lava, in any light.", "On lava."),
    ghast: both("Wherever it fits, but only 1 in 20 of its tries succeeds.", "Wherever it fits; at most 2 near a player."),
    zombified_piglin: both("In light 11 or less, not on nether wart blocks.", "In light 11 or less, not on nether wart blocks or shroomlight."),
    piglin: both("Not on nether wart blocks.", "Not on nether wart blocks or shroomlight."),
    hoglin: both("Not on nether wart blocks.", "Not on nether wart blocks or shroomlight. Counted with the animals."),
    magma_cube: both("", "Not on nether wart blocks or shroomlight."),
    skeleton: both("", "Not on nether wart blocks or shroomlight."),
    enderman: "",
  },
  end: {
    enderman: both("Where no block light reaches.", "On the surface, in any light."),
  },
};
const DIM_EXTRA = {
  overworld: [
    { mob: "bee", biomes: DIM_BEES, how: "In bee nests on the trees, made with the world.", chance: "Nests" },
    { mob: "creaking", biomes: ["pale_garden"], how: "At night, from a creaking heart in a pale oak trunk. It crumbles at dawn.", chance: "Hearts" },
    { mob: "camel_husk", ed: "java", biomes: ["desert"], how: "1 in 10 husk groups has a husk riding one, with a parched behind.", chance: "Rare" },
    { mob: "zombie_nautilus", ed: "java", biomes: ["ocean", "deep_ocean", "cold_ocean", "deep_cold_ocean", "frozen_ocean", "deep_frozen_ocean", "lukewarm_ocean", "deep_lukewarm_ocean", "warm_ocean", "dripstone_caves"],
      how: "Half the drowned that spawn holding a trident ride one. In warm oceans it’s the coral kind.", chance: "Rare" },
    { mob: "phantom", group: "Now and then", how: MOB_INFO.phantom.spawn, chance: "Sleepless" },
    { mob: "pillager", group: "Now and then", how: both("Patrols of up to 5, a captain with a banner at the front, after the first 5 days, away from villages. Never in mushroom fields.",
      "Patrols of 2 to 5, a captain with a banner at the front: every 10 to 11 minutes a 1 in 5 chance, in the dark, 24 to 48 blocks off, away from villages. Never in mushroom fields."), chance: "Patrols" },
    { mob: "wandering_trader", group: "Now and then", how: MOB_INFO.wandering_trader.spawn, chance: "Now and then" },
    { mob: "trader_llama", group: "Now and then", how: MOB_INFO.trader_llama.spawn, chance: "With a trader" },
    { mob: "skeleton_horse", group: "Now and then", how: MOB_INFO.skeleton_horse.spawn, chance: "Storms" },
    { mob: "zombified_piglin", group: "Now and then", how: "Near nether portals: the portal’s blocks now and then let one through, on Normal and Hard.", chance: "Portals" },
  ],
  nether: [],
  end: [
    { mob: "ender_dragon", biomes: ["the_end"], how: MOB_INFO.ender_dragon.spawn, chance: "One" },
    // Not spawns: the shulker is placed with the end cities (Java's has_structure/end_city: the highlands and midlands), and the
    // endermite comes out of a thrown ender pearl, wherever it lands.
    { mob: "shulker", biomes: ["end_highlands", "end_midlands"], how: "Only in end cities, placed as they’re made, on their walls, floors and roofs. They never respawn.", chance: "End cities" },
    { mob: "endermite", group: "Now and then", how: "Out of a thrown ender pearl where it lands, 1 time in 20, unless monsters are off.", chance: "Pearls" },
  ],
};
// The most of a mob that spawn together, where the game's code holds them to fewer than the biome's group size: Java's ghasts come one
// at a time (the Minecraft Wiki).
const DIM_MOST_AT_ONCE = { java: { ghast: 1 }, bedrock: {} };
const DIM_FACTS = {
  overworld: [
    ["Monsters", both("Where no block light reaches and the light from the sky is at most 0 to 7 (a new pick every try): at night, in storms, in caves.",
      "In light 7 or less: at night, in storms, in caves. None on Peaceful.")],
    ["Animals", both("Most are made with the world: a group in 1 in 10 new chunks (3 in 100 in badlands, 7 in 100 in snowy plains and ice spikes). After that they come back slowly.", "")],
    ["The share", "Of that biome’s spawns of the same kind: monsters with monsters, animals with animals, fish with fish, and so on. Where one mob’s share is a range, it differs between the group’s biomes."],
  ],
  nether: [
    ["Monsters", both("Skeletons and endermen in light 7 or less (a torch counts), zombified piglins in 11 or less, the rest in any light. None on Peaceful.", "In any light, but zombie pigmen only in 11 or less. Piglins and hoglins come on Peaceful too.")],
    ["Fewer at once", both("In soul sand valleys and warped forests every mob uses up some of the area’s room for spawning, so they stay sparse.", "")],
    ["The share", "Of that biome’s spawns of the same kind: monsters with monsters, animals with animals."],
  ],
  end: [
    ["Monsters", both("In any light, but not where a torch or other block lights the ground.", "In any light.")],
  ],
};

// The icons this tab uses for blocks.
const ST_ART = {
  "st:map": L("filled_map"), "st:nether_bricks": C("nether_brick"), "st:compass": L("compass"), "st:netherrack": C("netherrack"), "st:end_stone": C("end_stone"), "st:barrel": C("barrel_side", "barrel_top"),
  "st:vault": C("vault"), "st:trial_spawner": C("trial_spawner"), "st:dispenser": C("dispenser_front_horizontal", "furnace_top", "furnace_side"),
  "st:blackstone": C("blackstone", "blackstone_top"), "st:gilded_blackstone": C("gilded_blackstone"), "st:polished_blackstone_bricks": C("polished_blackstone_bricks"),
  "st:cracked_polished_blackstone_bricks": C("cracked_polished_blackstone_bricks"), "st:chiseled_polished_blackstone": C("chiseled_polished_blackstone"),
  "st:purpur_block": C("purpur_block"), "st:item_frame": L("item_frame"), "st:brewing_stand": L("brewing_stand"), "st:dragon_head": C("dragon_head_side"),
  "st:prismarine_bricks": C("prismarine_bricks"), "st:gold_block": C("gold_block"), "st:wet_sponge": C("wet_sponge"),
  "st:crossbow": L("crossbow_standby"),
  "st:bell": L("bell"), "st:oak_log": C("log_oak", "log_oak_top"), "st:smooth_sandstone": C("smooth_sandstone"), "st:acacia_log": C("log_acacia", "log_acacia_top"),
  "st:snow": C("snow"), "st:spruce_log": C("log_spruce", "log_spruce_top"),
  "st:oak_boat": L("oak_boat"), "st:kelp": L("kelp_item"), "st:sand": C("sand"),
  "st:suspicious_sand": C("suspicious_sand"), "st:suspicious_gravel": C("suspicious_gravel"), "st:chiseled_sandstone": C("chiseled_sandstone", "sandstone_top"),
  "st:tnt": C("tnt_side", "tnt_top"), "st:mossy_cobblestone": C("mossy_cobblestone"), "st:cauldron": HOLLOW("cauldron_side", "cauldron_inner", "cauldron_top"), "st:ice": C("ice"), "st:heart_of_the_sea": L("heart_of_the_sea"), "st:bone_block": C("bone_block_side", "bone_block_top"), "st:campfire": L("campfire"), "st:oxidized_copper_chest": C("oxidized_copper_chest_front", "oxidized_copper_chest_top", "oxidized_copper_chest_side"), "st:crying_obsidian": C("crying_obsidian"), "st:obsidian": C("obsidian"), "st:sandstone": C("sandstone_normal", "sandstone_top"), "st:vine": L("vine_carried"), "st:lily_pad": L("lily_pad_item"), "st:stone": C("stone"), "st:magma_block": C("magma"), "st:iron_chain": L("chain"), "st:monster_spawner": C("mob_spawner"), "st:mossy_stone_bricks": C("mossy_stone_bricks"), "st:orange_glazed_terracotta": C("orange_glazed_terracotta"),
  "st:reinforced_deepslate": C("reinforced_deepslate"), "st:dark_oak_log": C("log_dark_oak", "log_dark_oak_top"), "st:diamond_block": C("diamond_block"), "st:chest_minecart": L("chest_minecart"), "st:rail": L("rail_carried"), "st:furnace": C("furnace_front", "furnace_top", "furnace_side"),
  // The end portal frame: 13 texels tall, its sides' top 3 rows clear.
  "st:end_portal_frame": { boxes: [{ b: [0, 0, 0, 16, 13, 16], faces: [["end_portal_frame"], ["end_portal_frame_top"], ["end_portal_frame"]] }] },
};
for (const [k, spec] of Object.entries(ST_ART)) if (artReady(spec)) ICONS[k] = spec;

// The dragon head as the game draws it: the dragon's own head (the pack's new_ender_dragon model, the same boxes as Java's
// DragonHeadModel): its upper head, snout, closed jaw, nostrils and the two scales on top, in the dragon's texture (256 wide), turned as
// the inventory turns a head (its face to the lower left, as the page's other heads). Until the texture is decoded (dragonHeadTex, set by src/structure-ui.js) it's the plain cube of its scales.
// Each box: lo, hi (game pixels, y down, its foot on the ground, its face toward the camera), uv; the nostrils' and scales' mirroring is left out.
const DRAGON_HEAD_CUBES = [
  { lo: [-8, -16, -1], hi: [8, 0, 15], uv: [112, 30] }, { lo: [-6, -9, -15], hi: [6, -4, 1], uv: [176, 44] }, { lo: [-6, -4, -15], hi: [6, 0, 1], uv: [176, 65] },
  { lo: [-5, -11, -13], hi: [-3, -9, -9], uv: [112, 0] }, { lo: [3, -11, -13], hi: [5, -9, -9], uv: [112, 0] },
  { lo: [-5, -20, 5], hi: [-3, -16, 11], uv: [0, 0] }, { lo: [3, -20, 5], hi: [5, -16, 11], uv: [0, 0] },
];
// A box face's texel in a texture of any width, laid out as skinTexel lays out a box: [s, t].
function boxTexelAt([u, v], [w, h, d], face, fx, fy, fz) {
  [fx, fy, fz] = [fx, fy, fz].map(f => Math.min(f, 0.999));
  return { front: [u + d + fx * w, v + d + fy * h], back: [u + 2 * d + w + (1 - fx) * w, v + d + fy * h], right: [u + (1 - fz) * d, v + d + fy * h],
    left: [u + d + w + fz * d, v + d + fy * h], top: [u + d + fx * w, v + (1 - fz) * d], bottom: [u + d + w + fx * w, v + (1 - fz) * d] }[face].map(Math.floor);
}
let dragonHeadTex = null;
const DRAGON_HEAD_ICON = 64;
function dragonHeadIcon(tex) {
  const lit = 170 * EMITS;
  const boxes = DRAGON_HEAD_CUBES.map(({ lo, hi, uv }) => {
    const size = hi.map((x, i) => x - lo[i]), at = ([x, y, z]) => [x, y + GROUND, z];
    return { lo: at(lo), hi: at(hi), color: (axis, side, fx, fy, fz) => {
      const [s, t] = boxTexelAt(uv, size, FACES[axis][side], fx, fy, fz), i = (t * tex.w + s) * 4;
      // Its eyes and mouth are the texture's glowing texels (alpha 3, as the dragon's lit layer has them): drawn in full light.
      const a = tex.px[i + 3], rgb = tex.px[i] << 16 | tex.px[i + 1] << 8 | tex.px[i + 2];
      return !a ? -1 : a < 255 ? rgb + 255 * EMITS : lit + rgb;
    } };
  });
  const px = renderScene(boxes, { yaw: 0.12 - Math.PI / 4, pitch: 0.5, scale: DRAGON_HEAD_ICON / 34, center: [0, GROUND - 10, 0], origin: [DRAGON_HEAD_ICON / 2, DRAGON_HEAD_ICON / 2], width: DRAGON_HEAD_ICON, height: DRAGON_HEAD_ICON });
  return Array.from({ length: DRAGON_HEAD_ICON * DRAGON_HEAD_ICON }, (_, i) => (px[i * 4 + 3] ? [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]] : null));
}
if (ICONS["st:dragon_head"]) { const plain = ICONS["st:dragon_head"]; ICONS["st:dragon_head"] = { gen: () => (dragonHeadTex ? dragonHeadIcon(dragonHeadTex) : artPixels(plain)) }; }

/* What the loot rows are: each item's group and how it's named. */
// Groups, the best first.
const LOOT_GROUPS = [["best", "Best finds"], ["gear", "Gear"], ["books", "Enchanted books"], ["food", "Food and potions"], ["materials", "Materials"], ["blocks", "Blocks"], ["other", "Everything else"]];
// The rare and best things: what a player would go there for.
const LOOT_BEST = new Set(["enchanted_golden_apple", "wet_sponge", "heavy_core", "trident", "elytra", "heart_of_the_sea", "diamond_block", "emerald_block",
  "netherite_ingot", "netherite_scrap", "ancient_debris", "netherite_upgrade_smithing_template", "saddle", "name_tag", "diamond_horse_armor",
  "golden_apple", "flow_banner_pattern", "guster_banner_pattern", "piglin_banner_pattern", "ominous_trial_key", "trial_key", "totem_of_undying",
  "echo_shard", "sniffer_egg", "music_disc_pigstep", "music_disc_otherside", "music_disc_relic", "music_disc_precipice", "music_disc_creator",
  "music_disc_creator_music_box", "music_disc_13", "music_disc_cat", "music_disc_bounce", "disc_fragment_5", "goat_horn", "dragon_egg",
  "lodestone", "spyglass", "dragon_head", "buried_treasure_map", "dried_ghast"]);
const LOOT_FOOD = new Set(["apple", "baked_potato", "beef", "beetroot", "beetroot_soup", "bread", "cake", "carrot", "cod", "cooked_beef",
  "cooked_chicken", "cooked_cod", "cooked_porkchop", "cooked_salmon", "egg", "glow_berries", "golden_carrot", "honey_bottle", "melon_slice",
  "milk_bucket", "mutton", "poisonous_potato", "porkchop", "potato", "pumpkin_pie", "salmon", "spider_eye", "suspicious_stew",
  "sweet_berries", "wheat", "rotten_flesh", "pufferfish", "tropical_fish", "potion", "splash_potion", "lingering_potion", "ominous_bottle", "experience_bottle", "glistering_melon_slice"]);
const LOOT_MATERIALS = new Set(["amethyst_shard", "blaze_rod", "bone", "bone_meal", "clay_ball", "coal", "copper_ingot", "diamond", "emerald",
  "ender_pearl", "feather", "flint", "gold_ingot", "gold_nugget", "gunpowder", "honeycomb", "ink_sac", "iron_ingot", "iron_nugget", "lapis_lazuli",
  "leather", "magma_cream", "nether_wart", "paper", "prismarine_crystals", "prismarine_shard", "quartz", "rabbit_hide", "redstone", "resin_clump", "stick", "string",
  "wheat_seeds", "beetroot_seeds", "melon_seeds", "pumpkin_seeds", "wind_charge", "breeze_rod", "fire_charge", "snowball", "glowstone_dust",
  "brick", "book", "glass_bottle", "bowl"]);
const LOOT_GEAR = /(_sword|_axe|_pickaxe|_shovel|_hoe|_spear|_helmet|_chestplate|_leggings|_boots|_horse_armor|_nautilus_armor)$|^(bow|crossbow|shield|fishing_rod|shears|flint_and_steel|arrow|tipped_arrow|spectral_arrow|compass|clock|bucket|water_bucket|lead|mace|brush|bundle)$/;
function lootGroup(id, kind) {
  if (LOOT_BEST.has(id) || /_smithing_template$|_pottery_sherd$|^music_disc_/.test(id)) return "best";
  if (id === "enchanted_book") return "books";
  if (/_map$|^map$/.test(id)) return "other";
  if (LOOT_GEAR.test(id)) return "gear";
  if (LOOT_FOOD.has(id)) return "food";
  if (LOOT_MATERIALS.has(id) || /_dye$|_ingot$/.test(id)) return "materials";
  return LOOT_CUBES[id] || LOOT_BLOCKS.has(id) || LOOT_MODELS[id] ? "blocks" : "other";
}
// Blocks drawn as their item's picture, not as cubes.
const LOOT_BLOCKS = new Set(["rail", "powered_rail", "detector_rail", "activator_rail", "torch", "cobweb"]);
// Blocks drawn as their own model: the fence as the inventory shows it (two posts and two bars).
const LOOT_MODELS = {
  sniffer_egg: { boxes: [{ b: [1, 0, 2, 15, 16, 14], faces: [["sniffer_egg_north", -1], ["sniffer_egg_top", -1, -2], ["sniffer_egg_east", -2]] }] },
  // The light weighted pressure plate: a plate of gold 14 by 14 and 1 high, as its block model is.
  light_weighted_pressure_plate: { boxes: [{ b: [1, 0, 1, 15, 1, 15], faces: [["gold_block"], ["gold_block"], ["gold_block"]] }] },
  // The dried ghast as the Mobs tab draws its block (mob-info.js).
  dried_ghast: DRIED_GHAST,
  oak_fence: { boxes: [[6, 0, 0, 10, 16, 4], [6, 0, 12, 10, 16, 16], [7, 12, 4, 9, 15, 12], [7, 6, 4, 9, 9, 12]].map(b => ({ b, faces: [["oak_planks"], ["oak_planks"], ["oak_planks"]] })) },
};
// Blocks drawn as cubes: [side, top, right side] textures, if not the block's own name for both.
const LOOT_CUBES = {
  tuff: [], moss_block: [], diamond_block: [], emerald_block: [], iron_block: [], gold_block: [], bamboo_planks: [], oak_planks: [],
  acacia_planks: ["planks_acacia"], obsidian: [], scaffolding: ["scaffolding_side", "scaffolding_top"], heavy_core: [],
  gilded_blackstone: [], crying_obsidian: [], lodestone: ["lodestone_side", "lodestone_top"], ancient_debris: ["ancient_debris_side", "ancient_debris_top"],
  bone_block: ["bone_block_side", "bone_block_top"], soul_sand: [], crimson_nylium: ["crimson_nylium_side", "crimson_nylium_top"], glowstone: [],
  deepslate: [], sculk: [], sculk_catalyst: [], packed_ice: [], glass: [], tnt: ["tnt_side", "tnt_top"],
  prismarine: ["prismarine_rough"], prismarine_bricks: [], dark_prismarine: ["prismarine_dark"], sea_lantern: [], wet_sponge: [],
  dark_oak_log: ["log_dark_oak", "log_dark_oak_top"],
  barrel: ["barrel_side", "barrel_top"], cactus: ["cactus_side", "cactus_top"], furnace: ["furnace_front", "furnace_top", "furnace_side"],
  sand: [], smooth_stone: [], snow_block: ["snow"], spruce_log: ["log_spruce", "log_spruce_top"], pumpkin: ["pumpkin_side", "pumpkin_top"],
};
// Items whose picture is called otherwise in art/.
const LOOT_ART = { crossbow: "crossbow_standby", enchanted_golden_apple: "golden_apple", buried_trial_chambers_map: "trial_explorer_map", woodland_mansion_map: "woodland_explorer_map",
  netherite_upgrade_smithing_template: "netherite_upgrade", diamond_spear: "spear", iron_chain: "chain", soul_torch: "soul_torch_carried",
  rail: "rail_carried", powered_rail: "powered_rail_carried", detector_rail: "detector_rail_carried", activator_rail: "activator_rail_carried",
  buried_mineshaft_map: "mineshaft_explorer_map", allium: "flower_allium", dark_oak_sapling: "sapling_dark_oak",
  magenta_stained_glass_pane: "magenta_glass", pink_stained_glass_pane: "glass_pink", blue_stained_glass_pane: "glass_blue",
  light_blue_stained_glass_pane: "glass_light_blue", red_stained_glass_pane: "glass_red", yellow_stained_glass_pane: "glass_yellow",
  purple_stained_glass_pane: "glass_purple",
  oak_sapling: "sapling_oak", acacia_sapling: "sapling_acacia", spruce_sapling: "sapling_spruce", large_fern: "large_fern_item", tall_grass: "tall_grass_item" };
// What's placed with a structure and isn't in any loot table (a box's rows), named as Java's en_us.json names it.
Object.assign(STRUCTURE_NAMES.items, { elytra: "Elytra", dragon_head: "Dragon Head", wooden_shovel: "Wooden Shovel", deepslate: "Deepslate", oak_fence: "Oak Fence",
  allium: "Allium", glass: "Glass", prismarine: "Prismarine", prismarine_bricks: "Prismarine Bricks", dark_prismarine: "Dark Prismarine",
  sea_lantern: "Sea Lantern", wet_sponge: "Wet Sponge", prismarine_shard: "Prismarine Shard", pufferfish: "Pufferfish", tropical_fish: "Tropical Fish",
  tide_armor_trim_smithing_template: "Tide Armor Trim Template", dried_ghast: "Dried Ghast" });
// A line under what an item is for, where its name doesn't say (searched too: "heart of the sea").
const LOOT_SAY = { buried_treasure_map: "leads to the nearest buried treasure, with its heart of the sea", sniffer_egg: "hatches a sniffer, which digs up ancient seeds",
  dried_ghast: "in water, wakes as a ghastling, which grows into a happy ghast",
  abandoned_camp_map: "leads to the nearest abandoned camp in another biome", straw_bed: "sleep in it to skip a night, without setting your spawn",
  white_cushion: "place it to sit on" };
const LOOT_SHINES = new Set(["enchanted_book", "enchanted_golden_apple", "experience_bottle"]);
// Potions' colors (the Potions tab's), by their potion id without strong_ or long_.
const lootPotion = v => (v.match(/(?:^|\+)potion:(?:strong_|long_)?([a-z_]+)/) || [])[1];
function lootIcon(id, kind) {
  const p = lootPotion(kind), known = p && POTIONS.find(x => x.k === p);
  if (known) return potionIcon({ potion: "drink", splash_potion: "splash", lingering_potion: "lingering", tipped_arrow: "arrow" }[id] || "drink", known.color);
  if (id === "tipped_arrow") return potionIcon("arrow", "#7a8f7a");
  if (id === "shield" && ICONS.shield) return "shield";
  const key = `st:${id}`;
  if (!ICONS[key]) {
    const cube = LOOT_CUBES[id], spec = LOOT_MODELS[id] || (cube ? C(cube[0] || id, cube[1] || cube[0] || id, cube[2] || cube[0] || id) : L(LOOT_ART[id] || id));
    ICONS[key] = artReady(spec) ? spec : ICONS["ui:book"];
  }
  return key;
}
