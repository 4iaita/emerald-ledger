/* ---------- Banners: what the tab knows ----------
 * From the games' own files (Java 26.3's from misode/mcmeta, Bedrock's from Mojang/bedrock-samples: names, recipes, the loom's
 * patterns, the loot tables and the cartographer's trades) and the Minecraft Wiki (Banner, Banner/Patterns, Banner Pattern, Loom).
 * The patterns' pictures are art/banners/ (import_banner_patterns.py), kept by shape under Java's ids.
 */

// The dyes in the game's own order (the creative inventory's), as DYES calls them.
const BANNER_COLORS = ["white", "light gray", "gray", "black", "brown", "red", "orange", "yellow", "lime", "green", "cyan", "light blue", "blue", "purple", "magenta", "pink"];
const dyeId = c => c.replace(" ", "_");

// Every pattern a loom adds, in its order. k: Java's id (the shape); n: its name in the game, after the dye's ("Red Bordure"); be:
// Bedrock's name where it differs (its four diagonal halves have each other's names); say: what it is, in plain words; item: the
// banner pattern it needs (BANNER_ITEMS), else it needs only a dye. group: where the picker puts it.
const BANNER_PATTERNS = [
  { k: "square_bottom_left", n: "Base Dexter Canton", say: "Square in the bottom left corner", group: "corners" },
  { k: "square_bottom_right", n: "Base Sinister Canton", say: "Square in the bottom right corner", group: "corners" },
  { k: "square_top_left", n: "Chief Dexter Canton", say: "Square in the top left corner", group: "corners" },
  { k: "square_top_right", n: "Chief Sinister Canton", say: "Square in the top right corner", group: "corners" },
  { k: "stripe_bottom", n: "Base", be: "Base Fess", say: "Stripe along the bottom", group: "stripes" },
  { k: "stripe_top", n: "Chief", be: "Chief Fess", say: "Stripe along the top", group: "stripes" },
  { k: "stripe_left", n: "Pale Dexter", say: "Stripe down the left side", group: "stripes" },
  { k: "stripe_right", n: "Pale Sinister", say: "Stripe down the right side", group: "stripes" },
  { k: "stripe_center", n: "Pale", say: "Stripe down the middle", group: "stripes" },
  { k: "stripe_middle", n: "Fess", say: "Stripe across the middle", group: "stripes" },
  { k: "stripe_downright", n: "Bend", say: "Diagonal stripe from the top left", group: "stripes" },
  { k: "stripe_downleft", n: "Bend Sinister", say: "Diagonal stripe from the top right", group: "stripes" },
  { k: "small_stripes", n: "Paly", say: "Thin stripes down it", group: "stripes" },
  { k: "cross", n: "Saltire", say: "Diagonal cross", group: "shapes" },
  { k: "straight_cross", n: "Cross", say: "Upright cross", group: "shapes" },
  { k: "triangle_bottom", n: "Chevron", say: "Triangle rising from the bottom", group: "shapes" },
  { k: "triangle_top", n: "Inverted Chevron", say: "Triangle hanging from the top", group: "shapes" },
  { k: "triangles_bottom", n: "Base Indented", say: "Sawtooth along the bottom", group: "shapes" },
  { k: "triangles_top", n: "Chief Indented", say: "Sawtooth along the top", group: "shapes" },
  { k: "diagonal_left", n: "Per Bend Sinister", be: "Per Bend Inverted", say: "Top left half, cut diagonally", group: "halves" },
  { k: "diagonal_up_right", n: "Per Bend Sinister Inverted", be: "Per Bend", say: "Bottom right half, cut diagonally", group: "halves" },
  { k: "diagonal_up_left", n: "Per Bend Inverted", be: "Per Bend Sinister", say: "Bottom left half, cut diagonally", group: "halves" },
  { k: "diagonal_right", n: "Per Bend", be: "Per Bend Sinister Inverted", say: "Top right half, cut diagonally", group: "halves" },
  { k: "circle", n: "Roundel", say: "Circle in the middle", group: "shapes" },
  { k: "rhombus", n: "Lozenge", say: "Diamond in the middle", group: "shapes" },
  { k: "half_vertical", n: "Per Pale", say: "Left half", group: "halves" },
  { k: "half_horizontal", n: "Per Fess", say: "Top half", group: "halves" },
  { k: "half_vertical_right", n: "Per Pale Inverted", say: "Right half", group: "halves" },
  { k: "half_horizontal_bottom", n: "Per Fess Inverted", say: "Bottom half", group: "halves" },
  { k: "border", n: "Bordure", say: "Border all round", group: "shapes" },
  { k: "gradient", n: "Gradient", say: "Fades down from the top", group: "shapes" },
  { k: "gradient_up", n: "Base Gradient", say: "Fades up from the bottom", group: "shapes" },
  { k: "bricks", n: "Field Masoned", say: "Bricks all over", item: "field_masoned" },
  { k: "curly_border", n: "Bordure Indented", say: "Wavy border all round", item: "bordure_indented" },
  { k: "flower", n: "Flower Charge", say: "A flower", item: "flower" },
  { k: "creeper", n: "Creeper Charge", say: "A creeper’s face", item: "creeper" },
  { k: "skull", n: "Skull Charge", say: "A skull and crossbones", item: "skull" },
  { k: "mojang", n: "Thing", say: "Mojang’s old logo", item: "mojang" },
  { k: "globe", n: "Globe", say: "A globe", item: "globe" },
  { k: "piglin", n: "Snout", say: "A piglin’s snout", item: "piglin" },
  { k: "flow", n: "Flow", say: "A spiral", item: "flow" },
  { k: "guster", n: "Guster", say: "A breeze’s face", item: "guster" },
];
// The picker's groups of the patterns a dye alone adds.
const BANNER_GROUPS = [["stripes", "Stripes"], ["halves", "Halves and corners"], ["corners", null], ["shapes", "Shapes and borders"], ["item", "With a banner pattern"]];
// Its place in the art (art/banners/<edition>.png): "base" (the whole cloth) is first.
const BANNER_ROW = Object.fromEntries([["base", 0], ...BANNER_PATTERNS.map((p, i) => [p.k, i + 1])]);
const bannerPattern = k => BANNER_PATTERNS.find(p => p.k === k);

