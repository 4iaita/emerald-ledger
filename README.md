# Emerald Ledger

A Minecraft survival companion for Java and Bedrock: planners and references for the fiddly parts of the game, each on a 3D stage.

**Open it: https://4iaita.github.io/emerald-ledger/**

## The tabs

**Gear**
- **Equipment**: dress a player in 3D, slot by slot, with trims, dye, banners and enchantments; read how good each piece is, how to make and repair it, and where it's found.
- **Anvil**: the anvil order that costs the fewest XP points for the enchantments you want, without hitting "Too Expensive!".
- **Enchanting Table**: what the table offers an item at 0 to 15 bookshelves, slot by slot, and how to get the enchantment you want.

**Craft**
- **Potions**: every potion in every strength and bottle, with tipped arrows: what it does, how long it lasts, how to brew it and where it's found.
- **Banners**: design a banner as a loom makes one, up to six layers, and see it on a shield.
- **Fireworks**: design a rocket and its stars as a crafting table makes them, then launch it.
- **Decorated Pots**: give each side of a pot a pottery sherd or brick, and see where every sherd is found.
- **Beacons**: plan a beacon's pyramid, its powers and the glass that colors its beam.
- **Armor Stands** (Bedrock): the Actions & Stuff pack's armor stand props, the decoration each item becomes in the hand of a stand named §§.

**World**
- **Trades**: every trade, barter and gift: villagers of all 13 jobs, the wandering trader, piglins, cats and Hero of the Village.
- **Mobs**: every mob and boss in 3D in a scene of where it lives, with its variants, babies, name tags, spawns, drops, breeding and taming.
- **Structures**: every structure in each dimension, with its loot, its mobs and where to find it.

A search in the sidebar finds things across every tab.

## Java and Bedrock

A switch in the sidebar picks the edition, and every tab shows that edition's facts. The page is drawn in the Actions & Stuff resource
pack's textures and models; what only the pack has (its skins, morphs, 3D tools and armor stand props) is shown in Bedrock only.

## Where the facts come from

From the games' own files wherever they have them: Java 26.3's data and assets (misode/mcmeta) and Bedrock 1.26.60's (Mojang/bedrock-samples):
loot tables, trades, spawns, recipes, structure templates, enchantments. What isn't in a file (structure layouts, chances worked out by
generating thousands of structures, the enchanting table's maths) is worked out from the game's code, and the Minecraft Wiki is used only
for what neither gives.

## Run it locally

```bash
python3 build.py
```

This writes `index.html` and its side files in `data/`. Open `index.html` in a browser with `data/` beside it, or serve the folder:

```bash
python3 -m http.server 8765
```

and open http://localhost:8765/. On the web the page also works offline after the first visit, and a phone can add it to its home screen.

## Updating to a new version

`tools/update/update.py` diffs a new Minecraft Java, Bedrock or Actions & Stuff version against the pinned one
(`tools/update/sources.json`), re-runs what the changed files feed, and checks the page. In Claude Code, the `/update-sources` skill
walks through it.

## More

- [CLAUDE.md](CLAUDE.md): working notes for every tab, the backgrounds, the source files and importing from the pack.
- [docs/design-system.md](docs/design-system.md): the page's tokens, components, writing rules and how to add a tab.

## Credits

Item and block textures in `art/` come from my own texture pack (Bedrock layout, kept next to this project in `../textures`). Every icon uses them: items, blocks (arranged into isometric icons), enchantments, villagers (skins in `art/villager/`, drawn on the 3D villager model), the page backdrop and the site icon (the chest). Potions have the pack's own bottles and tipped arrows, and effects its icons and swirls (`art/effects/`); the page only recolors the Potions tab's icon and the trades' tipped arrow heads. The shield is drawn from the texture of its 3D model, the banners from the pack's own banner model, the Banners tab's banners from the pack's cloth and ominous banner with each edition's own pattern shapes (the pack has none: `import_banner_patterns.py` takes them from Mojang's bedrock-samples and misode's mcmeta into `art/banners/`), and its shields from the pack's shield and ominous shield with each edition's own shield patterns (from the same two places), the firework star from the pack's one texture split into its ball and the middle the game colors, the fireworks' sparks and flash from the pack's particle atlas, the enchanting table's icon from the pack's table textures, the decorated pot from the pack's pot textures and pottery patterns (`import_pots.py` copies them into `art/pots/`), the beacon, its beam and pyramid from the pack's beacon, beacon beam, mineral block and glass textures, and the leather tunic, which the pack only has in the pale tones the game colors, takes the other leather pieces' browns. Only the arrow between slots uses original pixel art drawn from templates in `src/`.

The Mobs tab's mobs and the Armor Stands tab's props come from the Actions & Stuff pack itself.
