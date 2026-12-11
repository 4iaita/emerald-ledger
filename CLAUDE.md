# Emerald Ledger (was Survival Toolkit): working on the Mobs, Structures, Trades, Equipment, Anvil, Enchanting Table, Potions, Banners, Fireworks, Decorated Pots, Beacons and Armor Stands tabs

Most of this is about the Mobs tab's stage backgrounds; the rest of that tab is at the end ("The Mobs tab's controls and facts",
"Finding what's unused"). For the Structures tab, read "The Structures tab" (its backgrounds are the Mobs tab's, in "Gallery numbers");
for the Trades tab, read "The Trades tab"; for the Equipment tab, read "The Equipment tab"; for the Anvil and Enchanting Table tabs, "The Anvil and Enchanting Table tabs"; for the Potions tab, "The Potions tab"; for the Banners tab, "The Banners
tab"; for the Fireworks tab, "The Fireworks tab"; for the Decorated Pots tab, "The Decorated Pots tab"; for the Beacons tab, "The Beacons tab"; for the Armor Stands tab, "Armor Stands, section by section". To bring the page up to a new Minecraft or Actions & Stuff version, read "Updating to a new version" (the `/update-sources` skill). For
anything about the page's look (CSS, layout, a new tab, how text is written), read "Design system" first.

The user reviews the mob stage backgrounds by number (`#24 · village_plains`) from a numbered gallery, then asks for changes
one at a time. This is how to do that quickly.

## The loop

1. Find the background's scene in `src/backdrop.js` (`BACKDROPS.<biome>`) and the props it uses.
2. Edit, then rebuild the page: `python3 build.py` (writes `index.html` and its two side files in `data/`, which the page runs
   from: see "Loading and offline").
3. Capture just the backgrounds you changed, with the mob hidden, into `tools/backdrops/out` (gitignored; the user keeps
   the gallery there open, so always capture there, never into a scratchpad):
   `node tools/backdrops/capture.mjs tools/backdrops/out <biome>[,<biome>...]`
   It names each file `NN_<biome>.png` with its gallery number. Leave out the biomes to capture all 38 (about 3 minutes;
   run it in the background). `SHOW_MOB=1` in front keeps the mob in the picture, to check the scene fits round it
   (capture those into the scratchpad, not `out`, so the gallery stays mob-free).
4. Look at the PNG (crop and enlarge with `sips` for detail), and fix it until it's right before showing the user. For
   anything that changes the middle or the scale, also capture with `SHOW_MOB=1` and look, and send that picture with
   the gallery.
5. After every change, always rebuild the gallery and send it: `python3 tools/backdrops/gallery.py tools/backdrops/out`,
   then SendUserFile `tools/backdrops/out/mob-backgrounds.html` (display `render`). The gallery needs a full capture in that
   folder first (step 3 without biomes) so every number has a picture; after that, recapture only what changes (and its
   `_night`, if it reuses the day scene).
6. When the user wants to see it live: preview_start `emerald-ledger` (`survival-toolkit` in this folder's own launch.json, until renamed) (a chat started in `~/Personal` reads that folder's
   `.claude/launch.json`, port 8770; one started here reads this folder's, 8765; another chat may hold either), open `/index.html#mobs`, then run `pickMob("<mob key>", "")` in the page to pick a
   mob. Reload after each build.

Nothing here is committed unless the user asks.

## How the user asks, and what to do

- "#N · key: remove / move / add X": do exactly that and nothing else. Anything more you think it needs (raising the
  ground so new blocks show, moving other things, a second tweak) is the user's call: say what and why, and ask. The
  user was unhappy when a request for magma blocks also got the lava sea raised a block.
- "Fully rebuild, do research if needed": read the biome's (and any structure's) Minecraft Wiki page with the web-fetch
  agent first, drop what doesn't belong to that biome, and build from what the page says. Keep anything the user says
  they like (the swamp's witch hut). Expect a few rounds of fixes after; take them one by one.
- "Return it / I don't like it": put back the earlier version exactly (from the diff or your own earlier edit), not a new
  take on it.
- "X replaces Y" (dropping a background): point every `biome: "Y"` in `src/mob-data.js` and `src/tag-data*.js` at X, then
  delete Y's scene and everything only it used: its helpers in `src/backdrop.js`, its colors in `src/mob.css`, its
  tints in `src/art.js` (`BIOME_TINTS`), its floor in `src/villager.js`, and mentions in header comments. Leave its
  textures in `art/` (the ones left from earlier drops went in the cleanup of 2026-11-24, which the user asked for). Recapture everything (numbers shift) and update the list below and the memory note.
- "Make it symmetric": measure on the capture (pixels from each edge), don't eyeball; an odd-width prop is half a block
  off the grid, so place it at a half block (`-7.5`).
- When the user asks why something looks off, say why, and if the fix isn't obvious offer the choices instead of
  guessing.
- To show the result live: see step 6 of the loop; pick a mob whose own (default) look stands on that background.

## Gallery numbers

The order is the order the mobs, their variants, rows and name tags first show each background, each night one right after its day one (2026-11-29, the user's wish) (`capture.mjs` writes it
to `index.json` with every mob that shows it):

1 savanna · 2 cave · 3 plains · 4 plains_night · 5 desert · 6 desert_night · 7 swamp_hut · 8 swamp_hut_night · 9 igloo · 10 igloo_night ·
11 cherry_grove · 12 dappled_forest · 13 taiga · 14 jungle · 15 peaks · 16 mushroom_fields · 17 badlands · 18 lush_pool · 19 ocean_ruin_cold ·
20 shipwreck_ocean · 21 flooded_cave · 22 ocean_ruin_warm · 23 swamp_water · 24 village_plains · 25 village_desert · 26 village_savanna ·
27 village_snowy · 28 village_taiga · 29 trial_chamber · 30 mineshaft · 31 sulfur_caves · 32 pale_garden · 33 pale_garden_night ·
34 ocean_monument · 35 mansion · 36 pillager_outpost · 37 stronghold · 38 deep_dark · 39 nether_fortress · 40 nether · 41 bastion_remnant ·
42 end_island · 43 end · 44 end_city · 45 trail_ruins · 46 desert_pyramid · 47 jungle_pyramid · 48 ruined_portal · 49 buried_treasure · 50 abandoned_camp · 51 dungeon · 52 shipwreck_beached · 53 ruined_portal_nether

The Dungeon's (#51 `dungeon`, 2026-11-30, the user's pick of three offered: the room broken into from a cave): a monster room built
as Java's MonsterRoomFeature builds one (7 by 7 inside, 4 high, two chests each tried at spots touching one wall, the spawner in the
middle, its openings the cave's), on the left, seen from the cave: its front wall gone but for a frame a block wide (its corner columns and the ceiling: the
user's ask, after a broken hole), the spawner and both chests inside (a seed where they stand apart from it: the user's ask), its inside 2 blocks a shade; its ceiling
cobblestone too, a frame round it (the user's ask; the game leaves the rock that was there); nothing round it but the cave's far rock
and ceiling (a cut rock face round it, shaded by its depth, read as a glow: the user saw it). Its floor strip is mossy cobblestone,
dimmed (`src/mob.css`). Generated by `tools/village-pieces/dungeon.py broken` (its other takes: `beside`, `middle`).

The Buried Treasure's (#49 `buried_treasure`, 2026-11-30, the user's pick of three depths offered, as the trail ruins were): a pit dug in a
beach 2 blocks down to its chest, the stage's floor the sandstone the chest rests on (`groundArt`), its far side the cut sand, the chest in it
6 left of the middle (the user's pick: right of the middle the armadillo, its first mob, hid it), facing east as Java places it; stepped banks
nearer, sugar cane and turtle eggs on them, the sea beyond (the beached shipwreck's colors). Generated by
`tools/village-pieces/buried_treasure.py 2 -6`; 5 and 8 down were offered (sandstone, then stone in the cut).

The Abandoned Camp's (#50 `abandoned_camp`, 2026-11-30, the user's pick of three offered: a taiga camp on the left): Java's
`tent_taiga_4` and the campsite its jigsaw joins it to (`campsite_default_barrel_10`), as JigsawPlacement places them, seen from the
campsite's (west) side, the only side that shows a tent's A-frame with its campsite in the frame (every tent's connector is on its open
west end): the cold campfire (`campfire:off`), two cyan cushions (entities, drawn from `import_cushions`' 16×16 side strip) and a barrel
in front, the tent's open end behind. Generated by `tools/village-pieces/abandoned_camp.py` as two pieces (tent, site), each shaded by its
own depth. The tent's inside is one even shade (`under:white_wool`): drawn as a room, each block's room shadow made a framed grid, which
the user saw. The large fern's top beside the tent's roof is dropped (its bottom is behind the roof's stair, so it floated: the user had it
taken out). Spruces, podzol hills and mist round it, as the taiga's.

The Desert Pyramid's (#46 `desert_pyramid`, 2026-11-29, the user's pick of three offered: its front close up): the whole front, 21 wide and
11 high, its doorway behind the mob showing the dim hall (a `room:` cell), its steps rising behind; generated by
`tools/village-pieces/desert_pyramid.py` from `structure-pieces.py`'s port of DesertPyramidPiece (from memory), depth squeezed 2 blocks a
shade; the desert's dunes behind, a cactus and a dead bush either side.

The Jungle Pyramid's (#47 `jungle_pyramid`, 2026-11-29, the user's pick of three offered: its front close up): the whole front, 12 wide
and 10 high over its floor (a block over the ground, as the game puts it), its doorway behind the mob and its upper window showing the
dim inside (`dim:` cells, one even shadow: as `room:` cells each block had its own framing shadow, a grid the user saw, 2026-11-30), its cobblestone plain or mossy as the port picks it; generated by `tools/village-pieces/jungle_pyramid.py`
from `structure-pieces.py`'s port of JungleTemplePiece (from memory), a block a shade (it's only 7 deep); a giant jungle tree either
side, bamboo and ferns, two far jungle trees in the gaps.

The Ruined Portal's (#48 `ruined_portal`, 2026-11-29; made smaller 2026-12-01, the user's ask): Java's `portal_8` from the east, on the
left so the mob (the armadillo, wide) doesn't hide it, run through the processors as the game runs them (seeded: its crying obsidian,
moss, magma and missing gold are the game's), on a netherrack floor, plains and an oak round it (the far oak behind it taken out);
generated by `tools/village-pieces/ruined_portal.py`. Before, `giant_portal_2` close up, the mob in its frame (the user's pick of two
then; a small portal with the mob in its frame was mostly hidden). The nether kind's, #53 `ruined_portal_nether` (2026-12-01, the user's
pick of two: nether wastes over a crimson forest): the same portal_8 through the nether kind's processors (`--blackstone`: no moss,
polished blackstone bricks, its iron bars chains, drawn upright by `pieceBlock`), in the nether wastes: glowstone in the ceiling, fire
and magma, the lava sea far off. Its iron bars are drawn as panes are (`pieceBlock`).