// Bedrock only: a pattern can also be added in a crafting table (Minecraft Wiki, Banner/Banner pattern crafting recipes; they're in the
// game's code, not in bedrock-samples). The grid, rows top first: D a dye (all of one color), B the banner, which may go in any empty
// slot instead. A pattern that needs a banner pattern takes what that's made from instead (its made[0]), with one dye, anywhere in the
// grid, and it's used up. Globe, Snout, Flow and Guster can't be: their banner patterns aren't made.
const BANNER_GRIDS = {
  square_bottom_left: "...|...|DB.", square_bottom_right: "...|...|.BD", square_top_left: "D..|...|.B.", square_top_right: "..D|...|.B.",
  stripe_bottom: "...|.B.|DDD", stripe_top: "DDD|...|.B.", stripe_left: "D..|D..|DB.", stripe_right: "..D|..D|.BD", stripe_center: ".D.|.DB|.D.",
  stripe_middle: "...|DDD|.B.", stripe_downright: "D..|.D.|.BD", stripe_downleft: "..D|.D.|DB.", small_stripes: "D.D|D.D|.B.",
  cross: "D.D|.D.|DBD", straight_cross: ".D.|DDD|BD.", triangle_bottom: "...|.D.|DBD", triangle_top: "D.D|.D.|.B.",
  triangles_bottom: "...|DBD|.D.", triangles_top: ".D.|D.D|.B.",
  diagonal_left: "DD.|D..|.B.", diagonal_up_right: ".B.|..D|.DD", diagonal_up_left: ".B.|D..|DD.", diagonal_right: ".DD|..D|.B.",
  circle: "...|.D.|.B.", rhombus: ".D.|DBD|.D.", half_vertical: "DD.|DDB|DD.", half_horizontal: "DDD|DDD|.B.",
  half_vertical_right: ".DD|BDD|.DD", half_horizontal_bottom: ".B.|DDD|DDD", border: "DDD|DBD|DDD", gradient: "DBD|.D.|.D.", gradient_up: ".D.|.D.|DBD",
};
const bannerGridDyes = k => (BANNER_GRIDS[k] ? BANNER_GRIDS[k].split("D").length - 1 : 1);

