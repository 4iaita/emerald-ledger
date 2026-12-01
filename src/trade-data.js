/* ---------- Trades: who trades, and how to say it ----------
 * The trades themselves are src/trade-tables.js (TRADE_TABLES), written by tools/trades.py from both editions' files.
 * Here: the villager jobs' names, job sites and tips, the other traders, and the lists of kinds a row's item can turn
 * out to be (KINDS, by the name the row gives it).
 */
const LEVELS = ["Novice", "Apprentice", "Journeyman", "Expert", "Master"];

const VILLAGERS = [
  { k: "armorer", n: "Armorer", site: "Blast Furnace",
    tip: "Turns coal, iron, lava and diamonds into emeralds. Expert and Master sell enchanted diamond armor." },
  { k: "butcher", n: "Butcher", site: "Smoker",
    tip: "Buys raw meat, kelp and sweet berries, so it pairs well with an animal or berry farm." },
  { k: "cartographer", n: "Cartographer", site: "Cartography Table",
    tip: "Sells explorer maps that lead to villages, ocean monuments, trial chambers and woodland mansions." },
  { k: "cleric", n: "Cleric", site: "Brewing Stand",
    tip: "Buys rotten flesh, a free drop from zombies. Sells ender pearls and Bottles o’ Enchanting." },
  { k: "farmer", n: "Farmer", site: "Composter",
    tip: "Buys crops, the easiest emeralds in the game. Sells golden carrots, great food for long trips." },
  { k: "fisherman", n: "Fisherman", site: "Barrel",
    tip: "Buys string, coal, fish and boats. Sells enchanted fishing rods and campfires." },
  { k: "fletcher", n: "Fletcher", site: "Fletching Table",
    tip: "Buys 32 sticks for an emerald, an easy trade next to a tree farm. Sells enchanted bows and crossbows." },
  { k: "leatherworker", n: "Leatherworker", site: "Cauldron",
    tip: "Buys leather, rabbit hide and flint. Sells dyed leather armor, horse armor and saddles." },
  { k: "librarian", n: "Librarian", site: "Lectern",
    tip: "The most useful villager: sells enchanted books, including Mending. Before its first trade, break and replace the lectern to roll new offers." },
  { k: "mason", n: "Mason", bedrockName: "Stone Mason", site: "Stonecutter",
    tip: "Buys clay, stone and quartz. Sells polished stone, dripstone, terracotta and quartz blocks for building." },
  { k: "shepherd", n: "Shepherd", site: "Loom",
    tip: "Buys wool and dyes. Sells shears, beds, banners, carpets and paintings." },
  { k: "toolsmith", n: "Toolsmith", site: "Smithing Table",
    tip: "Buys coal, iron, flint and diamonds. Sells enchanted iron and diamond tools." },
  { k: "weaponsmith", n: "Weaponsmith", site: "Grindstone",
    tip: "Buys coal, iron, flint and diamonds. Sells iron axes and enchanted swords and axes." },
];

// What a row's item can turn out to be, where the tables don't list it: KINDS, by the item's name (noun, for the button that
// lists them; note, a line above the list; each kind's name, as the icons and search know it, and short, as the list shows it).
// A row's own `of` (each color it sells, the wools it may want) comes from the tables.
const COLOR_NAMES = ["White", "Orange", "Magenta", "Light Blue", "Yellow", "Lime", "Pink", "Gray", "Light Gray",
  "Cyan", "Purple", "Blue", "Brown", "Green", "Red", "Black"];
const colorKinds = item => COLOR_NAMES.map(c => ({ name: `${c} ${item}`, short: c }));
const KINDS = {
  ...Object.fromEntries(["Leather Cap", "Leather Tunic", "Leather Pants", "Leather Boots", "Leather Horse Armor"]
    .map(item => [item, { noun: "colors", list: colorKinds(item), note: "Dyed a random color, sometimes a mix of two or three dyes. These are the 16 plain dye colors." }])),
};
// A random tipped arrow, from the edition's list (TRADE_TABLES' tipped: the name and its long and strong forms).
const tippedKinds = () => ({ noun: "effects", note: "A random tipped arrow: one of these effects, in its long or strong form where it has one.",
  list: TRADE_TABLES[state.edition].tipped.map(([name, forms]) => ({ name, short: name.replace(/^Arrow of (the )?/, ""),
    detail: forms.length ? `Also ${forms.map(f => (f === "strong" ? "II" : f)).join(" and ")}` : "" })) });
// A suspicious stew's effect (Java's set_stew_effect: the effect and its seconds).
const stewKinds = () => ({ noun: "effects", note: "One of these effects, for the seconds shown.",
  list: TRADE_TABLES.java.stew.map(([name, s]) => ({ name: "Suspicious Stew", short: name, detail: `${s} s`, icon: tradeIcon("Suspicious Stew").key })) });
// The village kinds a villager can come from, as the Mobs tab's villager rows name them (the game's villager types).
const VILLAGE_KINDS = ["plains", "desert", "jungle", "savanna", "snow", "swamp", "taiga"];

// Enchanted books from librarians carry one enchantment, at any level: any but UNSOLD_BOOKS.
const UNSOLD_BOOKS = ["soul_speed", "swift_sneak", "wind_burst"];
// Enchanted gear from villagers is enchanted like an enchanting table at level 5 to 19: one or more of the
// enchantments the table gives that kind of item, never treasure ones. Bedrock's table also gives axes
// Sharpness, Smite and Bane of Arthropods; Sweeping Edge is Java only (see ENCH).
const PROTECTIONS = ["protection", "fire_protection", "blast_protection", "projectile_protection"];
const MINING = ["efficiency", "fortune", "silk_touch", "unbreaking"];
const TABLE_ENCHANTS = {
  Helmet: [...PROTECTIONS, "respiration", "aqua_affinity", "unbreaking"],
  Chestplate: [...PROTECTIONS, "thorns", "unbreaking"],
  Leggings: [...PROTECTIONS, "unbreaking"],
  Boots: [...PROTECTIONS, "feather_falling", "depth_strider", "unbreaking"],
  Sword: ["sharpness", "smite", "bane_of_arthropods", "knockback", "fire_aspect", "looting", "sweeping_edge", "unbreaking"],
  Axe: MINING, Pickaxe: MINING, Shovel: MINING,
  Bow: ["power", "punch", "flame", "infinity", "unbreaking"],
  Crossbow: ["multishot", "piercing", "quick_charge", "unbreaking"],
  "Fishing Rod": ["luck_of_the_sea", "lure", "unbreaking"],
};
const BEDROCK_TABLE_EXTRA = { Axe: ["sharpness", "smite", "bane_of_arthropods"] };