The Trail Ruins' (#45 `trail_ruins`, 2026-11-29, the user's pick of the two offered: half dug out, over only the tower's top showing):
`tower_3` and its top from the east in a pit dug 8 blocks down beside it (the stage is only about 14 blocks high over its floor, so the
road, 11 to 18 down, can't be in it), its gravel through the game's processors (seed picked so two suspicious gravel show); the pit's cut
far side shaded darker and the tower drawn 2 nearer (shaded by true depth, pit, banks and tower came out one flat wall), stepped banks
nearer, the taiga's land, spruces and mist over it. Generated by `tools/village-pieces/trail_ruin.py`; the templates' stairs are saved
settled, so nothing is settled there.

After the mobs' come the backgrounds only the Structures tab shows (`STRUCTURE_SCENES` in `src/structure-data.js`), captured on the
Mobs tab's stage with the structure's first mob (or its first kind's), then a kind's own (`"village/<kind>"` in
`STRUCTURE_SCENES`, with that kind's first mob): the shipwreck's two (2026-11-29), #20 `shipwreck_ocean` (the structure's, and its ocean kind's) and
#52 `shipwreck_beached` (the villages' are the villagers' too); and the Ocean Ruins' warm one, #22 `ocean_ruin_warm` (2026-11-29, the structure's and its warm kind's): Java's `underwater_ruin/big_warm_4` from the north, its arched hall behind the mob, drawn whole (the game's 1 in 10 missing blocks aren't drawn) by `tools/village-pieces/ocean_ruin.py`, its hall's depths drawn 3 nearer (shaded by its true depth it came out a muddy gray); `warm_1` and `warm_5` small on the far sand, coral and a sea pickle at the sides, in warmer, clearer water (`src/mob.css`); the far ruins' openings show the dim room (`room:` tokens, the script's `ROOMS`: the user wanted rooms, not water through them). And the cold one, #19 `ocean_ruin_cold`: `big_brick_2` from the north, its brick, cracked and mossy layers mixed as the game lays them (one float a place, the script's `layered`, drawn whole), its window a room; `brick_4` and `brick_7` on the far gravel, kelp and seagrass at the sides (no coral), in colder, darker water. The ocean one is the same ship upside down (`upsidedown_full`, whole: only ocean
wrecks lie upside down, the user's choice of shape) on the sand underwater, seagrass under its deck and kelp
past its bow; its stern window and two hull ports are openings too. Where its hull is broken open by the notch in its keel, its far
side (6 or 7 blocks back) is drawn as if 3 back, a shallow dent, and the port beside it is open to the water (the script's `SHALLOW`).
Shaded by its depth it was a dark patchwork, and drawn as one dim opening a big random shade, which the user disliked; shown four ways
side by side, the user chose this. For a look the user has rejected twice, render the choices side by side and ask.
The beached wreck is Java's `shipwreck/rightsideup_full` in its first palette (oak hull, spruce trim), seen from the east, stern on the left,
sunk 4 (the least a beached one is), so its rows 4 to 8 show; generated by `tools/village-pieces/shipwreck.py`, which settles the
template's blocks as the game does before `gen.py` sees them: the shipwreck templates save every stair as `outer_right` and every fence
unjoined, but Java places a shipwreck without its shape known, so each stair takes its shape from its neighbours and each fence joins
what's beside it (a village's jigsaw pieces are placed with it known, and their templates store the real shapes). Drawn as saved, the
fences were lone posts and the bow came apart in quarter blocks, which the user saw. It also draws, behind a thin block with nothing whole
behind it, a stair or slab further back (`gen.py`'s `SHAPED_BEHIND`, off for the villages): without it the bowsprit's lower stair, behind its
fence post, was missing and the bowsprit floated. The opening right through its stern shows the cabin's dim inside (`room:` token, the script's `OPENINGS`), not the
far side. Behind it only sea: the hills' `liquid` with `deep` (its fourth item) is water all the way down. A clutch of turtle eggs (`TURTLE_EGGS`: the model's egg
sides cut from the block texture) and sugar cane on the near sand on the right (3 tall, a 1-tall one beside it on its left) (2026-11-29). Land behind the beach (grassy hills, oaks) was tried and the
user didn't like it, nor a second, cracked clutch. The Pillager Outpost's, `pillager_outpost`
(2026-11-28), is the pillager's too: its watchtower close by, its north side (where its banners face; the door is on the south),
generated from Java's own template (`pillager_outpost/watchtower.nbt` in misode/mcmeta) block by block as each lies (`OUTPOST_TOWER`:
logs by axis, X lying sideways drawn with `turn`, O pointing out as rings; stairs and slabs by shape), each shaded by its depth, and
behind each slab, stair or fence the whole block behind it (`OUTPOST_BEHIND`, a spec's `behind`): drawn without, those showed the sky
and the user asked why. The window looks through, as in the game (the user's reference). The pack's ominous banner on it texel for
texel; targets close by; a log pile, a tent and a cage on the far hills (the user wanted the cage far), from their templates too. The Nether Fortress's, `nether_fortress`, is the blaze's and
the wither skeleton's too, the Bastion Remnant's (one for all four kinds, the user's choice, 2026-11-27) the piglin brute's, the End City's
(`end_city`) the shulker's. The End's own, `end` (2026-11-27: its outer islands, chorus trees, a far end gateway; the user had
the far end city taken out), is the enderman's and the endermite's.

The Ocean Monument's, `ocean_monument` (#34, 2026-11-29; before, it borrowed the guardians' `ocean`, since removed), the guardian's and the elder guardian's too (the user's wish): the whole building from its front (the
entrance's side) on the far sand at the hills' half size (it's 58 blocks wide: at full size only the entrance would fit, its top cut off),
its entrance behind the mob, seen underwater as `shipwreck_ocean` is; kelp and seagrass at the sides. Generated block by block by
`tools/village-pieces/monument.py` from `tools/structure-pieces.py`'s port of Java's OceanMonumentPieces (the monument has no templates):
each column's frontmost block, shaded by its depth (`DEPTH_STEP` blocks a shade), its pillars 2 blocks down to the sand. Seed 1 (its wings'
designs show from the front). Its sea lanterns are lamps. Between its pillars, under it, its shadow (`room:` cells, dim, as a house's room),
not the water right through it: the user didn't want to see through the building.

The villages: the desert, the savanna, the snowy and the taiga have scenes of their own, `village_<kind>`, built one at a time with the user
(2026-11-28), and are the desert, savanna, snow and taiga villagers' too (`MOB_VARIANTS.villager`, the user's wish). The plains village is `village_plains` (named
`village` until the user had it named by its biome, 2026-11-28): the villager's own, the iron golem's, the ravager's, and the Structures
tab's for the plains kind. A first snowy village scene was built and removed at the user's wish ("awful": its meeting
points, a wooden lantern frame (3) and an ice spire (1), and a far temple of stacked planks looked wrong). The villages' pieces are generated from Java's templates
(`structure/village/<kind>/...` in misode/mcmeta `26.3-data`) by `tools/village-pieces/` (see "Generating a village's pieces" below), and drawn by
`pieceProp` and `pieceBlock` in `src/backdrop.js` from a kind's legend of tokens (`DESERT_BLOCKS`: `full:`, `turn:`, `end:` logs by axis,
`slab:<tex>:<half>`, `stair:<tex>:front|back|left|right:<half>`, `wall:`, `door:`, `torch`, `pot:`, `wheat:`, `bell`, `trap:<tex>:top|bottom|open-<side>`,
`campfire`) and its pieces' rows, depths,
and the block behind each and its depth (`DESERT_PIECES`). Java's names go to the pack's through `PIECE_TEX` (Java's smooth sandstone is the
pack's `sandstone_top`, its cut sandstone art's `smooth_sandstone`, its sandstone `sandstone_normal`). A block behind three or more back is a
room, drawn dim (`PIECE_INSIDE`, `ROOM_SHADE`). A jigsaw block must be drawn as its `final_state` (it's in the block's nbt): read as air, it
left a hole in a house's wall that isn't in the game, and the user asked why. A piece's ground layer (y 0) is left out, but a farm's is
raised a block, as the plains farm is. Doors aren't whole: what's behind shows through their windows; and a door, a glass pane or a
fence across a window with nothing whole behind it in its line (it would look through the room and out of a window behind) shows the room,
in the wall's block beside it: the user wanted the buildings to have volume, and windows never hollow. Corner stairs are drawn by their `shape` (`corner-<side>-<front|back>`, `inner-<side>`):
drawn as straight ones, the savanna well's roof came out lopsided. `pieceProp`'s `drop` leaves cells out (the savanna well's front torch), what's behind them showing (else a hole: the taiga temple's wall
behind its lamp post).
Each kind needs its stage colors in `src/trade.css` (the Mobs tab's biome's): without them the haze is the default blue and the far
hills come out gray-pink, which the user called ugly. The desert's: meeting point 2's well and bell in the middle, medium house 1 from its door side on
the left, a lamp post and farm 2 on the right (seen from its north side, its wheat drawn grown: from the east, farm 1's rows
alternated with water and its composter showed through, which the user called messy), small house 4 and temple 1 on the dunes.
Nothing is drawn behind a crop (a block far behind it showed through); behind another plant, the whole block, or window and the room
through it, up to two blocks back (with nothing, sky showed through the ferns by a house's door, which the user called gaps).
The savanna's (rebuilt once: meeting point 2's terracotta fountain with flat brown banners looked ugly to the user): meeting point 4's
roofed well with its hanging bell (`bell:ceiling`), its front torch left out (the user found three too many); small house 1 (yellow
terracotta) from its door side under the Mobs tab's tall acacia; hay and large farm 1 on the right; low hills by `profile` (random ones
looked too busy, and a near acacia's leaning trunk looked like their steps), rising behind the tall acacia; far acacias (`lowAcacia`, low
and narrow, so its crown doesn't run into the near one's: the user didn't want crowns merged), temple 2 and small house 3. No lamp post
(a torch on a fence looked random), no tree at full size behind the well (it looked too close: it's on the far hills).
The taiga's (built 2026-11-28; the wiki says spruce and cobblestone, roofs of spruce logs, wheat, potato and pumpkin farms): meeting point 2's
cobblestone well under a roof of logs on spruce fences, its bell hanging, torches on the roof's log ends; small house 1 from its door side
(the roof's logs end on, a cobblestone gable) and a lamp post (a torch on a cobblestone wall) on the left; decoration 6 (a campfire on a
hay bale boxed in open trapdoors) and large farm 1 (wheat and pumpkins in a bed raised a block, edged with trapdoors) on the right; small
house 5 and the temple on grassy hills among spruces; ferns, a large fern and a sweet berry bush. The campfire is Java's model side on
(`campfire_log`, the pack's `campfire` fire playing its 32 frames), its smoke rising; the taiga's mist among the far trees (the
user's ask). The user's first review: the well's fence row in front of the bell taken out; the temple moved right of the smoke (it rose over
the tower; the campfire couldn't go left without standing on the well), its spruce gone; the temple's two lamp posts left out (one's cobblestone wall
was lost against the tower; the other, set back over ferns, stood on ground that isn't drawn: both torches looked to float); the side windows' shutters under the houses' eaves left out (stray strips in the
sky); the farm's far pumpkin behind its post left out (drawn as a room, a dark brown block). A fence across a window shows the room, as a
pane does (the temple's windows looked hollow); a fern has the wall (or window, and the room through it) up to two blocks behind it (sky
showed through the ferns by the far house's door); a dropped cell shows what's behind it. The near far spruce moved left off the far house's eave, onto hills drawn by `profile` (the waves left it in a dip by a
one-column spike). `tools/village-pieces/taiga_fix.py` makes the
well's and farm's changes on the generated pieces. Not offered yet: a near spruce.
The snowy's (built again 2026-11-28): asked about the middle first, the user chose meeting point 2's bell alone (its packed-ice cairn with a
torch on top was the only meeting point left, and close to the spire). Small house 7, spruce planks and stripped logs, from its door side,
its lanterns either side (`lantern:false`, standing; `lantern:true` hangs on a chain); farm 2 without its ground layer (with it the farm stood
on a white plinth of snow blocks), its wheat grown and its snow blocks unshaded (`snowy_fix.py`: shaded by depth, the white came out a dirty gray, which the user saw); on the
snowy hills a snow-block house (medium house 1) and a spruce one with a chimney (small house 6), three spruces (the user asked for one more
on the right, on level ground at column 54). The hills are the waves' line
drawn by `profile`, but for three bumps the user had removed (beside the house's roof, between the left spruce and the snow-block house, and just
right of that house). No temple and no fence-and-lantern posts (farm 1's, the lamp posts: too like the rejected
frame). `snowy: true` gives the spruces and full blocks snow caps; a template's own snow layers (`snow:<layers>`) and a bottom slab or
stair get none (the game's snow needs a whole top face; caps floated over the house's slab roof). Snow falls as on #9.

### Generating a village's pieces

- The generator is in `tools/village-pieces/`: `python3 tools/village-pieces/make.py <java data> <kind>` prints the kind's
  `<KIND>_BLOCKS` and `<KIND>_PIECES` to paste over src/backdrop.js's. `<java data>` is misode/mcmeta's `26.3-data` unpacked (see
  tools/structure-loot.py's header). `<kind>.json` names the pieces: `{name: [template under structure/village/, "N|S|E|W", [c0, c1]
  or null, low]}`, the side you look from, the columns kept, and the lowest y kept (1 if not given: the ground layer left out; 2 for a
  meeting point whose ground is y 1; 0 for a lamp post or decoration standing on the ground). `<kind>_fix.py` (`fix(d)`) makes the hand
  changes on the result, so a regenerate keeps them; cells the scene leaves out are its `drop` in src/backdrop.js. `gen.py` sees a
  template side on, `pieces.py` reads it (a jigsaw as its `final_state`) with `tools/structure-pieces.py`'s `nbt`.
- Look at each template from all four sides first (`python3 tools/village-pieces/view.py NSEW <template>`) and pick the one that reads
  as the building: a house from its door's side, a roof of logs end on.
- Only the taiga's spec is kept (`make.py` gives exactly the page's tables, checked 2026-11-28). The desert's and savanna's were made
  before the folder with an older `gen.py` (nothing behind any plant): regenerating them would differ, so write their spec from the
  pieces on the page if they're ever regenerated.
- New block shapes go in `gen.py`'s `token` and `pieceBlock` together (the taiga's added `trap:` and `campfire`); new names in `PIECE_TEX`.
  A kind passes its grass color to `pieceProp` (else the savanna's).
- The structures' one-piece scenes (shipwreck, ocean ruin, trail ruin, pyramids, ruined portal, buried treasure, camp, dungeon) share
  `make.py`'s helpers: `from_blocks` (gen.pieces reads a world built in code), `letter` (a token's legend letter, added if new),
  `squeeze` and `reshade` (the depth digits), `emit_one` (`<NAME>_PIECE`, not a table) and `preview` (`--png`); and `pieces.sp`,
  `tools/structure-pieces.py` loaded once (its ports: `sp.desert_pyramid`, `sp.RP_BLACKSTONE`...). Each script's command line is in its
  header and over its tables in src/backdrop.js. After changing what they share, run every one and diff with the page's tables: all 19
  gave exactly the page's (2026-12-01).

The grove, the snowy, old growth pine and spruce taigas, the savanna plateau, the sparse and bamboo jungles, the
forest and the mangrove swamp were dropped (2026-11-21) as near copies: their mobs use snowy, taiga, savanna, jungle
and plains instead (the warm frog the jungle).
Don't bring them back without asking.

The ocean (#19) and its night were removed (2026-11-29, the user's wish): the sea's mobs stand on the sea's structures instead, cod,
salmon, squid, drowned and zombie nautilus on `ocean_ruin_cold`, pufferfish, tropical fish and turtle on `ocean_ruin_warm`, dolphin and
nautilus on `shipwreck_ocean`, the guardians on `ocean_monument`. Its far monument (`monument`) went with it.

If a change moves which mob first shows a background, the numbers shift. Run the capture for the changed biomes, compare
`index.json` with the old order, and if it moved, rename the existing PNGs to their new numbers (each is
`NN_<biome>.png`) rather than recapturing all, then update the list above.

Which mob shows which background: `biome` on the mob in `src/mob-data.js` (`MOBS`), on its variants (`MOB_VARIANTS`) and
rows (`MOB_ROWS`), and on name tags in `src/tag-data*.js`.

## Where things are

- `src/backdrop.js`: every scene (`BACKDROPS`) and the drawing (`backdropView`). Read the header comments of the helpers
  you touch.
- `src/backdrop-motion.js`: what moves in a background, drawn on a canvas of its own (`.stage-motion`) over the still picture.
  See "What moves in a background".
- `src/mob.css`: each stage's `--sky` and `--haze` colors, and the ground strip's brightness, by `data-biome`.
- `src/trade.css`: the stage itself. Its CSS clouds are only the armor stands' and the potions' stage's (`.prop-stage::before`); a backdrop's are `drawClouds`.
- `src/villager.js`: the ground strip's texture for each biome (`groundArt`).
- `art/`: the 16×16 textures the page embeds (a taller one is animation frames; the first frame is used). Add one by
  copying it from `../textures/blocks/` and registering it in `import_textures.py` (`FILES`) so a re-import keeps it.

A `_night` biome reuses its day scene unless it has its own (the plains',
the pale garden's).

## How a scene is built

- `near`: props standing on the floor, `[prop, at]`, `at` being the prop's left edge in blocks from the stage's middle.
  The stage is usually 500px wide at 16px a block, so about −15.6 to +15.6 is in view; the mob stands in the middle.
- `prop(rows, legend)`: rows top first, each letter a block from the legend, `.` empty. `block(name, rows)` only knows
  the letter `B`.
- A block: `blockTex(name, tint, more)`. Options in `more`: `rows` (a strip of the texture), `under` (a color behind see-
  through texture), `cap: false` (no snow on it in snowy scenes), `parts` (pieces of a texture placed in the block),
  `rects` (flat-colored boxes), `squash` (the whole texture squeezed into some rows), `shade` and `lintel` (shadows),
  `backing`, `glow`. `plantTex(name)` is a plant (no snow cap).
- `hills`: the far hills at half size (8px a block), with `trees` and `landmarks` placed at a fraction of the width. Trees
  stand on the ground under their trunk; the ground under a landmark is leveled. `profile` draws the hill line by hand.
  `top` may be a list (mixed along the tops); `bareBelow` leaves tops lower than that bare (the badlands' low mesas).
  `snowDepth`: the top block lies that deep on gentle slopes, thinning to one on steep faces (the jagged peaks' snow).
  `liquid: [level, block, [bed, how often]]`: columns no higher than level get that block on top (the nether's far lava
  sea), and now and then `bed` right under it (magma). `ores`: `[[names], how often]` sprinkled in the fill. `jag`: how
  many columns wide each bump on a peak's slope is (wider ones stop one-block spikes).
- `wall`: a back wall instead of hills. Either random rock (`rock`, `ores`) or a plan (`pattern`, `legend`, repeated
  across, its last row on the floor), with `dim` to shade it. `nearDim` shades the near props too.
- `ceiling`: rock along the top with things hanging (`drip`, `hang`: how often), or `blobs` placed by hand
  (`[at, rows, block]`, the nether's two glowstone blobs); `low` brings it down toward the floor.
- `sky`, `water`, `night`, `lights` (`[at, up]`) with `lightColor`, `lightSize`, `lightStrength`, `glows`.
- A full-size ground row with water cut into it (the swamp's `swampGround`): when the ground has pools, draw the land
  and the water as one near prop a block high, plants in rows over it, and lift what stands on it a block
  (`lifted`). Half-size far land next to full-size banks looks like two different blocks.
- `wall.props`: things drawn in the far wall itself, `[prop, at, up]` (`up`: blocks over the floor), hazed like the wall
  (the mineshaft's corridor, `mineCorridor`).

## What moves in a background

Every background has an animation, added one by one and approved by the user (2026-11-24 and 25):

- Air bubbles (`drawBubbles`): 18, 19, 20, 21, 22, 23, 34. Gas off the sulfur pools (`drawGas`, `sulfurPool`'s `gas`): 31.
- Twinkling stars (`drawStars`): 8, 6, 33, 10, 4. Falling leaves (`drawLeaves`): 11, 12, 33, 32, and a few in 1, 3, 7, 14, 26, 8, 4, 47; not
  from spruces or far trees.
- Snow (`drawSnow`, "not too much"): 9, 27, 10. Powder off the peaks (`drawSpindrift`): 15. Mist among the far trees (`drawMist`): 13, 28, 45, 50.
- Calm sand (`drawSand`): 5, 6, 17, 25, 46, 47, 49. The user didn't like wind and gusts ("more calm weather"). Spores (`drawSpores`): 16.
- Lava (`drawLava`): 40, 39, 37, 53. Fire (`drawFire`): 40, 53. Torches (`drawTorches`, a far one's flame as much smaller as its block): 30, 35, 25, 26, 28. Spawner flames (`drawSpawners`): 29, 37, 39, 51 (behind the fortress's fences: a legend entry's `front` is cut out of them). Nether gold ore glinting (`SHEETS`, its texels picked by `yellow`): 39, 40, 41. Vault
  sparks (`drawVaults`): 29. Lights that wax and wane (`drawLight`): 2, 30, 35, 37, 38, 41 (the lantern and the shroomlights), 44 (and the far city's end rods).
- Clouds (`drawClouds`), slowly right and back, in every outdoor scene (26 of them), in the same places everywhere; the jungle's crowns hide
  most of its own, and the user chose to leave it.
- Ores and the lantern (`drawSheets`): 2; the flooded cave's diamond and lapis: 21; the sulfur caves' redstone and gold: 31 (its ores are
  `alone`, never in pairs, the user's wish) (its glow lichen stays: the game lets it be waterlogged); the bastion's lantern: 41; soul lanterns too: 38. Candle (`drawCandles`): 38. Drips (`drawDrips`): 2, 30. Sculk (`drawSculk`): 38. Wheat (`drawSway`): 24, 25, 26, 27, 28. The snowy village's lanterns (`drawSheets`): 27. The campfire's fire (`SHEETS`, left out of the still picture as fire is): 28.
  Seagrass, short and tall, and kelp waving (`SHEETS`, the pack's own 15-frame flipbooks, all in step as in the game, the kelp bulb's 11 frames
  on; left out of the still picture): 19, 20, 22 (seagrass only), 34.
  Water (`SHEETS`' `water`, the pack's still water in each block's tint: `movingCells` keeps a cell's `tint`, `drawSheets` tints the frames): the beaches' far sea 52 and 49,
  the swamp's pools 7 and 8, the sulfur pools 31.
  Campfire smoke (`drawSmoke`, the user's ask; a piece's `smoke`, from its `campfire` cells): 28, the pack's own particle (`minecraft:campfire_smoke_particle`:
  its 12 pictures, 5 seconds, its speeds and fade), at Java's rate (the pack doesn't give one); its gray is the pack's, darker than Java's.
- Banners swaying (`drawBanners`, a legend entry's `flag`, `bannerFlag`): 36, Java's beat but sideways, 3 degrees, as the game's swing toward you
  doesn't show from the front.
- End crystals (`drawCrystals`): 42. End rods (`drawRods`): 44. An end gateway's beam flashing now and then (`drawGateways`): 43 only (the user wants it
  on no other End background).

Left still: the End's sky, the nether's magma and light.

- Lights come from the scene's `lights` and from any block whose legend entry has `lamp` (`{ size, color, strength }`), wherever it's drawn:
  near, on the far hills or in `distant` (the end city's rods, the crimson fungi's shroomlights). `distant`'s fourth number is its blocks' size.
- `backdropView`'s `draw` ends by describing what moves (`setMotion`: plain data, in CSS pixels); `drawMotion` draws it from
  that and the seconds gone by, nothing else. A new kind of motion: a key in that description, and a line in `drawMotion`.
- `src/backdrop-motion.js` must not use anything else on the page: the gallery runs that same file over its pictures. The
  captures leave the layer out (`.stage-motion` hidden) and put the description in `index.json` (`motion`), so a new animation
  needs its backgrounds captured again and the gallery rebuilt, and then plays there as on the page.
- A block's texture that moves: name it in the scene's `moves` (`["lava", "fire"]`). `movingCells` finds its blocks and, by painting the
  scene twice with a flat stand-in for the texture (`standIns`), the haze and light over them and what stands in front, so they look
  exactly as they did still. One with see-through texels (fire) must be left out of the still picture too (`paint`'s stand-ins); so
  it's missing from the PNG captures, not from the gallery.
- Stars: `drawNight` leaves every other star that nothing covers out of the still picture and lists it (`twinkling`), so the moving
  ones need no cutting out; at 0 seconds (reduced motion) all shine in full.
- Plants that sway: their texture in `LEFT_OUT` and `SWAYS`, and in the scene's `moves`.
- Something that moves behind what stands near (mist): `front` is the near props alone, as a picture, cut out of it.
- Clouds go behind the scene: `cloudFront` is what the still picture covers of their strip, with small gaps filled in (or they'd speckle
  through leaves). An outdoor scene has `hills` and no `water`, `sky` or `ceiling`; `clouds` makes them fainter (the pale garden).
- Chrome saves power on a low battery: 30 frames a second even for a blank page. Time the drawing itself before blaming the page.
- Leaves: a scene's `leaves` is how many at most (`leavesLand`: blocks over the floor they land, the swamp's water). `leafMotion` finds the
  crowns as they're painted and picks the pack's leaf particle by block and tint (`leafSheet`); the pack has no cherry petal (`CHERRY_PETAL`).
- Blocks that simply play their texture's frames: an entry in `SHEETS` and its name in the scene's `moves` (`sheetMotion`, `drawSheets`); `"light"` in
  `moves` makes the scene's lights wax and wane; `drips` picks which dripstones drip (the user wanted two, not all). The pack has no lapis
  glint: `lapis_frames` in `import_textures.py` makes it.
- Light drawn at less than full strength: a frame and the next must share it out (`lighter`, 1 - fade and fade), or it pulses at every frame.
- Working out what moves takes up to 90 ms (the nether): `show` redraws only for another biome.
- A near prop is hazed less than the wall (`mist`), so it stands out lighter; where the user wanted it in the wall's tone (the cave's and the mineshaft's ore mounds), shade
  its blocks by the difference (`oreMound`'s `tone`).
- The gallery cuts the moving layer off at the ground strip (`clip-path`), which is in front of it on the page.
- Dim scenes: what glows in the game is too faint to see move under the scene's shade (the user asked for more glow on the sculk). Add its
  bright texels again over it, unshaded (`glowSheet`, `SCULK_GLOW` is how strongly; `drawInScene`'s `bare`).
- A check for movement must compare colors, not only alpha: sculk changes color in place.
- Small things (flakes, leaves) at a texel a CSS pixel were too small to see: draw them 1.5 to 2 times that.
- Whole animated textures are in `art/frames/` (`FRAMES` in `import_textures.py`, `ART_FRAMES` on the page); speeds come from the
  pack's `flipbook_textures.json` (`../textures/full-pack/subpacks/SP2/textures`). The lavafall runs at 4 texels a second, not the
  pack's 1, so it shows.
  `art/lava.png` is older than the folder's `lava_still`, which is what moves.
- After changing `backdropView`, capture all 38 into the scratchpad and compare with `out`: pixels should differ by 1 at most.
- Reduced motion: it's drawn once and stays still. It stops while the stage is hidden.
- Don't check it in the browser pane: it throttles frames, so it can look stuck. Use a headless Chrome of its own, as `capture.mjs` does.

## Lessons learned (check these first)

- Many block textures are sheets of parts (a model's UV layout), not pictures: lantern, soul lantern, bell, candle, sea
  pickle, flower pot, end portal frame's eye, chain, decorated pot. Drawn whole they look broken. Dump the texture's
  alpha to find the parts, and draw them with `parts` (see `lanternTex`, `BELL`, `CANDLE`, `SEA_PICKLE`, `potted`).
- Keep `parts` and `rects` on whole texels; half texels blur.
- Plant textures drawn at half size (on the far hills) turn to noise; leave them off.
- Prop letters must be in its legend, or the block is silently not drawn.
- Rebuilding a structure (trial chamber, deep dark, mansion, stronghold): the user wants it to match the game. Read the
  Minecraft Wiki page first (with the web-fetch agent), then build from what it says.
- The user doesn't want far props peeking from behind near ones (trees behind trees, roofs behind roofs).
- Far trees must not sit right behind near ones, and hidden far trees are better removed than left peeking. After
  moving near props, check every far tree and landmark is still in a clear gap.
- Don't mix scales: something standing on full-size (16px) ground must be full size too; far (8px) props belong on
  far hills only.
- Dark structures far off (the nether fortress) vanish into a dark haze. The user didn't like them tinted or shaded;
  instead make the stage's `--haze` a lighter fog so they stand out as silhouettes.
- A glow in the gallery that isn't in the scene may belong to the mob (the blaze's halo, `.stage-light`); the capture
  hides it now. Check by picking another mob on the same background.
- Some pack textures are made pale to be tinted (sugar cane, `reeds`): tint them with the biome's grass color.
- Jagged far shapes: snow lying a different depth column to column, or peaks bumping one column at a time, leave lone
  one-block spikes; the user asked for them gone. Smooth over several columns (`snowDepth`, `jag`).
- Near snow as single blocks on one-wide steps touches only at the corners and looks like it floats: make it one sheet, each column's snow
  reaching down beside the next lower one's (the peaks' crags).
- After every change, capture and look before reporting.
- A building drawn side on from a template: before showing it, enlarge each one and look for sky where the game shows something, as the
  user will: through a window (a fence or pane with nothing whole behind it: draw the room), behind a plant by a wall, in a dropped cell
  (draw what's behind), under eaves (shutters seen edge on are stray strips: leave them out). The user calls these gaps.
- A block 3 or more behind is drawn as a dim room (dark brown): right through a window, wrong outside a building (a far pumpkin behind a
  farm's post became a dark brown block). Clear that cell's behind. `pieceProp` never draws one behind snow, a plant or a crop (a snowy
  farm's snow layer became a dark box).
- A village kind where the user rejected pieces before (the snowy): ask about the centre before building, with what each choice is.
- A farm with its ground layer (low 0) stands on a plinth of its border blocks; try it without first.
- Depth shading on white (snow, snow blocks) reads as dirt: draw them unshaded (depth 1 at most).
- In a snowy scene, check the caps: a cap floats over anything whose top isn't whole (bottom slabs, stairs): give it `cap: false`.
- A torch on a post reads as floating when its post is lost against a wall of the same block, or stands on far ground that isn't drawn
  (set back behind ferns): leave such lamp posts out (the taiga temple's two).
- Nothing in front of a meeting point's bell: the user wants it seen (the taiga well's fence row was taken out).
- What rises from a near thing (smoke) must have clear sky over it: the user didn't want it across a far building. If moving the source
  as asked can't do it (the campfire would have stood on the well), say so and offer choices (the user moved the temple instead).
- Far trees and landmarks are placed by their left edge in 8px columns (`round(at * width / 8)`, about 62 across): work out overlaps in
  columns, not by eye. After moving a far tree, look at the ground under its trunk: the waves can leave it in a dip beside a lone spike;
  draw that stretch with `profile`. The hills' seed is the scene's `seed`, else the biome's place in `BIOMES` + 1 (0 for a village kind:
  print `hillHeights` in node to see the heights).
- Something on the moving layer drawn at a fixed size (torch flames) is too big on a far piece: give it the block's size.
- After changing what all pieces share (`pieceProp`, `pieceBlock`), capture the other villages into the scratchpad and compare with `out`
  pixel by pixel: they should be the same.
- To see motion: `SHOW_MOB=1` keeps the moving layer in the capture; for several moments, a copy of `capture.mjs` that hides the mob but
  not `.stage-motion` and takes a screenshot each second (scale 2).
- The wiki's Village page is too long for the fetch agent to reach each kind's buildings: the templates are the source, the wiki only for
  the kind's look in words (materials, crops).

## The Mobs tab's controls and facts

- The picker (2026-12-11, the user's pick of three mockups): each mob's head and name, a `.prof-grid.compact` in a `.picker.scroll` that
  scrolls in its own box, 360 tall under 1024 (the user's pick over phones' "Show all"); from 1024 up its `.pick-well` scrolls instead,
  as every tab's does (see "The play area's two columns"), kept at least 320 tall; the picked mob is scrolled into view after a pick, a
  sort or a redraw (`scrollPicked` in `src/ui.js`). The named cells (`.prof`) moved from
  `src/trade.css` to `src/components.css`; the Trades tab looks the same to the pixel.
- No mob to start (2026-12-11, the user's pick): a first visit (nothing saved, no `#mobs/<mob>`) has `mobTab.mob` "" (`noMob`): the plains
  backdrop alone (`mobView.clear()`), no option rows or drag hint, the card's `emptyState` without a button (`renderNoMob`). Deep links
  on load were cut by `showView` running before the tabs register (since 3fa7b46): `deepWrite` leaves `DEEP_TABS`' address until then.
- Name tag picker under the stage (`renderTry` in `src/mob-ui.js`): **No name** and one dropdown button per section; no names
  outside a section. `tagGroup(t, mob)` picks a name's section, by the rules in the comment above it; a mob's own sections
  (the sulfur cube's Sports and Billiards, the parrot's Birds) are in `TAG_GROUP_MOB`, the order in `TAG_GROUP_ORDER` (a new
  section must be added there). A dropdown shows one spelling per name, not "Halloween" or "Festive" where it has another
  (`groupSay`); the Name tags section below lists every spelling. Picking No name or another mob closes the open section.
- A mob's extra choices that combine with its variants go in `MOB_ROWS` (`src/mob-data.js`): `skins` there are keyed by the
  texture the variant ended up with (`pickedSkins`), and a kind's `layers` (model -> layer) are drawn over the look's own
  (`extra` in `src/mobs.js`). The bee's Nectar is one: its pollen specks come from `pollen()` in `import_bee.py`. A calm baby
  bee looks the same with nectar, because the pack draws a baby's specks inside its body.
- `VARIANT_LABELS` names a variant row something else (the bee's is "Mood").
- Overview: the last box lists the mob's dimensions, one per line (`MOB_DIMENSIONS` in `src/mob-info.js`, only for mobs in
  more than one). Anything else about dimensions goes in the mob's `about` (Good to know), never in a row of its own, and
  isn't repeated from Spawns.
- The unpacked Actions & Stuff pack is `../textures/full-pack`. `src/mob-models.js` is generated; change it through the import
  scripts (they only write with `--write`).
- Its text (redesign step 4, 2026-12-03): a block is a string, or `{ lead, keys, points }` drawn by `prose()` (`src/ui.js`): `MOB_INFO`'s
  `spawn`, `about`, `breed.how` and `breed.no`, `MOB_TAMING`'s `how` and `after`, `MOB_RIDING`'s `how`, a name tag's `what` and
  `TAG_RULES`' text. In the strings `{item_id|words}` is an item with its icon, `[[mob|words]]` a mob, `<<tab|words>>` another tab.
  Anything of 25 words or more is a lead and points (198 blocks were rewritten; the user's choice included all 167 name tag looks, as
  in `tools/design/out/4-mobs/`, gitignored). Name tag looks have no item icons (a costume's parts). The shared breeding note is
  `BREED_NOTE` (two key numbers). Fields the Structures tab reads as strings stay strings: `MOB_INFO.<mob>.hp`, `attack`, the phantom's,
  wandering trader's, trader llama's, skeleton horse's and ender dragon's `spawn`, and the zombie villager's `about`.
- Its parts (step 4): the name tag sections are a dropdown in the option row (`.drop-btn`, `.drop-panel`), the picker's order a
  `.picker-sort`, the villager's job buttons a `.seg` (on the card, so no arrow-key roving: that's only inside `.play`), "It drops no
  items." and "The pack has no names for this mob." `emptyState`. Its own CSS (`src/mob.css`) is the stages' scene colors, the job
  buttons' icons and the name tag section; the name plates, swatches, the job site line and the pool names it used to hold are in
  `src/components.css`. `node tools/design/mob-text.mjs <index.html> <out.json>` lists every text block the tab shows (every mob,
  section, job, edition) with its `units` (its lead and points one by one), to diff a page before and after.

## The Structures tab

Built one structure at a time with the user (2026-11-27 to 12-01): every structure in Java 26.3 and Bedrock, and the Dungeon (a feature, the
user's pick of one with loot). The Nether Fossil was added and removed at the user's wish ("not needed"); the desert well and the bonus chest
could be offered next. Each structure is shown in the dimension it's in, with four sections: Structures (the dimension's list, kinds in a
dropdown), Loot, Mobs and Where to find; with no structure picked, a dimension's Overview and Mobs (every biome's spawns).

- The Overview (2026-12-12, review item 7, the user's pick C of three mockups: cards with each scene drawn small, and a list grouped by
  what you go for, were the others): key numbers (structures, mobs, biomes), each structure a line in columns (icon, name, its best
  finds as icons: the loot's "Best finds" group by chance, five at most, from every kind in the dimension; "No containers of its own"
  for the swamp hut), every mob as a head that opens the Mobs tab, and a link to the Mobs sub-tab (`overviewSection`, `bestFinds` in
  `src/structure-ui.js`). Its key stays `structures` (saved picks, the search's hits). A structure's line (`say`) is under its title
  once picked, not on the Overview; the dimension's facts (`DIM_FACTS`) stay at the end of Mobs. With a structure picked its
  Structures sub-tab is the list as before. `structure-sections.mjs` reads a mob button's name from its `title` when it has no
  `.item-name` (the heads).

- `src/structure-data.js`: the dimensions, `STRUCTURE_SCENES`, the icons (`ST_ART`, `ST_BLOCKS`), `STRUCTURES` (its header comment says
  each field: `loot` boxes, `lootFacts`, `mobs` rows, `kinds`, `where`), the dimensions' facts (`DIM_GROUPS`, `DIM_HOW`, `DIM_FACTS`) and how
  loot rows are grouped, named and drawn (`LOOT_*`, `lootIcon`). Shared text is built by helpers above `STRUCTURES` (`villageMobs`,
  `rpKind`, `nearMonsters` for the Overworld's monsters as near rows, `slimeChunks`, `trailBrushed`...): a new structure reuses them.
- `src/structure-ui.js`: the tab (`st`, saved as `structures-v1`). `src/structure-loot.js` is written by `tools/structure-loot.py` (every
  table's rows, exact; its header says how), `src/dimension-spawns.js` by `tools/dimension-spawns.py` (each biome's spawns, both editions):
  don't edit them.
- `tools/structure-pieces.py` works out what isn't in a table: which containers, spawners and mobs a structure has and how often, by
  building thousands as Java does, one mode a structure (`--village`, `--dungeon`...; its header lists them). Jigsaw structures are walked
  from their templates (`build`, with Java's use_expansion_hack); the rest are ports of Java's piece code from memory (stronghold,
  mineshaft, mansion, monument, pyramids, swamp hut, igloo, shipwreck, ocean ruin, buried treasure, dungeon), checked against the wiki's
  counts where it has them. Given `src/structure-loot.js` a mode prints each find's chance a structure has it (`loot_tables` reads it).
- Sources: Java's files (misode/mcmeta `26.3-data`: structure, structure_set, has_structure tags, templates, loot, spawn_overrides,
  trial_spawner) and Bedrock's (Mojang/bedrock-samples: loot tables, spawn rules); the wiki only for what neither has. Fetch them as
  `tools/structure-loot.py`'s header says. Where Bedrock's facts can't be found, Java's are shown with no note (see "No commands, no notes").

- Its parts and text (redesign step 4, 2026-12-05): a picked structure's kinds are a `select.mc-select` in an option row under its line in
  the Structures list (`st-kind-<k>`; the old `.st-drop` list is gone); a Loot box's choice a `.seg`, its where and note blocks; empty
  boxes, no mobs and no structures `emptyState`; `.sec-label`/`.sec-note` (no `.potion-label`/`.st-note`). Its text is blocks for
  `prose()`: `say`, a kind's `say`, every `where` field, `lootFacts` and `mobFacts` texts, a box's `where` and `note`, a mob row's `how`,
  `DIM_HOW` lines; `stText` picks the edition of a `both(...)` of blocks. A mob row and a structure's line are buttons: drawn by `proseIn`
  (spans), so no mob chips or tab links in a mob row's `how` or in a `say`'s lead (the list line shows only the lead, `leadOf`; the
  rest is under the title once picked; search matches `plainOf`). Helpers build blocks: `stJoin(head, more)` (one string under 25
  words, else lead and points), `stSentences` (a kind's Good to know), and the structures' shared texts above `STRUCTURES`. Items with no
  icon are plain words (the chip check lists them). 499 blocks of 25+ words became lead and points (the user's "all of them", with item
  and mob chips); the longest unit went from 139 words to 61; about 170 lists and long single sentences are still 25+ in one unit.
  Tools: `structure-walk.mjs` (every view: dimension, structure, kind, section, box, edition, searches), `structure-sections.mjs
  <page> <out.json>` (hashes rows, numbers sorted and words of 477 views; `--diff a b [--words]`, `--show <page> <key>`),
  `structure-text.mjs` (every block and its units), `structure-chips.mjs` (every chip has its icon), `structure-shots.mjs` (blocks
  before and after, `VIEWS` to pick); `tools/design/out/4-structures/` (gitignored) has the before page and dumps. Checked: the same
  rows and numbers in every view but the Structures lists (lines show leads) and the buried treasure's Java where (one "X" fewer).

### Adding a structure (the steps the sessions followed)

1. Read its files in both editions and its wiki page (the web-fetch agent); ask the user, one question at a time with options, how to
   split it (kinds or one structure: the shipwreck's and ocean ruins' two kinds, the ruined portal's seven, the abandoned camp's 18 as one)
   and which boxes its Loot has (a chest; brushed blocks; a box of rows for what's placed with it and not rolled; or none, as the swamp hut).
2. Add a mode to `tools/structure-pieces.py` and put its figures in the entry (`where`, `lootFacts`, mob rows' `how` and `chance`).
3. Mobs: its own rows first (placed with it, its spawners, what it makes spawn), then the biome's: `biomeMobs` ({java, bedrock} biome
   lists, rows made from `dimension-spawns.js` by `biomeRows`; `water: true` for a sunken one) or `near: true` rows. A row can carry `ed`
   (one edition), `variant` (picked in the Mobs tab), `baby`.
4. An icon (`st:<block>` in `ST_ART`; new textures in `import_textures.py`'s `FILES`, copied alone, not by running it whole), and
   `LOOT_CUBES`, `LOOT_MODELS`, `LOOT_ART`, `LOOT_SAY` for any find drawn or named otherwise. No find may fall back to the book.
5. Its background: offer the user two or three takes, drawn side by side, then build the one picked (see "Gallery numbers": every
   structure's is generated from Java's templates or its port by a script in `tools/village-pieces/`). Add it to `STRUCTURE_SCENES`
   (`"<key>/<kind>"` for a kind's own), capture it, and renumber the gallery if the order moved.
6. Check every section, kind and edition in a headless Chrome: no console errors, no "undefined", "NaN" or "null", no book stand-ins, no
   sideways scroll at phone width, search finds it, a mob row opens the Mobs tab.

### Lessons per structure

- Every structure has its own background now; none borrows one (the `plug()` that marked a borrowed one was removed 2026-12-01).
  Some reuse a Mobs tab scene by name: the end city, ancient city (`deep_dark`), stronghold, mineshaft, mansion, the plains village
  (`village_plains`); the swamp hut and igloo use the swamp's and snowy plains' scenes, renamed `swamp_hut` and `igloo` (their huts are
  still the invented ones: told the user). `swamp` and `snowy` stay `BIOMES` (villager) keys (the busts and `villagerSkin`).
- Mobs are grouped "Its own" and "From the biome round it" when a structure has both (the user's ask).
- The outpost's Loot is the watchtower chest only (the user's choice); its features and blocks are facts.
- The village: five kinds, each its own scene but plains; houses whose entrance jigsaw is 2+ blocks up never fit on level ground (listed in
  `--village`'s output); the snowy shepherd's never generates (its jigsaw says `buidling_entrance`). A kind can carry `biomeMobs`.
- The shipwreck: two kinds, ocean and beached; shapes and woods are facts. The ocean ruins: warm and cold, a cold ruin is three
  templates laid over one another sharing each block's integrity float.
- The trail ruins: its suspicious gravel comes out of each piece's processors; the road (11 to 18 down) can't be in the stage.
- The desert pyramid's cellar, the jungle pyramid, swamp hut, igloo, buried treasure and dungeon are ports from memory: their exact cells
  are recalled, not read.
- The ruined portal: seven kinds sharing the chest and a Gold blocks box; a kind with `dim` (the nether one) lists the structure in that
  dimension too (`stDims`, `kindsIn`). Bedrock's underground Y is shown as Java's -49 (the wiki's Y 15 looks old): told the user.
- The abandoned camp: three boxes (chest 76% of camps, barrel 78%, secret chest 38%); tree jigsaws targeting `minecraft:down` never grow.
- The dungeon: Bedrock's zombie villager from a zombie spawner is an `ed: "bedrock"` row; it has cave near rows and no `biomeMobs`.
- Told the user and left: the Mobs tab's jungle temple has mossy stone bricks (the real one has none); the Potions tab calls the igloo's
  potion "Always" (it's in half the igloos).
- The dimension picker is a world list, each dimension's square its scene drawn once off screen (`dimThumb`), the user's pick.
- The cleanup of 2026-12-01 changed nothing on the page (every view's text, the evaluated data and all 53 backgrounds compared): it took
  out `plug()`, four tables of `dimension-spawns.js` nothing read (`tools/dimension-spawns.py` now prints them for the hand-written facts),
  `art/soul_soil.png`, and shared the helpers above.

## The Trades tab

Replaced the Villager Trades tab (2026-12-01; it was the wiki's tables of 2026-11-03, never checked). `#trading` opens it, its nav button is
"Trades". The user's choices, one question at a time: every mob that trades plus the gifts (villagers by job, the wandering trader, piglin
barters, cats' morning gifts, Hero of the Village gifts); laid out as every tab (the play area: the stage, its options and the picker under its search; the result card under it with its
sections); the Mobs tab's Trades sections stay, on the same data.

- `tools/trades.py` writes `src/trade-tables.js` (`TRADE_TABLES`, don't edit it): from Java 26.3 (misode/mcmeta `26.3-data`: `trade_set/<job>/level_N`,
  its `villager_trade` tag and files, `trade_set/wandering_trader`, `loot_table/gameplay/piglin_bartering`, `cat_morning_gift`,
  `hero_of_the_village/*`, the `potion/tradeable` tag) and Bedrock 1.26.60 (bedrock-samples `trading/economy_trades/*`, the tables
  `villager_v2` and the wandering trader use, not the old `trading/*.json`; `loot_tables/entities/piglin_barter`, `cat_gift`). Its header
  has the command. Java's `trade_rebalance` experiment is left out.
- A villager's trades are worked out per village kind (Java's `merchant_predicate` villager/variant, Bedrock's `is_mark_variant` filters:
  0 plains, 1 desert, 2 jungle, 3 savanna, 4 snow, 5 swamp, 6 taiga), then merged, `kinds` on those only some kinds offer. Java's rows that
  sell every color one by one are one row (`of`, `each`); a Bedrock choice is one row (`of`, `one`; `at` says which item it is).
  Bedrock lists the master librarian's red candle 3 times of 4 (`dup`: "Comes up 3 times in 4").
- Prices from what's enchanted: gear is its price plus 5 to 19 (the enchanting levels), a book 5–64 (2 + 3 a level + 0 to 4 + 10 a level,
  doubled for treasure, at most 64; Bedrock's `enchant_book_for_trading` has the same numbers). Bedrock's banner and bed data values are
  colors (0 black ... 15 white); its plain `banner` is black.
- The tab (`src/trade-ui.js`, after `mob-ui.js`; `trade.html`, `trade.css`): its own `mobScene` and backdrop. The user had the village
  selector taken out (2026-12-01): a villager stands in the plains village, and the trades that hang on the kind (the cartographer's maps
  and banners, the fisherman's boat) are one row each with a button for each item and which villages have it (`villagerLevels`,
  `variantPick` in `src/trade-rows.js`). The Mobs tab's villager still has its biome row, so its Trades section is filtered by kind
  (`jobLevels`). Sections: a job's Trades and Gifts, the trader's Trades, the piglin's Barters, the cat's Gifts, then How it works for each
  (`tradeUses`; see "How it works, on every tab"). The Mobs tab's Trades sections end with a link to it (`howLink`), not rules of their own.
- `src/trade-rows.js` (before `mob-ui.js`): drawing a trade, shared by the Trades tab, the Mobs tab and the Equipment tab's Sold by
  (`gearSales`). `src/trade-data.js`: job names, sites and tips, leather's dye kinds, tipped and stew kinds by edition, `VILLAGE_KINDS`.
- From the wiki only: Hero of the Village gifts are Java only (Bedrock: a discount, the wandering trader's too), the gift timing and the
  discount. Not checked, and shown for both: the stew's effects (Java's list), "7 mornings in 10" for the cat's gift.
- New icons (copied alone, in `FILES`): the five village maps and the swamp hut map, cooked mutton and rabbit.
- To check it: in a headless Chrome, every job, trader, section, variant button and edition, at 1400 and 390 wide: no errors, no
  "undefined"/"NaN"/"null", no book or gray stand-in icons (the librarian's own icon is the book: not one), no sideways scroll.
- Its parts (redesign step 4, 2026-12-04): a trade row's shared parts (levels, badges, group notes, the kinds button and list, the
  village variants as a `.seg` of name chips) are in `src/components.css`, as the Mobs tab draws them too; the label over a barter's or gift's list `.sec-label`; Bedrock's no gifts is `emptyState`. `src/trade.css` keeps the stage (every
  tab's) and the scenes' colors, the trader picker and the level nav. Its text is blocks for `prose()`: `TRADE_HOW`'s rows (drawn by
  `tradeHowList`), the job tips (`VILLAGERS`' `tip`, also on the Mobs tab) and a kinds list's `note`. The user approved lead and points
  with item chips in the tips. `node tools/design/trade-sections.mjs <page> <out.json>` hashes every trade the page draws (every
  trader, section, variant and edition, searches, the Mobs tab's villager in every job and village kind, the wandering trader and
  piglin, Equipment's Where to find: 912 keys, 12 s; its rows, its numbers sorted, its words), `--diff a b [--words]` compares;
  `trade-text.mjs` lists its text, `trade-shots.mjs` takes 17 views (with the Mobs and Equipment tabs') at 1400 and 390.
- No Buy or Sell chip (2026-12-11, review item 6, the user's pick of four side by side): a trade row says "You give 20 Wheat, you get
  1 Emerald", in its slots' order, the goods (not the emeralds) in bold (`deal` in `src/trade-rows.js`; the Trades tab's search hits
  too). The green SELL and gray BUY chips (`.chip.tag`, gone) were the player's side, but read as the villager's and as good and bad.
  Checked: with the old `deal` put back in the new page, `trade-sections.mjs` gave the old page's hashes in every view but the
  searches (a space). Equipment's Where to find lists prices (`gearSales`), with no verb: unchanged.

## The Potions tab

Was the Brewing Guide (`#brewing` still opens its Brewing section). It's laid out as the Mobs tab is; what only it draws is in `src/potion.css` (the Versions table, the brewing options).

- `src/brew-data.js`: recipes and durations (`POTIONS`, also used by the trades, and `BASE_POTIONS`). `src/potion-data.js`: everything else it
  tells, from the Minecraft Wiki, by edition where they differ (`forEdition`). `src/potion-ui.js`: the tab; it loads after `mob-ui.js`, whose helpers it uses.
- The picked strength and bottle (`brew.mod`, `brew.form`) go through every section; the buttons are under the stage and again in Brewing.
- The stage is the armor stands' (`.prop-stage`: plain sky, CSS clouds, plains grass) for every potion: the user chose it over a background for each.
- `potionIcon(form, color)` finds the pack's own bottle by the potion's color, so colors must stay unique (`drink_`, `splash_`, `lingering_` and `arrow_`
  in `art/`; `POTIONS` in `import_textures.py`). Effects' icons and the swirls are in `art/effects/` (`EFFECT_ART`).
- Left out: Luck and Decay (can't be brewed) and Freezing (2026's last drop; the pack has no bottle for it yet).
- Its parts (redesign step 4, 2026-12-04): the Brewing section's strength, bottle and how many are option rows on the card (`.brew-opts`;
  the same `data-mod`/`data-form` buttons as under the stage), its numbers `keyNumbers`, its steps step cards, the potion the game's tooltip,
  nothing found ready-made `emptyState`. Its text is blocks for `prose()`: `POTION_INFO`'s fields, `FORM_FACTS`' texts, `BREW_ALT`,
  `BREW_RULES` and `ARROW_ABOUT`, drawn by `brewFact(label, t)` after `brewText` picks the edition (`{ java, bedrock }` of blocks).
  `potionFact` stays a plain-text row for the Equipment tab. The user approved lead and points with item chips (12 blocks of 25+ words).
  `node tools/design/potion-sections.mjs <page> <out.json>` hashes every section (every potion, strength, bottle, section and edition,
  Brewing at 1 to 64 bottles: 3,824 keys, 10 s; numbers sorted, apart from the words), `--diff a b [--words]` compares; `potion-text.mjs`
  lists its text, `potion-shots.mjs` takes ten views at 1400 and 390.

## The Banners tab

A banner designer (2026-11-26), laid out as the Potions tab is, with its stage (`.prop-stage`). `src/banner-data.js`: the patterns, the banner pattern
items and the facts (`SHIELD_FACTS` for shields); `src/banner-art.js`: the banner being designed (`bnr`, saved as `banners-v1`), its names and its pictures,
as a banner and on a shield; `src/banner-ui.js`: the tab. `banner-data.js` and `banner-art.js` load before the Equipment tab, which puts the design on its
shield; `banner-ui.js` after it. All the scripts are one script: a `const` of a later file can't be read while an earlier one runs at load (the Equipment
tab draws then), not even with `typeof`.

- The pack has only the plain banner (`entity/banner/banner_base`: white cloth, pole, bar) and the ominous one (`banner_pattern_illager`, which it redraws:
  a gold cross on black). The patterns are the games' own: `import_banner_patterns.py` downloads Java's (misode/mcmeta, the pinned `<version>-assets` tag) and Bedrock's
  (Mojang/bedrock-samples) and keeps only their alpha, one atlas per edition (`art/banners/java.png`, `bedrock.png`, 44×42 each: the flag's box UV, front and
  back), and copies the pack's two banners. `build.py` embeds them as `BANNER_ART`.
- `bannerTexture` colors the flag: each layer's dye as solid as the pattern there, over the base's, times the pack's cloth (its weave). Java's own patterns
  have a grain in their grays; it's dropped, so both editions share the pack's cloth.
- Patterns are kept by shape under Java's ids. The editions' shapes differ a little (Bedrock's edges are sharper, the gradients differ), so each edition
  draws its own. Bedrock's four diagonal halves have each other's names and textures (its banner_diagonal_left is Java's diagonal_up_left): the importer maps
  them (`BEDROCK_SHAPES`) and `be` in `BANNER_PATTERNS` names them. Bedrock also calls stripe_bottom and stripe_top Base Fess and Chief Fess. Names come from
  both games' language files.
- The stage is the game's banner model (`BANNER_CUBES`: the flag 20×40×1 hung in front of the pole), its flag swaying as Java's does (`bannerSwing`).
- The ominous banner: in Java eight layers on white (`OMINOUS_LAYERS`); in Bedrock an item of its own, drawn as the pack's picture with no layers (`ownOminous`).
- Checked against the games' files: names, the pattern items' recipes, which patterns need an item (Java's tag `banner_pattern/no_item_required`), the
  Snout (bastion_other 9/89), Flow (ominous vault 0.75 × 2/10) and Guster (vault 0.25 × 2/12) chances, and the master cartographer's Globe (8 emeralds),
  the same in both editions. From the wiki only: Bedrock's crafting-table patterns, the layer limits, copying, washing, shields, maps and the ominous
  banner's rules.
- Bedrock's crafting-table patterns (2026-12-01, the user's pick: beside each loom step): in Bedrock each Loom plan step also shows its crafting
  grid (`bannerCraftStep`, `BANNER_GRIDS` in `src/banner-data.js`); the needs list stays the loom's. The grids are from the wiki's source of
  Banner/Banner_pattern_crafting_recipes (`?action=raw`: each `{{Crafting}}` gives its cells; `fixed=1 notfixed=the banner`, so the dyes' shape is
  fixed and the banner may go in any empty slot, but for the Bordure, round it). They're in the game's code: bedrock-samples has only the banner
  pattern items' recipes (`banner_pattern_*.json`). The six patterns with a made banner pattern take a dye and what it's made from, shapeless, and
  that's used up; Globe, Snout, Flow and Guster have no grid.
- Its parts and text (redesign step 4, 2026-12-05): the option rows under the stage are `.seg`s (Show: Banner / Shield, the banner's
  color, the layers' actions; the picker's dye); the Overview's cells `factCells`; "How the game shows it" the game's tooltip, its foot
  (how many layers, "No patterns") a `.sec-note` under it, as the game doesn't show it; a Bedrock loom step has its crafting grid beside the
  loom's way (`.bn-ways.two`, under it on phones); the ominous banner's Loom plan (Banner view) the empty state with its own picture, then
  its fact row. Its text is blocks for `prose()`, drawn by `bnFact` after `bnForEdition` picks the edition (`byEdition` can't tell a
  block from a `both()`): `BANNER_FACTS` and `SHIELD_FACTS`, with item and mob chips; `SHIELD_FACTS`' apply, only and look are made from
  the Equipment tab's `SHIELD_ON` and `SHIELD_LOOK` (`src/gear-data.js`), so change them there. The Banner patterns rows' lines stay plain
  (one fact a line): their recipe slots show the items already, and chips crowded the small text at phone width. The user approved lead
  and points with chips. `node tools/design/banner-sections.mjs <page> <out.json>` hashes every view (seven designs in
  `banner-views.mjs`, each section, Banner and Shield, both editions, the layers, picker and searches: 212 keys; numbers sorted, apart
  from the words), `--diff a b [--words]` compares; `banner-text.mjs` lists its text, `banner-shots.mjs` takes views at 1400 and 390.

### On a shield (2026-11-26)

- "Show: Banner / Shield" under the stage (`bnr.view`, `onShield`). Shield: the pack's shield (`SHIELD_CUBES`, standing on its edge, `shieldModel`) turning
  as the banner does, without sway; the picker's tiles, the layers, the title and the tooltip show the shield (`designImg`, `shownSlot`), and the loom plan
  ends with crafting it onto a shield (`shieldStep`). The ominous banner too: one step, as it can't be made.
- In the Shield view, "Hold it on the Equipment tab" ("See it" once it's on) puts the shield with the banner in the off hand (`pickGear`, `banner: true`),
  keeps the rest of the set, opens that tab (`showView`, as the hash changes later) and focuses the off-hand slot (the user asked for it).
- Both games draw a shield's patterns from pictures of their own, not the banner's squeezed: Java's `entity/shield/<pattern>.png`, Bedrock's
  `entity/shield_patterns/<pattern>.png`, 10×20 on the plate's front inside its one-texel rim (`SHIELD_AREA`). Their alpha is the same in both
  editions once Bedrock's diagonal halves are mapped as `BEDROCK_SHAPES` maps its banners' (its shield files swap them the same way); their grays differ.
  The game multiplies each layer's dye by the pattern's gray, so shields keep the gray (`shield_<edition>.png` is gray and alpha), where banners use the
  pack's cloth: the pack has no cloth for a shield. The pack has only the plain shield and Bedrock's ominous one (`shield_patterns/illager`), which it
  redraws as a whole shield (opaque everywhere), so in Bedrock that's drawn alone; Java's ominous banner goes on as its 8 layers.
- Names: "<Color> Shield" from the banner's color in both languages' files; neither names an ominous shield (shown as White Shield). Java's recipe is `shield_decoration` (any banner); Bedrock's isn't in bedrock-samples.
- From the wiki's Shield page: only a shield without patterns takes one, it keeps durability and enchantments, it can't be washed, an anvil keeps the
  patterns, two crafted together lose them, a grindstone keeps the top one's. The Ominous Banner page couldn't be read (the fetch was refused):
  how each edition names and lists an ominous shield is from the files and the recipe, not checked.

## The Fireworks tab

A firework designer (2026-11-26), laid out as the Banners tab is, with its stage (`.prop-stage`). `src/firework-data.js`: the colors, shapes, words,
limits and facts; `src/firework-ui.js`: the tab (the rocket is `fw`, saved as `fireworks-v1`). It loads after the Banners tab and uses its `bnBtn`, and the
Potions tab's `countSlot`.

- A rocket is `fw.stars` (each `colors`, `fades`, `shape`, `trail`, `twinkle`), `fw.flight` (1 to 3) and `fw.pick`, the star the designer beside the stage
  edits. The grid's 9 slots are the limits: a star's dyes are 8 less its other ingredients (`fwMaxDyes`), a rocket's stars 8 less its gunpowder
  (`fwMaxStars`); fades up to 8. Two of a dye count twice, as in the game.
- A new star has no color (the user's wish): it's made once it has a dye (`fwMade`), and only then is it on the stage beside the rocket and in
  the launch; until then it's on the stage as the plain gray star, and its row says to pick a dye.
- The stage (`fireworkScene`): the rocket and every star as `itemBoxes`, in a row (`FW_APART`), each turning on its own bone; the user wanted
  them all, not only the picked one. The rocket stands apart on the left (`FW_ROCKET_GAP`), the stars on the right, one alone in the
  middle of that side; more than 2 stars go in two lines (the user's choice), the first half further back and higher (`FW_BACK`, `FW_LIFT`), with
  no shadows (they'd fall in the sky, behind the ground strip), the rocket half way up beside them. Launch it (a button
  with the stars) and it goes off instead, then they come back; changing the rocket stops it. With less motion it's drawn still, 12 ticks after it bursts. It plays on the day stage: offered a night sky,
  the user chose to keep it by day (2026-11-26).
- The show (`src/firework-show.js`): `fireworkShow` works it out tick by tick as Java's code does (FireworkRocketEntity's climb, Starter's shapes one
  star every other tick, SparkParticle's slowing, fall, fade out, fade color, trail and twinkle, the flash). Its numbers are from memory of Java's
  code, checked against the wiki's particle counts (98, 386, 121, 265, 70). It's played through once first with the same seed (`extent`, `aim`,
  `face`) to frame it: the burst true to scale (`fireworkFrame`), the climb squeezed to reach it from the ground, sideways drift as much, and the
  view turned to face the first creeper's face (its angle is random in the game). The burst is never lower than half way up: a
  burst goes on up with half the rocket's speed (about 15 blocks at flight 3), and fitting that by bursting lower left no climb to see. Sparks are drawn twice the game's size (`FW_GROW`).
- Its textures are the pack's own: `particles.png` row 12 is the spark (frame for frame Java's spark_0 to 7; Bedrock's particle files use rows 9 to
  11, not 12, so its code-driven fireworks do) and the 32×32 glow at 32,16 the flash (`import_firework_particles`, into `art/effects/`). The pack
  hides the flying rocket (its `entity/fireworks.png` is one clear texel), so only its trail shows.
- New sparks made while the others move (trails) must join after, not during the `filter`, or they're lost (they were, at first).
- A heavy rocket (five large balls with trails) is about 25,000 sparks: 23 ms to draw a frame at 1000×600, 60 ms to work out its frame at launch.
- To look at frames: in a headless Chrome, `calmMotion = () => true`, then `fireworkView.frameAt(stars, flight, seed, ticks)` and screenshot
  `#firework-stage` (its rect plus the scroll: the clip is in page coordinates).
- Icons: the pack's rocket (`items/fireworks`, `firework_rocket` in `FILES`) and star. The pack's star is one TGA, its gray ball at alpha 3 and the middle
  the game colors at alpha 255; `art/` drops texels under alpha 64, so `import_firework_star` splits it into `firework_star` and
  `firework_star_overlay`. The middle is multiplied by the colors' average (`fwTint`; Java's item model `items/firework_star.json` tints it with
  `minecraft:firework`, default -7697782 when it has none).
- From the games' files: Java's recipes (`firework_star`: its `shapes`, `trail`, `twinkle`; `firework_star_fade`; `firework_rocket`, 3 a craft), the tags
  `skulls` (any head makes a creeper) and `dyes`, both language files' words (Bedrock's shapes are "Small ball explosion" and so on, and its light gray
  key is `silver`). No loot table or trade in either game has a firework (26.3's abandoned camps had them in a snapshot, not now). Bedrock's firework
  recipes aren't in bedrock-samples.
- From the wiki only (they're in the games' code): the explosion colors (the Dye page's firework colors, one for both editions, not the dyes' own),
  the lifetime and heights, dispenser and crossbow distances, the explosion's (5 + 2 per star) and a crossbow hit's damage, elytra boosting, Bedrock's
  bone meal, lapis, cocoa and ink sac stars, Creative's rockets, raids, water, portals, pressure plates.
- Tooltips: Java's are as its code writes them (the shape, then each line; in a rocket, a star's lines set in under its shape). Not checked: the order
  of `multiple_stars`' "%s x %s" (shown as "Creeper-shaped x 2", as "%s x%s" is name then count elsewhere) and whether Java groups only stars next
  to each other (all the same ones are grouped). Bedrock's layout isn't documented: the same layout in its words, one line per star.
- Its parts and text (redesign step 4, 2026-12-05): the stage's rows and the star designer are `.seg`s (no aliases left in
  `firework.html`); the Overview's cells `factCells`; the rocket's tooltip keeps only the game's lines, "N stars" a `.sec-note` under
  it; a star with no dye has the empty state in place of its tooltip (the game can't make one), and the picker with no stars is the
  empty state with an "Add a star" button. `FW_FACTS` are blocks for `prose()` (key numbers in the star's and rocket's recipes, the
  explosion and the crossbow), drawn by `fwFact` after `fwForEdition` picks the edition (byEdition can't tell a block from a `both()`);
  How the crafting works gets them as HTML. End crystals, decorated pots and pressure plates are plain words (no chip pictures).
  The user approved lead, key numbers and points with item chips. `node tools/design/firework-sections.mjs <page> <out.json>`
  hashes every view (ten rockets in `firework-views.mjs`: none, one, an undyed star, several with fades, trails and twinkles at each
  flight, the most dyes and stars; each section, both editions, the rows under the stage, the designer and searches: 180 keys;
  numbers sorted, apart from the words), `--diff a b [--words]` compares; `firework-text.mjs` lists its text, `firework-shots.mjs`
  takes views at 1400 and 390.

## The Decorated Pots tab

A pot designer (2026-11-26), laid out as the Banners tab is, with its stage (`.prop-stage`). `src/pot-data.js`: the sides, the sherds, where
they're found and the facts; `src/pot-ui.js`: the tab (the pot is `pot`, saved as `pots-v1`: each side's `brick` or a sherd's k, and the side picked).
It loads last and uses the Banners tab's `.bn-steps`, and the Potions tab's `countSlot`.

- The model is the game's (Java's DecoratedPotRenderer, and the pack's own held pot, `geometry.oreville_ans.cdgesc`: the same shape): a body
  14×16×14, a neck 6×1×6 and a lip 8×3×8 (`potBoxes`). Its textures are the pack's (`import_pots.py` into `art/pots/`, embedded as `POT_ART`, decoded
  as the banners' are): `decorated_pot_base` 32×32 (the lip at 0,0 and the neck at 0,5, both upside down as the game turns them, so the lip's top
  is its box's bottom, the dark opening at 16,0; the body's top at 0,13, its bottom at 14,13), and each side 14×16 from columns 1 to 14 of
  `decorated_pot_side` or `<k>_pottery_pattern` (their outer columns are clear). Nothing came from the games' files: the pack has it all.
- Its front faces the camera at rest (low z), its left is the camera's left (low x); each side upright and not mirrored from outside
  (`potAcross`). Checked by drawing all four sides with different sherds.
- A click (not a drag: under 4 pixels) picks the side under it: the scene is drawn again with each side a flat unshaded color (`pick`, `sideAt`).
  The buttons turn the pot to the side (`face`, eased; at once with less motion). The picked side isn't marked on the pot: a lighter edge looked
  like a flaw in the texture, so it was taken out.
- The tab's button starts with `ui:pot` (the plain side, in `icons5.js`) and gets the pot's own icon once `POT_ART` is in. Don't give it an
  ICONS key defined in `pot-ui.js`: `ui.js` fills the nav first, and `icon()` would cache the book under that name for good.
- From the games' files (Java 26.3, Bedrock 1.26.60): the names (the same in both), the recipes (`crafting_decorated_pot` names back, left,
  right, front; `decorated_pot_simple`, 4 bricks), the tags (`decorated_pot_ingredients`, `breaks_decorated_pots`: swords, axes, pickaxes,
  shovels, hoes, trident, mace; `prevents_decorated_pot_shattering`: Silk Touch), the block's loot table (`cracked` drops the sherds), every
  archaeology table (identical in both editions), the trail ruins' processors (a house has up to 6 common and 3 rare suspicious gravel; the roads
  and tower tops only common), the trial chambers' decor pool (pots 10 plain to 1 each of flow, guster, scrape: 1 in 13, the sherd on the
  back) and their pots' loot (`pots/trial_chambers/corridor`, the same in both), the components (`pot_decorations` as {back:{id}, ...}; sherds
  uncommon, `provides_pottery_pattern`), and the advancements. Java 26.3 made the patterns a registry (`decorated_pot_pattern/<k>`).
- Not in any file, and told to the user: which grid slot is which side (Java's code: top middle back, middle left left, middle right right,
  bottom middle front, left as you face the front; recalled, not read), Java's tooltip (back, left, right, front in gray after a blank line,
  bricks as Brick; nothing for an all-brick pot; recalled), Java's two wobbles (a lean when an item goes in, a shake when it can't; recalled).
  Bedrock's recipe isn't in bedrock-samples and the wiki doesn't give its slots, and Bedrock's tooltip isn't documented: both are shown as
  Java's, with no note (see "No commands, no notes on missing Bedrock info"). The wiki's Decorated Pot page has none of these either (read 2026-11-26, up to about 80k characters).
- From the wiki only: storing (one stack, hoppers, droppers, crafters in; breaking or a hopper out), comparators, the vibration (11), what
  shatters it (the projectiles, a rocket-boosted elytra), pistons and explosions (drop the pot), waterlogging, Bedrock having no `cracked` state,
  26.4's mobs breaking pots, Bedrock's achievement.
- The pack has no wobble or light for the placed pot (its MER files glow nowhere; its attachable `gll.json` only poses the held pot): the user
  chose to leave it still (2026-11-26). Don't offer the game's wobble again.
- The sherds' pictures are described by looking at them (`say`); the wiki doesn't describe them.
- New icons in `FILES` (copied alone): the 22 sherds heartbreak's didn't cover, `suspicious_sand` and `suspicious_gravel` (the pack's `_0`), and
  the trial pots' finds art/ lacked (`trial_key`, `music_disc_creator_music_box`, `emerald_block`, `diamond_block`). A prefix match on
  `suspicious_` also caught `suspicious_stew` when copying: check `git status` on `art/` after copying by a pattern.
- The tab bar wraps: with twelve tabs (2026-12-02) it's two rows from 1024 pixels wide up, three at 768, six at phone width.
- Its parts and text (redesign step 4, 2026-12-05): the sides and pot rows under the stage `.seg`s (no aliases left in `pot.html`); the
  picker's sides `button.slot.slot-btn` in `.slot-grid`s (the old `.pt-tile`/`.pt-tiles` gone, from `ui.js`' roving lists too), its name
  on hover (`data-name`); the Overview's cells `factCells`; the tooltip keeps only the game's lines, its old foot ("Back, left, right,
  then front", "All bricks: it lists nothing") a `.sec-note` under it; the plan's grid an `.arrow-craft`, the picked side's slot in it framed in `--c-on-hi` inside its edge (it was filled purple, which read as a bug); `.sec-label`/`.sec-note` (no
  `.potion-label`/`.potion-note`); `.item-list.wide` (one to a line) is shared now, in `components.css`. No empty state: every view
  has content. Its text is blocks for `prose()`, drawn by `ptFact` after `ptForEdition` picks the edition: `POT_FACTS`, each site's
  `where` (its lead starts "In" or "On": the Sherds section puts the sherds' names before it, then `POT_SITE_OTHERS`' points; the search
  reads it through `plainOf`), the Sherds section's lead (key numbers 20 and 3) and the trial pots' lead. Hoppers, droppers, crafters,
  comparators, pistons and the decorated pot itself are plain words (no chip picture). The user approved lead, key numbers and points
  with item chips. `node tools/design/pot-sections.mjs <page> <out.json>` hashes every view (seven pots in `pot-views.mjs`, each side
  picked, each section, every sherd alone on every side, both editions, the rows under the stage, the picker and searches: 1,998 keys;
  numbers sorted, apart from the words), `--diff a b [--words]` compares; `pot-text.mjs` lists its text, `pot-shots.mjs` takes views at
  1400 and 390.

## The Beacons tab

A beacon planner (2026-12-02), laid out as the Decorated Pots tab is, with its stage (`.prop-stage`). The user's choices, one question at a
time: all three parts (the pyramid's layers and their blocks, the powers, a glass stack and the beam's color); the stage the pyramid in 3D
with its beam; each layer its own block. `src/beacon-data.js`: the numbers and facts; `src/beacon-ui.js`: the tab (`bcn`, saved as
`beacon-v1`: tier, each layer's block top first, primary, secondary `regeneration` or `two`, the glass bottom first, section, search).
`#beacon` opens it, between Decorated Pots and Trades.

- The stage (`beaconScene`, `beaconBoxes`): a box a layer, its block's texture tiled by where a point is (`texelAt`: blocks on the grid, edges
  at whole blocks from the ground and half blocks either side of the middle); the beacon is Java's model (a glass shell, obsidian 12×3×12, the
  core 10×11×10, glowing); glass boxes over it (`glass`, `culled`; faces between two of the same glass left out); the beam as Java's
  BeaconRenderer draws it, from memory: a glowing core 0.4 of a block across in the pack's `beacon_beam` (the pack's is tinted, so its
  brightness is used, 0.7 to 1, times the color) and a still glow (`beam`) half a block across, a box each per block in its color so far. It's
  framed for the widest the pyramid gets as it turns. The beam moves (the user's ask): the core turns 45 degrees a second and its texture,
  repeating every 0.4 block, scrolls up 4 times its height a second (Java's numbers, from memory). The whole scene takes up to 75 ms at
  2× (4 layers), so each frame (20 a second) draws only the beam's strip again (`beamStrip`): checked to be the full picture's pixels exactly,
  and nothing outside it changes. Still with less motion, and with tinted glass (no beam).
- The nav button's ICONS key `ui:beacon` is in `src/icons5.js` (the core as a cube); `beacon-ui.js` swaps in `bcn:beacon`, the model drawn as
  an inventory block.
- From the games' files (Java 26.3, misode/mcmeta `26.3-data`; Bedrock, bedrock-samples): the base blocks (`tags/block/beacon_base_blocks`),
  the payment items (`tags/item/beacon_payment_items`), both the same in both editions, and the recipe (`recipe/beacon.json`,
  `recipes/beacon.json`: the same shape). There's no beam-blocker tag in 26.3.
- From the wiki (Beacon, Tinted Glass, Nether Star, read 2026-12-02): blocks per tier (9, 34, 83, 164), the range (Java 20/30/40/50; Bedrock
  a block more north and west: 21/31/41/51), durations (Java 11/13/15/17 s, Bedrock 10/12/14/16), powers by tier, reapplied every 4 s to
  players only, the color formula (each glass averaged with the beam so far; the first stained glass gives its own), tinted glass stopping
  the beam, bedrock not blocking it, beam height and view distance by edition, update timing by edition, a beacon coloring another beam as
  white glass (Java only), the nether star (despawn differs by edition).
- Not in any file, and told the user: the glass colors are the dyes' (the Dye page's, the same list for both editions; the wiki has no
  Bedrock list); the effects' one-line descriptions (Speed 20%, Haste 20%, Resistance 20%, Strength +3, Regeneration every 2.5 s) are
  recalled. Hardness and blast resistance aren't on the wiki page: left out. The glass stack is capped at 8 here (`BEACON_MAX_GLASS`).
- New textures (in `FILES`, copied alone): `beacon`, `beacon_beam` (from `entity/`), `netherite_block`, `tinted_glass` and the stained glass
  the trail ruins hadn't brought (`glass_white`, `glass_silver`, `glass_gray`, `glass_black`, `glass_brown`, `glass_lime`, `glass_green`,
  `glass_cyan`); `haste` added to `EFFECTS` (`art/effects/haste.png`).
- Checked in a headless Chrome: 5,040 renders (every tier, primary, secondary, seven glass stacks, section, edition) and the search: no
  errors, no "undefined"/"NaN"/"null", no icon falling back to the book; no sideways scroll at 390; the tab bar at 1400, 1024, 768, 390.
- Its parts and text (redesign step 4, 2026-12-05): under the stage four option rows, `.seg`s of name chips: Pyramid, Primary,
  Secondary (the powers moved there from the picker's icon tiles, the user's choice; a locked power is a disabled chip, a secondary
  pressed again goes off) and Glass; the picker keeps each layer's blocks and the glass to add. The Overview's cells `factCells`, its
  "nothing yet" and the Beam's "no glass" `emptyState`; `.sec-label`/`.sec-note`; the recipe an `.arrow-craft`; its own tables
  `.bc-table` and the picked power's row `.bc-used` in `src/beacon.css` (they leaned on pot.css' `.pt-table`, `.pt-used`, `.pt-craft`).
  Its text is blocks for `prose()`: `BEACON_FACTS` (with item and mob chips; `layers` the Pyramid's lead, `range` the Overview's row),
  drawn by `bcFact` after `bcnText` picks the edition (byEdition can't tell a block from `{ java, bedrock }`); How long's key numbers are
  the effect's seconds by layers. The user approved lead, key numbers and points with chips. `node tools/design/beacon-sections.mjs
  <page> <out.json>` hashes every view (every tier, primary, secondary, six glass stacks and two layer mixes in `beacon-views.mjs`,
  each section, both editions, the rows under the stage, the picker and searches: 8,738 keys, about 2 minutes; numbers and #hex
  colors sorted, the swatches, apart from the words), `--diff a b [--words]` compares; `beacon-text.mjs` lists its text,
  `beacon-shots.mjs` takes views at 1400 and 390.

## Design system

`docs/design-system.md` is the one place for the system: its tokens, every component with its markup and helper, how text is
written, a new tab's skeleton, the addresses and how to check a change. Read it first; what follows is the short version. Every value is
a token from `src/tokens.css`; every shared part is in `src/components.css` (the oldest still in `src/style.css`). A tab's own CSS file
only holds what that tab alone draws, and uses tokens for every value. `node tools/design/lint.mjs` lists raw values and checks every
text color pair's contrast: every CSS file is at zero (the shared CSS fails otherwise): keep it there.

- Two surfaces: the inventory panel (`.play`) for the stage, its options and the picker; the dark card (`.card`) for everything you
  read. Never a panel inside a panel. Inside `.card` the inventory's color tokens take the card's values.
- Choices are segmented controls (`optionRow`, `.seg`), never nav-looking buttons; navigation is the sidebar and the sub-tabs.
- A list too long for buttons is a plain `select.mc-select`: `src/dropdown.js` gives it the page's own dropdown from 600px up (the
  system picker on phones). No select of another class: the system menu looked foreign to the user (2026-12-04).
- Type: seven sizes (`--t-display` 26, `-h1` 22, `-h2` 17, `-btn` 14, `-body` 15, `-small` 13, `-label` 11), whole pixels; the pixel
  font only at 14px and up; numbers in the body font.
- Spacing: the 4px scale (`--s-1` to `--s-8`, `--s-10`/`-12` for the page frame); `--n-1`..`--n-3` only as nudges inside a control. Two
  breakpoints, 1024 (sidebar, two-column play area) and 600 (phone), written as numbers with a `/* --bp-* */` comment.
- Contrast: 4.5:1 (3:1 from 18px); a new text color or background gets a line in the lint's `PAIRS`.
- The game's tooltip look (`.mc-tooltip`, `.chip.game`) only where the page shows what the game shows.
- Text: a short lead, then points; key numbers on their own (`keyNumbers`); items as `itemRef`, mobs as `mobRef`; a `tabLink` where
  another tab explains it; every fact kept; no tab intros ("Writing" in `docs/design-system.md`).
- An item or mob chip with no picture is drawn as plain text; such items are listed under "Missing icons" in `docs/design-system.md`
  (component 23), with the texture to look for: add them when the pack has it.
- A new tab: copy the skeleton in `docs/design-system.md`, add it to its sidebar group in `src/body.html` and to `VIEWS`.
- Addresses (step 5, 2026-12-10): one per tab; deep links only for Mobs, Structures and Trades (the user's pick), registered with
  `deepLink` at the end of the tab's file ("Addresses" in `docs/design-system.md`). The sidebar's order was kept as it is (two others
  were offered).
- Share links (review item 8, 2026-12-12, the user's picks from mockups side by side, one question at a time): the Banners,
  Fireworks, Decorated Pots and Beacons tabs and Equipment's worn set (the user's yes) have a last option row under the stage,
  "Share", whose Copy link always copies (no share sheet) and says "Link copied". The link is the game's words, versioned:
  `#pots/1/flow.brick.skull.skull` ("Addresses" and component 33 in `docs/design-system.md` give each tab's form). Opened, it replaces
  the tab's saved design and the address goes back to `#pots`; over a design of the reader's own that differs, the row says
  "Opened a shared pot." with Undo, until their next change. `src/share.js` (loads last), registered through `deepLink`
  (`DEEP_TABS`). Equipment's link carries the shield's banner, which becomes the Banners tab's. Not shared: the Banner or Shield
  view, the star picked, the 3D tools, the item picked. `deepOpen` now takes a part that isn't valid encoding as it is (`#pots/%zz`
  threw). Checked: a round trip for every view in `banner-views.mjs`, `firework-views.mjs`, `pot-views.mjs`, 26 beacon plans and six
  sets, in both editions (the same words and stage pixels in a fresh profile; the link the same in either edition); the tabs'
  `*-sections.mjs` and `gear-text.mjs` the same as before. Headless Chrome refuses the clipboard unless focus is emulated
  (`Emulation.setFocusEmulationEnabled` and `Browser.grantPermissions` clipboardReadWrite); refused, the note shows the link to copy
  by hand. The page's glint moves with the clock even standing still, so compare Equipment's stage without it. Offline through the
  service worker, links open as from file://.
- Names (step 6, 2026-12-10, the user's picks): the page is **Emerald Ledger** (was Survival Toolkit; offered names with
  "Survival" were turned down), its logo and site icons the pack's book and quill (`ui:brand`, `logo_pixels` in `build.py`; `ui:logo`
  is still the chest, for chests). The sidebar's groups are Gear / Craft / World (Make became Craft); "Enchanting" became
  "Enchanting Table" and "Beacon" "Beacons" (their addresses `#enchanting`, `#beacon` stay, as do all `localStorage` keys). Sections:
  the Anvil, Enchanting Table and Trades tabs' last sub-tab is "How it works" (`HOW_IT_WORKS`, it holds their rules; the other tabs'
  facts stay "Good to know"), the Structures tab's "Where it is" is "Where to find" (as Equipment's and Potions'), and the Fireworks and
  Decorated Pots tabs' "Crafting plan" is "Crafting" (as Equipment's). Kept: every other tab and section name, "Overview".
- The play area's two columns (2026-12-11, review item 4, the user's pick of two mockups, over option rows run full width): every tab's
  pickers are in a `.pick-well` under its search, which from 1024 up is sunken and fills the picker's column to the stage column's
  height, scrolling when longer (components 5 and 10). Measured before: up to 630px of empty gray under the picker (Equipment with
  armor on) and up to 1000 under the stage (Armor Stands). Now, at 1400 and 1024 in both editions, neither column has empty space
  under it; a well can be emptier at its foot (Equipment with armor on: its option rows make the stage's column tall). Phones (390)
  are the same to the pixel (the well is `display: contents` under 1024). A pick made outside the well (a search hit, the sidebar's
  search, a saved pick when the tab is first drawn) is scrolled into view (`scrollPicked`); the arrow keys' `focus()` scrolls it.
- Search every tab (2026-12-11, the user's pick: a box in the sidebar under the edition switch, its results a panel beside the
  sidebar; on phones a search button in the top bar opens it as a sheet): `src/search.js`, component 32 in `docs/design-system.md`. It
  runs each tab's own search (`<x>SearchRows(q)`, split out of each tab's render, which keeps its hints) through `FIND_TABS`, 3 hits a
  tab and "All N in X"; a hit opens its tab, types the query in the tab's own search and presses that hit. "/" focuses it. A new tab
  with a search: give it a `<x>SearchRows` and a line in `FIND_TABS`.
- After a change to a component: `python3 build.py` (it also writes `tools/design/kit.html`, every component and token on the real
  CSS), `node tools/design/shoot.mjs <dir> --kit`, and every tab at 1400 and 390, both editions, before and after
  (`node tools/design/shoot.mjs <dir> [--page <old index.html>]`), compared; then `python3 tools/update/update.py check`.
- The old class names that stood beside the new ones are gone (step 7, 2026-12-10). A few parts kept the only name they had
  (`.mob-panel`, `.mob-section`, `.mob-lead`, `.trade-grid`, `.trade-slots`, `.trade-text`, `.cat-label`): they're the system's names
  now (`docs/design-system.md`, Components), and scripts and the checks find elements by them.

## How it works, on every tab

Unified 2026-12-02 (the user's choices, one question at a time): a tab's rules (how the anvil's cost is worked out, the loom, brewing, the
firework crafting, the enchanting table, trading and gifts, name tags) are drawn by `howItWorks(title, rows, html)` in `src/ui.js`: a small
heading (`.how-label`) over `fact-list` rows, label and text, always open, at the end of the section it explains. Each keeps its own title
("How the cost is calculated", "How the loom works", "How brewing works", "How the crafting works", "How the table works", "How name tags
work"; the Trades tab's are named in the next paragraph). Its data is `[label, text]` pairs (`[edition, label, text]` for `BREW_RULES` and
`TAG_RULES`); a row with no text is left out. A new tab's rules use it too: no collapsible `<details>` lists, no bullets inside a fact row.
The "Good to know" sections (Banners, Fireworks, Decorated Pots, Beacon) and the fact rows inside other sections stay as they are: they're
facts, not a plan's rules, and already rows. The anvil's old last line, "Icons are original pixel art drawn for this page", was dropped then.

Later the same day (the user: the sections looked overwhelmed): the Anvil, Enchanting and Trades tabs got sub-tabs (`subTabs` and
`hearSubTabs` in `src/ui.js`, `HOW_IT_WORKS` the last, "How it works" since step 6, was Good to know), their own section first and How it works holding the rules: `ANVIL_RULES`
(`src/anvil-ui.js`), `tableRules()` (`src/table-ui.js`), `tradeUses` (a villager's "How trading works" and "How gifts work", the
wandering trader's trading, the piglin's "How bartering works", the cat's gifts). `itemTab` keeps the Anvil and Enchanting Table tabs' sub-tab
with their item (`section()`, `open(k, mat, section)`). Where those sections show elsewhere (the Equipment tab's Anvil plan and Enchanting
table, the Mobs tab's Trades) they end with one line, `howLink`, that opens the tab's How it works on that item or trader; the Mobs tab's
own shorter trade rules (`MOB_TRADES`' `how`) were dropped for it. The Armor Stands tab got a Good to know section on its result card and a search over its picker
(Bedrock only, as its props): "How props work" (`PROP_RULES`, from the pack's how-to-play lines and the props here) and "The armor stand"
(`STAND_RULES`, Bedrock's, from the wiki's Armor Stand page, read 2026-12-02); the search finds a prop by its item, what it is, a
variant's name (picking that variant) or its section (`propHits`).

## No commands, no notes on missing Bedrock info

The user had the Command rows (Java's `/give` to copy, and Bedrock's "/give can't" notes) taken out of the Banners, Fireworks and Decorated
Pots tabs (2026-11-26): don't add one to a tab.

Where Bedrock's facts can't be found (not in its files, not on the wiki), show Java's text for Bedrock as it is, with no note that it's
missing or assumed ("isn't documented", "as in Java", "taken to be the same"): the user doesn't want such phrases on any tab (2026-11-26).
Say what's unchecked here, in CLAUDE.md, and to the user, not on the page.

## The Equipment tab

Was the Anvil Planner (`#anvil` now opens the Anvil tab: see "The Anvil and Enchanting Table tabs"). It's laid out as the Potions tab is. The user chose it
to be about items (a sword, in any material), over a tab about enchantments, as the plan is made for one item. On the stage the player wears the
set (2026-11-25: not the item's icon anymore); see "The player on the stage".

- `src/solver.js`: the items (`ITEMS`: all that can be enchanted), the enchantments and the plan's search. The Enchanting Table table section is its own: see "The Enchanting Table table section". `src/gear-data.js`: everything else, from the
  Minecraft Wiki, by edition where they differ. `src/gear-ui.js`: the tab; `src/anvil-ui.js`: its Anvil plan section. They load after the Potions tab, as they use
  `mob-ui.js`'s and `potion-ui.js`'s helpers.
- The picked item is the plan's (`state.item` in `src/ui.js`, saved with the edition under the planner's old key, so saved choices live on). Picking an item
  puts it on (`gear.set`: a slot -> an item and its own material); a slot on the stage opens what's in it, or puts on what usually goes there. It starts with nothing on, and with
  nothing on (`nothingOn`) no item is picked: the option rows under the stage are hidden and the result card is only its empty state (the user's wish). `gear.mat` is the
  material picked last, for what's put on next. Each item keeps its own plan, by edition (`gear.plans`).
- The result card under the play area is a block for each thing on, in two groups (Armor, and Weapons and tools for both hands), each the last put on first (`on` in `gear.set`, kept while only its material or costume
  changes), each with its own sections (`gear.sections`, by slot), as the user asked; Your set (`gearSet`) is over them all. Picking a block's section picks its
  item. Only the picked item's block shows its anvil plan (`state.picked`); the Anvil tab shows any item's (`planOf`).
- Your set (`gearSet`) adds up what's worn from `gearStats`, so a new stat there goes into it by its label.
- Every section of Equipment, Potions and Mobs is drawn in the result card's one column, full width under the play area (the search is over
  the picker): the user didn't want the anvil plan wider than the others. So it's stacked: the books as cards (two columns where there's room), the options, then the plan. Make a new tool fit the column too.
- Villagers' and the wandering trader's sales in Where to find come from their trades (`gearSales`), so they aren't in `GEAR_FOUND`.
- Checked 2026-11-25 against the games' own files (Java 26.3, Bedrock 1.26.60), not only the wiki: every chest, barrel, brushing, fishing and bartering
  chance in both editions, and Java's durability, damage, speed, armor, enchantability, recipes, what each enchantment goes on, conflicts and effects.
  Files: `misode/mcmeta` on GitHub (branches `26.3-data`, and `26.3-summary` for `item_components`) and `Mojang/bedrock-samples` (`behavior_pack/loot_tables`,
  `recipes`), read raw. For a new version check there first; the wiki refuses scripted reads after a few (403), so don't loop over it.
- From the wiki only: mobs' 8.5% drops, the taiga village's armor stands, the ancient city's furnace, Bedrock's damage numbers and enchantment levels,
  and the mace's smash. Not checked: what a hit costs a hoe in Bedrock (left out).
- 26.4 lowers the ancient city's chances (diamond hoe and leggings 15.9%, iron leggings 23%).
- The shield has no item picture in the pack: its icon is its model (the game's: a plate and a handle) in the pack's `entity/shield`
  (`SHIELD_CUBES` in `src/icons5.js`). Don't go back to the drawn one.
- Banners (trades, Armor Stands) have no item picture either. The user chose the pack's own banner in the hand (`attachables/gvu.json`, painted per dye,
  16 pixels tall; `import_banners`) over the inventory's big model (`entity/banner/banner_base`), which is a plain plate at icon size. No trade or
  equipment icon is hand-drawn now but the arrow between slots.
- The pack has the leather tunic only in the pale tones the game colors; the other leather pieces are brown. `import_leather_tunic` gives it their browns
  (so `art/leather_chestplate.png` isn't a plain copy).
- Two functions with one name in different files don't fail the syntax check: the later one silently wins (a second `modelBoxes`, the
  mobs', broke the page). After adding any, list every top-level name in `src/` and look for doubles.
- Numbers are in the body font: the pixel font's 2 and 8, and 5 and S, look alike.
- `import_textures.py` run whole rewrites every texture: 30 of the folder's pictures differ from `art/`'s (potions, sand, dripstone, doors, TNT...). After
  running it for a new texture, put the others back with `git restore` (new files stay), unless the user wants the refresh; but not a changed file that
  isn't committed yet. Better: import it as a module and call only the function needed (`import_banners(out)`).
- To check a change here: render every item, material, section and edition (`gearSections`, `renderGear`) and look for errors, "undefined" and "NaN", and
  compare the plans (`renderPlan`) with the committed page's. Compare pages with a fresh browser profile each, as they share saved settings.
- The tabs' "Changes coming" and "Under construction" labels were taken off at the user's wish (2026-11-26): don't put labels on the tabs.
- Its text (redesign step 4, 2026-12-03): a fact row's text is a block drawn by `prose()` through `gearFact(label, t)` (`gearText` picks the
  edition: a `both(...)` of blocks, as `byEdition` can't tell a `{ lead, points }` from `{ java, bedrock }`); `GEAR_INFO`'s `about`,
  `DYE_HOW`, the trim, costume, banner and penalty facts are `{ lead, keys, points }`, the shield's banner facts Equipment's own
  `SHIELD_ON` and `SHIELD_LOOK` (`src/gear-data.js`: the same facts as the Banners tab's `SHIELD_FACTS`, which stay sentences there; change
  both together). An item row's sub (`gearRow`) can be a list, one line a fact (an enchantment's effect, "Not with", its treasure source).
  `node tools/design/gear-text.mjs <index.html> <out.json>` lists every block the tab shows (every item, material, section, look and
  edition; not the Anvil plan and Enchanting Table table, which are those tabs'), `gear-text-diff.mjs` compares two lists word by word, and
  `gear-shots.mjs <index.html> <dir>` takes five views with things worn at 1400 and 390. The empty state's button puts on full diamond armor.

### The Enchanting Table table section (2026-11-26)

- A section of each worn thing beside Anvil plan (the user chose it over a tab of its own then; since 2026-12-01 it's also the Enchanting Table tab). `src/table-data.js`: the maths and the facts
  (`TABLE_FACTS`); `src/table-ui.js`: the section (`tbl`, saved as `table-v1`: bookshelves, item or book, the slot looked at, its level, and the
  enchantment wanted for each item). `table-data.js` and `table-book.js` load after `gear-data.js`, `table-ui.js` after `anvil-ui.js`.
- "How the table works" shows only the edition picked, never one compared with the other (the user had a "Java and Bedrock" fact taken out,
  2026-11-26): a fact that only one edition has is `both(text, "")`, which `potionFact` leaves out.
- The stage keeps the player for this section too: offered the table with its floating book and bookshelves (the pack has the textures, the
  book's texture and its glyph particle `epv.json`, but no book model), the user chose to keep the player (2026-11-26). Don't offer it again.
- The maths is Java's code (EnchantmentMenu, EnchantmentHelper's getEnchantmentCost and selectEnchantment), from memory, and Java 26.3's data
  (misode/mcmeta `26.3-data`: `enchantment/*.json` weight, min_cost, max_cost; the tags `in_enchanting_table` = `non_treasure`, `treasure`,
  `exclusive_set/*`; enchantability from `26.3-summary` `item_components`, the same as `gear-data.js`'s). What the table gives each item is
  `enchantFrom` (Java's `primary_items` tags agree with `BOOK_ONLY_JAVA`). `TABLE_SETS` are Java's exclusive sets, which put Impaling with
  Sharpness (it matters only for books); the anvil's `CONFLICTS` don't, and were left alone.
- Exact, not sampled: the slots' bases are summed; the ±15% is done in floats as Java does (`Math.fround`), and as its result only depends on the
  two floats' sum and grows with it, each rounded level's chance is counted exactly (`tableJitter`); the picks are walked over the sets picked so
  far, a clique of clashing enchantments as one unit (`tableResult`). A book's 36 candidates take about 8 s an edition, so they're worked out once:
  `node tools/table-book.js` writes `src/table-book.js` (run it after changing `TABLE_ENCH`, `TABLE_SETS` or `ENCH`). Paths under 1e-15 are
  dropped: at most 2e-9 of a book's chance is left out.
- Facts the code gives that the wiki leaves out: a slot under its number (1, 2, 3) is empty (the middle at 0 to 1 bookshelves, the bottom at 0 to
  1, now and then); a hint is a uniform pick from what the slot gives, after a book loses one, so a book's hint is never the one it loses; the
  ±15% can reach a level the wiki's rounding wouldn't (35 from 30, at about 1e-13).
- Checked: a simulation of Java's algorithm (every chance within its noise); the wiki's slot level table (the same, but for the empty slots);
  the wiki's power ranges; SeeYou-Man/Minecraft-Enchantment-Probabilities' simulated tables (the wiki links it): the diamond sword, diamond tools
  and trident within 0.4 points at every level, its book not (its own data has Breach IV and Density at costs Java 26.3 doesn't, and about twice
  Java's Unbreaking).
- Bedrock: bedrock-samples has only the enchantments' names, so Bedrock is drawn with Java's numbers and steps, its own items (`enchantFrom`)
  and its bookshelf rule (air at the table's height and above, from the wiki). Unchecked for Bedrock, and shown as Java's with no note: its
  slot and enchanting levels, weights, cost ranges, enchantability, books losing one, the seed and rerolling. The wiki's Enchanting Table table
  mechanics page has no Bedrock numbers, and the Enchanting Table page (read whole 2026-11-26, its Bedrock history too) none of these. From that
  page and Chiseled Bookshelf: chiseled bookshelves don't power a table (not edition-labelled, so both); in Bedrock a slot charges as many levels
  as its lapis (1 to 3) and needs its level shown, as Java; its example (a level 10 slot can give a pickaxe Efficiency II) fits Java's maths.
  The rest can only be checked in the game (the user was given a test plan: shown levels at 0 and 15 bookshelves, taking the item out and back,
  a golden against a diamond sword for Sharpness V, how many of 30 books come with two).
- To check it: render `tableSection(item, mat)` for every item, material, 0 to 15 bookshelves, slot, level, item or book and edition, and
  `tableGet` for every enchantment and level (47,552 renders, about 100 s headless); strip the enchantment name Infinity before looking for
  "Infinity" as an error. A first render of a new item and bookshelf count can take up to about 300 ms; after that it's cached.

### The player on the stage

- `src/player.js` makes up a look (`playerLook`) that `mobScene` draws as it draws a mob (its key is `player:<skin>/<things>`). `src/player-models.js` and
  `art/mobs/player_*.png` are written by `import_player.py`; its header says how the game places an attachable (bound bones, parentless ones 24 down, texture
  meshes in y-down axes), worked out from Mojang's bedrock-samples (its `geometry.shield`, `geometry.humanoid.custom`) and checked by looking. Read it first.
- Skins and Morphs are two groups in the picker (the user asked for it; Rana and Lucy are in both), one list in `PLAYER_SKINS`: Steve and Alex in both editions, and only in Bedrock the pack's 11 skins (the user says so) and its 12 Morphs (the player entity, `entity/dtr.json`, its setting `pntihm`, `v.tnlxsa`). The
  pack's Steve and Alex are in both, as the user asked (the game's own were tried and the user had them removed: don't bring them back). In Java both fall back
  to Steve, and the pick is kept.
- A Morph's drawn on bones of its own (`egjh9` + a bone's name, "morph"), and what's worn on the plain skeleton, which the pack moves to fit. The pack says which armor
  each hides (`off`) and what of it a helmet or chestplate hides (`hides`). Materials by the words in its bones' names (`BONE_MATERIALS`); `entity_emissive` without
  `_alpha` ignores alpha, so clear texels shine in full (`shine`). Ash, Iris, Rusty and Echo are drawn twice, from two textures (`GLOWING`).
- The pack's own skins are in `../textures/skins` (the user added them 2026-11-25; they aren't in the resource pack): 11 of them, only in Bedrock (`SKINS` in
  `import_player.py`). Its 22 `example_skin_N` (one purple figure with each kind of eyes) are left out. Cooper, Nugget, Gary and others from its changelog aren't there.
- Expressions: the pack draws a face over a skin's own from texels the game doesn't use (`FACE` in `import_player.py`, the layer after the skin's): eyes, brows, and lids as it
  blinks. Steve and Alex have nothing there. The eyes only wander in the idle fidgets (`bjmscc`, 12 of them, after walking and then standing 3 seconds), which aren't in.
- Costumes (`COSTUMES` in `src/gear-data.js`, `costumes()` in `import_player.py`): leather armor with one of ten trims on, in Bedrock only, piece by piece. A costume is
  the worn thing's `trim` (the same as the Trim row's; the Costume row is a second way to pick it, and its None only takes a costume's trim off). In Java that trim is
  drawn as a plain trim. The trims' textures are masks over the leather's sheet (`cdq`, alpha 127 hides), and the cubes are the leather models' own. The pack doesn't
  name the Silence one (the hazmat suit), and its list has the Host trim in the wrong place. Where its templates are is `TRIMS`' (the costumes had their own before;
  the Eye's was missing the stronghold library, where every chest has one).
- Stances: the pack's own third person controllers (njvelc for what's held, knoyhk for a spear), at a standstill: `this` is 0, `q.modified_move_speed` 0. What's keyframed
  plays once as it's taken in hand (a loop's `once` and `at`) and holds its end; armor pops on (`GEAR_POPS`). The pack's stances and armor are used in Java too.
- Tools are the game's flat pictures, or the pack's 3D models (its 3D Tools setting, `oreville_ans:jlfjfs`, which starts off): the user chose a
  Flat / 3D row under the stage (`gear.d3`, saved, starting Flat, one choice for every tool), shown for what has one (`hasD3`). `three_d` in
  `import_player.py` gives a worn thing a `d3` (its layers and pose: the attachable's default geometry and texture, cropped off the pack's big
  sheets, or the bow's and crossbow's own; `posed(..., three_d=True)` reads the setting in their animations: a sword 0.9 its size, a spear half
  the flat one's). 44 things: swords, axes, pickaxes, shovels, hoes and spears in every material, the bow and the crossbow (the mace, trident
  and the rest were models already). `wornLook` adds `+3d`. From the side they lie where the flat ones do; from the front the sword points
  straight on and the crossbow hangs lower, as the pack has them.
  Bedrock only (the pack is): in Java the row is hidden and tools are always flat, `gear.d3` kept for Bedrock (`hasD3` checks
  `packOn()`; the user's choice, 2026-12-03).
- The armor shimmer (2026-12-02, the pack's Armour Shimmer, `oreville_ans:nrfgyi`, which starts on): always drawn, on diamond, iron, gold and
  copper armor, but not on a piece that's enchanted (the glint instead, as the pack has it: the user's choices). The pack draws it with
  stencils: the armor writes 2 where it's drawn, a band plane writes 16 where no armor is, then the piece's parts again a little bigger in one
  unlit color, darker out of the band and lighter in it, only where no armor is drawn. So it's an outline round the armor's edges (and round
  what shows through it, the face in a helmet), with a glint sliding along it as the player turns. `shimmer()` in `import_player.py` (one rim
  model a piece: the dark and light are the same model; the band's height, slide and size from the attachable's pre_animation); a worn
  thing's `shimmer`; drawn by `shimmerOver` in `src/mobs.js` (layers flagged `rim` with a `band`; what's worn but not held and its trim are
  flagged `armor`, the stencil). It costs 3 renders a frame, about 9 ms at 1× headless. With the mace and shield the outer shoulder pad's rim
  goes with the cube (`unshelledRim`).
- Trims, dye and enchantment (2026-11-26) are a worn thing's `trim` (a `TRIMS` key) and `trimMat`, `dye` and `glint`, set in the rows under the stage
  (`renderLooks`) for the picked item; `wornLook` passes them to `playerLook` as `key+trim=<trim>.<palette>+dye=<color>+glint` (`wornParts`). A costume is just
  leather with that trim in Bedrock (`costumeOf`); it draws no trim or dye. In Java the same trim is drawn as a trim.
- Trims (`trims()` in `import_player.py`): the pack's grays on its big armor sheets, recolored as they're drawn (`trimTexture`) from the game's key palette
  (bedrock-samples' `trim_palette`, not in the pack) to the material's (`TRIM_COLORS`); `_darker` on armor of the trim's own material. The pack's palettes
  are at alpha 7 with an emissive material, so trims glow (`lit`); `copper_darker` isn't in the pack, so the game's is used, unlit. Each armor has its own
  trim model (`ttywjo`; leather's costumes-off one, `mocaaj`, as the other leaves the costumes' trims out). The pack's Shaper has nothing on the netherite
  chestplate. Templates' chances are from both editions' loot tables (they differ only for the vaults').
- The pack takes a mace in both hands even with a shield in the other (only the axe has a one-handed hold), so the shield's edge came out through the
  left shoulder pad. With both, the pad's outer 6-wide cube is left out (`unshelled` in `src/player.js`); the 5-wide one inside stays. The user didn't want the
  whole pad hidden, nor the stance changed.
- The empty main hand's outline is the pack's smithing table sword (`import_slot_sword`), in the empty armor slots' color: the pack has no empty hand
  slot, and the faded iron sword it had before looked wrong to the user.
- The shield's Banner row: None, or the Banners tab's banner, which it follows live (the user's choice over copying it once or saved designs). The worn
  thing has `banner: true`; `wornLook` adds `banner=<designKey>` in the edition picked, so it's drawn again when the design changes (`renderBanner` calls
  `renderGear` while it's on). `bannerShield` (`src/player.js`) makes its texture, `shieldIconOf` its icon (the plain icon's view, `shieldIcon(boxes)`),
  `wornIcon` puts it in the slots, picker and block title, and it's named as the game names it (`shieldName`). Its facts are in `lookFacts`.
- Enchant everything (every worn thing; Take every enchantment off once all are) is in the top row under the stage, beside Take everything off, as the
  user asked; shown with two or more on.
- Echo's hood (a 9-wide cube round its head) showed through every helmet's top, as the pack leaves it; under a helmet that cube is left out
  (`UNDER_HELMET`, `hooded` in `src/player.js`), as the user asked.
- Dyed leather: `dyedLeather` colors the raw sheet (`player_armor_leather_dye`) as `leather_texture` does undyed. The leather icons stay brown. How each edition
  dyes it (`DYE_HOW`) was checked on the wiki: Java in a crafting grid, Bedrock in a cauldron of dyed water; plain water washes it out.
- Textures the page makes as it draws (a trim in a material, dyed leather) go in `mobTextures` under names of their own (`madeTexture`). A trim's texels are
  at alpha 7 (lit), so `drawnModel` takes the faintest that shows (`least`), or it drops every cube.
- Saved sets from before trims: a costume's `trim` stays, and gets the usual trim material (`gear.trimMat`, the one picked last).
- The new icons (the 8 templates the costumes didn't have, the amethyst shard, the resin brick) are in `FILES` in `import_textures.py`; they were copied alone, not by
  running it whole.
- To look at the player up close: in a headless Chrome (as `capture.mjs` starts one), `playerLook(who, {slot: wornLook})`, then `lookBoxes` (with
  `moving: motionPose(look.motions, t)` for the stance) and `renderScene` at a big scale, saved as a PNG. After a change to the player, hash every
  `GEAR_WORN` thing alone on a few bodies on the new page and the committed one (with its `data/`: see "Loading and offline"): they should be the same.
- Enchanted: the page's own shimmer (`flags.glint`, the Mobs tab's) on everything of the item, not its trim. Its icons (stage slots, picker, block titles) are
  wrapped by `shimmer` in a span the shimmer fits exactly (`.icon-glint` in `src/gear.css`): a fixed 32px one was bigger than the slots' 30px icons and pushed them
  up, which the user saw; and a slot button's own `::after` is its name. The pack's own enchanted look (a colored outline and glint, its Enchantment Effect Colour
  setting) isn't drawn.
- The elytra (Java's ElytraModel) and the rod (Java's handheld_rod) aren't in the pack as models. Leather is baked in its undyed color; dyed, it's `dyedLeather`.
- The stage always frames the player the same (`PLAYER_FRAME`, a look's `framed`), whatever they wear.
- `renderScene` draws rows without glass, beams or doorways face by face (`plainRow`, `plainFace`), reading the texels itself where a box has `paint` (`modelBoxes`): 5 to 7
  times as fast as a ray for each pixel (an iron golem at 2×: 186 ms to 28), and the same to the pixel (670 looks, two views each, compared 2026-11-25). A change to
  `modelBoxes`' `color` must go in `paint` too, and the other way round.

## The Anvil and Enchanting Table tabs

The Equipment tab's Anvil plan and Enchanting Table table sections, each also as a tab of its own (2026-12-01; the user's choices, one question
at a time): both sections stay on Equipment too; each tab's stage is its item hovering, as the Potions tab's (`itemScene`); `#anvil` opens
the Anvil tab (it used to open Equipment's section), `#enchanting` the Enchanting Table tab, its nav button "Enchanting".

- `src/anvil-tab.js` (after `anvil-ui.js`) and `src/table-tab.js` (after `table-ui.js`), `src/anvil.html` and `src/enchanting.html`. Both load
  before `gear-ui.js`, so they use its helpers only at call time; `renderGear` draws both again (for the edition).
- `itemTab(pre, key, redraw)` is what they share: the item picker, the material row and the search, and the tab's own pick, saved under
  `anvil-tab-v1` and `enchanting-tab-v1` ({ item, the material picked last, the sub-tab: `plan` or `uses`, How it works }). Each tab picks its item on its own, not the Equipment tab's
  (`state.item`): the user had them synced at first and asked for that sync gone.
- An item has one anvil plan wherever it shows: `planOf(k)` is `state.picked` for the Equipment tab's item, else `gear.plans` (by edition,
  as `openGear` keeps them; a first one is a full set); `setPlan` replaces one. `planFor(root)` says what a copy of the section is about.
  `anvilSection(pre)` prefixes its ids (`gear-`, `anvil-`); `renderEnchants` and `renderPlan` fill every copy with its own (cached by its
  choices); the options (goal, anvil uses, Creative) are the same for all, and a change sets the other copy's controls too.
- The Enchanting Table tab shares `tbl` (`table-v1`: bookshelves, item or book, slot, level, wanted enchantments) with Equipment's section;
  `hearTable(root)` hears both panels, `redrawTable` draws both. It's worked out only while it shows (`tableStale`, drawn on hashchange).
  Its "Plan it on the anvil" puts the enchantment in that item's plan and opens the Anvil tab on it (`anvilTab.pick`, then `showView`
  before focusing: hashchange comes later). `drawingSlot` is `"enchanting"` there, for its ids.
- The stage: an enchanted item shimmers (`itemScene`'s `show(name, swirl, enchanted)`, `itemGlint`: the mobs' `glintOf` at twice the
  texels); the shield, which has no flat picture, hovers as its model (`SHIELD_HOVER`, `shieldBoxes(lit, up, glintAt)`); the Enchanting
  tab shows a book when that's in the table or the item can't go in.
- Checked 2026-12-01 against the committed page: 996 plans (every item, material and edition, six option sets; `planHtml(ctx)`) and
  15,936 table sections (every item, material, 0 to 15 bookshelves, item or book, slot, edition) identical; the tabs kept apart (picking
  in one leaves the others), a shared item's plan the same in both copies; no console errors, no sideways scroll at 390.
- Told the user and left: the section says "won't take a elytra" (as on Equipment).
- Its parts (redesign step 4, 2026-12-04), in `src/anvil.css`, the same on both tabs: the books as enchantment cards (`.ench`, their
  levels a `.seg` of `.mc-btn.sm`), the options as option rows on the card (the goal and uses dropdowns, "Game mode" a `.seg`:
  Survival, Creative; it was a checkbox), the cost as `keyNumbers` (levels in all, XP points, anvil jobs, the priciest job; "(the goal)"
  on the one optimized), the steps as step cards, the item as the game's tooltip with its anvil uses in a note under it (the game
  doesn't show them), no order fitting the warning box (`.anvil-warn`, `ANVIL_OVER`), no books `emptyState`. `ANVIL_RULES` and
  `ANVIL_OVER` are blocks for `prose()` (the user approved the rewrite). `node tools/design/anvil-plans.mjs <page> <out.json>` hashes
  every item's plan and list (choices and words apart, 7,968 keys, 10 s), `--diff a b` compares; `anvil-text.mjs` lists its text,
  `anvil-shots.mjs` takes seven views at 1400 and 390.
- Made compact (2026-12-11, review item 5, the user's picks from mockups side by side): each step is one row (`li.step.anvil-step`:
  number, slots, Left and Right side by side, the cost with its sum under it on the right; picked over two cards a row), a full
  diamond sword's plan 1,391 px tall at 1400 to 897; and a picked enchantment card is the card's raised gray with a purple outline
  (picked over a purple left edge), not filled purple. The cost chip now comes after Left and Right in the markup, so
  `anvil-plans.mjs`' hashes differ from an older page's in every plan; compared with each step's text put back in the old order, all
  7,968 were the same, and `anvil-text.mjs` gave the same file.
- The Enchanting Table table's parts (redesign step 4, 2026-12-04), in `src/table.css`, the same on both tabs: the bookshelves' stepper and the
  item or book (a `.seg` of name chips) as option rows on the card, the slots as fact cells you press (`button.fact.table-slot`), the
  level a slot shows a `.seg` of `.mc-btn.sm`, how many come as `keyNumbers`, the wanted enchantment and level as option rows with
  dropdowns (their selects `aria-labelledby` the row's label), an always-empty slot `emptyState`. On the Enchanting Table tab its head
  leaves out the edition note (the tab's head says it). Its text is blocks for `prose()`: `TABLE_FACTS` (`both()` where the editions
  differ; `tableRules` draws them with `gearText`) and "How do I get"'s rows (`gearFact`: Each try, By the hints, A book), the user's
  approval of lead and points (2026-12-04). `node tools/design/table-sections.mjs <page> <out.json>` hashes every section (every item,
  material, 0 to 15 bookshelves, item or book, slot, edition, and at 15 each level a slot shows: 24,568 keys, about 65 s; numbers
  sorted, apart from the words), `--diff a b [--words]` compares; `table-text.mjs` lists its text, `table-shots.mjs` takes nine
  views at 1400 and 390.

## Updating to a new version

Built 2026-12-02 (the user's choices, one question at a time: report, regenerate and check, not fact checks; run as a skill,
`/update-sources`, in `.claude/skills/`; downloads in `~/Personal/upstream/<java|bedrock|pack>/<version>`, beside `../textures`). The
tool is `tools/update/update.py` (its header lists the steps); `tools/update/sources.json` pins each source (Java `26.3`, Bedrock
`v1.26.60.5`, pack `1.1.68`, the wiki's pages by revision) and maps every upstream path, by glob, to what it feeds: `generators`
(trades, structure loot, dimension spawns: re-run and merged), `figures` (each `tools/structure-pieces.py` mode: re-run, shown,
pasted by hand), `scenes` (the 19 scene generators: re-run and put in `src/backdrop.js`), `facts` (hand-written tables, listed for a
look), `pack` and `wiki`. Each run writes to `tools/update/out/<source>-<old>-to-<new>/` (gitignored): `changes.json`, `report.md`,
`regen.md`, `diffs/`, `figures/`, and the two copies of the repo regen ran in.

- Diff the files, never the changelog. Mojang's notes don't say that 26.4 fixes the snowy shepherd's house jigsaw
  (`buidling_entrance`), but the file diff does, and the report points at `src/structure-data.js`' fact that it never generates. The
  report looks for text on the page or here that names a string gone from the whole new version (8 or more letters, in at most 5
  lines): a narrower test gave false hits (`packed_ice` left a tag, not the game).
- Raw diffs are mostly noise: 26.3 to 26.4-pre-1 changed 1,648 files, 1,495 of them templates where only `DataVersion` changed.
  `compare` drops that, JSON formatting and a picture's encoding; the language file is compared by key, and its new item, block,
  entity, biome and effect names are the report's "New names" (26.4-pre-1: Frostbite, Ice Caves, Freezing, Music Disc Flurry...).
- regen runs everything twice, on the pinned version and the new one, in copies of the repo, and compares the two, not the new one
  with the repo: re-running doesn't give the repo's files exactly (the importers on pack 1.1.68 give a slightly different
  `src/mob-models.js`: the soul campfire's own model, the bee's and ghast's lines; and re-encode four PNGs). `--apply` merges text files
  three ways (`git merge-file`: the repo, the pinned run, the new run), so hand edits stay; a picture is copied only if the repo's has
  the pinned run's pixels.
- The pack: its version is `full-pack/manifest.json` `header.version`; its changelog is in `texts/en_US.lang`
  (`howtoplay.orevilleANSChangelog.<version>.*`), shown in the report as hints. Its names are scrambled and change, so the test is the
  importers: `regen pack` runs every `import_*.py` (`import_textures.py`, `import_pots.py`, `import_additions.py` first; not
  `import_models.py`, `import_port.py` or `import_banner_patterns.py`) on both packs, about 7 minutes each, side by side. `../textures`'
  `blocks`, `items` and `entity` are copies of the pack's `subpacks/SP2/textures`; `skins` aren't in the pack.
- Figures run only with `regen --figures`: `--village 2000` alone ran over 45 minutes on one side. Generated data files are diffed
  value by value (`data_lines`: `TRADE_TABLES.java.jobs.weaponsmith[0][0].trades[2].uses = 3`; a multi-line table's bare keys
  quoted), not as their long lines. A list's rows are compared by place, so one row in shifts those after it.
- Tried on 26.4-pre-1 (2026-12-02, nothing applied): trades regenerate (a farmer trade 3 emeralds to 1, a weaponsmith trade 12 uses
  to 3, the wandering trader's Icicle and Ice Crystal). `tools/structure-loot.py` failed on Music Disc Flurry (no `.desc` line in
  the language file yet: now named by its `jukebox_song.minecraft.<song>` line) and `tools/dimension-spawns.py` on the new Ice Caves
  biome (no Bedrock biome: now left out of Bedrock's spawns, with a line printed; the page shows none). Fixed 2026-12-02; both, and
  `tools/trades.py`, take the versions in their files' headers from the data (`versions()` in structure-loot.py: Java's
  `version.json` id, bedrock-samples' `version.json` latest), and 26.3 still gives the committed files exactly. With the 26.4-pre-1
  tables the page builds and passes the check: the ancient city's chances shift (chiseled soulshale), the igloo gets Flurry, and
  frostbite and strays spawn in the frozen biomes. A pack with an apple texture and a cow cube changed by hand gave exactly those two
  changes, and the merge kept the repo's own lines.
- `lint` checks every glob matches a file in the pinned versions and that the pinned versions still give the generated files and all
  19 scene tables exactly (they did, 2026-12-02). Run it after changing `sources.json` or a generator.
- `check` builds the page and runs `tools/update/check.mjs`: every tab in both editions at 1400 and 390, then at 1400 every picker
  button and, in each, every section, kind, variant and container button (up to 400 clicks a tab and edition, so one big tab can't
  crowd out the rest; the list is counted again after each click, and a tab whose list goes when one is picked, the Structures tab,
  is loaded afresh, saved choices cleared, before the next): console errors, "undefined", "NaN", "null",
  sideways scroll, icons whose picture is the book. Tested by planting all three faults in a copy of the page (`--page`). After
  the sweep, on each tab and edition, it presses every option under the stage and loads the page again with them saved (`--saved`
  runs only that): a saved trimmed set once broke the Equipment tab at load (2026-12-04), which a sweep from nothing saved never saw. Then it
  recaptures the backgrounds whose templates changed and compares them with `tools/backdrops/out`.
- `import_banner_patterns.py` downloads at the pins too (`<java>-assets`, the Bedrock tag; before 2026-12-02 the branches `assets` and
  `main`): the same pixels.
- Not yet run for real: Bedrock (only `v1.26.60.5` is fetched; 1.26.70 was a preview on 2026-12-02) and a real new pack. The wiki's
  44 pages were pinned at their revisions of 2026-12-02 (`wiki --pin`).

## Loading and offline

Built 2026-12-11 (the user's picks: two stages, and a service worker with a web manifest). Before, `index.html` was one 13.4 MB file
(3.1 MB gzipped) that drew all twelve tabs at load: 1.2 s from disk, of which parsing the script was only 0.2 s. Now 0.5 s from disk, and
1.2 MB gzipped before the first view.

- `build.py` writes `index.html` (the code, the block art, the player, every table a tab needs for its text) and two side files,
  `data/models.js` (MOB_MODELS' mobs and props, MOB_MOTIONS, MOB_ACTS, PROP_ACTS: `SIDE_TABLES`, 0.97 MB gzipped) and `data/skins.js`
  (MOB_SKINS but the player's and the particles', 0.93 MB), loaded after the page by `<script async src="data/<name>.js?v=<hash>">`.
  Script tags work from file:// (no fetch), so opening `index.html` from disk still works, with `data/` beside it. `src/mob-models.js`
  stays as `import_models.py` writes it; `split_models` cuts it. A new big table only a mob or prop needs: add it to `SIDE_TABLES`.
- `src/load.js` (first): `sideReady`, `sideDone`, `sideLoaded(name)` (each side file's last line). What draws a mob or prop waits for
  them: `lookBoxes` (when a layer's model isn't in yet), mobScene's `show` (but for `player:` looks) and `mobTexture` (a name not in yet).
  The player's models and skins are in the page, so the Equipment tab draws at once. MOB_LOOKS, PROP_LOOKS, MOB_MOODS, MOB_SIZES,
  MOB_CLIMATES and MOB_ARMOR stay in the page: the Mobs tab's rows read them as they're drawn.
- A tab is drawn when first opened (`tabOpen(view, render)` in `src/tabs.js`, the first line of each tab's render: until then it keeps
  the render and draws nothing). A new tab's render starts with it too. The Enchanting Table tab had its own (`tableStale`), kept.
  The Anvil and Enchanting Table tabs are drawn from `renderGear`, which draws them even while Equipment waits to be opened (a page
  opened at `#anvil` or `#enchanting` was blank until 2026-12-11).
- The load event waits for the side files, so the tools, which wait for `readyState` "complete", see a whole page.
- Offline: `build.py` writes `sw.js` (the build's stamp, its files, the fonts' stylesheet), `manifest.webmanifest` and the app icons
  `icon-192.png` and `icon-512.png` (`home_icon`). `src/load.js` registers the worker and adds the manifest link only on the web: not
  from file:// (Chrome can't read a manifest there and says so) and not on localhost, `.localhost` or `.test` (a worker there would show
  the last build after every rebuild). The worker caches the build's files fresh from the server (`cache: "reload"`), and the Google
  fonts; serves them cache first (the page for the folder, `index.html` and any `#tab`); a new build is a new `sw.js`, which the browser
  fetches on a visit, so the visit after uses it (checked: online, offline, and a new build two visits later, 2026-12-11).
- Link previews (2026-12-12, review item 10): `head` in `build.py` has the description, a canonical link, Open Graph tags and
  `twitter:card` `summary_large_image`, all with absolute URLs on the Pages site (`https://4iaita.github.io/emerald-ledger/`). Its
  picture, `social.png` (1200×630, committed), is drawn by `social_card` as `home_icon` draws the app icons: the logo, the name and
  "A Minecraft companion for Java and Bedrock" in a pixel font of its own (`SOCIAL_FONT`: Pixelify Sans isn't on a whole-pixel grid,
  so its letters can't be read off as pixels; a new letter needs a glyph there), and six items (`SOCIAL_ITEMS`), on deepslate. The
  user's picks: that picture (over a Mobs tab screenshot and a strip of backgrounds), and the description by what it covers. It's
  not in `sw.js`: an offline page never shows it.
- To test the worker: serve the repo on `http://sw-test.invalid:<port>/emerald-ledger/` and start Chrome with
  `--unsafely-treat-insecure-origin-as-secure=<that origin>` and `--host-resolver-rules="MAP sw-test.invalid 127.0.0.1"`.
- An old page for comparing is `index.html` with its `data/`: `mkdir <dir> && git archive HEAD index.html data | tar -x -C <dir>`
  (before 2026-12-11, `index.html` alone).
- `tools/backdrops/out` was captured before the redesign: today's page gives 499-wide pictures there (the committed page too), so
  compare a capture with one from the committed page, not with `out`. `shoot.mjs` gives a few pixels' difference run to run on the
  same page (the Banners and Mobs pickers at 1400 in Bedrock): shoot the old page twice to tell.
- To profile a load: a Chrome trace (`Tracing.start`, categories `devtools.timeline,v8,disabled-by-default-v8.compile`), summing the
  main thread's events by name, and a CPU profile (`Profiler.start`) by function: compile, run, then the animation frames after.

## Finding what's unused

The cleanup of 2026-11-24 removed 43 textures from `art/` and some dead code. To check again: searching for a name isn't proof,
since many are built at run time (`egg_${k}`, `coral_${a}`, the bee's `${model}_pollen`: `new_bee_qween_pollen` was
called unused once, and is the Qween bee's nectar). Make a copy of `index.html` with `ART`, `SKINS` and `MOB_SKINS`
wrapped in a Proxy that records reads (serve it from `tools/backdrops/out`, and delete it after), then draw every background
and icon, every villager and every mob section; for mob textures and models, walk the evaluated data tables instead. Unused
JS names: TypeScript's `noUnusedLocals` over the scripts in `build.py`'s order. Compare every background and icon with the
committed page afterwards. When removing a texture, take it out of `FILES` in `import_textures.py` too.

Step 7 of the redesign (2026-12-10) did it again, a little differently: the Proxy copy (`ART`, `EFFECT_ART`, `ART_FRAMES`, `SKINS`,
`MOB_SKINS`, `BANNER_ART`, `POT_ART` and `ICONS`, each read posted to a small local server) was driven by the existing tools, not by
hand: every backdrop (`capture.mjs`), every tab's screenshots (`shoot.mjs`), every `tools/design/*-sections.mjs` and `*-text.mjs`,
`tools/update/check.mjs`'s sweep, and a walk of every mob, its options under the stage and its name tags in both editions. `ICONS`
specs read their textures at load (`artReady` in `src/icons5.js`), so an unused icon keeps its texture "read": take the icon out first,
then look for its textures by name. What it left on purpose: textures that move (`fire`, `soul_fire`, `kelp*`, `leaf_orange`: the
captures run with reduced motion), a reef's coral colors no reef uses yet (its legend offers all four), and icons built from a list
(`bn:banner:<dye>`, `tmat:<material>`, `biome:<kind>`, the plain item templates). CSS: a selector that never matched in that sweep isn't
dead (dropdowns open, search hits, a biome's stage); check its class in the scripts first.

## Armor Stands, section by section

The user reviewed the tab's sections one at a time (`PROP_GROUPS` in `src/prop-data.js`, more in `prop-data-more.js`). Done:
Plushies, Rugs and Canopies (the carpets, once "Couches"), Presents, Christmas, Halloween, Around the house, Outdoors and Tents (all 2026-11-24): every section; then the Stockings (in Christmas), a checkup of the whole pack, and
every open offer, one by one: nothing is left open. What the user chose to leave is noted below, so don't offer it again. For a new prop or section: every texture must be one from `../textures`, animations and light glow
are added where the pack has them, variants get buttons, and the held item's icon goes in the line under the stage. Show the
result, wait for approval, then update README and this file, commit and push to main. They prefer one question at a time, with a short description and the
options, and ask what something is before deciding: answer from the pack's files and show a side by side picture where it's about looks.

How to do a section (as `import_outdoors.py`, `import_house.py`, `import_christmas.py` and `import_halloween.py`, the fullest, `import_plushies.py`, `import_presents.py` and, for simpler ones, `import_couches.py`, `import_tents.py` and `import_stockings.py` do):

1. Look the props up in the pack, not in the page: `import_additions.read_props()` (the attachables that check §§),
   `im.look(d, rcs, mats, anims, "§§", held=True)` for the layers, `im.scripted(d, "§§", True)` to see which of
   `scripts.animate` are on, and the pack's `animation_controllers` for what those play. The old pack's names are all gone.
2. Old props draw the old pack's sheet (`art/mobs/prop_black_bundle.png`, not in the textures folder). The new pack has most
   props on one sheet, `textures/oreville/ans/dpg`, already in as `new_prop_bamboo`. Compare models and UVs too: many moved. When the
   last prop has left an old texture, delete it.
3. Read the pre_animation line with `v.jxykui`: `Math.mod(v.rczxgr, n)` means n versions, one for each of the stand's poses
   (`rczxgr` is the pose), picked from the render controller's arrays. They go in `PROP_LOOKS`' `variants` (each what differs:
   `layers`, `pose`) and their names in `PROP_VARIANTS`. The keys are scrambled; name them by looking at them. (Bone names aren't: see below.)
   `v.pihgwp` is the stand being hit or its pose changing.
4. A prop's `anim` names its kind in `PROP_ACTS`: `spawn` (played when it's picked), `acts` (now and then) and `turns` (how it
   changes into each variant, else it plays its first act). `spawn` in the pack can be a plain animation with keyframes, not a
   controller's. Bake with `im.baked_act`. Conditional on-the-stand poses (`PROP_LOOKS`' `pose`) must not be baked in twice.
5. Glow: materials that come down to `entity_emissive*` give a layer `lit`. The stage stays by day (the user had the night stage
   removed) and the glowing texels light what's round them (`bloomOf` in `src/mobs.js`), for props with an `anim` so far.
   Check the sheet's MER (`dpi`, green channel) for texels that glow.
6. Item icons: `PROP_ICONS` in `src/prop-data.js`, one entry per item, shown only for the items listed there. Check each one against the folder
   pixel by pixel, and copy a missing one through `import_textures.py` (`FILES`). An item that isn't drawn as a block in the game
   (carpet) needs its own drawing: `ART_TRADES` draws carpets as whole wool blocks.
7. Draw every prop large (`propPicture`) and check its description against what it really is: two plushies were described wrong,
   and the carpets weren't couches at all. The pack names every prop itself, with what it does: `texts/en_US.lang`, the lines with
   `orevilleANSFeatures.prop` (from about 769: what's 45 degrees, cycling, interactive, static). Go by it (the Lime Wool
   plushie is Rana there).
   Draw frames of its animations, and check phone width and the console.

More facts the first two sections found:

- The pack's hint 6 there: some props have another look when the stand is placed diagonally (the candy canes). "Interactive" ones
  play when punched or used, so that's an act (`PROP_ACTS`), not a variant.
- Names under `sound_effects` in an attachable or animation are sounds: the page has none. Particles are `particle_effects` (`src/particles.js`).
- An animation that only shows or hides bones by scaling them from or to nothing: hide them by name (a layer's rules, and an act's
  `show` parts) rather than baking the scale, which would grow over a frame. See `import_couches.py`.
- A variant can have an `anim` of its own (None for none), and `ownFit` to be framed at its own size. A kind without acts or turns plays its
  `spawn` when its variant is picked. A prop lower than `PROP_FLAT` lies flat: no shadow, its slot picture drawn from higher up.
- Order the variants as the user wants, not as the pack does: the carpets start with the rug, the pack's second.
- `boxModel`'s `shift` raises an icon (positive is up). The Trades tab still draws carpets as whole wool blocks; changing
  that was offered, and the user chose to leave it.

What Presents found:

- Bone names are words in a shifted alphabet: read each character as base 36 and take 2 off to get the letter (`lgq` is toy,
  `3gp` box, `4g2d` coal, `gh2im6` opaque): `''.join(chr(97 + int(c, 36) - 2) ...)`. Plain words in them (head, body, hat) are
  left as they are. Geometry, texture, material and animation keys aren't decodable.
- A material with no emissive and no alpha test (`oreville_sxepuo`, `oreville_ytdhnl`) ignores alpha: clear texels are drawn,
  mostly black. `im.look` doesn't say so for props; give the layer `opaqueBones` (the sack's inside).
- `lit` is for the whole layer, so check each bone's texels: glowing ones are alpha 1 and lit in the MER. A whole face at alpha
  192 with nothing in the MER (orange's box) is left unlit, or all of it blooms. Texels lit in the MER but alpha 255 with a plain
  material (the creaking toy's eyes, the coins) only glow with Vibrant Visuals: offered twice, and the user chose to leave them.
- A hidden bone's children aren't hidden with it: rules go by name, so list every bone under it. `["*", true]` as an act's
  `show` shows everything again.
- One act can be shared by props whose animation is the same, with all their bones in it: bones a model lacks are ignored.
- An act that goes up out of the prop: the kind's `reach` (in `PROP_ACTS`) is the height the stage is framed to.

What Christmas found:

- A §§ stand scales its waist to nothing (`xyblkf`), so anything bound to its hand never shows: `im.look`'s last layer is the prop,
  and layers before it (a plain snowball, a plain shovel) are dropped.
- A kind's idle goes in its `loops` (`PROP_ACTS`; `keep`, one that goes on under its acts). What's still in a loop, and an entrance's
  last frame, go in the look's `pose`, and everything else is baked as what it adds to that (`entrance`, `beyond` in
  `import_christmas.py`): so nothing is posed twice. A long entrance is stored in `held` parts, each bone for just the seconds it moves in.
- `blend_weight` isn't baked by `im`: multiply it in yourself (`Prop.at`'s weight; Molang's ease_out_expo isn't in `molang.py`). An
  `anim_time_update` of delta_time * 0.25 is a quarter of the speed. Check how many of the model's bones an animation has: the
  tree's wiggle has none.
- `v.vipnxs` and `v.cdntav` (the side the stand is hit from) have to be given values, or the swing bakes as nothing (`HIT`).
- See-through materials (`oreville_kipfdc`, `entity_alphablend`): `glassBones`, blended by their alpha. Without `DisableCulling`
  ("onesided" in the bone's name): `culledBones`. Drawn without them a globe's far walls hid what's inside.
- `litBones` on a prop blooms too. Use it rather than `lit` where other texels of the layer are faint but not lit (a bee's wings).
- q.body_y_rotation in a controller's arrays picks a look by how the stand is placed: a variant, with its own line in `PROP_SWITCH`.
  A `time_of_day` part (the gingerbread windows) shows its lit state, and the description says when it's lit.
- The pack's list can be wrong: it swaps the two piñatas (warped fungus on a stick is the strider). Go by the model.
- Item icons: the pack's `subpacks/SP2/blocks.json` gives some blocks an inventory texture (`carried_textures`, in
  `textures/blocks/carried`). Leaves (`LEAVES`) and a layer of snow have drawings of their own.
- `renderScene` is slow on props that fill the stage: while they move they're drawn at 1× (`coarse`), at rest always sharp. Time
  them warm, in a real Chrome at scale 2 (the globes run at 20 frames a second).
- After touching the renderer, hash every prop picture and a frame of every mob on the new page and the committed one, and compare.
- Props are landed, even what the pack hangs off the ground (the piñatas, the wreath, the stockings): the user chose to keep it so.

What Halloween found:

- Read the materials off the render controller the prop uses (the one on with `v.eclqlw`), not the attachable's list: half of that list
  belongs to the plain item (the portrait's see-through ones, bone meal's that ignores alpha).
- What the game only does at night (the scarecrow awake, the tombstone's zombie): the user was offered Day / Night buttons and chose
  acts, with the night in the description. Ask again for another one.
- Glow panels (bones `8dgo*`, material nbbfor): a model and layer of their own (`panels_apart` in `import_halloween.py`, flags `glow`,
  `soft` and `eyes` or `halo`), so that an act's `show` can't bring them up as solid planes. `v.habcyx` in their scale is 1 from the
  front: give the cube that size. A prop with panels doesn't bloom as well (both at once washed the vampire's face white). A prop's
  parts in front of a panel hide it (`depth`), which a mob's don't.
- `relative_to` rotation: entity (the zombie's head, the candle in the jack o'lantern): `level()` works it out with matrices; taking
  the parents' angles off one by one is only right for small turns. The head's angles must be kept near the last frame's.
- A look's `gaze` (bone, how far for each degree round and above) follows the stage's camera, an act's `faces` turns a bone to it.
- `buried` (a layer): only what's over the ground shows (the zombie). A kind's `low`: how far under its feet an act reaches, so it isn't
  cut off by the stage's edge (the portrait's arms, the coffin's door). Measure it, don't guess: project the corners at every moment.
- `bloomOf` is brighter or fainter as small lit texels move by a pixel (it works in 16-pixel cells).
  Moving eyes would pulse; give them panels, or fix it first.
- Particles: `PARTICLES` in `src/particles.js`, written by hand from the pack's particles folder (each says which). A look's `emits` go on,
  an act's `puffs` burst; the player draws over the cached scene where only they move. Textures in `STAGE_PARTICLES`
  (`import_models.py`). A particle with a locator the model lacks comes from the stand's feet. `Math.random` in a size or an acceleration
  is taken again every frame. Follow the attachable's `particle_effects` (a name it lacks plays nothing: the Christmas tree's).
  A look's `reach` makes room for what rises (the chimney's smoke, which made it smaller).
- The jack-in-the-box is framed for the creeper at full stretch (`reach`), so it's small when shut: the user chose to leave it, and the chimney as small as it is for its smoke.

What Around the house found:

- The list in the user's prompt (from the last section's survey) can be wrong too: check each claim. The cobweb, copper bulb and copper
  lantern are the sports nets, the scoreboard and the spotlight; the globe and the lava lamp do move; the banner's layers weren't the Stockings.
- A banner alone shows nothing: its plain model is bound to the stand's shrunken hand. With leather boots of one of the 16 dyes it's a
  flag, four poses in 16 designs. That second choice is a row of its own, `PROP_ROWS` (`src/prop-data.js`): `PROP_LOOKS`' variants hold a
  look for each of the first kind's poses, then the second's, and so on. With anything else in the hand the boots are the Stockings.
- A pose can be read without `v.jxykui` (`v.rczxgr==n` in a pre_animation line: the scoreboard's digits, by part_visibility).
- What changes on its own by a timer in a render controller (arrays picked by life_time, part_visibility by time_stamp) goes in a look's
  `cycles`: [seconds each, bones shown one at a time]. Each moment is drawn once and kept (`drawn` in `src/mobs.js`), so it stays sharp.
  Several geometries become one model, a bone for each (`fire_model`).
- `beam` (a layer's flag): light added over what's behind it, fading along its cubes' v, going through its colors; not in the bounds. A
  negative cube (`turned_out`) is inside out: a bone of its own in `insideBones`, or its far walls are drawn in front (the fireplace was
  a flat orange sheet, the lava lamp a solid block).
- `sunk` (a look) with `buried` (its layer): how far into the ground it stands. `low` and `flat` can be a look's too. Check every prop's lowest
  point (`boxesBounds` on `lookBoxes`): landing it lifts what the pack sinks.
- A layer left unlit drops its texels under alpha 128, so a glowing one (alpha 1) becomes a hole: the skull's pupils. Scan for texels of
  alpha 1 to 127 on bones that aren't lit, glass or opaque, and give those bones `litBones`.
- A panel the pack doesn't turn to the camera (no animation on its bone) is `flat`, as well as `eyes`. A panel that's a cube round something
  (the soul lantern's) is held out past that thing's corners, or its frame hides the light.
- A flame is one particle that stays (`flame`, `candles`): starting a new one every time round left a frame without it, which the user saw.
  Check that nothing that goes round leaves a gap: count its pixels frame by frame. A particle's x is the other way round from the model's.
- im.look's `pose` is everything the name turns on, loops and entrances too: don't take it as the rest pose.
- BSD sed has no \b (use perl), and all the scripts share one scope: a new top-level name can clash (`CANDLE`). Check the whole page loads.
- The importers rewrite `particle_z.png`, `prop_lava_bucket.png`, `prop_carrot.png` and `prop_water_bucket.png` with the same pixels: `git checkout` them before committing.
- The user had the strider piñata moved from Christmas to Around the house, beside the llama (its importer is still `import_christmas.py`). The
  White Candle (the pack's "Festive candle") went to Christmas (its importer is still `import_house.py`).
- The fireplace jumps partly off the stage as it lands: framing it for that would make it a quarter smaller, and the user chose to leave it.

What Outdoors found:

- A prop can be the stand's own: the glow item frame's doorway is on `minecraft:armor_stand` (`v.wrnkzf`), the item adds only its frame and chairs.
  Where a prop makes no sense, look for its bones' words ("backrooms") and materials (`gbgjhb`, a stencil) in the entities too.
- A room behind a doorway: its layers are `room` (with `wrap`, a texture that goes on, and `bare`, unshaded), the doorway's `portal`. They're drawn in
  perspective (`doorwayRoom` in `src/villager.js`), whatever the stage's own camera. It opens by how near the camera is; here as an entrance and
  acts. "Shut" is a slit 1/32 wide in the pack. 33 ms a frame at 1×, so it's drawn coarse while it moves.
- The fishing rod isn't a prop (bound to the shrunken hand, and the scripts' animations have none of its bones): taken out. The copper torch's fire
  (`wnhqgm`) ends at once, as its expiry only knows the soul torch: the user asked, and it stays without one. The soul campfire is the campfire,
  orange fire and all: merged into one prop with both `icons` (`PROP_GROUPS`), and the importer checks they're still the same.
- A particle's `emitter_lifetime_expression` can name the item: read it before adding the particle. And its uv can be an empty corner (`vzoaiu`).
- Array indexes wrap (the windmill's two models for eight poses). Two of a prop's poses can be the same (the sticks': left out).
- A model picked by `anim_time` may only differ in how its texels glow (the brown mushroom's flash): compare the uvs' alpha, not the shapes.
- `evenBloom` (a look): the halo as strong as each texel glows, blurred finely, the same wherever it falls. The old one (`bloomOf` without it) is blotchy
  for small spots, and full strength for half lit ones. Use it for new props. The approved ones look nearly the same from one side, but the old one is off centre and changes as the prop turns:
  compare from several sides. The props with small lights were moved to it (eyes, toys, windows: 14). Kept on the old one, on purpose: the
  spider, squid and warden plushies, the fireplace, the scoreboard, the spotlight and the jack o'lantern (its light spreads better).
- `picks` (a look): bones one of which shows, picked at random as it's shown (what the enderman balloon holds). `sunk` can be negative: how far over
  the ground something that turns must be for its corners to clear it. A particle's `add` is light, `buried` is hidden by the ground.
- Particles that only come at night (the fireflies) or in water (the water wheel's splashes): the first are shown, with the night in the description;
  the second only described.
- An item's `yaw` (`src/prop-data.js`) is how its prop is turned to start with: the doorway faces the reader, so its room shows.

What Tents found:

- A survey's bounds that leave out the cubes' own rotation are wrong: measure the turned corners (`corners` in `import_tents.py`) or `boxesBounds`.
  A slanted pole's foot under the ground makes landing lift the whole prop: `sunk` and `buried`. Check a prop's near corner all the way round on
  the stage, on one that fills it: a look's `low` (its corner's radius times sin of `STAGE_PITCH`) keeps it from being cut off.
- What an item looks like where the pack doesn't say is the game's: Mojang/bedrock-samples on GitHub has `blocks.json`, `terrain_texture.json` and the
  names for each version (wool stairs are drawn in plain wool; the pack's patterned wool is the slabs'). Stairs' icon: the tall half at the back left.

What the checkup of the whole pack and the Stockings found (2026-11-24):

- Every prop in the pack is on the page. Not there, as they aren't props: the empty §§ stand's own pedestal with a floating icon (`djnwuq`, `smsggo`), and
  the `§§§§` / Item stand (`v.jvsiul`), which shows the plain item on it. `Prop` and `prop` are the same as §§, and a sulfur cube named §§ holding a block shows its
  prop too. Sulfur spike's `parent_setup` says it has a prop (`v.hfipcv`), but it has none.
- Comparing `im.look` with and without the name misses what also goes by something else (the boots' color): trace `v.eclqlw` through every script instead.
- Stockings: leather boots worn, by their exact color (16 dyes, eight mixes), not by pose. `PROP_ROWS` without `PROP_VARIANTS`: only colors to pick (`is`, the
  design's name); `worn` on an item says "wearing". Where all of a design is white and glows (the Vibe Cat), the halo hides it: it's drawn without.
- A hook or outline that's inside out: `turned_out`, and `culledBones` for the plain cubes whose material shows one side only.

Anything the pack triggers by the stand's pose is a variant with a button, never something that plays by itself (the user
asked why the reversible squid and ghast weren't). Picking another prop puts its turn and variant back to the start, as the Mobs tab does.

How to name the stand (§§ or Prop, as chips, then the item in its hand) is the first two rows of Good to know's "How props work"
(`PROP_RULES`): the intro paragraph that held it went with every tab's (2026-12-03, the redesign's decision 6).

Its parts and text (redesign step 4, 2026-12-10, the last tab's): under the stage `p.prop-held` (the §§ name plate, "holding" or
"wearing", the item as an item chip with its prop's own icon `held:<k>`, `heldChip`; the campfire's two items two chips) and
`div.prop-what`, the description as a block for `prose()`; the variant and row choices `.seg`s (no `try-bar`/`try-tags`/`mob-result`
left in `prop.html`). A prop's `what` is a string, or `{ lead, points }` at 25 words or more (the glow frame, the powder snow globe, the
balloons): labels and the search read it through `propPlain`, a search hit its lead (`propFirst`). `PROP_RULES` and `STAND_RULES` are
blocks with item chips; `⟦§§⟧` in them is a name plate (`propRule`). Good to know is drawn again at load (`renderStandFacts`), as the
chips' pictures come from `src/structure-data.js`, which loads later. Smooth stone slab and minecart have no chip picture (plain words).
The user approved the line and lead and points. `node tools/design/prop-sections.mjs <page> <out.json>` hashes every view (every prop,
variant and row kind in `prop-views.mjs`, the picker with its pictures drawn, Good to know, 15 searches, that picking another prop
resets its variant and row, and that Java hides the tab: 1,331 keys, 15 s), `--diff a b [--words] [--which]` compares; `prop-text.mjs`
lists its text.

## Source files and importing from the pack

Moved here from the README (2026-12-12, review item 11), word for word, when the README was cut down to what a visitor needs. The README's
Credits paragraph (where the textures come from) stays there.

### Source files

The source lives in `src/`:

- `solver.js`: enchantment data and the anvil merge-order search
- `brew-data.js`: potion recipes and durations
- `potion-data.js`: what each potion and effect does, and where potions and ingredients are found
- `table-data.js`: the enchanting table's maths, done exactly: the slots' levels, the enchanting level, and which enchantments come and how many, from Java's enchantment data; and how the table works, in both editions
- `table-book.js`: what the table gives a book at each enchanting level (written by `tools/table-book.js`: run `node tools/table-book.js` after changing `table-data.js`'s numbers, as working it out takes seconds)
- `gear-data.js`: the materials, what each item is for, recipes, repairs, where equipment is found, the armor trims and their templates, and what each enchantment does
- `banner-data.js`: the banner patterns (both editions' names), the banner pattern items and where they're found, and what banners do, on shields too
- `banner-art.js`: the banner being designed and its pictures, as a banner and on a shield (the Equipment tab's shield wears it too)
- `firework-data.js`: the firework colors, shapes (both editions' names), the tooltips' words, the crafting limits, heights and damage, and what rockets do
- `beacon-data.js`: the beacon's pyramid sizes, base blocks, ranges and durations by edition, its powers and payment items, the glass that colors its beam and how the colors mix, and what beacons do
- `pot-data.js`: the decorated pot's sides and which crafting slot is which, every pottery sherd and where it's found (with its chance), what a trial chamber's pots hold, and what pots do
- `item-stage.js`: the Potions, Anvil and Enchanting Table tabs' stage: an item hovering in 3D, with its effect's swirls or shimmering when enchanted
- `player.js`: the Equipment tab's player: who it is, what's worn and held on their body, and how they stand
- `player-models.js`: the player's bodies, skins and stances, and what each thing looks like worn or held (written by `import_player.py`, see below)
- `trade-tables.js`: every trade, barter and gift in both editions (written by `tools/trades.py` from Java 26.3's and Bedrock 1.26.60's files; its header says how)
- `trade-data.js`: the villager jobs (names, job sites, tips), the kinds an item can come in (dyed leather, tipped arrows, stew effects) and the enchantments villager gear can carry
- `trade-rows.js`: how a trade is drawn, shared by the Trades and Mobs tabs and the Equipment tab's Sold by
- `icons.js` … `icons4.js`: original 16×16 pixel-art icons, drawn from text templates (used where the texture pack has no match)
- `art.js`, `icons5.js`: texture pack icons and which item uses which texture, including job site blocks and village biomes
- `villager.js`: the villager scene: the pack's villager model and skins for each biome and profession, beside its job site block as a 3D block model, turned together by dragging
- `backdrop-motion.js`: what moves in the backdrops, drawn on a layer over them (the air bubbles rising in the underwater scenes, the gas bubbles of the sulfur pools, the nether's lava and fires and the deep dark's sculk, candle and lanterns, the clouds, the cave's glinting ores, lantern and dripping water, the mineshaft's torches and drips, the mansion's torches, from the pack's animated textures in `art/frames/`, a light snowfall in the snowy scenes, grains of sand hanging in the desert's and the badlands' air, mist among the taiga's far trees, snow blowing off the peaks, spores rising off the mycelium, wheat swaying in the village, flames and sparks about the trial chamber's spawners and vaults, the stronghold's lava and spawner, the dragon island's end crystals, the end city's rods, stars twinkling at night, and leaves falling from the trees)
- `backdrop.js`: each biome's countryside behind the villager scene (hills, trees, a village building and plants), and the forest, cave, nether, End, dragon's island, underwater, lush cave and flooded cave scenes behind the mobs, and the wolf variants' wild biomes (snowy taiga, grove, old growth pine and spruce taigas, sparse jungle, savanna plateau, wooded badlands), the goat's jagged peaks, the warm frog's mangrove swamp, the tadpole's swamp water (under lily pads, over mud and seagrass), the vex's woodland mansion hall (dark oak walls and pillars, windows onto the forest, bookshelves, lit by torches), the breeze's trial chamber (tuff walls and pillars, copper bulbs, grates, trial spawners and vaults), the silverfish's stronghold portal room (stone bricks, iron doors and bars, bookshelves, the portal's frames and its spawner), the warden's deep dark (an ancient city's deepslate brick pillars and its portal's reinforced deepslate frame, overgrown with sculk, sculk sensors and shriekers, lit by soul lanterns), and nights: the plains' for the phantom, the zombie and skeleton horses and the zombie villager (darkened under stars and the moon, the house's windows lit), the pale garden's for the creaking, the swamp's for the bogged and the witch, the desert's for the husk, the parched and the camel husk, the snowy village's for the stray (and any Snowy name on these), and the ocean's for the drowned and the zombie nautilus (dim moonlight from a dark surface), built from block textures
- `mob-models.js`: the pack's mob and prop models and how each mob looks with each name (written by `import_models.py`, see below)
- `mobs.js`: draws those models with the villager scene's renderer, plays their animations, and the stage the Mobs and Armor Stands tabs show them on
- `particles.js`: the pack's particles on the armor stand props' stage
- `mob-data.js`: the mobs and bosses: their groups (the End's mobs have their own), names and stages, which have babies and which come in variants
- `tag-data.js`: name tags: what each name does, by mob
- `prop-data.js`, `prop-data-more.js`: the armor stand props: the decoration each item becomes, the items' own icons, the names of the props' variants (and of the flag's and the stockings' boots) and how to switch between them
- `structure-data.js`: the structures: their dimensions, kinds, backgrounds, containers, mobs and where they generate, with the facts
- `structure-loot.js`: every structure loot table's rows in both editions (written by `tools/structure-loot.py`)
- `dimension-spawns.js`: each biome's spawns in both editions (written by `tools/dimension-spawns.py`)
- `ui.js`: what the tabs share
- `gear-ui.js` with `anvil-ui.js` (its Anvil plan section) and `table-ui.js` (its Enchanting table section), `anvil-tab.js` and `table-tab.js` (those sections as tabs of their own), `potion-ui.js`, `banner-ui.js`, `firework-ui.js`, `pot-ui.js`, `beacon-ui.js`, `trade-ui.js`, `mob-ui.js`, `structure-ui.js`, `prop-ui.js`: the twelve tools
- `tabs.js`: the tool tabs
- `body.html`, `gear.html`, `anvil.html`, `enchanting.html`, `potion.html`, `banner.html`, `firework.html`, `pot.html`, `beacon.html`, `trade.html`, `mob.html`, `structure.html`, `prop.html` and the matching `.css` files: the page

After editing, rebuild the page and the site icons:

```bash
python3 build.py
```

### Importing from the pack

To pick up changes to the pack, copy its textures into `art/` and rebuild:

```bash
python3 import_textures.py ../textures
python3 build.py
```

The name map from pack files to icons is in `import_textures.py`. It imports every texture anew, and a few of the pack's have changed since they were copied, so check `git diff` on `art/` afterwards.

The decorated pot's textures (its base, its plain side and the 23 pottery patterns, at their own sizes) go into `art/pots/` by themselves:

```bash
python3 import_pots.py ../textures
```

The Mobs tab's mobs and the Armor Stands tab's props come from the Actions & Stuff pack itself (`.mcpack`), which keeps its entities, render controllers, models and animations in packed `__brarchive` files under scrambled names. `import_models.py` reads them and runs the pack's own entity scripts and render controllers (with `molang.py`, a small Molang interpreter) once with no name and once for each name the pack checks (mobs that react to no name are listed in `NAMELESS_MOBS`; the tadpole isn't in the pack, so its small model and its swim are written out there, and `import_tadpole.py` puts them on the page by themselves), to find which model, textures and parts each look uses. It writes `src/mob-models.js` and copies the textures from `../textures` into `art/mobs/`, along with the particles it draws (`STAGE_PARTICLES`: a sleeping wolf's Zs). With an unpacked pack it also takes textures from the pack's own folders. After updating the pack, run it again with the pack's path (the `.mcpack`, or the folder it was unpacked into), then rebuild:

```bash
python3 import_models.py path/to/actions_and_stuff.mcpack ../textures
python3 build.py
```

The pack's update renamed all its keys. `import_additions.py` adds what the update brought, and `import_panda.py`, `import_mooshroom.py`, `import_bat.py`, `import_cat.py`, `import_armadillo.py`, `import_bee.py`, `import_camel.py`, `import_chicken.py`, `import_cow.py`, `import_ocelot.py`, `import_axolotl.py`, `import_pig.py`, `import_spider.py`, `import_cave_spider.py`, `import_sheep.py`, `import_goat.py`, `import_sniffer.py`, `import_horse.py`, `import_donkey.py`, `import_mule.py`, `import_skeleton_horse.py`, `import_zombie_horse.py`, `import_llama.py`, `import_trader_llama.py`, `import_fox.py`, `import_rabbit.py`, `import_polar_bear.py`, `import_frog.py`, `import_parrot.py`, `import_turtle.py`, `import_dolphin.py`, `import_wolf.py`, `import_cod.py`, `import_salmon.py`, `import_pufferfish.py`, `import_tropicalfish.py`, `import_squid.py`, `import_glow_squid.py`, `import_nautilus.py`, `import_zombie_nautilus.py`, `import_guardian.py`, `import_elder_guardian.py`, `import_iron_golem.py`, `import_snow_golem.py`, `import_copper_golem.py`, `import_allay.py`, `import_wandering_trader.py`, `import_camel_husk.py`, `import_husk.py`, `import_parched.py`, `import_vex.py`, `import_zombie.py`, `import_skeleton.py`, `import_stray.py`, `import_drowned.py`, `import_bogged.py`, `import_creeper.py`, `import_pillager.py`, `import_vindicator.py`, `import_evoker.py`, `import_villager.py`, `import_zombie_villager.py`, `import_witch.py`, `import_ravager.py`, `import_slime.py`, `import_magma_cube.py`, `import_sulfur_cube.py`, `import_breeze.py`, `import_phantom.py`, `import_silverfish.py`, `import_creaking.py`, `import_warden.py`, `import_hoglin.py`, `import_zoglin.py`, `import_strider.py`, `import_blaze.py`, `import_ghast.py`, `import_happy_ghast.py`, `import_piglin.py`, `import_piglin_brute.py`, `import_zombified_piglin.py`, `import_wither_skeleton.py` and `import_wither.py`, `import_endermite.py`, `import_enderman.py`, `import_shulker.py`, `import_ender_dragon.py` move those mobs fully onto the updated pack: its models, animations and the skins of their kinds, their climates, the horse's markings and armor, the llama's carpets, the wolf's moods and armor, the salmon's sizes, the pufferfish's puffed states, the tropical fish's shapes and patterns, the zombie nautilus's coral kind, the nautiluses' armor, the iron golem's cracks, the creeper's charged look, the wither's armor, the happy ghast's harnesses, the warden's glowing heart and spots (baked into one layer with the body's colors, as the stage can't draw one layer through another), the snow golem's pumpkin and the bogged's mushrooms, which shearing takes off, the copper golem's oxidation stages and statues, the villager's and zombie villager's professions and biomes, and the bows, the pillager's crossbow, Johnny's axe and the piglin's crossbow, the zombified piglin's golden sword, the brute's golden axe and the wither skeleton's stone sword some mobs hold, built from the pack's item sprites (import_parched.py's add_bow) (with `import_port.py`, which they share; it can also keep the glowing outlines the pack draws round some mobs, the allay, the vex, the glow squid, the copper golem, the charged creeper, the armored wither and the Lava Chicken, give some looks a set of animations of their own, as the chicken's chicks have, and let one mob use another's models, as the cave spider uses the spider's, the glow squid the squid's, the zombie nautilus the nautilus's armor, the elder guardian the guardian's, the zoglin the hoglin's, the piglin brute the piglin's, the wither skeleton's baby the skeleton's baby's, the stray the skeleton's, the bogged the stray's glow panels, the mule the donkey's, the skeleton and zombie horses the horse's and the trader llama the llama's). Run them after `import_models.py`, with the unpacked pack, then rebuild: `import_plushies.py` does the same for the armor stand plushies: their models, texture, animations (`PROP_ACTS`) and versions. `import_couches.py` does it for the carpets (rugs and canopies), `import_presents.py` for the bundles (presents), `import_christmas.py` for the Christmas props (and the strider piñata), `import_halloween.py` for the Halloween ones, `import_house.py` for the ones around the house, `import_outdoors.py` for the ones outdoors, `import_tents.py` for the tents and `import_stockings.py` for the stockings.

```bash
python3 import_additions.py ../textures/full-pack ../textures --write
python3 import_panda.py ../textures/full-pack ../textures --write
python3 import_mooshroom.py ../textures/full-pack ../textures --write
python3 import_bat.py ../textures/full-pack ../textures --write
python3 import_cat.py ../textures/full-pack ../textures --write
python3 import_armadillo.py ../textures/full-pack ../textures --write
python3 import_bee.py ../textures/full-pack ../textures --write
python3 import_camel.py ../textures/full-pack ../textures --write
python3 import_chicken.py ../textures/full-pack ../textures --write
python3 import_cow.py ../textures/full-pack ../textures --write
python3 import_ocelot.py ../textures/full-pack ../textures --write
python3 import_axolotl.py ../textures/full-pack ../textures --write
python3 import_pig.py ../textures/full-pack ../textures --write
python3 import_spider.py ../textures/full-pack ../textures --write
python3 import_cave_spider.py ../textures/full-pack ../textures --write
python3 import_sheep.py ../textures/full-pack ../textures --write
python3 import_goat.py ../textures/full-pack ../textures --write
python3 import_sniffer.py ../textures/full-pack ../textures --write
python3 import_horse.py ../textures/full-pack ../textures --write
python3 import_donkey.py ../textures/full-pack ../textures --write
python3 import_mule.py ../textures/full-pack ../textures --write
python3 import_skeleton_horse.py ../textures/full-pack ../textures --write
python3 import_zombie_horse.py ../textures/full-pack ../textures --write
python3 import_llama.py ../textures/full-pack ../textures --write
python3 import_trader_llama.py ../textures/full-pack ../textures --write
python3 import_fox.py ../textures/full-pack ../textures --write
python3 import_rabbit.py ../textures/full-pack ../textures --write
python3 import_polar_bear.py ../textures/full-pack ../textures --write
python3 import_frog.py ../textures/full-pack ../textures --write
python3 import_parrot.py ../textures/full-pack ../textures --write
python3 import_turtle.py ../textures/full-pack ../textures --write
python3 import_dolphin.py ../textures/full-pack ../textures --write
python3 import_wolf.py ../textures/full-pack ../textures --write
python3 import_cod.py ../textures/full-pack ../textures --write
python3 import_salmon.py ../textures/full-pack ../textures --write
python3 import_pufferfish.py ../textures/full-pack ../textures --write
python3 import_tropicalfish.py ../textures/full-pack ../textures --write
python3 import_squid.py ../textures/full-pack ../textures --write
python3 import_glow_squid.py ../textures/full-pack ../textures --write
python3 import_nautilus.py ../textures/full-pack ../textures --write
python3 import_zombie_nautilus.py ../textures/full-pack ../textures --write
python3 import_guardian.py ../textures/full-pack ../textures --write
python3 import_elder_guardian.py ../textures/full-pack ../textures --write
python3 import_iron_golem.py ../textures/full-pack ../textures --write
python3 import_snow_golem.py ../textures/full-pack ../textures --write
python3 import_copper_golem.py ../textures/full-pack ../textures --write
python3 import_allay.py ../textures/full-pack ../textures --write
python3 import_wandering_trader.py ../textures/full-pack ../textures --write
python3 import_camel_husk.py ../textures/full-pack ../textures --write
python3 import_husk.py ../textures/full-pack ../textures --write
python3 import_parched.py ../textures/full-pack ../textures --write
python3 import_vex.py ../textures/full-pack ../textures --write
python3 import_zombie.py ../textures/full-pack ../textures --write
python3 import_skeleton.py ../textures/full-pack ../textures --write
python3 import_stray.py ../textures/full-pack ../textures --write
python3 import_drowned.py ../textures/full-pack ../textures --write
python3 import_bogged.py ../textures/full-pack ../textures --write
python3 import_creeper.py ../textures/full-pack ../textures --write
python3 import_pillager.py ../textures/full-pack ../textures --write
python3 import_vindicator.py ../textures/full-pack ../textures --write
python3 import_evoker.py ../textures/full-pack ../textures --write
python3 import_villager.py ../textures/full-pack ../textures --write
python3 import_zombie_villager.py ../textures/full-pack ../textures --write
python3 import_witch.py ../textures/full-pack ../textures --write
python3 import_ravager.py ../textures/full-pack ../textures --write
python3 import_slime.py ../textures/full-pack ../textures --write
python3 import_magma_cube.py ../textures/full-pack ../textures --write
python3 import_sulfur_cube.py ../textures/full-pack ../textures --write
python3 import_breeze.py ../textures/full-pack ../textures --write
python3 import_phantom.py ../textures/full-pack ../textures --write
python3 import_silverfish.py ../textures/full-pack ../textures --write
python3 import_creaking.py ../textures/full-pack ../textures --write
python3 import_warden.py ../textures/full-pack ../textures --write
python3 import_hoglin.py ../textures/full-pack ../textures --write
python3 import_zoglin.py ../textures/full-pack ../textures --write
python3 import_strider.py ../textures/full-pack ../textures --write
python3 import_blaze.py ../textures/full-pack ../textures --write
python3 import_ghast.py ../textures/full-pack ../textures --write
python3 import_happy_ghast.py ../textures/full-pack ../textures --write
python3 import_piglin.py ../textures/full-pack ../textures --write
python3 import_piglin_brute.py ../textures/full-pack ../textures --write
python3 import_zombified_piglin.py ../textures/full-pack ../textures --write
python3 import_wither_skeleton.py ../textures/full-pack ../textures --write
python3 import_wither.py ../textures/full-pack ../textures --write
python3 import_endermite.py ../textures/full-pack ../textures --write
python3 import_enderman.py ../textures/full-pack ../textures --write
python3 import_shulker.py ../textures/full-pack ../textures --write
python3 import_ender_dragon.py ../textures/full-pack ../textures --write
python3 import_tadpole.py ../textures/full-pack ../textures --write
python3 import_plushies.py ../textures/full-pack ../textures --write
python3 import_couches.py ../textures/full-pack ../textures --write
python3 import_presents.py ../textures/full-pack ../textures --write
python3 import_christmas.py ../textures/full-pack ../textures --write
python3 import_halloween.py ../textures/full-pack ../textures --write
python3 import_house.py ../textures/full-pack ../textures --write
python3 import_outdoors.py ../textures/full-pack ../textures --write
python3 import_tents.py ../textures/full-pack ../textures --write
python3 import_stockings.py ../textures/full-pack ../textures --write
python3 import_player.py ../textures/full-pack ../textures --write
python3 build.py
```

To check a mob's name tags against the pack (every name it checks is on the page, and no row still has a placeholder description such as "The Cherry look."), run `check_tags.py` with the mobs (it needs node):

```bash
python3 check_tags.py ../textures/full-pack ../textures chicken,cow
```

To refresh the looks `import_additions.py` already wrote (the `new_*` ones) after the pack or the importer changes, run it with `--refresh`. It builds each of them again from the pack's render controllers and materials: the layers, how each is lit (glowing eyes, emissive texels, glow panels) and which layers only draw round others and so are left out. It keeps their model and texture keys where the pack's geometry and textures are the same, and drops the ones no look uses any more. It leaves the mobs with importers of their own (above) to them. Without `--write` it only lists what would change:

```bash
python3 import_additions.py ../textures/full-pack ../textures --refresh
python3 import_additions.py ../textures/full-pack ../textures --refresh --write
python3 build.py
```