// The banner pattern items. icon: its art; made: its shapeless recipe, with paper (the same in both editions), or from: where it's
// found, with its chance (the same in both editions: the loot tables and trades match). rarity as the game colors its name.
const BANNER_ITEMS = {
  field_masoned: { n: "Field Masoned", made: ["Bricks", "bn:bricks"], rarity: "Common" },
  bordure_indented: { n: "Bordure Indented", made: ["Vines", "bn:vine"], rarity: "Common" },
  flower: { n: "Flower Charge", made: ["Oxeye Daisy", "bn:daisy"], rarity: "Common" },
  creeper: { n: "Creeper Charge", made: ["Creeper Head", "drop:Creeper Head"], rarity: "Uncommon", note: "A creeper drops its head when a charged creeper’s explosion kills it." },
  skull: { n: "Skull Charge", made: ["Wither Skeleton Skull", "drop:Wither Skeleton Skull"], rarity: "Rare", note: "Wither skeletons drop their skull now and then (2.5%, more with Looting)." },
  mojang: { n: "Thing", made: ["Enchanted Golden Apple", "bn:gapple"], rarity: "Rare", note: "The apple can’t be crafted: it’s found in chests (ruined portals, mineshafts, ancient cities and more)." },
  globe: { n: "Globe", from: [["ui:emerald", "Master cartographer", "Master cartographers sell it for 8 emeralds."]], rarity: "Common" },
  piglin: { n: "Snout", from: [["src:chest", "Bastion remnant", "In a bastion remnant’s plain chests (not the treasure room’s, the bridge’s or the stables’).", "10.1%"]], rarity: "Uncommon" },
  flow: { n: "Flow", from: [["src:vault", "Ominous vault", "In trial chambers’ ominous vaults, opened with an ominous trial key.", "15%"]], rarity: "Rare" },
  guster: { n: "Guster", from: [["src:vault", "Vault", "In trial chambers’ vaults, opened with a trial key.", "4.2%"]], rarity: "Rare" },
};

// What the game's ominous banner is: a white banner with these eight layers (Java's raid captains carry it; Bedrock has it as an
// item of its own, drawn from the pack's banner_pattern_illager, which looks the same in the game but not in the pack).
const OMINOUS_LAYERS = [["rhombus", "cyan"], ["stripe_bottom", "light gray"], ["stripe_center", "gray"], ["border", "light gray"],
  ["stripe_middle", "black"], ["half_horizontal", "light gray"], ["circle", "light gray"], ["border", "black"]];

// The most layers a loom adds.
const BANNER_MAX = 6;

// How it's all done, by edition where it differs (both() is gear-data.js's). Each is a block for prose() (src/ui.js): a string, or a
// lead and points; {item} is an item with its icon.
const LOOM_USE = ["Pick a pattern, then take the banner: the dye is used up, the banner pattern isn’t.", "Each pattern is a layer over the ones before."];
const BANNER_FACTS = {
  banner: { lead: "Craft one from 6 {white_wool|wool} of one color and a {stick|stick}, as a sign is laid out.", points: ["Its color is the wool’s, and can’t be changed after.", "They stack to 16."] },
  loom: "Craft a {loom|loom} from 2 {string|string} over 2 {oak_planks|planks}. It’s a shepherd’s job site block.",
  how: both({ lead: "Put the banner in the loom, a dye beside it and, for some patterns, a {banner_pattern|banner pattern}.", points: LOOM_USE },
    { lead: "Put the banner in the loom, a dye beside it and, for some patterns, a {banner_pattern|banner pattern}.", points: [...LOOM_USE,
      "Most patterns can also be added in a {crafting_table|crafting table}, the dye laid out in the pattern’s shape.", "That takes up to 8 of the dye, where a loom takes only one.",
      "Or with the dye and what the banner pattern is made from, which is used up.", "Globe, Snout, Flow and Guster need a loom."] }),
  limit: both("A loom adds up to 6 layers. With commands a banner can have more (16 show), but the tooltip lists only the first 6.",
    "A loom adds up to 6 layers, and that’s the most a banner can have: commands can’t add more."),
  wash: "Use the banner on a {cauldron|cauldron} with water in it to wash off its last layer.",
  copy: both("Craft a banner with patterns and a blank banner of the same color to copy it. The one with patterns stays.",
    { lead: "Craft a banner with patterns and a blank banner of the same color to copy it.", points: ["The one with patterns must be left of or above the blank one.", "It stays."] }),
  map: both({ lead: "Use a {map|map} on a placed banner to mark it on the map.", points: ["The mark is in the banner’s color, with its name if it has one.", "Use the map again to take the mark off."] }, null),
  ominous: both({ lead: "[[pillager|Raid captains]] carry it, and it’s found at pillager outposts.", points: ["It’s a white banner with 8 layers, more than a loom adds.",
    "It can’t be copied until 2 are washed off in a cauldron.", "The loom adds no more until 3 are."] },
    { lead: "[[pillager|Raid captains]] carry it, and it’s found at pillager outposts.", points: ["It’s an item of its own.", "It can’t go in a loom or be copied."] }),
  place: both("Place it standing (in 16 directions) or on a wall. It doesn’t burn.", "Place it standing (in 16 directions) or on a wall. It doesn’t burn, and it can be under water."),
  buy: "An expert [[villager|shepherd]] may sell banners for 3 {emerald|emeralds}; cartographers sell some too.",
};

// A banner on a shield. From the games' files: Java's recipe (shield_decoration: any banner, onto a shield), both editions' shield
// recipes and names ("<Color> Shield", from the banner's color), and their shield pattern textures (Java's entity/shield/, Bedrock's
// entity/shield_patterns/, with an ominous one of its own). From the Minecraft Wiki (Shield): which shields take one, what's kept, washing
// and repairs. How Java's ominous banner goes on is from its recipe and the banner's components (it's a white banner with 8 layers).
// The same facts as the Equipment tab's SHIELD_ON and SHIELD_LOOK (src/gear-data.js), which these are made from: change them there.
const SHIELD_FACTS = {
  shield: { lead: "Craft a {shield|shield} from 6 {oak_planks|planks} of any wood and an {iron_ingot|iron ingot}.", points: ["Planks, ingot, planks over a row of 3 planks, and one plank under the middle."] },
  apply: { lead: "Craft the shield with a {white_banner|banner} of any color, both anywhere in the grid.", points: SHIELD_ON.points.slice(0, 2) },
  only: SHIELD_ON.points.slice(2).join(" "),
  repair: "An {anvil|anvil} keeps the patterns and the enchantments. Two shields crafted together come out plain; a {grindstone|grindstone} keeps the top shield’s patterns.",
  look: { lead: SHIELD_LOOK[0], points: SHIELD_LOOK.slice(1) },
  name: "It’s named for the banner’s color: a red banner makes a Red Shield, whatever its patterns.",
  ominous: both("The ominous banner goes on as any white banner does, as its 8 layers: it makes a White Shield.",
    "The ominous banner goes on as a picture of its own, the game’s ominous shield (this is the pack’s, which draws the whole shield)."),
};

