"""Walk a jigsaw structure's pieces in Java's files and tell what each piece holds: its containers (by loot table), its spawners, its
mobs (the entities saved in the piece), its notable blocks, and the pools its jigsaws lead to.

    python3 tools/structure-pieces.py <java data> <start pool> [--counts <structure> [how many]]
    python3 tools/structure-pieces.py <java data> --end-city [how many]
    python3 tools/structure-pieces.py <java data> --mansion [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --outpost [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --shipwreck [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --ocean-ruin [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --trail-ruins [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --desert-pyramid [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --jungle-pyramid [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --swamp-hut [how many] [bedrock-samples]
    python3 tools/structure-pieces.py <java data> --igloo [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --ruined-portal [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --buried-treasure <bedrock-samples> [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --nether-fossil <bedrock-samples>
    python3 tools/structure-pieces.py <java data> --abandoned-camp [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --dungeon [how many] [src/structure-loot.js]
    python3 tools/structure-pieces.py <java data> --village [how many] [src/structure-loot.js] [kinds, by commas] [how many abandoned]
    python3 tools/structure-pieces.py --stronghold [how many]
    python3 tools/structure-pieces.py --mineshaft [how many]
    python3 tools/structure-pieces.py --monument [how many] [<java data> <bedrock-samples>]

<java data> is misode/mcmeta's `26.3-data` tag unpacked (see tools/structure-loot.py's header); <start pool> is a template pool's id
without "minecraft:", such as bastion/starts or trial_chambers/chamber/end. Each element of the start pool is a kind of the structure
(a bastion's four), walked on its own through every pool its jigsaws name.

With --counts it also builds the structure (worldgen/structure/<structure>.json: its size and max_distance_from_center) that many
times (2000) as Java's JigsawPlacement does, pieces' boxes and all (see build), and gives, for each kind, the mean, least and most of
each container (by loot table, and by the folder of pieces it's in), spawner and mob, the gold blocks left after the processors' decay,
and how often it has at least one. The game's own random numbers aren't used, so these are the game's odds, not any one seed's.

--end-city builds that many end cities (20000) as Java's EndCityPieces does (see EndCity), and counts the data markers in its pieces
(chests, shulkers, the elytra) and the ship.

--mansion builds that many woodland mansions (5000) as Java's WoodlandMansionPieces does (from memory of that code: see its section),
and counts its rooms by template, the data markers in them (chests, vindicators, evokers, allays), the chests placed full in the
templates, and every block summed over its pieces; given src/structure-loot.js, also the chance a mansion's chests hold each find.

--outpost builds that many pillager outposts (2000) as --counts does (see its section), and counts its watchtower chests, features
(cages, tents, log piles, targets), their mobs (the iron golem, the allays) and every block, the overgrown tower's 1 in 20 laid over
the tower block by block, and the box its pillagers spawn in; given src/structure-loot.js, also the chance an outpost has each find.

--village builds that many villages (2000) of each of Java's five kinds (plains, desert, savanna, snowy, taiga), and as many abandoned
ones, as --counts does (see its section), and counts their buildings, chests by loot table and building, job site blocks, beds, bells,
every block and the mobs placed with them; given src/structure-loot.js, also the chance a village of each kind has each find.

--shipwreck picks that many shipwrecks (5000) of each kind, ocean and beached, as Java's ShipwreckPieces does (from memory of that
code: see its section): a template from the kind's list, a rotation and one of the template's 8 palettes; and counts their shapes,
chests (by the data markers over them), woods and blocks, with the chance a wreck has each chest worked out exactly from the list too;
given src/structure-loot.js, also the chance a wreck of each kind has each find, in both editions' tables, sampled and exact.

--ocean-ruin builds that many ocean ruin sites (5000) of each kind, warm and cold, as Java's OceanRuinPieces does (from memory of that
code: see its section): big or small, the cluster of small ruins round a big one, the integrity that leaves blocks out (shared by a cold
ruin's three layers), the suspicious sand or gravel, the chests and drowned of the data markers; and counts them and every block; given
src/structure-loot.js, also the chance a site of each kind has each find, in both editions' tables.

--trail-ruins builds that many trail ruins (2000) as --counts does (see its section), each piece's blocks through its processors (the
gravel turned to dirt, coarse dirt and suspicious gravel; mud bricks to packed mud), and counts its pieces (the tower, its top and
additions, roads, decor, houses and their grouped rooms), the suspicious gravel of each table and where, how high its blocks reach
against the ground, its blocks and its spread; given src/structure-loot.js, also the chance a ruin has each find, in both editions' tables.

--desert-pyramid builds that many desert pyramids (2000) as Java's DesertPyramidPiece does (from memory of that code: see its
section), and counts its chests, its suspicious sand (in the cellar and its collapsed roof), how far it's sunk and every block; given
src/structure-loot.js, also the chance a pyramid has each find, in both editions' tables.

--jungle-pyramid builds that many jungle pyramids (2000) as Java's JungleTemplePiece does (from memory of that code: see its
section), and counts its chests, dispensers, its traps' and puzzle's blocks, its cobblestone and mossy cobblestone and every block; given
src/structure-loot.js, also the chance a temple has each find, in both editions' tables.

--swamp-hut builds that many swamp huts (2000) as Java's SwampHutPiece does (from memory of that code: see its section), and
counts its blocks, the witch and the black cat placed with it and its stilts; given bedrock-samples, also the witch's and the cat's
drops in both editions, from their loot tables.

--igloo builds that many igloos (2000) as Java's IglooPieces does (from memory of that code: see its section) from its three templates,
and counts the basements, the ladder shaft's pieces and depth, every block, the chest, the brewing stand's potion and the two mobs saved
in the basement; given src/structure-loot.js, also the chance an igloo has each find, in both editions' tables.

--ruined-portal builds that many ruined portals (2000) of each of Java's seven kinds (and of those that can be cold, as many cold) as
RuinedPortalStructure and RuinedPortalPiece do (from memory of that code: see its section), on flat ground, from its thirteen templates,
and counts every block as the processors leave it, the gold blocks, the obsidian, the crying obsidian in the frame and how many it lacks,
and the netherrack, magma, vines and leaves round it; given src/structure-loot.js, also the chest's finds in both editions' tables.

--buried-treasure reads its structure, set and biome tag, works out how often one is in a stretch of beach (its random_spread with
frequency, chunk by chunk), places the chest in a few kinds of shore column as BuriedTreasurePieces does (from memory of that code: see
its section), and gives, from both editions' own loot tables (chests/buried_treasure, Bedrock's chests/buriedtreasure), how many of
each find a chest holds on average and, given src/structure-loot.js, the chance each find is in it and the chance each container that
can hold a buried treasure map has one.

--nether-fossil reads its structure, set and biome tag and its 14 templates (structure/nether_fossils/fossil_1..14), works out where
and how often one is tried as NetherFossilStructure does (from memory of that code: see its section), and gives each template's bone
blocks and their mean (a template picked evenly), what they craft into, and both editions' piglin bartering chance of a dried ghast.

--abandoned-camp reads its 18 structures (one a biome), their set and biome tags, builds that many camps (2000) of each as --counts does
(see its section): a tent, the campsite joined to it and the trees their jigsaws grow; and counts its containers by loot table and by
tent or campsite, its cushions (entities) and their colors, beds, campfires, trees and every block; given src/structure-loot.js, also the
chance a camp has each find, in both editions' tables, and the camp maps its common chest gives.

--dungeon reads the monster room's two placed features (how many tries a chunk, at which heights) and which biomes have them, and
builds that many rooms (100000) as Java's MonsterRoomFeature does (from memory: see its section) in solid stone with 1 to 5 openings,
and counts their sizes, chests, spawners' mobs and blocks; given src/structure-loot.js, also the chance a dungeon has each find.

--stronghold and --mineshaft build that many (5000) as Java's StrongholdPieces and MineshaftPieces do, from memory of that code (see
their sections), and count what's in them. They need no files.

--monument builds that many ocean monuments (2000) as Java's OceanMonumentPieces does, from memory of that code (see its section): its
room graph, the rooms fitted to it, and every block each piece places, counted as the blocks end up (prismarine, prismarine bricks,
dark prismarine, sea lanterns, wet sponges, gold). Given both editions' files, also the elder guardians' and guardians' drops.
"""
import gzip
import io
import json
import pathlib
import random
import struct
import sys
from collections import Counter, defaultdict


# ---------- NBT ----------

def nbt(path):
    """A structure .nbt (gzipped, big-endian) -> its root compound as plain Python."""
    f = io.BytesIO(gzip.decompress(pathlib.Path(path).read_bytes()))
    r = lambda n: f.read(n)
    u = lambda fmt: struct.unpack(">" + fmt, r(struct.calcsize(">" + fmt)))[0]
    string = lambda: r(u("H")).decode("utf-8", "replace")

    def payload(t):
        if t == 1: return u("b")
        if t == 2: return u("h")
        if t == 3: return u("i")
        if t == 4: return u("q")
        if t == 5: return u("f")
        if t == 6: return u("d")
        if t == 7: return list(r(u("i")))
        if t == 8: return string()
        if t == 9:
            et, n = u("b"), u("i")
            return [payload(et) for _ in range(n)]
        if t == 10:
            out = {}
            while True:
                tt = u("b")
                if tt == 0:
                    return out
                k = string()
                out[k] = payload(tt)
        if t == 11: return [u("i") for _ in range(u("i"))]
        if t == 12: return [u("q") for _ in range(u("i"))]
        raise ValueError(f"tag {t}")

    assert u("b") == 10
    string()
    return payload(10)


# ---------- Pieces ----------

NOTABLE = {"gold_block", "lodestone", "gilded_blackstone", "ancient_debris", "spawner", "chest", "trapped_chest", "barrel", "lava",
           "ender_chest", "brewing_stand", "dragon_head", "dragon_wall_head",
           # the ancient city's
           "reinforced_deepslate", "sculk_sensor", "sculk_shrieker", "sculk_catalyst", "skeleton_skull", "soul_lantern", "candle",
           "white_candle", "furnace", "lectern", "note_block", "packed_ice", "blue_ice", "redstone_lamp", "campfire"}


class Data:
    def __init__(self, root):
        self.base = pathlib.Path(root) / "data" / "minecraft"
        self._pieces = {}

    def pool(self, ref):
        ref = ref.replace("minecraft:", "")
        if ref == "empty":
            return {"elements": [], "fallback": "minecraft:empty"}
        if ("pool", ref) not in self._pieces:  # read once: build asks for each pool many times
            self._pieces[("pool", ref)] = json.loads((self.base / "worldgen" / "template_pool" / f"{ref}.json").read_text())
        return self._pieces[("pool", ref)]

    def piece(self, loc):
        """A template -> {containers: Counter(table), spawners: Counter(mob), mobs: Counter(entity), blocks: Counter, jigsaws: [...]}."""
        loc = loc.replace("minecraft:", "")
        if loc in self._pieces:
            return self._pieces[loc]
        path = self.base / "structure" / f"{loc}.nbt"
        if not path.exists():
            # A pool can name a template the game hasn't (the ancient city's walls/intact_horizontal_wall_stairs_5): Java's
            # StructureTemplateManager.getOrCreate makes an empty one, with no jigsaws, so it never attaches.
            self._pieces[loc] = {"containers": Counter(), "spawners": Counter(), "mobs": Counter(), "blocks": Counter(), "markers": Counter(),
                                 "jigsaws": [], "size": [0, 0, 0], "missing": True}
            return self._pieces[loc]
        t = nbt(path)
        pal = t["palette"] if "palette" in t else t["palettes"][0]
        out = {"containers": Counter(), "spawners": Counter(), "mobs": Counter(), "blocks": Counter(), "markers": Counter(), "jigsaws": [], "size": t["size"]}
        for b in t["blocks"]:
            st = pal[b["state"]]
            name = st.get("Name", st.get("id", "")).replace("minecraft:", "")  # mcmeta's files say id
            e = b.get("nbt", {})
            if name == "jigsaw":
                front, top = st.get("properties", {}).get("orientation", "north_up").split("_")
                out["jigsaws"].append({"pool": e.get("pool", "minecraft:empty").replace("minecraft:", ""), "name": e.get("name", ""),
                                       "target": e.get("target", ""), "final": e.get("final_state", "minecraft:air").replace("minecraft:", ""),
                                       "pos": b["pos"], "front": front, "top": top, "rollable": e.get("joint", "rollable") == "rollable"})
                continue
            if name == "structure_block" and e.get("mode") == "DATA":  # a data marker the structure's code acts on (the end city's)
                out["markers"][e.get("metadata", "")] += 1
                continue
            if "LootTable" in e:
                out["containers"][(name, e["LootTable"].replace("minecraft:", ""))] += 1
            elif name == "spawner":
                sd = e.get("SpawnData", {}).get("entity", e.get("SpawnData", {}))
                out["spawners"][sd.get("id", "?").replace("minecraft:", "")] += 1
            if name in NOTABLE:
                out["blocks"][name] += 1
        for ent in t.get("entities", []):
            e = ent["nbt"]
            held = (e.get("equipment", {}).get("mainhand") or {}).get("id", "").replace("minecraft:", "")
            out["mobs"][e.get("id", "?").replace("minecraft:", "") + (f" with {held}" if held else "")] += 1
        self._pieces[loc] = out
        return out


def elements(data, el):
    """A pool element -> the templates it places (a list element places several)."""
    t = el["element_type"].replace("minecraft:", "")
    if t in ("single_pool_element", "legacy_single_pool_element"):
        return [el["location"].replace("minecraft:", "")]
    if t == "list_pool_element":
        return [x for e in el["elements"] for x in elements(data, e)]
    return []


def walk(data, start_el):
    """Every template reachable from a start element, with the pools that lead to it (and their weights)."""
    seen, pools, todo = {}, {}, [(start_el, None)]
    while todo:
        el, via = todo.pop()
        for loc in elements(data, el):
            if loc in seen:
                seen[loc].add(via)
                continue
            seen[loc] = {via}
            for j in data.piece(loc)["jigsaws"]:
                p = j["pool"]
                if p == "empty" or p in pools:
                    continue
                pools[p] = data.pool(p)
                for e in pools[p]["elements"]:
                    todo.append((e["element"], p))
                fb = pools[p].get("fallback", "minecraft:empty").replace("minecraft:", "")
                if fb != "empty" and fb not in pools:
                    pools[fb] = data.pool(fb)
                    for e in pools[fb]["elements"]:
                        todo.append((e["element"], fb))
    return seen, pools


def report(data, start):
    sp = data.pool(start)
    total = sum(e["weight"] for e in sp["elements"])
    for e in sp["elements"]:
        locs = elements(data, e["element"])
        print(f"\n=== {locs[0]}  (start weight {e['weight']}/{total})")
        seen, pools = walk(data, e["element"])
        for p, d in sorted(pools.items()):
            tw = sum(x["weight"] for x in d["elements"]) or 1
            parts = ", ".join(f"{'+'.join(elements(data, x['element'])) or x['element']['element_type'].replace('minecraft:', '')} {x['weight']}/{tw}" for x in d["elements"])
            print(f"  pool {p}: {parts}")
        for loc in sorted(seen):
            pc = data.piece(loc)
            bits = []
            if pc["containers"]: bits.append("containers " + ", ".join(f"{n}×{b}:{t}" for (b, t), n in pc["containers"].items()))
            if pc["spawners"]: bits.append("spawners " + ", ".join(f"{n}×{m}" for m, n in pc["spawners"].items()))
            if pc["mobs"]: bits.append("mobs " + ", ".join(f"{n}×{m}" for m, n in pc["mobs"].items()))
            if pc["markers"]: bits.append("markers " + ", ".join(f"{n}×{m}" for m, n in pc["markers"].items()))
            nb = {k: v for k, v in pc["blocks"].items() if k not in ("chest", "spawner", "barrel")}
            if nb: bits.append("blocks " + ", ".join(f"{n}×{b}" for b, n in nb.items()))
            js = Counter(j["pool"] for j in pc["jigsaws"] if j["pool"] != "empty")
            if js: bits.append("jigsaws " + ", ".join(f"{n}×{p}" for p, n in js.items()))
            print(f"  {loc} {pc['size']}: " + "; ".join(bits))


# ---------- Counting: Java's jigsaw placement ----------
# As JigsawPlacement does it (26.3): the start piece at a random rotation; then, breadth first (every jigsaw's placement priority is 0
# here), each piece's jigsaws in a shuffled order; for each, the pool's elements (each as many times as its weight, shuffled; only the
# fallback's at the last depth) and, for each, the four rotations shuffled and its jigsaws shuffled: the first that attaches and fits
# is placed. An empty element stops the jigsaw. A piece fits if it lies inside the free space: its parent's box less what's been
# placed in it, where the jigsaw points into the parent, else the whole structure's box (max_distance_from_center round the start)
# less every piece placed outside. A piece placed inside its parent shares that space for its own jigsaws that point out of it.

DIRS = {"north": (0, 0, -1), "south": (0, 0, 1), "west": (-1, 0, 0), "east": (1, 0, 0), "up": (0, 1, 0), "down": (0, -1, 0)}
CW = {"north": "east", "east": "south", "south": "west", "west": "north", "up": "up", "down": "down"}
OPP = {"north": "south", "south": "north", "east": "west", "west": "east", "up": "down", "down": "up"}


def turn(pos, rot):
    """A template position turned rot quarter turns clockwise round (0, 0, 0), as StructureTemplate.transform does."""
    x, y, z = pos
    for _ in range(rot):
        x, z = -z, x
    return (x, y, z)


def facing(d, rot):
    for _ in range(rot):
        d = CW[d]
    return d


def box_of(size, rot, at):
    a, b = turn((0, 0, 0), rot), turn((size[0] - 1, size[1] - 1, size[2] - 1), rot)
    return tuple(min(a[i], b[i]) + at[i] for i in range(3)) + tuple(max(a[i], b[i]) + at[i] for i in range(3))


def inside(box, p):
    return all(box[i] <= p[i] <= box[i + 3] for i in range(3))


def overlaps(a, b):
    return all(a[i] <= b[i + 3] and b[i] <= a[i + 3] for i in range(3))


class Free:
    """A box less the boxes taken out of it (Java's VoxelShape, for boxes on whole blocks)."""
    def __init__(self, box, taken=()):
        self.box, self.taken = box, list(taken)

    def fits(self, b):
        return all(self.box[i] <= b[i] and b[i + 3] <= self.box[i + 3] for i in range(3)) and not any(overlaps(b, t) for t in self.taken)


def shuffled_elements(pool, rng):
    out = [e["element"] for e in pool["elements"] for _ in range(e["weight"])]
    rng.shuffle(out)
    return out


def processors_of(data, el):
    p = el.get("processors", [])
    if isinstance(p, str):
        p = json.loads((data.base / "worldgen" / "processor_list" / f"{p.replace('minecraft:', '')}.json").read_text())
    return p.get("processors", []) if isinstance(p, dict) else p


def block_set(data, ref):
    """A block list, one block or a block tag (#minecraft:..., its tags followed) -> the set of block names."""
    refs = ref if isinstance(ref, list) else [ref]
    out = set()
    for r in refs:
        r = r.replace("minecraft:", "")
        if r.startswith("#"):
            tag = json.loads((data.base / "tags" / "block" / f"{r[1:]}.json").read_text())
            out |= block_set(data, [v if isinstance(v, str) else v["id"] for v in tag["values"]])
        else:
            out.add(r)
    return out


def kept(data, el, block):
    """The chance a block of the template is still that block after the element's processors (their random_block_match rules, and
    block_rot, which keeps each block with its integrity's chance: the outpost's overgrown tower keeps 1 in 20)."""
    keep = 1.0
    for pr in processors_of(data, el):
        if pr.get("processor_type", "").endswith("block_rot"):
            rot = pr.get("rottable_blocks")
            if not rot or block in block_set(data, rot):
                keep *= pr["integrity"]
            continue
        for r in pr.get("rules", []):
            i = r["input_predicate"]
            if i.get("predicate_type", "").endswith("random_block_match") and i.get("block", "").replace("minecraft:", "") == block:
                keep *= 1 - i["probability"]
            elif i.get("predicate_type", "").endswith("block_match") and i.get("block", "").replace("minecraft:", "") == block:
                keep = 0.0
    return keep


def el_size(data, el):
    """An element's size: a list element's is its templates' together (Java's ListPoolElement.getBoundingBox, all at one origin)."""
    sizes = [data.piece(loc)["size"] for loc in elements(data, el)] or [[0, 0, 0]]
    return [max(s[i] for s in sizes) for i in range(3)]


def pool_height(data, ref):
    """StructureTemplatePool.getMaxSize: the tallest of its elements (an empty one counts nothing)."""
    if ("height", ref) in data._pieces:
        return data._pieces[("height", ref)]
    pool = data.pool(ref)
    data._pieces[("height", ref)] = h = max([el_size(data, e["element"])[1] for e in pool["elements"] if not e["element"]["element_type"].endswith("empty_pool_element")] or [0])
    return h


def tall_jigsaws(data, loc):
    """A template's jigsaws whose pool (or its fallback) has anything in it, with that pool's height (pool_height): the only ones
    the use_expansion_hack looks at."""
    if ("tall", loc) not in data._pieces:
        js = [(x, max(pool_height(data, x["pool"]), pool_height(data, data.pool(x["pool"]).get("fallback", "minecraft:empty").replace("minecraft:", ""))))
              for x in data.piece(loc)["jigsaws"]]
        data._pieces[("tall", loc)] = [(x, h) for x, h in js if h > 0]
    return data._pieces[("tall", loc)]


def build(data, start_el, depth, reach, rng, anchor=None, expansion=False, boxes=None, poses=None):
    """One structure: [(template, element, depth)] of every piece placed. A feature element (the ancient city's sculk patches) is
    placed as a block's box where its jigsaw points, and listed as ("feature:<id>", element, depth).
    anchor: (start_jigsaw_name, its absolute Y, the world's lowest and highest Y) for a structure placed by a named jigsaw (the
    ancient city's city_anchor at Y -27): the structure's box is then round that jigsaw's height and cut off at the world's bottom
    and top, as JigsawPlacement.addPieces does.
    expansion: the structure's use_expansion_hack (the outpost's, the villages'): a placed piece no more than 16 high is made taller,
    after it's fitted, to hold the tallest piece its own inward jigsaws can bring (tryPlacingChildren: max(that + 1, its height − 1)
    over its floor), so the pieces placed on it (the outpost's features on its plates) fit inside it. boxes: a list to put every
    piece's box in; poses: a list to put each placed template's (rotation, offset) in, in the order of the pieces returned."""
    rot = rng.randrange(4)
    loc = elements(data, start_el)[0]
    pc = data.piece(loc)
    box = box_of(el_size(data, start_el), rot, (0, 0, 0))
    if boxes is not None:
        boxes.append(box)
    cx, cz = (box[0] + box[3]) // 2, (box[2] + box[5]) // 2
    lo, hi = box[1] - reach, box[4] + reach
    if anchor:
        name, y, bottom, top = anchor
        a = next(j["pos"][1] for j in pc["jigsaws"] if j["name"] == name)
        lo, hi = max(a - reach, bottom - (y - a)), min(a + reach, top - (y - a))
    outer = Free((cx - reach, lo, cz - reach, cx + reach, hi, cz + reach), [box])
    placed = [(loc, start_el, 0)]
    if poses is not None:
        poses.append((rot, (0, 0, 0)))
    queue = [(loc, start_el, rot, (0, 0, 0), box, outer, 0)]
    while queue:
        loc, el, rot, at, box, free, d = queue.pop(0)
        inner = None
        js = list(data.piece(loc)["jigsaws"])
        rng.shuffle(js)
        for j in js:
            jp = tuple(a + b for a, b in zip(turn(j["pos"], rot), at))
            front = facing(j["front"], rot)
            top = facing(j["top"], rot)
            tgt = tuple(a + b for a, b in zip(jp, DIRS[front]))
            pool = data.pool(j["pool"])
            if not pool["elements"] and j["pool"] != "empty":
                continue
            if inside(box, tgt):
                if inner is None:
                    inner = Free(box)
                here = inner
            else:
                here = free
            cands = shuffled_elements(pool, rng) if d != depth else []
            fb = pool.get("fallback", "minecraft:empty").replace("minecraft:", "")
            cands += shuffled_elements(data.pool(fb), rng)
            done = False
            for c in cands:
                if c["element_type"].endswith("empty_pool_element") or done:
                    break
                if c["element_type"].endswith("feature_pool_element"):
                    # FeaturePoolElement: one jigsaw named minecraft:bottom at its own block, its box that one block.
                    fb = tgt + tgt
                    if j["target"] == "minecraft:bottom" and here.fits(fb):
                        here.taken.append(fb)
                        placed.append(("feature:" + c["feature"].replace("minecraft:", ""), c, d + 1))
                        if poses is not None:
                            poses.append((0, tgt))
                        break
                    continue
                cloc = elements(data, c)
                if not cloc:
                    break
                cloc = cloc[0]
                cp, csize = data.piece(cloc), el_size(data, c)
                rots = [0, 1, 2, 3]
                rng.shuffle(rots)
                for r in rots:
                    cjs = list(cp["jigsaws"])
                    rng.shuffle(cjs)
                    for cj in cjs:
                        cf, ct = facing(cj["front"], r), facing(cj["top"], r)
                        if not (front == OPP[cf] and (j["rollable"] or top == ct) and j["target"] == cj["name"]):
                            continue
                        cpos = turn(cj["pos"], r)
                        off = tuple(a - b for a, b in zip(tgt, cpos))
                        cb = box_of(csize, r, off)
                        if expansion and cb[4] - cb[1] + 1 <= 16:
                            up = max([h for x, h in tall_jigsaws(data, cloc)
                                      if inside(cb, tuple(a + b + d for a, b, d in zip(turn(x["pos"], r), off, DIRS[facing(x["front"], r)])))] or [0])
                            if up > 0:
                                cb = cb[:4] + (max(cb[4], cb[1] + max(up + 1, cb[4] - cb[1])),) + cb[5:]
                        if not here.fits(cb):
                            continue
                        here.taken.append(cb)
                        if boxes is not None:
                            boxes.append(cb)
                        placed.append((cloc, c, d + 1))
                        if poses is not None:
                            poses.append((r, off))
                        if d + 1 <= depth:
                            queue.append((cloc, c, r, off, cb, here, d + 1))
                        done = True
                        break
                    if done:
                        break
    return placed


def tally_of(data, placed):
    t = Counter()
    for loc, el, d in placed:
        if loc.startswith("feature:"):
            t[("feature", loc[8:])] += 1
            continue
        pc = data.piece(loc)
        group = loc.rsplit("/", 1)[0]
        for (b, tb), n in pc["containers"].items():
            t[("container", tb)] += n
            t[("container in", tb, group)] += n
        for m, n in pc["spawners"].items():
            t[("spawner", m)] += n
        for m, n in pc["mobs"].items():
            t[("mob", m)] += n
            if " with " in m:
                t[("mob", m.split(" with ")[0], "any")] += n
            t[("mob in", m, group)] += n
        golds = pc["blocks"].get("gold_block", 0) + sum(1 for j in pc["jigsaws"] if j["final"] == "gold_block")
        if golds:
            t[("gold blocks, after decay",)] += golds * kept(data, el, "gold_block")
        for b, n in pc["blocks"].items():
            if b not in ("gold_block", "chest", "spawner", "barrel"):
                n += sum(1 for j in pc["jigsaws"] if j["final"] == b)
                t[("block", b)] += n * kept(data, el, b)
                t[("block in", b, group)] += n * kept(data, el, b)
        t[("piece", loc)] += 1
    return t


def counts(data, start, depth, reach, n, seed=1, anchor=None):
    sp = data.pool(start)
    for e in sp["elements"]:
        rng, runs = random.Random(seed), []
        for _ in range(n):
            runs.append(tally_of(data, build(data, e["element"], depth, reach, rng, anchor)))
        keys = sorted({k for t in runs for k in t}, key=str)
        print(f"\n=== {elements(data, e['element'])[0]}  ({n} built, depth {depth})")
        for k in keys:
            v = [t[k] for t in runs]
            share = sum(1 for x in v if x) / n
            print(f"  {' · '.join(k)}: mean {sum(v) / n:.2f}, {min(v):g}–{max(v):g}, in {share:.0%}")


# ---------- The pillager outpost: a jigsaw, counted block by block ----------
# Built as the other jigsaws are (build, with its use_expansion_hack): base_plates' one plate, its watchtower (towers: the watchtower and
# over it the overgrown watchtower, a list element, the second through outpost_rot's block_rot at integrity 0.05, so each of its blocks is
# placed over the first's 1 time in 20), and three feature plates round it, each with 15 jigsaws into features (7 features and 6 empties:
# an empty ends that jigsaw). As if on flat land: the plates and features are terrain_matching, so on hills they follow the ground. Its
# box for spawning is every piece's box, 12 more each way for its beard_thin terrain adaptation (Structure.adjustBoundingBox).
OUTPOST_FEATURES = {"feature_cage1": "iron golem cage", "feature_cage2": "empty cage", "feature_cage_with_allays": "allay cage",
                    "feature_logs": "log pile", "feature_tent1": "tent", "feature_tent2": "tent with pumpkins", "feature_targets": "targets"}


def template_blocks(data, loc):
    """A template's blocks by position, air, jigsaws (their final_state) and structure voids left out."""
    t = nbt(data.base / "structure" / f"{loc}.nbt")
    pal = t["palette"] if "palette" in t else t["palettes"][0]
    out = {}
    for b in t["blocks"]:
        st = pal[b["state"]]
        name = st.get("Name", st.get("id", "")).replace("minecraft:", "")
        if name == "jigsaw":
            name = b.get("nbt", {}).get("final_state", "minecraft:air").replace("minecraft:", "")
        if name not in ("air", "structure_void"):
            out[tuple(b["pos"])] = name
    return out


def outpost_counts(data, n, seed=1, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "pillager_outpost.json").read_text())
    start = data.pool(st["start_pool"].replace("minecraft:", ""))["elements"][0]["element"]
    tower, overgrown = (template_blocks(data, f"pillager_outpost/{k}") for k in ("watchtower", "watchtower_overgrown"))
    feats = {k: template_blocks(data, f"pillager_outpost/{k}") for k in OUTPOST_FEATURES}
    rng, runs = random.Random(seed), []
    for _ in range(n):
        boxes = []
        placed = build(data, start, st["size"], st.get("max_distance_from_center", 80), rng, expansion=st.get("use_expansion_hack", False), boxes=boxes)
        t = Counter()
        for loc, el, d in placed:
            name = loc.rsplit("/", 1)[1]
            pc = data.piece(loc)
            for (_, table), k in pc["containers"].items():
                t[("chest", table)] += k
            for m, k in pc["mobs"].items():
                t[("mob", m)] += k
            if name == "watchtower":
                t[("towers",)] += 1
                blocks = dict(tower)
                for pos, b in overgrown.items():
                    if rng.random() < 0.05:
                        blocks[pos] = b
                for b in blocks.values():
                    t[("block", b)] += 1
                    t[("tower block", b)] += 1
            elif name in feats:
                t[("feature", OUTPOST_FEATURES[name])] += 1
                t[("feature", "any")] += 1
                kind = "cage" if "cage" in name else "tent" if "tent" in name else OUTPOST_FEATURES[name]
                t[("feature", kind, "kind")] += 1
                for b in feats[name].values():
                    t[("block", b)] += 1
                    t[("feature block", b)] += 1
                    t[("block", b, "in " + kind)] += 1
            elif name == "feature_plate":
                t[("plates",)] += 1
        wide = 12 if st.get("terrain_adaptation", "none") != "none" else 0
        lo = [min(b[i] for b in boxes) - wide for i in range(3)]
        hi = [max(b[i + 3] for b in boxes) + wide for i in range(3)]
        t[("box", "x across")] += hi[0] - lo[0] + 1
        t[("box", "z across")] += hi[2] - lo[2] + 1
        t[("box", "y high")] += hi[1] - lo[1] + 1
        runs.append(t)
    print_runs("pillager outpost", runs)
    # The rows of the page's boxes: × is 9 in 10 of the outposts that have any (5% to 95%), the chance that one has any.
    print("\n=== box rows: [id, least, most (9 in 10 of those with any), chance of any]; features: where they are, the mean")
    for k in sorted({k for t in runs for k in t if k[0] in ("block", "mob", "feature")}, key=str):
        v = sorted(t[k] for t in runs if t[k])
        if v:
            print(f"  {' · '.join(k)}: [{v[len(v) // 20]:g}, {v[19 * len(v) // 20]:g}, {len(v) / n:.3f}], mean where any {sum(v) / len(v):.2f}")
    if loot:
        rows = [json.loads(line.split(": ", 1)[1].rstrip().rstrip(",")) for line in pathlib.Path(loot).read_text().splitlines()
                if line.startswith('  "chests/pillager_outpost": ')]
        print("\n=== an outpost's chests: the chance it has at least one [id, kind, java, bedrock]")
        for row in rows[0]:
            other = next((r for r in rows[1] if r[0] == row[0]), None)
            share = lambda q: 1 - sum((1 - q) ** t[("chest", "chests/pillager_outpost")] for t in runs) / n
            print(f"  {row[0]} {row[1]} ×{row[2]}–{row[3]}: {share(row[4]):.1%}, {share(other[4]) if other else 0:.1%}")


# ---------- The end city: Java's EndCityPieces ----------
# The end city isn't a jigsaw: its layout is in code (26.3's EndCityPieces, from memory of it), and its templates (structure/end_city)
# mark what the code adds with data markers: "Chest" (a chest of chests/end_city_treasure in the block under it), "Sentry" (a shulker)
# and "Elytra" (an item frame with an elytra). Ported as it is, random calls in the same order:
#   - the start (startHouseTower): base_floor, second_floor_1, third_floor_1 and third_roof stacked, then a tower on the roof (depth 1).
#   - a tower: tower_base, then 2 to 4 tower_pieces; 1 time in 3 the first piece, and each piece but the last half the times, is where
#     bridges go out (each of 4 sides half the times), and then tower_top. Without bridges a fat tower goes on it (unless at depth 7),
#     and if that fails the tower fails.
#   - a fat tower: fat_tower_base, fat_tower_middle, up to 2 more middles (each 2 in 3, while the last went on), each with bridges out
#     of each side half the times; then fat_tower_top (2 chests).
#   - a bridge: 1 to 4 pieces (flat, steep or gentle stairs), then a ship (once a city: 1 in 10 − depth, while none has been made) or a
#     house (base_floor; then a roof, or second_floor_2 and a roof and a tower, or second_floor_2, third_floor_2 (1 chest), a roof and a
#     tower, each 1 in 3), and a bridge_end back.
#   - recursiveChildren: past depth 8 nothing; a section's pieces are all kept or all dropped: dropped if one of them overlaps a piece
#     already in the list it joins, but for one with the same genDepth as its parent (pieces get a random genDepth as their section is
#     kept; new ones have 0, the bridges' first and last pieces -1). Only the first overlapping piece is looked at, as findCollisionPiece.
# A city is only made where the land is at Y 60 or more (the lowest of four points 5 blocks apart): that isn't modelled.
TOWER_BRIDGES = [(0, (1, -1, 0)), (1, (6, -1, 1)), (3, (0, -1, 5)), (2, (5, -1, 6))]
FAT_TOWER_BRIDGES = [(0, (4, -1, 0)), (1, (12, -1, 4)), (3, (0, -1, 8)), (2, (8, -1, 12))]


class ECPiece:
    def __init__(self, data, name, tp, rot):
        self.name, self.tp, self.rot, self.gd = name, tp, rot, 0
        self.box = box_of(data.piece(f"end_city/{name}")["size"], rot, tp)


class EndCity:
    def __init__(self, data, rng):
        self.data, self.rng, self.ship = data, rng, False

    def add(self, out, parent, off, name, rot):
        o = turn(off, parent.rot)
        p = ECPiece(self.data, name, tuple(a + b for a, b in zip(parent.tp, o)), rot % 4)
        out.append(p)
        return p

    def children(self, gen, depth, parent, off, pieces):
        if depth > 8:
            return False
        made = []
        if not gen(depth, parent, off, made):
            return False
        i = self.rng.getrandbits(32) - 2 ** 31
        for p in made:
            p.gd = i
            hit = next((q for q in pieces if overlaps(q.box, p.box)), None)
            if hit is not None and hit.gd != parent.gd:
                return False
        pieces.extend(made)
        return True

    def house(self, depth, parent, off, out):
        if depth > 8:
            return False
        r, rng = parent.rot, self.rng
        p = self.add(out, parent, off, "base_floor", r)
        i = rng.randrange(3)
        if i == 0:
            self.add(out, p, (-1, 4, -1), "base_roof", r)
        elif i == 1:
            p = self.add(out, p, (-1, 0, -1), "second_floor_2", r)
            p = self.add(out, p, (-1, 8, -1), "second_roof", r)
            self.children(self.tower, depth + 1, p, None, out)
        else:
            p = self.add(out, p, (-1, 0, -1), "second_floor_2", r)
            p = self.add(out, p, (-1, 4, -1), "third_floor_2", r)
            p = self.add(out, p, (-1, 8, -1), "third_roof", r)
            self.children(self.tower, depth + 1, p, None, out)
        return True

    def tower(self, depth, parent, off, out):
        r, rng = parent.rot, self.rng
        x = 3 + rng.randrange(2)
        p = self.add(out, parent, (x, -3, 3 + rng.randrange(2)), "tower_base", r)
        p = self.add(out, p, (0, 7, 0), "tower_piece", r)
        bridges = p if rng.randrange(3) == 0 else None
        floors = 1 + rng.randrange(3)
        for j in range(floors):
            p = self.add(out, p, (0, 4, 0), "tower_piece", r)
            if j < floors - 1 and rng.random() < 0.5:
                bridges = p
        if bridges is not None:
            for tr, at in TOWER_BRIDGES:
                if rng.random() < 0.5:
                    b = self.add(out, bridges, at, "bridge_end", r + tr)
                    self.children(self.bridge, depth + 1, b, None, out)
        elif depth != 7:
            return self.children(self.fat_tower, depth + 1, p, None, out)
        self.add(out, p, (-1, 4, -1), "tower_top", r)
        return True

    def bridge(self, depth, parent, off, out):
        r, rng = parent.rot, self.rng
        n = rng.randrange(4) + 1
        p = self.add(out, parent, (0, 0, -4), "bridge_piece", r)
        p.gd = -1
        j = 0
        for _ in range(n):
            if rng.random() < 0.5:
                p = self.add(out, p, (0, j, -4), "bridge_piece", r)
                j = 0
            else:
                if rng.random() < 0.5:
                    p = self.add(out, p, (0, j, -4), "bridge_steep_stairs", r)
                else:
                    p = self.add(out, p, (0, j, -8), "bridge_gentle_stairs", r)
                j = 4
        if not self.ship and rng.randrange(10 - depth) == 0:
            x = -8 + rng.randrange(8)
            self.add(out, p, (x, j, -70 + rng.randrange(10)), "ship", r)
            self.ship = True
        elif not self.children(self.house, depth + 1, p, (-3, j + 1, -11), out):
            return False
        p = self.add(out, p, (4, j, 0), "bridge_end", r + 2)
        p.gd = -1
        return True

    def fat_tower(self, depth, parent, off, out):
        r, rng = parent.rot, self.rng
        p = self.add(out, parent, (-3, 4, -3), "fat_tower_base", r)
        p = self.add(out, p, (0, 4, 0), "fat_tower_middle", r)
        i = 0
        while i < 2 and rng.randrange(3) != 0:
            p = self.add(out, p, (0, 8, 0), "fat_tower_middle", r)
            for tr, at in FAT_TOWER_BRIDGES:
                if rng.random() < 0.5:
                    b = self.add(out, p, at, "bridge_end", r + tr)
                    self.children(self.bridge, depth + 1, b, None, out)
            i += 1
        self.add(out, p, (-2, 8, -2), "fat_tower_top", r)
        return True

    def build(self):
        rot = self.rng.randrange(4)
        pieces = [ECPiece(self.data, "base_floor", (0, 0, 0), rot)]
        for off, name in (((-1, 0, -1), "second_floor_1"), ((-1, 4, -1), "third_floor_1"), ((-1, 8, -1), "third_roof")):
            self.add(pieces, pieces[-1], off, name, rot)
        self.children(self.tower, 1, pieces[-1], None, pieces)
        return pieces


def end_city_counts(data, n, seed=1):
    """Build n end cities and tell, for each, the mean, least and most of every marker by piece, and of the ship."""
    rng, runs = random.Random(seed), []
    for _ in range(n):
        t = Counter()
        for p in EndCity(data, rng).build():
            pc = data.piece(f"end_city/{p.name}")
            t[("piece", p.name)] += 1
            for m, k in pc["markers"].items():
                t[(m,)] += k
                t[(m, "in", p.name)] += k
            for b in ("ender_chest", "brewing_stand", "dragon_wall_head"):
                if pc["blocks"].get(b):
                    t[("block", b)] += pc["blocks"][b]
        runs.append(t)
    print(f"\n=== end city ({n} built)")
    for k in sorted({k for t in runs for k in t}, key=str):
        v = [t[k] for t in runs]
        hist = Counter(v)
        print(f"  {' · '.join(k)}: mean {sum(v) / n:.3f}, {min(v):g}–{max(v):g}, in {sum(1 for x in v if x) / n:.1%}"
              + (f"; {', '.join(f'{x}: {hist[x] / n:.1%}' for x in sorted(hist))}" if len(hist) <= 12 else ""))


# ---------- The stronghold: Java's StrongholdPieces ----------
# The stronghold has no templates either: every room is built block by block in code (26.3's StrongholdPieces and StrongholdStructure,
# from memory of them). Its layout is ported as it is, random calls in the same order; what each room holds is counted from its
# postProcess (also from memory), not by placing blocks:
#   - the start is a spiral staircase (StairsDown, its entrance open) at Y 64 facing a random way; its one child must be a five-way
#     crossing (imposedPiece). Then pending pieces are taken in a random order, each adding its children.
#   - a child: past genDepth 50, or more than 112 blocks (x or z) from the start's corner, nothing. Else up to 5 tries: a piece picked
#     by weight from those left (straight 40, prison hall 5 (at most 5), left and right turns 20 each, room crossing 10 (6), straight
#     stairs down 5 (5), spiral stairs 5 (5), five-way crossing 5 (4), chest corridor 5 (4), library 10 (2, only past depth 4), portal
#     room 20 (1, only past depth 5)); a pick that can't be placed there, or is the piece picked last, ends that try (a pick whose box
#     doesn't fit goes on to the next one down the list, as Java's loop does). A box fits if its bottom is over Y 10 and it overlaps no
#     piece. Failing those, a filler corridor up to the piece in the way, if it's on the same level. Nothing is added once every piece
#     with a limit has reached it.
#   - a stronghold without a portal room is thrown away and made again, so every one has exactly one.
#   - then the whole is moved down so its top is at a random Y from its height − 63 up to 52 (moveBelowSeaLevel, sea level 63, the
#     world's bottom −64, 10 below the sea).
# Each room with a door picks it at random (randomSmallDoor): open 2 in 5, oak door, iron bars or iron door (with a stone button
# either side) 1 in 5 each. The portal room's is always iron bars, the start's open.
SH_WEIGHTS = [("straight", 40, 0), ("prison_hall", 5, 5), ("left_turn", 20, 0), ("right_turn", 20, 0), ("room_crossing", 10, 6),
              ("straight_stairs_down", 5, 5), ("stairs_down", 5, 5), ("five_crossing", 5, 4), ("chest_corridor", 5, 4),
              ("library", 10, 2), ("portal_room", 20, 1)]
# Each piece's box: its offset from the door it's entered by, and its size (orientBox's arguments).
SH_BOXES = {"straight": (-1, -1, 0, 5, 5, 7), "chest_corridor": (-1, -1, 0, 5, 5, 7), "left_turn": (-1, -1, 0, 5, 5, 5),
            "right_turn": (-1, -1, 0, 5, 5, 5), "prison_hall": (-1, -1, 0, 9, 5, 11), "room_crossing": (-4, -1, 0, 11, 7, 11),
            "straight_stairs_down": (-1, -7, 0, 5, 11, 8), "stairs_down": (-1, -7, 0, 5, 11, 5), "five_crossing": (-4, -3, 0, 10, 9, 11),
            "library": (-4, -1, 0, 14, 11, 15), "portal_room": (-4, -1, 0, 11, 8, 16)}
SH_DOORS = ["opening", "opening", "oak_door", "iron_bars", "iron_door"]
# What each room holds, counted from its postProcess. Bookshelves: a library's 9 shelves of 4 down each side (and 9 more over the
# gallery in a tall one) and its 15 middle shelves of 6, less the one its chest takes. Cobwebs: 7% of the library's floor space that
# nothing else is put in (422 blocks, 417 in a tall one, whose ladder takes some). Iron bars: 7 in a barred door, 20 in the prison
# hall's cells, 32 in the portal room's walls. Lava: the portal room's 15 (two strips of 3 by its stairs, 9 under the portal).
SH_PRISON_BARS, SH_PORTAL_BARS, SH_DOOR_BARS = 20, 32, 7
SH_SHELVES = {False: 161, True: 233}
SH_WEB_ROOM = {False: 422, True: 417}
# The walls: generateBox's edge blocks with the stone brick selector, 5% of them infested (cracked 20%, mossy 30%), less 9 for each
# doorway cut in them, where caves don't cut through first (not modelled). The five-way crossing's inner walls and the portal room's
# floor and gallery (less its 32 barred windows) are more. Less the doorways, they're the wiki's own counts for each room's stone bricks
# (406 for a room crossing, 300 a prison hall, 895 and 627 a tall and a short library, 704 the portal room, 536–572 a five-way crossing).
SH_SHELL = {"straight": 130, "chest_corridor": 130, "left_turn": 98, "right_turn": 98, "prison_hall": 306 + 12, "room_crossing": 442,
            "straight_stairs_down": 278, "stairs_down": 194, "five_crossing": 486 + 122, "library": None, "portal_room": 652 + 70, "filler": 0, "start": 194}
SH_OPENINGS = {"straight": 2, "chest_corridor": 2, "left_turn": 2, "right_turn": 2, "prison_hall": 2, "room_crossing": 4,
               "straight_stairs_down": 2, "stairs_down": 2, "five_crossing": 6, "library": 1, "portal_room": 1, "filler": 0, "start": 2}
N, E, S, W = "north", "east", "south", "west"


def orient_box(x, y, z, ox, oy, oz, sx, sy, sz, d):
    if d == N:
        return (x + ox, y + oy, z - sz + 1 + oz, x + sx - 1 + ox, y + sy - 1 + oy, z + oz)
    if d == W:
        return (x - sz + 1 + oz, y + oy, z + ox, x + oz, y + sy - 1 + oy, z + sx - 1 + ox)
    if d == E:
        return (x + oz, y + oy, z + ox, x + sz - 1 + oz, y + sy - 1 + oy, z + sx - 1 + ox)
    return (x + ox, y + oy, z + oz, x + sx - 1 + ox, y + sy - 1 + oy, z + sz - 1 + oz)


class SHPiece:
    def __init__(self, kind, box, d, depth):
        self.kind, self.box, self.d, self.depth = kind, box, d, depth
        self.door, self.attrs = "opening", {}


class Stronghold:
    def __init__(self, rng):
        self.rng = rng

    # -- the weights --
    def reset(self):
        self.current = [[k, w, m, 0] for k, w, m in SH_WEIGHTS]
        self.imposed, self.previous = None, None

    def update(self):
        flag = any(m > 0 and c < m for _, _, m, c in self.current)
        self.total = sum(w for _, w, _, _ in self.current)
        return flag

    def may(self, pw, depth):
        k, _, m, c = pw
        ok = m == 0 or c < m
        return ok and (k != "library" or depth > 4) and (k != "portal_room" or depth > 5)

    # -- the pieces --
    def collision(self, box):
        return next((p for p in self.pieces if overlaps(p.box, box)), None)

    def fits(self, box):
        return box[1] > 10 and self.collision(box) is None

    def create(self, kind, x, y, z, d, depth):
        rng = self.rng
        box = orient_box(x, y, z, *SH_BOXES[kind], d)
        if kind == "library" and not self.fits(box):
            box = orient_box(x, y, z, -4, -1, 0, 14, 6, 15, d)
        if not self.fits(box):
            return None
        p = SHPiece(kind, box, d, depth)
        if kind != "portal_room":
            p.door = SH_DOORS[rng.randrange(5)]
        else:
            p.door = "iron_bars"
        if kind == "straight":
            p.attrs = {"left": rng.randrange(2) == 0, "right": rng.randrange(2) == 0}
        elif kind == "room_crossing":
            p.attrs = {"type": rng.randrange(5)}
        elif kind == "five_crossing":
            p.attrs = {"left_low": rng.random() < 0.5, "left_high": rng.random() < 0.5, "right_low": rng.random() < 0.5,
                       "right_high": rng.randrange(3) > 0}
        elif kind == "library":
            p.attrs = {"tall": box[4] - box[1] + 1 > 6}
        elif kind == "portal_room":
            p.attrs = {"eyes": sum(1 for _ in range(12) if rng.random() > 0.9)}
        return p

    def filler_box(self, x, y, z, d):
        box = orient_box(x, y, z, -1, -1, 0, 5, 5, 4, d)
        hit = self.collision(box)
        if hit is None:
            return None
        if hit.box[1] == box[1]:
            for j in (2, 1):
                if not overlaps(hit.box, orient_box(x, y, z, -1, -1, 0, 5, 5, j, d)):
                    return orient_box(x, y, z, -1, -1, 0, 5, 5, j + 1, d)
        return None

    def from_small_door(self, x, y, z, d, depth):
        rng = self.rng
        if not self.update():
            return None
        if self.imposed:
            p = self.create(self.imposed, x, y, z, d, depth)
            self.imposed = None
            if p:
                return p
        for _ in range(5):
            j = rng.randrange(self.total)
            for pw in list(self.current):
                j -= pw[1]
                if j < 0:
                    if not self.may(pw, depth) or pw is self.previous:
                        break
                    p = self.create(pw[0], x, y, z, d, depth)
                    if p:
                        pw[3] += 1
                        self.previous = pw
                        if not (pw[2] == 0 or pw[3] < pw[2]):
                            self.current.remove(pw)
                        return p
        box = self.filler_box(x, y, z, d)
        if box is not None and box[1] > 1:
            return SHPiece("filler", box, d, depth)
        return None

    def add(self, x, y, z, d, depth):
        if depth > 50:
            return None
        if abs(x - self.start.box[0]) <= 112 and abs(z - self.start.box[2]) <= 112:
            p = self.from_small_door(x, y, z, d, depth + 1)
            if p:
                self.pieces.append(p)
                self.pending.append(p)
            return p
        return None

    def forward(self, p, xo, yo):
        b = p.box
        if p.d == N: return self.add(b[0] + xo, b[1] + yo, b[2] - 1, p.d, p.depth)
        if p.d == S: return self.add(b[0] + xo, b[1] + yo, b[5] + 1, p.d, p.depth)
        if p.d == W: return self.add(b[0] - 1, b[1] + yo, b[2] + xo, p.d, p.depth)
        return self.add(b[3] + 1, b[1] + yo, b[2] + xo, p.d, p.depth)

    def left(self, p, yo, zo):
        b = p.box
        if p.d in (N, S): return self.add(b[0] - 1, b[1] + yo, b[2] + zo, W, p.depth)
        return self.add(b[0] + zo, b[1] + yo, b[2] - 1, N, p.depth)

    def right(self, p, yo, zo):
        b = p.box
        if p.d in (N, S): return self.add(b[3] + 1, b[1] + yo, b[2] + zo, E, p.depth)
        return self.add(b[0] + zo, b[1] + yo, b[5] + 1, S, p.depth)

    def children(self, p):
        k, a = p.kind, p.attrs
        if k == "start":
            self.imposed = "five_crossing"
            self.forward(p, 1, 1)
        elif k in ("stairs_down", "chest_corridor", "prison_hall", "straight_stairs_down"):
            self.forward(p, 1, 1)
        elif k == "straight":
            self.forward(p, 1, 1)
            if a["left"]: self.left(p, 1, 2)
            if a["right"]: self.right(p, 1, 2)
        elif k == "left_turn":
            (self.left if p.d in (N, E) else self.right)(p, 1, 1)
        elif k == "right_turn":
            (self.right if p.d in (N, E) else self.left)(p, 1, 1)
        elif k == "room_crossing":
            self.forward(p, 4, 1)
            self.left(p, 1, 4)
            self.right(p, 1, 4)
        elif k == "five_crossing":
            i, j = (5, 3) if p.d in (W, N) else (3, 5)  # Java's own swap (8 - i): a north or west crossing's side doors come out wrong
            self.forward(p, 5, 1)
            if a["left_low"]: self.left(p, i, 1)
            if a["left_high"]: self.left(p, j, 7)
            if a["right_low"]: self.right(p, i, 1)
            if a["right_high"]: self.right(p, j, 7)
        elif k == "portal_room":
            self.portal = p

    def build(self):
        rng, tries = self.rng, 0
        while True:
            tries += 1
            self.reset()
            d = [N, E, S, W][rng.randrange(4)]
            self.start = SHPiece("start", (2, 64, 2, 6, 74, 6), d, 0)
            self.pieces, self.pending, self.portal = [self.start], [], None
            self.children(self.start)
            while self.pending:
                self.children(self.pending.pop(rng.randrange(len(self.pending))))
            lo = min(p.box[1] for p in self.pieces)
            hi = max(p.box[4] for p in self.pieces)
            top = hi - lo + 1 - 64 + 1
            if top < 53:
                top += rng.randrange(53 - top)
            self.shift = top - hi
            if self.portal is not None:
                return self.pieces, tries


def stronghold_tally(sh, pieces, tries):
    t = Counter()
    t[("remade, times",)] += tries - 1
    t[("pieces",)] += len(pieces)
    for p in pieces:
        k, a = p.kind, p.attrs
        t[("piece", k)] += 1
        if k == "chest_corridor":
            t[("chest", "stronghold_corridor")] += 1
        elif k == "library":
            t[("library", "tall" if a["tall"] else "short")] += 1
            t[("chest", "stronghold_library")] += 1 + a["tall"]
            t[("block", "bookshelf")] += SH_SHELVES[a["tall"]]
            t[("block", "cobweb (expected)")] += 0.07 * SH_WEB_ROOM[a["tall"]]
            t[("block", "ladder")] += 7 * a["tall"]
        elif k == "room_crossing":
            t[("room crossing", ["pillar", "fountain", "storeroom", "empty", "empty"][a["type"]])] += 1
            if a["type"] == 2:
                t[("chest", "stronghold_crossing")] += 1
                t[("block", "ladder")] += 3
        elif k == "prison_hall":
            t[("block", "iron_bars")] += SH_PRISON_BARS
            t[("block", "iron_door (prison cells)")] += 2
        elif k == "portal_room":
            t[("block", "iron_bars")] += SH_PORTAL_BARS
            t[("block", "end_portal_frame")] += 12
            t[("eyes",)] += a["eyes"]
            t[("eyes", str(a["eyes"]))] += 1
            t[("block", "spawner (silverfish)")] += 1
            t[("block", "lava")] += 15
            t[("portal room depth",)] += p.depth
            s = sh.start.box
            t[("portal room, blocks from the start (x, z)",)] += max(abs((p.box[0] + p.box[3]) / 2 - 4), abs((p.box[2] + p.box[5]) / 2 - 4))
        if k not in ("start", "filler"):
            t[("door", p.door)] += 1
            if p.door == "iron_bars":
                t[("block", "iron_bars")] += SH_DOOR_BARS
            elif p.door == "iron_door":
                t[("block", "iron_door (doorways)")] += 1
                t[("block", "stone_button")] += 2
            elif p.door == "oak_door":
                t[("block", "oak_door")] += 1
        shell = SH_SHELL.get(k) if k != "library" else (906 if a["tall"] else 636)
        if shell:
            t[("block", "infested_stone_bricks (expected)")] += 0.05 * (shell - 9 * SH_OPENINGS.get(k, 0))
    xs = [v for p in pieces for v in (p.box[0], p.box[3])]
    zs = [v for p in pieces for v in (p.box[2], p.box[5])]
    t[("size", "across (x or z, the wider)")] += max(max(xs) - min(xs), max(zs) - min(zs)) + 1
    t[("size", "high")] += max(p.box[4] for p in pieces) - min(p.box[1] for p in pieces) + 1
    t[("Y", "top")] += max(p.box[4] for p in pieces) + sh.shift
    t[("Y", "bottom")] += min(p.box[1] for p in pieces) + sh.shift
    t[("Y", "start staircase's top")] += sh.start.box[4] + sh.shift
    t[("Y", "portal room's floor")] += sh.portal.box[1] + sh.shift
    return t


def stronghold_counts(n, seed=1):
    """Build n strongholds and tell, for each thing in them, its mean, least and most, and how many strongholds have it."""
    rng, runs = random.Random(seed), []
    for _ in range(n):
        sh = Stronghold(rng)
        pieces, tries = sh.build()
        runs.append(stronghold_tally(sh, pieces, tries))
    print(f"\n=== stronghold ({n} built)")
    for k in sorted({k for t in runs for k in t}, key=str):
        v = [t[k] for t in runs]
        hist = Counter(round(x) for x in v)
        print(f"  {' · '.join(k)}: mean {sum(v) / n:.3f}, {min(v):g}–{max(v):g}, in {sum(1 for x in v if x) / n:.1%}"
              + (f"; {', '.join(f'{x}: {hist[x] / n:.1%}' for x in sorted(hist))}" if len(hist) <= 12 else ""))
        if len(hist) > 12:
            s = sorted(v)
            print(f"      middle half {s[n // 4]:g}–{s[3 * n // 4]:g}, 5% {s[n // 20]:g}, 95% {s[19 * n // 20]:g}")


# ---------- The mineshaft: Java's MineshaftPieces ----------
# The mineshaft has no templates: every piece is built in code (26.3's MineshaftStructure and MineshaftPieces, from memory of them). Its
# layout is ported as it is, random calls in the same order; what each piece holds is counted from its postProcess (also from memory),
# drawing the same random numbers for each block, as if every piece were in solid stone:
#   - the start is a room (MineShaftRoom) 8 to 13 blocks each way and 5 to 10 high, at Y 50 (genDepth 0). Along each of its four walls in
#     turn, from one end: step on a random 0 to (the wall's length − 1); stop once that leaves under 3 blocks; else a piece out of the wall
#     at a random height 1 to (its height − 4) over its floor, then step 4 more.
#   - a piece (generateAndAddPiece): past depth 8, or more than 80 blocks (x or z) from the room's corner, nothing. Else a roll of 100:
#     80 and over a crossing, 70 to 79 stairs, under 70 a corridor; if its box overlaps a piece already placed, nothing (no second try).
#     Each piece adds its own children at once, depth first.
#   - a corridor: 2 to 4 sections of 5 blocks (fewer while the longer overlaps, nothing if even 1 does), 3 wide, 3 high. Rails 1 in 3;
#     without rails, a spider corridor 1 in 23. On from its end: 1 in 2 straight on, 1 in 4 left, 1 in 4 right (at its far end's last
#     4 blocks for a side turn), each 1 lower to 1 higher. Under depth 8, out of each side every 5 blocks (from its 4th): 1 in 5 left,
#     1 in 5 right, at depth + 2.
#   - a crossing: 5 by 5, 3 high, or 7 high 1 in 4 (two floors). Out of its three other sides, and from the upper floor of a tall one out
#     of all four, each 1 in 2.
#   - stairs: 9 long, 3 wide, going down 5; one piece on from its foot.
#   - then the whole is moved down so its top is at a random Y from its height − 63 up to 52 (moveBelowSeaLevel, as the stronghold). A
#     badlands mineshaft (MineshaftStructure.Type.MESA) is moved instead so its middle is at a random Y from sea level (63) up to the
#     ground there: that isn't modelled.
# What a corridor holds (postProcess): each section has a support 2 blocks in (two fences 2 high, and a beam of 3 planks, or 1 in 4 only
# its 2 ends with a torch 1 in 20 on each side of the beam); round it 8 cobwebs at the ceiling's corners (4 at 1 in 10, 4 at 1 in 20);
# a chest minecart on its rail 1 in 100 on either side of it (only where the block is still air: in a spider corridor its cobwebs
# take 3 in 5 of them). A spider corridor is filled with cobwebs 3 in 5 of its lower two layers before that, and has one cave spider
# spawner in the middle of its floor. A corridor with rails has one 7 in 10 of its floor's middle blocks. A crossing has a pillar of
# planks in each corner, 3 or 7 high. A room and stairs hold nothing (the room's dirt floor was taken out in 1.18).
# Not modelled, as it's the land's: a piece touching water or lava isn't built (isInInvalidLocation); where a corridor's floor is over
# a cave it gets planks under it and logs down to the ground or chains up to the roof, and where it's open to the sky no cobwebs, chest
# minecarts or rails; caves carved later cut through it all.
MS_N, MS_E, MS_S, MS_W = "north", "east", "south", "west"


class MSPiece:
    def __init__(self, kind, box, d, depth):
        self.kind, self.box, self.d, self.depth, self.attrs = kind, box, d, depth, {}


class Mineshaft:
    def __init__(self, rng):
        self.rng = rng

    def collision(self, box):
        return next((p for p in self.pieces if overlaps(p.box, box)), None)

    def corridor_box(self, x, y, z, d):
        for i in range(self.rng.randrange(3) + 2, 0, -1):
            n = i * 5
            b = {MS_N: (0, 0, -(n - 1), 2, 2, 0), MS_S: (0, 0, 0, 2, 2, n - 1), MS_W: (-(n - 1), 0, 0, 0, 2, 2), MS_E: (0, 0, 0, n - 1, 2, 2)}[d]
            b = (b[0] + x, b[1] + y, b[2] + z, b[3] + x, b[4] + y, b[5] + z)
            if self.collision(b) is None:
                return b
        return None

    def crossing_box(self, x, y, z, d):
        h = 6 if self.rng.randrange(4) == 0 else 2
        b = {MS_N: (-1, 0, -4, 3, h, 0), MS_S: (-1, 0, 0, 3, h, 4), MS_W: (-4, 0, -1, 0, h, 3), MS_E: (0, 0, -1, 4, h, 3)}[d]
        b = (b[0] + x, b[1] + y, b[2] + z, b[3] + x, b[4] + y, b[5] + z)
        return None if self.collision(b) else b

    def stairs_box(self, x, y, z, d):
        b = {MS_N: (0, -5, -8, 2, 2, 0), MS_S: (0, -5, 0, 2, 2, 8), MS_W: (-8, -5, 0, 0, 2, 2), MS_E: (0, -5, 0, 8, 2, 2)}[d]
        b = (b[0] + x, b[1] + y, b[2] + z, b[3] + x, b[4] + y, b[5] + z)
        return None if self.collision(b) else b

    def random_piece(self, x, y, z, d, depth):
        rng, r = self.rng, self.rng.randrange(100)
        if r >= 80:
            b = self.crossing_box(x, y, z, d)
            if b:
                p = MSPiece("crossing", b, d, depth)
                p.attrs = {"tall": b[4] - b[1] + 1 > 3}
                return p
        elif r >= 70:
            b = self.stairs_box(x, y, z, d)
            if b:
                return MSPiece("stairs", b, d, depth)
        else:
            b = self.corridor_box(x, y, z, d)
            if b:
                p = MSPiece("corridor", b, d, depth)
                rails = rng.randrange(3) == 0
                spider = not rails and rng.randrange(23) == 0
                span = (b[5] - b[2] + 1) if d in (MS_N, MS_S) else (b[3] - b[0] + 1)
                p.attrs = {"rails": rails, "spider": spider, "sections": span // 5}
                return p
        return None

    def add(self, x, y, z, d, depth):
        if depth > 8:
            return None
        s = self.start.box
        if abs(x - s[0]) <= 80 and abs(z - s[2]) <= 80:
            p = self.random_piece(x, y, z, d, depth + 1)
            if p:
                self.pieces.append(p)
                self.children(p)
            return p
        return None

    def children(self, p):
        rng, b, k, depth = self.rng, p.box, p.kind, p.depth
        if k == "room":
            xs, zs = b[3] - b[0] + 1, b[5] - b[2] + 1
            ys = max(b[4] - b[1] + 1 - 4, 1)
            for wall in (MS_N, MS_S, MS_W, MS_E):
                span, i = (xs if wall in (MS_N, MS_S) else zs), 0
                while i < span:
                    i += rng.randrange(span)
                    if i + 3 > span:
                        break
                    y = b[1] + rng.randrange(ys) + 1
                    at = {MS_N: (b[0] + i, y, b[2] - 1), MS_S: (b[0] + i, y, b[5] + 1), MS_W: (b[0] - 1, y, b[2] + i), MS_E: (b[3] + 1, y, b[2] + i)}[wall]
                    self.add(*at, wall, depth)
                    i += 4
        elif k == "corridor":
            r, d = rng.randrange(4), p.d
            y = b[1] - 1 + rng.randrange(3)
            if d == MS_N:
                [lambda: self.add(b[0], y, b[2] - 1, d, depth), lambda: self.add(b[0] - 1, y, b[2], MS_W, depth), lambda: self.add(b[3] + 1, y, b[2], MS_E, depth)][max(r - 1, 0)]()
            elif d == MS_S:
                [lambda: self.add(b[0], y, b[5] + 1, d, depth), lambda: self.add(b[0] - 1, y, b[5] - 3, MS_W, depth), lambda: self.add(b[3] + 1, y, b[5] - 3, MS_E, depth)][max(r - 1, 0)]()
            elif d == MS_W:
                [lambda: self.add(b[0] - 1, y, b[2], d, depth), lambda: self.add(b[0], y, b[2] - 1, MS_N, depth), lambda: self.add(b[0], y, b[5] + 1, MS_S, depth)][max(r - 1, 0)]()
            else:
                [lambda: self.add(b[3] + 1, y, b[2], d, depth), lambda: self.add(b[3] - 3, y, b[2] - 1, MS_N, depth), lambda: self.add(b[3] - 3, y, b[5] + 1, MS_S, depth)][max(r - 1, 0)]()
            if depth < 8:
                if d not in (MS_N, MS_S):
                    x = b[0] + 3
                    while x + 3 <= b[3]:
                        r2 = rng.randrange(5)
                        if r2 == 0: self.add(x, b[1], b[2] - 1, MS_N, depth + 1)
                        elif r2 == 1: self.add(x, b[1], b[5] + 1, MS_S, depth + 1)
                        x += 5
                else:
                    z = b[2] + 3
                    while z + 3 <= b[5]:
                        r2 = rng.randrange(5)
                        if r2 == 0: self.add(b[0] - 1, b[1], z, MS_W, depth + 1)
                        elif r2 == 1: self.add(b[3] + 1, b[1], z, MS_E, depth + 1)
                        z += 5
        elif k == "crossing":
            d = p.d
            outs = {MS_N: [(b[0] + 1, b[2] - 1, MS_N), (b[0] - 1, b[2] + 1, MS_W), (b[3] + 1, b[2] + 1, MS_E)],
                    MS_S: [(b[0] + 1, b[5] + 1, MS_S), (b[0] - 1, b[2] + 1, MS_W), (b[3] + 1, b[2] + 1, MS_E)],
                    MS_W: [(b[0] + 1, b[2] - 1, MS_N), (b[0] + 1, b[5] + 1, MS_S), (b[0] - 1, b[2] + 1, MS_W)],
                    MS_E: [(b[0] + 1, b[2] - 1, MS_N), (b[0] + 1, b[5] + 1, MS_S), (b[3] + 1, b[2] + 1, MS_E)]}[d]
            for x, z, dd in outs:
                self.add(x, b[1], z, dd, depth)
            if p.attrs["tall"]:
                for x, z, dd in [(b[0] + 1, b[2] - 1, MS_N), (b[0] - 1, b[2] + 1, MS_W), (b[3] + 1, b[2] + 1, MS_E), (b[0] + 1, b[5] + 1, MS_S)]:
                    if rng.random() < 0.5:
                        self.add(x, b[1] + 4, z, dd, depth)
        elif k == "stairs":
            d = p.d
            self.add(*{MS_N: (b[0], b[1], b[2] - 1), MS_S: (b[0], b[1], b[5] + 1), MS_W: (b[0] - 1, b[1], b[2]), MS_E: (b[3] + 1, b[1], b[2])}[d], d, depth)

    def build(self):
        rng = self.rng
        x, z = 2, 2
        self.start = MSPiece("room", (x, 50, z, x + 7 + rng.randrange(6), 54 + rng.randrange(6), z + 7 + rng.randrange(6)), None, 0)
        self.pieces = [self.start]
        self.children(self.start)
        lo, hi = min(p.box[1] for p in self.pieces), max(p.box[4] for p in self.pieces)
        top = hi - lo + 1 - 64 + 1
        if top < 53:
            top += rng.randrange(53 - top)
        self.shift = top - hi
        return self.pieces


def mineshaft_blocks(rng, p, t):
    """What a piece holds, counted from its postProcess with the same random draws, as if it were in solid stone."""
    k, a = p.kind, p.attrs
    t[("piece", k)] += 1
    if k == "crossing":
        t[("crossing", "two floors" if a["tall"] else "one floor")] += 1
        t[("block", "planks")] += 4 * (7 if a["tall"] else 3)
        t[("in a crossing", "planks")] += 4 * (7 if a["tall"] else 3)
        return
    if k != "corridor":
        return
    n = a["sections"]
    length = n * 5 - 1
    t[("corridor", "sections")] += n
    webs = set()
    if a["spider"]:
        t[("corridor", "spider corridor")] += 1
        for y in (0, 1):
            for x in range(3):
                for z in range(length + 1):
                    if rng.random() <= 0.6:
                        webs.add((x, y, z))
    if a["rails"]:
        t[("corridor", "with rails")] += 1
    for i in range(n):
        z = 2 + i * 5
        for x in (0, 2):  # the support's fences take what's there
            for y in (0, 1):
                webs.discard((x, y, z))
        t[("block", "fences")] += 4
        if rng.randrange(4) == 0:
            t[("block", "planks")] += 2
        else:
            t[("block", "planks")] += 3
            for _ in range(2):
                if rng.random() < 0.05:
                    t[("block", "torches")] += 1
        for chance, x, zz in [(0.1, 0, z - 1), (0.1, 2, z - 1), (0.1, 0, z + 1), (0.1, 2, z + 1), (0.05, 0, z - 2), (0.05, 2, z - 2), (0.05, 0, z + 2), (0.05, 2, z + 2)]:
            if rng.random() < chance:
                webs.add((x, 2, zz))
        for x, zz in ((2, z - 1), (0, z + 1)):
            if rng.randrange(100) == 0:
                if (x, 0, zz) in webs:
                    t[("chest minecart lost to a cobweb",)] += 1
                else:
                    t[("chest minecart",)] += 1
                    t[("block", "rails (under chest minecarts)")] += 1
                    t[("chest minecart", "in a spider corridor" if a["spider"] else "in a corridor with rails" if a["rails"] else "in a plain corridor")] += 1
        if a["spider"] and not t.get(("_spawner", id(p))):
            sz = z - 1 + rng.randrange(3)
            t[("_spawner", id(p))] = 1
            webs.discard((1, 0, sz))
            t[("spawner",)] += 1
    t[("block", "cobwebs")] += len(webs)
    if a["spider"]:
        t[("in a spider corridor", "cobwebs")] += len(webs)
    if a["rails"]:
        for z in range(length + 1):
            if rng.random() < 0.7:
                t[("block", "rails")] += 1


def mineshaft_tally(ms, pieces, rng):
    t = Counter()
    t[("pieces",)] += len(pieces)
    for p in pieces:
        mineshaft_blocks(rng, p, t)
    for k in [k for k in t if k[0] == "_spawner"]:
        del t[k]
    t[("depth", "deepest piece")] += max(p.depth for p in pieces)
    xs = [v for p in pieces for v in (p.box[0], p.box[3])]
    zs = [v for p in pieces for v in (p.box[2], p.box[5])]
    t[("size", "across (x or z, the wider)")] += max(max(xs) - min(xs), max(zs) - min(zs)) + 1
    t[("size", "high")] += max(p.box[4] for p in pieces) - min(p.box[1] for p in pieces) + 1
    t[("Y", "top")] += max(p.box[4] for p in pieces) + ms.shift
    t[("Y", "bottom")] += min(p.box[1] for p in pieces) + ms.shift
    t[("Y", "room's floor")] += ms.start.box[1] + ms.shift
    t[("corridor", "blocks long, all corridors")] += sum(p.attrs["sections"] * 5 for p in pieces if p.kind == "corridor")
    return t


def print_runs(name, runs):
    n = len(runs)
    print(f"\n=== {name} ({n} built)")
    for k in sorted({k for t in runs for k in t}, key=str):
        v = [t[k] for t in runs]
        hist = Counter(round(x) for x in v)
        print(f"  {' · '.join(k)}: mean {sum(v) / n:.3f}, {min(v):g}–{max(v):g}, in {sum(1 for x in v if x) / n:.1%}"
              + (f"; {', '.join(f'{x}: {hist[x] / n:.1%}' for x in sorted(hist))}" if len(hist) <= 12 else ""))
        if len(hist) > 12:
            s = sorted(v)
            print(f"      middle half {s[n // 4]:g}–{s[3 * n // 4]:g}, 5% {s[n // 20]:g}, 95% {s[19 * n // 20]:g}")


def mineshaft_counts(n, seed=1):
    """Build n mineshafts and tell, for each thing in them, its mean, least and most, and how many mineshafts have it."""
    rng, runs = random.Random(seed), []
    for _ in range(n):
        ms = Mineshaft(rng)
        runs.append(mineshaft_tally(ms, ms.build(), rng))
    print_runs("mineshaft", runs)


# ---------- The woodland mansion: Java's WoodlandMansionPieces ----------
# The mansion isn't a jigsaw: its layout is in code (26.3's WoodlandMansionStructure and WoodlandMansionPieces, from memory of them), and
# its rooms are templates (structure/woodland_mansion) whose data markers the code acts on: "ChestWest", "ChestSouth", "ChestNorth" (a
# chest of chests/woodland_mansion), "Warrior" (a vindicator), "Mage" (an evoker) and "Group of Allays" (half the times 1 to 3 allays: the 50% is
# the Minecraft Wiki's, the Allay page's). Ported as it is:
#   - MansionGrid: an 11 by 11 grid of 8-block cells, its outside blocked (5). Rows 0, 1, 9 and 10 are blocked; the entrance (3) is cells
#     7–8 by 4–5, with a room cell (2) west of it, corridors (1) north and south of it and cells 9–10 by 2–7 blocked. Four corridors are
#     dug west from beside it (recursiveCorridor: 6, 6, 3 and 3 cells long). Each step tries 8 times to turn a random way (not back, and
#     east only half the times it's drawn) where the next two cells are clear, and recurses there; then the clear cells round it become
#     rooms (2). Then cleanEdges, while it changes anything: a clear cell with 3 or 4 house neighbours, or 2 and at most 1 diagonal, is a
#     room.
#   - identifyRooms, for the first and second floors from that one grid, each on its own: the room cells shuffled; each not yet in a room
#     starts one: 2x2 if the three cells right and below (or left and below, or left and above) are free room cells, else 1x2 with the
#     right, below, left or above cell, else 1x1. A door goes on a random corner of it that touches a corridor (trying the others in a set
#     order); with none, the room has no door. Its first cell (or the door's) is its origin.
#   - the third floor (setupThirdFloor): one of the second floor's 1x2 rooms with a door is the stairs (c_stairs or d_stairs); over its far
#     cell a corridor of 4 is dug, in a random clear direction, and cleanEdges, inside the house's outline. With no such room or no clear
#     direction there's no third floor. Its rooms are identified as the others'.
#   - each room, from its origin: a 1x1 with a door gets one of the floor's 1x1s (first floor 1x1_a1–a5, the others 1x1_b1–b5); with
#     none, a secret 1x1_as1–as4. A 1x2 with its door on a long side gets 1x2_a1–a9 (first) or 1x2_c1–c4 (upper); with its door at an
#     end 1x2_b1–b5 or 1x2_d1–d5; the stairs room c_stairs or d_stairs; with no door a secret 1x2_s1–s2 (first) or 1x2_se1 (upper). A 2x2
#     with a door gets 2x2_a1–a4 (first) or 2x2_b1–b5 (upper), with none the secret 2x2_s1. Each pick is uniform.
#   - corridors: a corridor_floor in each corridor cell, carpets between corridor cells; indoor walls between rooms and corridors, a door
#     piece where the door is; the outer walls (wall_flat on the first floor, wall_window above) along the outline, wall_corner at each
#     outer corner; the entrance; and the roofs (roof, roof_front at the edges, roof_corner and roof_inner_corner, small_wall round
#     where the third floor rises).
# Not modelled, as it's the land's: the mansion is only made where the ground's lowest corner (of a square round its middle) is at Y 60
# or more, and cobblestone is filled under its first floor down to the ground. Pieces never clash (each cell is one piece), so nothing
# is dropped. Blocks are summed over every piece placed, so a block where two pieces meet (a wall over a floor's edge) can count twice.
MN_N, MN_E, MN_S, MN_W, MN_UP = (0, -1), (1, 0), (0, 1), (-1, 0), "up"
MN_CW = {MN_N: MN_E, MN_E: MN_S, MN_S: MN_W, MN_W: MN_N}
MN_CCW = {v: k for k, v in MN_CW.items()}
MN_OPP = {MN_N: MN_S, MN_S: MN_N, MN_E: MN_W, MN_W: MN_E}
MN_HORIZONTAL = [MN_N, MN_E, MN_S, MN_W]
MN_2D = [MN_S, MN_W, MN_N, MN_E]  # Direction.from2DDataValue
R1x1, R1x2, R2x2, ORIGIN, DOOR, STAIRS, CORR = 65536, 131072, 262144, 1048576, 2097152, 4194304, 8388608


class MGrid:
    def __init__(self, w, h, outside):
        self.w, self.h, self.outside = w, h, outside
        self.g = [[0] * h for _ in range(w)]

    def set(self, x, y, v):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x][y] = v

    def fill(self, x0, y0, x1, y1, v):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.set(x, y, v)

    def get(self, x, y):
        return self.g[x][y] if 0 <= x < self.w and 0 <= y < self.h else self.outside

    def setif(self, x, y, old, v):
        if self.get(x, y) == old:
            self.set(x, y, v)

    def edges_to(self, x, y, v):
        return self.get(x - 1, y) == v or self.get(x + 1, y) == v or self.get(x, y + 1) == v or self.get(x, y - 1) == v


def is_house(g, x, y):
    return g.get(x, y) in (1, 2, 3, 4)


class Mansion:
    FIRST = {"1x1": lambda r: f"1x1_a{r.randrange(5) + 1}", "1x1s": lambda r: f"1x1_as{r.randrange(4) + 1}",
             "side": lambda r, st: f"1x2_a{r.randrange(9) + 1}", "front": lambda r, st: f"1x2_b{r.randrange(5) + 1}",
             "1x2s": lambda r: f"1x2_s{r.randrange(2) + 1}", "2x2": lambda r: f"2x2_a{r.randrange(4) + 1}", "2x2s": lambda r: "2x2_s1"}
    UPPER = {"1x1": lambda r: f"1x1_b{r.randrange(5) + 1}", "1x1s": lambda r: f"1x1_as{r.randrange(4) + 1}",
             "side": lambda r, st: "1x2_c_stairs" if st else f"1x2_c{r.randrange(4) + 1}",
             "front": lambda r, st: "1x2_d_stairs" if st else f"1x2_d{r.randrange(5) + 1}",
             "1x2s": lambda r: "1x2_se1", "2x2": lambda r: f"2x2_b{r.randrange(5) + 1}", "2x2s": lambda r: "2x2_s1"}

    def __init__(self, rng):
        self.rng = rng
        ex, ey = self.ex, self.ey = 7, 4
        g = self.base = MGrid(11, 11, 5)
        g.fill(ex, ey, ex + 1, ey + 1, 3)
        g.fill(ex - 1, ey, ex - 1, ey + 1, 2)
        g.fill(ex + 2, ey - 2, ex + 3, ey + 3, 5)
        g.fill(ex + 1, ey - 2, ex + 1, ey - 1, 1)
        g.fill(ex + 1, ey + 2, ex + 1, ey + 3, 1)
        g.set(ex - 1, ey - 1, 1)
        g.set(ex - 1, ey + 2, 1)
        g.fill(0, 0, 11, 1, 5)
        g.fill(0, 9, 11, 11, 5)
        self.corridor(g, ex, ey - 2, MN_W, 6)
        self.corridor(g, ex, ey + 3, MN_W, 6)
        self.corridor(g, ex - 2, ey - 1, MN_W, 3)
        self.corridor(g, ex - 2, ey + 2, MN_W, 3)
        while self.clean(g):
            pass
        self.rooms = [MGrid(11, 11, 5) for _ in range(3)]
        self.identify(g, self.rooms[0])
        self.identify(g, self.rooms[1])
        self.rooms[0].fill(ex + 1, ey, ex + 1, ey + 1, CORR)
        self.rooms[1].fill(ex + 1, ey, ex + 1, ey + 1, CORR)
        self.third = MGrid(11, 11, 5)
        self.setup_third()
        self.identify(self.third, self.rooms[2])

    def corridor(self, g, x, y, d, n):
        if n <= 0:
            return
        rng = self.rng
        g.set(x, y, 1)
        g.setif(x + d[0], y + d[1], 0, 1)
        for _ in range(8):
            d1 = MN_2D[rng.randrange(4)]
            if d1 != MN_OPP[d] and (d1 != MN_E or not rng.random() < 0.5):
                j, k = x + d[0], y + d[1]
                if g.get(j + d1[0], k + d1[1]) == 0 and g.get(j + d1[0] * 2, k + d1[1] * 2) == 0:
                    self.corridor(g, x + d[0] + d1[0], y + d[1] + d1[1], d1, n - 1)
                    break
        a, b = MN_CW[d], MN_CCW[d]
        for dx, dy in ((a[0], a[1]), (b[0], b[1]), (d[0] + a[0], d[1] + a[1]), (d[0] + b[0], d[1] + b[1]),
                       (d[0] * 2, d[1] * 2), (a[0] * 2, a[1] * 2), (b[0] * 2, b[1] * 2)):
            g.setif(x + dx, y + dy, 0, 2)

    @staticmethod
    def clean(g):
        changed = False
        for i in range(g.h):
            for j in range(g.w):
                if g.get(j, i) == 0:
                    k = is_house(g, j + 1, i) + is_house(g, j - 1, i) + is_house(g, j, i + 1) + is_house(g, j, i - 1)
                    if k >= 3:
                        g.set(j, i, 2)
                        changed = True
                    elif k == 2:
                        l = is_house(g, j + 1, i + 1) + is_house(g, j - 1, i + 1) + is_house(g, j + 1, i - 1) + is_house(g, j - 1, i - 1)
                        if l <= 1:
                            g.set(j, i, 2)
                            changed = True
        return changed

    def room_dir(self, x, y, floor, rid):
        for d in MN_HORIZONTAL:
            if (self.rooms[floor].get(x + d[0], y + d[1]) & 65535) == rid:
                return d
        return None

    def setup_third(self):
        rng, sg, t = self.rng, self.rooms[1], self.third
        cands = [(j, i) for i in range(t.h) for j in range(t.w) if (sg.get(j, i) & 983040) == R1x2 and sg.get(j, i) & DOOR]
        if not cands:
            t.fill(0, 0, t.w, t.h, 5)
            return
        a, b = cands[rng.randrange(len(cands))]
        v = sg.get(a, b)
        sg.set(a, b, v | STAIRS)
        d = self.room_dir(a, b, 1, v & 65535)
        x2, y2 = a + d[0], b + d[1]
        for j1 in range(t.h):
            for k1 in range(t.w):
                if not is_house(self.base, k1, j1):
                    t.set(k1, j1, 5)
                elif (k1, j1) == (a, b):
                    t.set(k1, j1, 3)
                elif (k1, j1) == (x2, y2):
                    t.set(k1, j1, 3)
                    self.rooms[2].set(k1, j1, CORR)
        dirs = [dd for dd in MN_HORIZONTAL if t.get(x2 + dd[0], y2 + dd[1]) == 0]
        if not dirs:
            t.fill(0, 0, t.w, t.h, 5)
            sg.set(a, b, v)
            return
        dd = dirs[rng.randrange(len(dirs))]
        self.corridor(t, x2 + dd[0], y2 + dd[1], dd, 4)
        while self.clean(t):
            pass

    def identify(self, g, rooms):
        rng = self.rng
        cells = [(j, i) for i in range(g.h) for j in range(g.w) if g.get(j, i) == 2]
        for i in range(len(cells) - 1, 0, -1):  # Util.shuffle
            k = rng.randrange(i + 1)
            cells[i], cells[k] = cells[k], cells[i]
        rid = 10
        free = lambda x, y: rooms.get(x, y) == 0 and g.get(x, y) == 2
        for l, l3 in cells:
            if rooms.get(l, l3) != 0:
                continue
            i1 = i4 = l
            j1 = k1 = l3
            kind = R1x1
            if free(l + 1, l3) and free(l, l3 + 1) and free(l + 1, l3 + 1):
                i4, k1, kind = l + 1, l3 + 1, R2x2
            elif free(l - 1, l3) and free(l, l3 + 1) and free(l - 1, l3 + 1):
                i1, k1, kind = l - 1, l3 + 1, R2x2
            elif free(l - 1, l3) and free(l, l3 - 1) and free(l - 1, l3 - 1):
                i1, j1, kind = l - 1, l3 - 1, R2x2
            elif free(l + 1, l3):
                i4, kind = l + 1, R1x2
            elif free(l, l3 + 1):
                k1, kind = l3 + 1, R1x2
            elif free(l - 1, l3):
                i1, kind = l - 1, R1x2
            elif free(l, l3 - 1):
                j1, kind = l3 - 1, R1x2
            i2 = i1 if rng.random() < 0.5 else i4
            j2 = j1 if rng.random() < 0.5 else k1
            door = DOOR
            if not g.edges_to(i2, j2, 1):
                i2 = i4 if i2 == i1 else i1
                j2 = k1 if j2 == j1 else j1
                if not g.edges_to(i2, j2, 1):
                    j2 = k1 if j2 == j1 else j1
                    if not g.edges_to(i2, j2, 1):
                        i2 = i4 if i2 == i1 else i1
                        j2 = k1 if j2 == j1 else j1
                        if not g.edges_to(i2, j2, 1):
                            door, i2, j2 = 0, i1, j1
            for y in range(j1, k1 + 1):
                for x in range(i1, i4 + 1):
                    rooms.set(x, y, (ORIGIN | door | kind | rid) if (x, y) == (i2, j2) else (kind | rid))
            rid += 1

    def outer_walls(self, g, sx, sy, ex, ey, t, wall):
        """traverseOuterWalls: walk the outline, a wall piece every cell and a corner at each outer turn."""
        i, j, d = sx, sy, MN_S
        start = MN_S
        while True:
            if not is_house(g, i + d[0], j + d[1]):
                t[("piece", "wall_corner")] += 1
                d = MN_CW[d]
                if (i, j, d) != (ex, ey, start):
                    t[("piece", wall)] += 1
            elif is_house(g, i + d[0] + MN_CCW[d][0], j + d[1] + MN_CCW[d][1]):
                i, j = i + d[0], j + d[1]
                d = MN_CCW[d]
            else:
                i, j = i + d[0], j + d[1]
                if (i, j, d) != (ex, ey, start):
                    t[("piece", wall)] += 1
            if (i, j, d) == (ex, ey, start):
                return

    def roof(self, g, above, t):
        H = lambda x, y: is_house(g, x, y)
        for i in range(g.h):
            for j in range(g.w):
                if H(j, i) and not (above and is_house(above, j, i)):
                    t[("piece", "roof")] += 1
                    t[("piece", "roof_front")] += (not H(j + 1, i)) + (not H(j - 1, i)) + (not H(j, i - 1)) + (not H(j, i + 1))
                    for dx in (1, -1):
                        if not H(j + dx, i):
                            for dy in (-1, 1):
                                if not H(j, i + dy):
                                    t[("piece", "roof_corner")] += 1
                                elif H(j + dx, i + dy):
                                    t[("piece", "roof_inner_corner")] += 1
                if above and H(j, i) and is_house(above, j, i):
                    t[("piece", "small_wall")] += (not H(j + 1, i)) + (not H(j - 1, i)) + (not H(j, i - 1)) + (not H(j, i + 1))
                    for dx in (1, -1):
                        if not H(j + dx, i):
                            t[("piece", "small_wall_corner")] += (not H(j, i - 1)) + (not H(j, i + 1))

    def build(self):
        """The pieces' names, counted, and the rooms placed: [(floor, template, kind)]."""
        rng, t, placed = self.rng, Counter(), []
        base, third = self.base, self.third
        t[("piece", "entrance")] += 1
        sx, sy = self.ex + 1, self.ey + 1
        self.outer_walls(base, sx, sy, self.ex + 1, self.ey, t, "wall_flat")
        self.outer_walls(base, sx, sy, self.ex + 1, self.ey, t, "wall_window")
        found = next(((l, k) for k in range(third.h) for l in range(third.w - 1, -1, -1) if is_house(third, l, k)), None)
        if found:
            t[("piece", "wall_window")] += 1
            self.outer_walls(third, found[0], found[1], found[0], found[1], t, "wall_window")
        self.roof(base, third, t)
        self.roof(third, None, t)
        for fl in range(3):
            rooms, g = self.rooms[fl], (third if fl == 2 else base)
            coll = self.FIRST if fl == 0 else self.UPPER
            for y in range(g.h):
                for x in range(g.w):
                    if g.get(x, y) == 1:
                        t[("piece", "corridor_floor")] += 1
                        for dx, dy, name in ((0, -1, "carpet_north"), (1, 0, "carpet_east"), (0, 1, "carpet_south_1" if fl == 0 else "carpet_south_2"),
                                             (-1, 0, "carpet_west_1" if fl == 0 else "carpet_west_2")):
                            if g.get(x + dx, y + dy) == 1 or rooms.get(x + dx, y + dy) & CORR:
                                t[("piece", name)] += 1
            wall, doorp = ("indoors_wall_1", "indoors_door_1") if fl == 0 else ("indoors_wall_2", "indoors_door_2")
            for y in range(g.h):
                for x in range(g.w):
                    f1 = fl == 2 and g.get(x, y) == 3
                    if not (g.get(x, y) == 2 or f1):
                        continue
                    v = rooms.get(x, y)
                    kind, rid = v & 983040, v & 65535
                    f1 = f1 and bool(v & CORR)
                    doors = [d for d in MN_HORIZONTAL if g.get(x + d[0], y + d[1]) == 1] if v & DOOR else []
                    d1 = doors[rng.randrange(len(doors))] if doors else (MN_UP if v & ORIGIN else None)
                    same = lambda xx, yy: (rooms.get(xx, yy) & 65535) == rid
                    if is_house(g, x - 1, y) and not same(x - 1, y):
                        t[("piece", doorp if d1 == MN_W else wall)] += 1
                    if g.get(x + 1, y) == 1 and not f1:
                        t[("piece", doorp if d1 == MN_E else wall)] += 1
                    if is_house(g, x, y + 1) and not same(x, y + 1):
                        t[("piece", doorp if d1 == MN_S else wall)] += 1
                    if g.get(x, y - 1) == 1 and not f1:
                        t[("piece", doorp if d1 == MN_N else wall)] += 1
                    if kind == R1x1:
                        name = coll["1x1"](rng) if d1 in MN_HORIZONTAL else coll["1x1s"](rng)
                        placed.append((fl, name, "1x1"))
                    elif kind == R1x2 and d1 is not None:
                        front = self.room_dir(x, y, fl, rid)
                        st = bool(v & STAIRS)
                        if d1 == MN_UP:
                            name = coll["1x2s"](rng)
                        elif d1 in (front, MN_OPP[front]):
                            name = coll["front"](rng, st)
                        else:
                            name = coll["side"](rng, st)
                        placed.append((fl, name, "1x2"))
                    elif kind == R2x2 and d1 is not None:
                        placed.append((fl, coll["2x2"](rng) if d1 != MN_UP else coll["2x2s"](rng), "2x2"))
        for fl, name, _ in placed:
            t[("piece", name)] += 1
        self.has_third = found is not None
        return t, placed


MANSION_SECRET = {"1x1_as1": "X room", "1x1_as2": "Spider room", "1x1_as3": "Obsidian room", "1x1_as4": "Birch pillar room",
                  "1x2_s1": "Clean chest room", "1x2_s2": "Fake End portal room", "1x2_se1": "Attic room", "2x2_s1": "Lava room"}


def mansion_templates(data):
    """Every template's blocks (air, structure voids and data markers left out), data markers and fixed chest contents."""
    out = {}
    for f in sorted((data.base / "structure" / "woodland_mansion").glob("*.nbt")):
        tp = nbt(f)
        pal = tp["palette"] if "palette" in tp else tp["palettes"][0]
        blocks, markers, fixed = Counter(), Counter(), []
        for b in tp["blocks"]:
            stt = pal[b["state"]]
            name = stt.get("Name", stt.get("id", "")).replace("minecraft:", "")
            e = b.get("nbt", {})
            if name == "structure_block" and e.get("mode") == "DATA":
                markers[e.get("metadata", "")] += 1
                continue
            if name in ("air", "structure_void", "jigsaw"):
                continue
            blocks[name] += 1
            if name in ("chest", "trapped_chest"):
                fixed.append((name, tuple((i["id"].replace("minecraft:", ""), i["count"], json.dumps(i.get("components", {}))) for i in e.get("Items", []))))
        out[f.stem] = {"blocks": blocks, "markers": markers, "fixed": fixed}
    return out


def mansion_counts(data, n, seed=1, loot=None):
    """Build n mansions and tell how many of each room, chest, mob and notable block they have, and how often each secret room."""
    rng, runs, tps = random.Random(seed), [], mansion_templates(data)
    for _ in range(n):
        m = Mansion(rng)
        pieces, placed = m.build()
        t = Counter()
        t[("third floor",)] += m.has_third
        for fl in range(3):
            t[("rooms", f"floor {fl + 1}")] += sum(1 for f, _, _ in placed if f == fl)
            t[("corridor cells", f"floor {fl + 1}")] += sum(1 for y in range(11) for x in range(11) if (m.third if fl == 2 else m.base).get(x, y) == 1)
        cells = [(x, y) for y in range(11) for x in range(11) if is_house(m.base, x, y)]
        t[("size", "cells across x")] += max(x for x, _ in cells) - min(x for x, _ in cells) + 1
        t[("size", "cells across y")] += max(y for _, y in cells) - min(y for _, y in cells) + 1
        t[("size", "house cells, floors 1 and 2")] += len(cells)
        t[("size", "house cells, floor 3")] += sum(1 for y in range(11) for x in range(11) if is_house(m.third, x, y))
        for fl, name, size in placed:
            t[("room", name)] += 1
            t[("room", name, f"floor {fl + 1}")] += 1
            t[("rooms", size)] += 1
            if name in MANSION_SECRET:
                t[("secret", MANSION_SECRET[name])] += 1
                t[("secret", "any")] += 1
        for (_, name), k in pieces.items():
            tp = tps[name]
            for b, c in tp["blocks"].items():
                t[("block", b)] += c * k
            for mk, c in tp["markers"].items():
                if mk.startswith("Chest"):
                    t[("chest",)] += c * k
                    t[("chest", "in", name)] += c * k
                elif mk == "Warrior":
                    t[("vindicator",)] += c * k
                    t[("vindicator", "in", name)] += c * k
                elif mk == "Mage":
                    t[("evoker",)] += c * k
                    t[("evoker", "in", name)] += c * k
                elif mk == "Group of Allays":
                    for _ in range(c * k):
                        t[("allay", "cells")] += 1
                        if rng.random() < 0.5:  # the Minecraft Wiki's Allay page: a 50% chance, in groups of 1 to 3
                            t[("allay",)] += rng.randrange(3) + 1
            for kind, items in tp["fixed"]:
                t[("fixed " + kind, name, ", ".join(f"{i}×{c}{'' if comp == '{}' else ' ' + comp}" for i, c, comp in items) or "empty")] += k
        runs.append(t)
    print_runs("woodland mansion", runs)
    if loot:
        # Each find's chance that a mansion has one, in either edition: 1 − the mean over the mansions of (1 − its chance a chest) ** chests.
        tables = [json.loads(line.split(": ", 1)[1].rstrip().rstrip(",")) for line in pathlib.Path(loot).read_text().splitlines()
                  if line.startswith('  "chests/woodland_mansion": ')]
        print("\n=== a mansion's chests: the chance it has at least one (java, bedrock)")
        for row in tables[0]:
            other = next((r for r in tables[1] if r[0] == row[0]), None)
            share = lambda p: 1 - sum((1 - p) ** t[("chest",)] for t in runs) / n
            print(f"  {row[0]} {row[1]}: {share(row[4]):.1%}, {share(other[4]) if other else 0:.1%}")


# ---------- The ocean monument: Java's OceanMonumentPieces ----------
# The monument has no templates and no jigsaws: it's one piece in code (26.3's OceanMonumentStructure and OceanMonumentPieces, from
# memory of them), a building 58 by 23 by 58 at Y 39 (its bounding box: Y 39 to 61), with its rooms as child pieces. Ported as it is:
#   - the room graph (MonumentBuilding.generateRoomGraph): a grid of rooms 8 by 4 by 8, 5 wide (x) and 4 deep (z) on the first two
#     floors and 3 by 2 (x 1 to 3, z 0 and 1) on the third; each joined to its neighbours. The entrance room is (2, 0, 0); (2, 2, 0)
#     joins the penthouse above, (0, 1, 0) and (4, 1, 0) the two wings. The core room is (0 to 3 at random, 0, 2), 2 by 2 by 2, and
#     claims its seven neighbours. The rooms are shuffled, and each in turn tries 5 times to close one of its 6 openings at random,
#     up to 2 of them, keeping a closing only if both sides can still reach the entrance (RoomDefinition.findSource).
#   - the fitters, tried in this order on every room not yet claimed: double XY (2 wide, 2 high), double YZ, double Z, double X, double Y,
#     simple top (the sponge room: no opening but down), simple (one of three designs, nextInt(3)). Then the two wings (one random int:
#     each its & 1, the second one more) and the penthouse.
#   - what each piece holds, from its postAddPiece (postProcess) as the code places it: every generateBox, placeBlock, water box
#     (which clears) and generateBoxOnFillOnly (only into water), in the order the game runs them, the building's own first, then its
#     rooms in the order they were made. So a block later pieces overwrite is counted once, as what it ends up.
# The building's 23 pillars (4 by 4 each) go from its base down to the sea floor: 368 prismarine bricks at its base and 368 more for
# every block the floor is lower; not counted here. Where the sea floor is higher than its base, it's cut away. The chunk checks
# (chunkIntersects) are left out: they only skip work outside the chunk. Elder guardians: one placed by each wing room and the
# penthouse (spawnElder), always 3.
MO_GRAY, MO_LIGHT, MO_BLACK, MO_LAMP, MO_SPONGE, MO_GOLD = 1, 2, 3, 4, 5, 6
MO_NAMES = {MO_GRAY: "prismarine", MO_LIGHT: "prismarine_bricks", MO_BLACK: "dark_prismarine", MO_LAMP: "sea_lantern",
            MO_SPONGE: "wet_sponge", MO_GOLD: "gold_block"}
MO_DOWN, MO_UP, MO_NORTH, MO_SOUTH, MO_WEST, MO_EAST = range(6)  # Direction.get3DDataValue
MO_STEP = {MO_DOWN: (0, -1, 0), MO_UP: (0, 1, 0), MO_NORTH: (0, 0, -1), MO_SOUTH: (0, 0, 1), MO_WEST: (-1, 0, 0), MO_EAST: (1, 0, 0)}
MO_OPP = {MO_DOWN: MO_UP, MO_UP: MO_DOWN, MO_NORTH: MO_SOUTH, MO_SOUTH: MO_NORTH, MO_WEST: MO_EAST, MO_EAST: MO_WEST}


class MORoom:
    def __init__(self, index):
        self.index, self.conn, self.open = index, [None] * 6, [False] * 6
        self.claimed = self.source = False
        self.scan = 0

    def connect(self, d, other):
        self.conn[d], other.conn[MO_OPP[d]] = other, self

    def update(self):
        self.open = [c is not None for c in self.conn]

    def find_source(self, scan):
        if self.source:
            return True
        self.scan = scan
        return any(self.conn[i] is not None and self.open[i] and self.conn[i].scan != scan and self.conn[i].find_source(scan) for i in range(6))

    def special(self):
        return self.index >= 75

    def openings(self):
        return sum(self.open)


def mo_index(x, y, z):
    return y * 25 + z * 5 + x


class MonumentGrid:
    """The building's blocks, in its own coordinates (x, z 0 to 57; y −1 to 23), and which piece placed each."""
    def __init__(self):
        import numpy as np
        self.np = np
        self.b = np.zeros((60, 26, 60), np.int8)
        self.who = np.zeros((60, 26, 60), np.int16)
        self.piece, self.ox, self.oy, self.oz = 0, 0, 0, 0

    def at(self, ox, oy, oz, piece):
        self.ox, self.oy, self.oz, self.piece = ox, oy + 1, oz, piece

    def sl(self, x0, y0, z0, x1, y1, z1):
        return (slice(self.ox + min(x0, x1), self.ox + max(x0, x1) + 1), slice(self.oy + min(y0, y1), self.oy + max(y0, y1) + 1),
                slice(self.oz + min(z0, z1), self.oz + max(z0, z1) + 1))

    def box(self, x0, y0, z0, x1, y1, z1, block):
        s = self.sl(x0, y0, z0, x1, y1, z1)
        self.b[s], self.who[s] = block, self.piece

    def put(self, x, y, z, block):
        self.box(x, y, z, x, y, z, block)

    def water(self, x0, y0, z0, x1, y1, z1):
        s = self.sl(x0, max(y0, -1), z0, x1, min(y1, 24), z1)
        self.b[s], self.who[s] = 0, 0

    def fill_only(self, x0, y0, z0, x1, y1, z1, block):
        s = self.sl(x0, y0, z0, x1, y1, z1)
        empty = self.b[s] == 0
        self.b[s][empty] = block
        self.who[s][empty] = self.piece


def mo_floor(g, x, z, down):
    if down:
        g.box(x + 0, 0, z + 0, x + 2, 0, z + 7, MO_GRAY)
        g.box(x + 5, 0, z + 0, x + 7, 0, z + 7, MO_GRAY)
        g.box(x + 3, 0, z + 0, x + 4, 0, z + 2, MO_GRAY)
        g.box(x + 3, 0, z + 5, x + 4, 0, z + 7, MO_GRAY)
        g.box(x + 3, 0, z + 2, x + 4, 0, z + 2, MO_LIGHT)
        g.box(x + 3, 0, z + 5, x + 4, 0, z + 5, MO_LIGHT)
        g.box(x + 2, 0, z + 3, x + 2, 0, z + 4, MO_LIGHT)
        g.box(x + 5, 0, z + 3, x + 5, 0, z + 4, MO_LIGHT)
    else:
        g.box(x, 0, z, x + 7, 0, z + 7, MO_GRAY)


# -- the building (MonumentBuilding.postProcess, its own parts) --
def mo_wing(g, flipped, xo):
    g.box(xo, 0, 0, xo + 24, 0, 20, MO_GRAY)
    g.water(xo, 1, 0, xo + 24, 10, 20)
    for i in range(4):
        g.box(xo + i, i + 1, i, xo + i, i + 1, 20, MO_LIGHT)
        g.box(xo + i + 7, i + 5, i + 7, xo + i + 7, i + 5, 20, MO_LIGHT)
        g.box(xo + 17 - i, i + 5, i + 7, xo + 17 - i, i + 5, 20, MO_LIGHT)
        g.box(xo + 24 - i, i + 1, i, xo + 24 - i, i + 1, 20, MO_LIGHT)
        g.box(xo + i + 1, i + 1, i, xo + 23 - i, i + 1, i, MO_LIGHT)
        g.box(xo + i + 8, i + 5, i + 7, xo + 16 - i, i + 5, i + 7, MO_LIGHT)
    g.box(xo + 4, 4, 4, xo + 6, 4, 20, MO_GRAY)
    g.box(xo + 7, 4, 4, xo + 17, 4, 6, MO_GRAY)
    g.box(xo + 18, 4, 4, xo + 20, 4, 20, MO_GRAY)
    g.box(xo + 11, 8, 11, xo + 13, 8, 20, MO_GRAY)
    for z in (12, 15, 18):
        g.put(xo + 12, 9, z, MO_LIGHT)
    left, right = xo + (19 if flipped else 5), xo + (5 if flipped else 19)
    for z in range(20, 4, -3):
        g.put(left, 5, z, MO_LIGHT)
    for z in range(19, 6, -3):
        g.put(right, 5, z, MO_LIGHT)
    for i in range(4):
        g.put(xo + 24 - (17 - i * 3) if flipped else xo + 17 - i * 3, 5, 5, MO_LIGHT)
    g.put(right, 5, 5, MO_LIGHT)
    g.box(xo + 11, 1, 12, xo + 13, 7, 12, MO_GRAY)
    g.box(xo + 12, 1, 11, xo + 12, 7, 13, MO_GRAY)


def mo_entrance_archs(g):
    g.water(25, 0, 0, 32, 8, 20)
    for i in range(4):
        z = 5 + i * 4
        g.box(24, 2, z, 24, 4, z, MO_LIGHT)
        g.box(22, 4, z, 23, 4, z, MO_LIGHT)
        g.put(25, 5, z, MO_LIGHT)
        g.put(26, 6, z, MO_LIGHT)
        g.put(26, 5, z, MO_LAMP)
        g.box(33, 2, z, 33, 4, z, MO_LIGHT)
        g.box(34, 4, z, 35, 4, z, MO_LIGHT)
        g.put(32, 5, z, MO_LIGHT)
        g.put(31, 6, z, MO_LIGHT)
        g.put(31, 5, z, MO_LAMP)
        g.box(27, 6, z, 30, 6, z, MO_GRAY)


def mo_entrance_wall(g):
    for a in [(15, 0, 42, 0), (21, 12, 36, 12), (17, 11, 40, 11), (16, 10, 41, 10), (16, 6, 41, 6), (17, 5, 40, 5), (21, 4, 36, 4),
              (22, 3, 26, 3), (31, 3, 35, 3), (23, 2, 25, 2), (32, 2, 34, 2)]:
        g.box(a[0], a[1], 21, a[2], a[3], 21, MO_GRAY)
        if a == (15, 0, 42, 0):
            g.water(26, 1, 21, 31, 3, 21)
    g.box(15, 7, 21, 42, 9, 21, MO_GRAY)
    g.box(28, 4, 20, 29, 4, 21, MO_LIGHT)
    for x, y in [(27, 3), (30, 3), (26, 2), (31, 2), (25, 1), (32, 1)]:
        g.put(x, y, 21, MO_LIGHT)
    for i in range(7):
        g.put(28 - i, 6 + i, 21, MO_BLACK)
        g.put(29 + i, 6 + i, 21, MO_BLACK)
    for i in range(4):
        g.put(28 - i, 9 + i, 21, MO_BLACK)
        g.put(29 + i, 9 + i, 21, MO_BLACK)
    g.put(28, 12, 21, MO_BLACK)
    g.put(29, 12, 21, MO_BLACK)
    for i in range(3):
        for y in (8, 9):
            g.put(22 - i * 2, y, 21, MO_BLACK)
            g.put(35 + i * 2, y, 21, MO_BLACK)
    g.water(15, 13, 21, 42, 15, 21)
    for x0, y1, x1 in [(15, 6, 15), (16, 5, 16), (17, 4, 20), (21, 3, 21), (22, 2, 22), (23, 1, 24), (42, 6, 42), (41, 5, 41), (37, 4, 40),
                       (36, 3, 36), (33, 1, 34), (35, 2, 35)]:
        g.water(x0, 1, 21, x1, y1, 21)


def mo_roof(g):
    g.box(21, 0, 22, 36, 0, 36, MO_GRAY)
    g.water(21, 1, 22, 36, 23, 36)
    for i in range(4):
        g.box(21 + i, 13 + i, 21 + i, 36 - i, 13 + i, 21 + i, MO_LIGHT)
        g.box(21 + i, 13 + i, 36 - i, 36 - i, 13 + i, 36 - i, MO_LIGHT)
        g.box(21 + i, 13 + i, 22 + i, 21 + i, 13 + i, 35 - i, MO_LIGHT)
        g.box(36 - i, 13 + i, 22 + i, 36 - i, 13 + i, 35 - i, MO_LIGHT)
    g.box(25, 16, 25, 32, 16, 32, MO_GRAY)
    for x, z in [(25, 25), (32, 25), (25, 32), (32, 32)]:
        g.box(x, 17, z, x, 19, z, MO_LIGHT)
    for (a, b), (c, d) in [((26, 26), (27, 27)), ((26, 31), (27, 30)), ((31, 31), (30, 30)), ((31, 26), (30, 27))]:
        g.put(a, 20, b, MO_LIGHT)
        g.put(c, 21, d, MO_LIGHT)
        g.put(c, 20, d, MO_LAMP)
    g.box(28, 21, 27, 29, 21, 27, MO_GRAY)
    g.box(27, 21, 28, 27, 21, 29, MO_GRAY)
    g.box(28, 21, 30, 29, 21, 30, MO_GRAY)
    g.box(30, 21, 28, 30, 21, 29, MO_GRAY)


def mo_lower_wall(g):
    g.box(0, 0, 21, 6, 0, 57, MO_GRAY)
    g.water(0, 1, 21, 6, 7, 57)
    g.box(4, 4, 21, 6, 4, 53, MO_GRAY)
    for i in range(4):
        g.box(i, i + 1, 21, i, i + 1, 57 - i, MO_LIGHT)
    for z in list(range(23, 53, 3)) + [52]:
        g.put(5, 5, z, MO_LIGHT)
    for i in range(4):
        g.box(i, i + 1, 21, i, i + 1, 57 - i, MO_LIGHT)
    g.box(4, 1, 52, 6, 3, 52, MO_GRAY)
    g.box(5, 1, 51, 5, 3, 53, MO_GRAY)
    g.box(51, 0, 21, 57, 0, 57, MO_GRAY)
    g.water(51, 1, 21, 57, 7, 57)
    g.box(51, 4, 21, 53, 4, 53, MO_GRAY)
    for i in range(4):
        g.box(57 - i, i + 1, 21, 57 - i, i + 1, 57 - i, MO_LIGHT)
    for z in list(range(23, 53, 3)) + [52]:
        g.put(52, 5, z, MO_LIGHT)
    g.box(51, 1, 52, 53, 3, 52, MO_GRAY)
    g.box(52, 1, 51, 52, 3, 53, MO_GRAY)
    g.box(7, 0, 51, 50, 0, 57, MO_GRAY)
    g.water(7, 1, 51, 50, 10, 57)
    for i in range(4):
        g.box(i + 1, i + 1, 57 - i, 56 - i, i + 1, 57 - i, MO_LIGHT)


def mo_middle_wall(g):
    g.box(7, 0, 21, 13, 0, 50, MO_GRAY)
    g.water(7, 1, 21, 13, 10, 50)
    g.box(11, 8, 21, 13, 8, 53, MO_GRAY)
    for i in range(4):
        g.box(i + 7, i + 5, 21, i + 7, i + 5, 54, MO_LIGHT)
    for z in range(21, 46, 3):
        g.put(12, 9, z, MO_LIGHT)
    g.box(44, 0, 21, 50, 0, 50, MO_GRAY)
    g.water(44, 1, 21, 50, 10, 50)
    g.box(44, 8, 21, 46, 8, 53, MO_GRAY)
    for i in range(4):
        g.box(50 - i, i + 5, 21, 50 - i, i + 5, 54, MO_LIGHT)
    for z in range(21, 46, 3):
        g.put(45, 9, z, MO_LIGHT)
    g.box(14, 0, 44, 43, 0, 50, MO_GRAY)
    g.water(14, 1, 44, 43, 10, 50)
    for x in range(12, 46, 3):
        g.put(x, 9, 45, MO_LIGHT)
        g.put(x, 9, 52, MO_LIGHT)
        if x in (12, 18, 24, 33, 39, 45):
            for y, z in [(9, 47), (9, 50), (10, 45), (10, 46), (10, 51), (10, 52), (11, 47), (11, 50), (12, 48), (12, 49)]:
                g.put(x, y, z, MO_LIGHT)
    for i in range(3):
        g.box(8 + i, 5 + i, 54, 49 - i, 5 + i, 54, MO_GRAY)
    g.box(11, 8, 54, 46, 8, 54, MO_LIGHT)
    g.box(14, 8, 44, 43, 8, 53, MO_GRAY)


def mo_upper_wall(g):
    g.box(14, 0, 21, 20, 0, 43, MO_GRAY)
    g.water(14, 1, 22, 20, 14, 43)
    g.box(18, 12, 22, 20, 12, 39, MO_GRAY)
    g.box(18, 12, 21, 20, 12, 21, MO_LIGHT)
    for i in range(4):
        g.box(i + 14, i + 9, 21, i + 14, i + 9, 43 - i, MO_LIGHT)
    for z in range(23, 40, 3):
        g.put(19, 13, z, MO_LIGHT)
    g.box(37, 0, 21, 43, 0, 43, MO_GRAY)
    g.water(37, 1, 22, 43, 14, 43)
    g.box(37, 12, 22, 39, 12, 39, MO_GRAY)
    g.box(37, 12, 21, 39, 12, 21, MO_LIGHT)
    for i in range(4):
        g.box(43 - i, i + 9, 21, 43 - i, i + 9, 43 - i, MO_LIGHT)
    for z in range(23, 40, 3):
        g.put(38, 13, z, MO_LIGHT)
    g.box(21, 0, 37, 36, 0, 43, MO_GRAY)
    g.water(21, 1, 37, 36, 14, 43)
    g.box(21, 12, 37, 36, 12, 39, MO_GRAY)
    for i in range(4):
        g.box(15 + i, i + 9, 43 - i, 42 - i, i + 9, 43 - i, MO_LIGHT)
    for x in range(21, 37, 3):
        g.put(x, 13, 38, MO_LIGHT)


def mo_building(g):
    g.water(0, 0, 0, 57, 24, 57)
    mo_wing(g, False, 0)
    mo_wing(g, True, 33)
    mo_entrance_archs(g)
    mo_entrance_wall(g)
    mo_roof(g)
    mo_lower_wall(g)
    mo_middle_wall(g)
    mo_upper_wall(g)
    pillars = 0
    for x in range(7):
        z = 0
        while z < 7:
            if z == 0 and x == 3:
                z = 6
            g.box(x * 9, 0, z * 9, x * 9 + 3, 0, z * 9 + 3, MO_LIGHT)
            pillars += 1
            z += 6 if x not in (0, 6) else 1
    return pillars


# -- the rooms --
def mo_sides(g, d, wall):
    """The water boxes cut in a 1 by 1 room's walls where it opens: [(direction, box)]."""
    for k, b in wall:
        if d.open[k]:
            g.water(*b)


MO_DOORS = [(MO_SOUTH, (3, 1, 0, 4, 2, 0)), (MO_NORTH, (3, 1, 7, 4, 2, 7)), (MO_WEST, (0, 1, 3, 0, 2, 4)), (MO_EAST, (7, 1, 3, 7, 2, 4))]


def mo_dark_walls(g):
    """The dark prismarine room's and the sponge room's walls (SimpleRoom design 2, SimpleTopRoom)."""
    for y, blk in ((1, MO_LIGHT), (2, MO_BLACK), (3, MO_LIGHT)):
        g.box(0, y, 0, 0, y, 7, blk)
        g.box(7, y, 0, 7, y, 7, blk)
        g.box(1, y, 0, 6, y, 0, blk)
        g.box(1, y, 7, 6, y, 7, blk)
    g.box(0, 1, 3, 0, 2, 4, MO_BLACK)
    g.box(7, 1, 3, 7, 2, 4, MO_BLACK)
    g.box(3, 1, 0, 4, 2, 0, MO_BLACK)
    g.box(3, 1, 7, 4, 2, 7, MO_BLACK)


def mo_simple(g, d, design, rng, t):
    if d.index // 25 > 0:
        mo_floor(g, 0, 0, d.open[MO_DOWN])
    if d.conn[MO_UP] is None:
        g.fill_only(1, 4, 1, 6, 4, 6, MO_GRAY)
    pillar = design != 0 and rng.random() < 0.5 and not d.open[MO_DOWN] and not d.open[MO_UP] and d.openings() > 1
    if design == 0:
        for x0, x1, lx in ((0, 2, 1), (5, 7, 6)):
            for z0, z1, lz, wz in ((0, 2, 1, 0), (5, 7, 6, 7)):
                g.box(x0, 1, z0, x1, 1, z1, MO_LIGHT)
                g.box(x0, 3, z0, x1, 3, z1, MO_LIGHT)
                g.box(0 if x0 == 0 else 7, 2, z0, 0 if x0 == 0 else 7, 2, z1, MO_GRAY)
                g.box(x0 + (1 if x0 == 0 else 0), 2, wz, x1 - (1 if x1 == 7 else 0), 2, wz, MO_GRAY)
                g.put(lx, 2, lz, MO_LAMP)
        for k, opened, closed in [(MO_SOUTH, [(3, 3, 0, 4, 3, 0, MO_LIGHT)], [(3, 3, 0, 4, 3, 1, MO_LIGHT), (3, 2, 0, 4, 2, 0, MO_GRAY), (3, 1, 0, 4, 1, 1, MO_LIGHT)]),
                                  (MO_NORTH, [(3, 3, 7, 4, 3, 7, MO_LIGHT)], [(3, 3, 6, 4, 3, 7, MO_LIGHT), (3, 2, 7, 4, 2, 7, MO_GRAY), (3, 1, 6, 4, 1, 7, MO_LIGHT)]),
                                  (MO_WEST, [(0, 3, 3, 0, 3, 4, MO_LIGHT)], [(0, 3, 3, 1, 3, 4, MO_LIGHT), (0, 2, 3, 0, 2, 4, MO_GRAY), (0, 1, 3, 1, 1, 4, MO_LIGHT)]),
                                  (MO_EAST, [(7, 3, 3, 7, 3, 4, MO_LIGHT)], [(6, 3, 3, 7, 3, 4, MO_LIGHT), (7, 2, 3, 7, 2, 4, MO_GRAY), (6, 1, 3, 7, 1, 4, MO_LIGHT)])]:
            for b in (opened if d.open[k] else closed):
                g.box(*b)
    elif design == 1:
        for x, z in [(2, 2), (2, 5), (5, 5), (5, 2)]:
            g.box(x, 1, z, x, 3, z, MO_LIGHT)
        for x, z in [(2, 2), (2, 5), (5, 5), (5, 2)]:
            g.put(x, 2, z, MO_LAMP)
        for b in [(0, 1, 0, 1, 3, 0), (0, 1, 1, 0, 3, 1), (0, 1, 7, 1, 3, 7), (0, 1, 6, 0, 3, 6), (6, 1, 7, 7, 3, 7), (7, 1, 6, 7, 3, 6),
                  (6, 1, 0, 7, 3, 0), (7, 1, 1, 7, 3, 1)]:
            g.box(*b, MO_LIGHT)
        for x, z in [(1, 0), (0, 1), (1, 7), (0, 6), (6, 7), (7, 6), (6, 0), (7, 1)]:
            g.put(x, 2, z, MO_GRAY)
        for k, (x0, z0, x1, z1) in [(MO_SOUTH, (1, 0, 6, 0)), (MO_NORTH, (1, 7, 6, 7)), (MO_WEST, (0, 1, 0, 6)), (MO_EAST, (7, 1, 7, 6))]:
            if not d.open[k]:
                g.box(x0, 3, z0, x1, 3, z1, MO_LIGHT)
                g.box(x0, 2, z0, x1, 2, z1, MO_GRAY)
                g.box(x0, 1, z0, x1, 1, z1, MO_LIGHT)
    else:
        mo_dark_walls(g)
        mo_sides(g, d, MO_DOORS)
    if pillar:
        g.box(3, 1, 3, 4, 1, 4, MO_LIGHT)
        g.box(3, 2, 3, 4, 2, 4, MO_GRAY)
        g.box(3, 3, 3, 4, 3, 4, MO_LIGHT)
        t[("simple room", "with a middle pillar")] += 1


def mo_simple_top(g, d, rng, t):
    if d.index // 25 > 0:
        mo_floor(g, 0, 0, d.open[MO_DOWN])
    if d.conn[MO_UP] is None:
        g.fill_only(1, 4, 1, 6, 4, 6, MO_GRAY)
    for x in range(1, 7):
        for z in range(1, 7):
            if rng.randrange(3) != 0:
                y = 2 + (0 if rng.randrange(4) == 0 else 1)
                g.box(x, y, z, x, 3, z, MO_SPONGE)
    mo_dark_walls(g)
    mo_sides(g, d, MO_DOORS)


def mo_double_x(g, d):
    east, west = d.conn[MO_EAST], d
    if d.index // 25 > 0:
        mo_floor(g, 8, 0, east.open[MO_DOWN])
        mo_floor(g, 0, 0, west.open[MO_DOWN])
    if west.conn[MO_UP] is None:
        g.fill_only(1, 4, 1, 7, 4, 6, MO_GRAY)
    if east.conn[MO_UP] is None:
        g.fill_only(8, 4, 1, 14, 4, 6, MO_GRAY)
    for y, blk in ((3, MO_LIGHT), (2, MO_GRAY), (1, MO_LIGHT)):
        g.box(0, y, 0, 0, y, 7, blk)
        g.box(15, y, 0, 15, y, 7, blk)
        g.box(1, y, 0, 15, y, 0, blk)
        g.box(1, y, 7, 14, y, 7, blk)
    g.box(5, 1, 0, 10, 1, 4, MO_LIGHT)
    g.box(6, 2, 0, 9, 2, 3, MO_GRAY)
    g.box(5, 3, 0, 10, 3, 4, MO_LIGHT)
    g.put(6, 2, 3, MO_LAMP)
    g.put(9, 2, 3, MO_LAMP)
    mo_sides(g, west, [(MO_SOUTH, (3, 1, 0, 4, 2, 0)), (MO_NORTH, (3, 1, 7, 4, 2, 7)), (MO_WEST, (0, 1, 3, 0, 2, 4))])
    mo_sides(g, east, [(MO_SOUTH, (11, 1, 0, 12, 2, 0)), (MO_NORTH, (11, 1, 7, 12, 2, 7)), (MO_EAST, (15, 1, 3, 15, 2, 4))])


def mo_double_y(g, d):
    if d.index // 25 > 0:
        mo_floor(g, 0, 0, d.open[MO_DOWN])
    above = d.conn[MO_UP]
    if above.conn[MO_UP] is None:
        g.fill_only(1, 8, 1, 6, 8, 6, MO_GRAY)
    for b in [(0, 4, 0, 0, 4, 7), (7, 4, 0, 7, 4, 7), (1, 4, 0, 6, 4, 0), (1, 4, 7, 6, 4, 7), (2, 4, 1, 5, 4, 2), (1, 4, 2, 1, 4, 5),
              (2, 4, 5, 5, 4, 6), (6, 4, 2, 6, 4, 5)]:
        g.box(*b, MO_LIGHT)
    r = d
    for y in (1, 5):
        for k, z in ((MO_SOUTH, 0), (MO_NORTH, 7)):
            if r.open[k]:
                g.box(2, y, z, 2, y + 2, z, MO_LIGHT)
                g.box(5, y, z, 5, y + 2, z, MO_LIGHT)
                g.box(3, y + 2, z, 4, y + 2, z, MO_LIGHT)
            else:
                g.box(0, y, z, 7, y + 2, z, MO_LIGHT)
                g.box(0, y + 1, z, 7, y + 1, z, MO_GRAY)
        for k, x in ((MO_WEST, 0), (MO_EAST, 7)):
            if r.open[k]:
                g.box(x, y, 2, x, y + 2, 2, MO_LIGHT)
                g.box(x, y, 5, x, y + 2, 5, MO_LIGHT)
                g.box(x, y + 2, 3, x, y + 2, 4, MO_LIGHT)
            else:
                g.box(x, y, 0, x, y + 2, 7, MO_LIGHT)
                g.box(x, y + 1, 0, x, y + 1, 7, MO_GRAY)
        r = above


def mo_double_z(g, d):
    north, south = d.conn[MO_NORTH], d
    if d.index // 25 > 0:
        mo_floor(g, 0, 8, north.open[MO_DOWN])
        mo_floor(g, 0, 0, south.open[MO_DOWN])
    if south.conn[MO_UP] is None:
        g.fill_only(1, 4, 1, 6, 4, 7, MO_GRAY)
    if north.conn[MO_UP] is None:
        g.fill_only(1, 4, 8, 6, 4, 14, MO_GRAY)
    for y, blk in ((1, MO_LIGHT), (2, MO_GRAY), (3, MO_LIGHT)):
        g.box(0, y, 0, 0, y, 15, blk)
        g.box(7, y, 0, 7, y, 15, blk)
        g.box(1, y, 0, 7, y, 0, blk)
        g.box(1, y, 15, 6, y, 15, blk)
    for b in [(1, 1, 1, 1, 1, 2), (6, 1, 1, 6, 1, 2), (1, 3, 1, 1, 3, 2), (6, 3, 1, 6, 3, 2), (1, 1, 13, 1, 1, 14), (6, 1, 13, 6, 1, 14),
              (1, 3, 13, 1, 3, 14), (6, 3, 13, 6, 3, 14), (2, 1, 6, 2, 3, 6), (5, 1, 6, 5, 3, 6), (2, 1, 9, 2, 3, 9), (5, 1, 9, 5, 3, 9),
              (3, 2, 6, 4, 2, 6), (3, 2, 9, 4, 2, 9), (2, 2, 7, 2, 2, 8), (5, 2, 7, 5, 2, 8)]:
        g.box(*b, MO_LIGHT)
    for x, z in [(2, 5), (5, 5), (2, 10), (5, 10)]:
        g.put(x, 2, z, MO_LAMP)
        g.put(x, 3, z, MO_LIGHT)
    mo_sides(g, south, [(MO_SOUTH, (3, 1, 0, 4, 2, 0)), (MO_EAST, (7, 1, 3, 7, 2, 4)), (MO_WEST, (0, 1, 3, 0, 2, 4))])
    mo_sides(g, north, [(MO_NORTH, (3, 1, 15, 4, 2, 15)), (MO_WEST, (0, 1, 11, 0, 2, 12)), (MO_EAST, (7, 1, 11, 7, 2, 12))])


def mo_double_xy(g, d):
    east, west = d.conn[MO_EAST], d
    west_up, east_up = west.conn[MO_UP], east.conn[MO_UP]
    if d.index // 25 > 0:
        mo_floor(g, 8, 0, east.open[MO_DOWN])
        mo_floor(g, 0, 0, west.open[MO_DOWN])
    if west_up.conn[MO_UP] is None:
        g.fill_only(1, 8, 1, 7, 8, 6, MO_GRAY)
    if east_up.conn[MO_UP] is None:
        g.fill_only(8, 8, 1, 14, 8, 6, MO_GRAY)
    for y in range(1, 8):
        blk = MO_GRAY if y in (2, 6) else MO_LIGHT
        g.box(0, y, 0, 0, y, 7, blk)
        g.box(15, y, 0, 15, y, 7, blk)
        g.box(1, y, 0, 15, y, 0, blk)
        g.box(1, y, 7, 14, y, 7, blk)
    for b in [(2, 1, 3, 2, 7, 4), (3, 1, 2, 4, 7, 2), (3, 1, 5, 4, 7, 5), (13, 1, 3, 13, 7, 4), (11, 1, 2, 12, 7, 2), (11, 1, 5, 12, 7, 5),
              (5, 1, 3, 5, 3, 4), (10, 1, 3, 10, 3, 4), (5, 7, 2, 10, 7, 5), (5, 5, 2, 5, 7, 2), (10, 5, 2, 10, 7, 2), (5, 5, 5, 5, 7, 5),
              (10, 5, 5, 10, 7, 5)]:
        g.box(*b, MO_LIGHT)
    for x, z in [(6, 2), (9, 2), (6, 5), (9, 5)]:
        g.put(x, 6, z, MO_LIGHT)
    g.box(5, 4, 3, 6, 4, 4, MO_LIGHT)
    g.box(9, 4, 3, 10, 4, 4, MO_LIGHT)
    for x, z in [(5, 2), (5, 5), (10, 2), (10, 5)]:
        g.put(x, 4, z, MO_LAMP)
    mo_sides(g, west, [(MO_SOUTH, (3, 1, 0, 4, 2, 0)), (MO_NORTH, (3, 1, 7, 4, 2, 7)), (MO_WEST, (0, 1, 3, 0, 2, 4))])
    mo_sides(g, east, [(MO_SOUTH, (11, 1, 0, 12, 2, 0)), (MO_NORTH, (11, 1, 7, 12, 2, 7)), (MO_EAST, (15, 1, 3, 15, 2, 4))])
    mo_sides(g, west_up, [(MO_SOUTH, (3, 5, 0, 4, 6, 0)), (MO_NORTH, (3, 5, 7, 4, 6, 7)), (MO_WEST, (0, 5, 3, 0, 6, 4))])
    mo_sides(g, east_up, [(MO_SOUTH, (11, 5, 0, 12, 6, 0)), (MO_NORTH, (11, 5, 7, 12, 6, 7)), (MO_EAST, (15, 5, 3, 15, 6, 4))])


def mo_double_yz(g, d):
    north, south = d.conn[MO_NORTH], d
    north_up, south_up = north.conn[MO_UP], south.conn[MO_UP]
    if d.index // 25 > 0:
        mo_floor(g, 0, 8, north.open[MO_DOWN])
        mo_floor(g, 0, 0, south.open[MO_DOWN])
    if south_up.conn[MO_UP] is None:
        g.fill_only(1, 8, 1, 6, 8, 7, MO_GRAY)
    if north_up.conn[MO_UP] is None:
        g.fill_only(1, 8, 8, 6, 8, 14, MO_GRAY)
    for y in range(1, 8):
        blk = MO_GRAY if y in (2, 6) else MO_LIGHT
        g.box(0, y, 0, 0, y, 15, blk)
        g.box(7, y, 0, 7, y, 15, blk)
        g.box(1, y, 0, 6, y, 0, blk)
        g.box(1, y, 15, 6, y, 15, blk)
    for y in range(1, 8):
        g.box(3, y, 7, 4, y, 8, MO_LAMP if y in (2, 6) else MO_BLACK)
    mo_sides(g, south, [(MO_SOUTH, (3, 1, 0, 4, 2, 0)), (MO_EAST, (7, 1, 3, 7, 2, 4)), (MO_WEST, (0, 1, 3, 0, 2, 4))])
    mo_sides(g, north, [(MO_NORTH, (3, 1, 15, 4, 2, 15)), (MO_WEST, (0, 1, 11, 0, 2, 12)), (MO_EAST, (7, 1, 11, 7, 2, 12))])
    mo_sides(g, south_up, [(MO_SOUTH, (3, 5, 0, 4, 6, 0)), (MO_EAST, (7, 5, 3, 7, 6, 4)), (MO_WEST, (0, 5, 3, 0, 6, 4))])
    mo_sides(g, north_up, [(MO_NORTH, (3, 5, 15, 4, 6, 15)), (MO_WEST, (0, 5, 11, 0, 6, 12)), (MO_EAST, (7, 5, 11, 7, 6, 12))])


def mo_entry(g, d):
    for b in [(0, 3, 0, 2, 3, 7), (5, 3, 0, 7, 3, 7), (0, 2, 0, 1, 2, 7), (6, 2, 0, 7, 2, 7), (0, 1, 0, 0, 1, 7), (7, 1, 0, 7, 1, 7),
              (0, 1, 7, 7, 3, 7), (1, 1, 0, 2, 3, 0), (5, 1, 0, 6, 3, 0)]:
        g.box(*b, MO_LIGHT)
    mo_sides(g, d, [(MO_NORTH, (3, 1, 7, 4, 2, 7)), (MO_WEST, (0, 1, 3, 1, 2, 4)), (MO_EAST, (6, 1, 3, 7, 2, 4))])


def mo_core(g):
    g.fill_only(1, 8, 0, 14, 8, 14, MO_GRAY)
    g.box(0, 7, 0, 0, 7, 15, MO_LIGHT)
    g.box(15, 7, 0, 15, 7, 15, MO_LIGHT)
    g.box(1, 7, 0, 15, 7, 0, MO_LIGHT)
    g.box(1, 7, 15, 14, 7, 15, MO_LIGHT)
    for y in range(1, 7):
        blk = MO_GRAY if y in (2, 6) else MO_LIGHT
        for x in (0, 15):
            g.box(x, y, 0, x, y, 1, blk)
            g.box(x, y, 6, x, y, 9, blk)
            g.box(x, y, 14, x, y, 15, blk)
        g.box(1, y, 0, 1, y, 0, blk)
        g.box(6, y, 0, 9, y, 0, blk)
        g.box(14, y, 0, 14, y, 0, blk)
        g.box(1, y, 15, 14, y, 15, blk)
    g.box(6, 3, 6, 9, 6, 9, MO_BLACK)
    g.box(7, 4, 7, 8, 5, 8, MO_GOLD)
    for y in (3, 6):
        for x in (6, 9):
            g.put(x, y, 6, MO_LAMP)
            g.put(x, y, 9, MO_LAMP)
    for b in [(5, 1, 6, 5, 2, 6), (5, 1, 9, 5, 2, 9), (10, 1, 6, 10, 2, 6), (10, 1, 9, 10, 2, 9), (6, 1, 5, 6, 2, 5), (9, 1, 5, 9, 2, 5),
              (6, 1, 10, 6, 2, 10), (9, 1, 10, 9, 2, 10), (5, 2, 5, 5, 6, 5), (5, 2, 10, 5, 6, 10), (10, 2, 5, 10, 6, 5), (10, 2, 10, 10, 6, 10),
              (5, 7, 1, 5, 7, 6), (10, 7, 1, 10, 7, 6), (5, 7, 9, 5, 7, 14), (10, 7, 9, 10, 7, 14), (1, 7, 5, 6, 7, 5), (1, 7, 10, 6, 7, 10),
              (9, 7, 5, 14, 7, 5), (9, 7, 10, 14, 7, 10), (2, 1, 2, 2, 1, 3), (3, 1, 2, 3, 1, 2), (13, 1, 2, 13, 1, 3), (12, 1, 2, 12, 1, 2),
              (2, 1, 12, 2, 1, 13), (3, 1, 13, 3, 1, 13), (13, 1, 12, 13, 1, 13), (12, 1, 13, 12, 1, 13)]:
        g.box(*b, MO_LIGHT)


def mo_wing_room(g, design):
    if design == 0:
        for i in range(4):
            g.box(10 - i, 3 - i, 20 - i, 12 + i, 3 - i, 20, MO_LIGHT)
        for b in [(7, 0, 6, 15, 0, 16), (6, 0, 6, 6, 3, 20), (16, 0, 6, 16, 3, 20), (7, 1, 7, 7, 1, 20), (15, 1, 7, 15, 1, 20), (7, 1, 6, 9, 3, 6),
                  (13, 1, 6, 15, 3, 6), (8, 1, 7, 9, 1, 7), (13, 1, 7, 14, 1, 7), (9, 0, 5, 13, 0, 5)]:
            g.box(*b, MO_LIGHT)
        g.box(10, 0, 7, 12, 0, 7, MO_BLACK)
        g.box(8, 0, 10, 8, 0, 12, MO_BLACK)
        g.box(14, 0, 10, 14, 0, 12, MO_BLACK)
        for z in range(18, 6, -3):
            g.put(6, 3, z, MO_LAMP)
            g.put(16, 3, z, MO_LAMP)
        for x, z in [(10, 10), (12, 10), (10, 12), (12, 12)]:
            g.put(x, 0, z, MO_LAMP)
        g.put(8, 3, 6, MO_LAMP)
        g.put(14, 3, 6, MO_LAMP)
        for x, z in [(4, 4), (18, 4), (4, 18), (18, 18)]:
            g.put(x, 2, z, MO_LIGHT)
            g.put(x, 1, z, MO_LAMP)
            g.put(x, 0, z, MO_LIGHT)
        g.put(9, 7, 20, MO_LIGHT)
        g.put(13, 7, 20, MO_LIGHT)
        g.box(6, 0, 21, 7, 4, 21, MO_LIGHT)
        g.box(15, 0, 21, 16, 4, 21, MO_LIGHT)
    else:
        g.box(9, 3, 18, 13, 3, 20, MO_LIGHT)
        g.box(9, 0, 18, 9, 2, 18, MO_LIGHT)
        g.box(13, 0, 18, 13, 2, 18, MO_LIGHT)
        for x in (9, 13):
            g.put(x, 6, 20, MO_LIGHT)
            g.put(x, 5, 20, MO_LAMP)
            g.put(x, 4, 20, MO_LIGHT)
        g.box(7, 3, 7, 15, 3, 14, MO_LIGHT)
        for x in (10, 12):
            g.box(x, 0, 10, x, 6, 10, MO_LIGHT)
            g.box(x, 0, 12, x, 6, 12, MO_LIGHT)
            for y in (0, 4):
                g.put(x, y, 10, MO_LAMP)
                g.put(x, y, 12, MO_LAMP)
        for x in (8, 14):
            g.box(x, 0, 7, x, 2, 7, MO_LIGHT)
            g.box(x, 0, 14, x, 2, 14, MO_LIGHT)
        g.box(8, 3, 8, 8, 3, 13, MO_BLACK)
        g.box(14, 3, 8, 14, 3, 13, MO_BLACK)


def mo_penthouse(g):
    g.box(2, -1, 2, 11, -1, 11, MO_LIGHT)
    g.box(0, -1, 0, 1, -1, 11, MO_GRAY)
    g.box(12, -1, 0, 13, -1, 11, MO_GRAY)
    g.box(2, -1, 0, 11, -1, 1, MO_GRAY)
    g.box(2, -1, 12, 11, -1, 13, MO_GRAY)
    g.box(0, 0, 0, 0, 0, 13, MO_LIGHT)
    g.box(13, 0, 0, 13, 0, 13, MO_LIGHT)
    g.box(1, 0, 0, 12, 0, 0, MO_LIGHT)
    g.box(1, 0, 13, 12, 0, 13, MO_LIGHT)
    for i in range(2, 12, 3):
        g.put(0, 0, i, MO_LAMP)
        g.put(13, 0, i, MO_LAMP)
        g.put(i, 0, 0, MO_LAMP)
    g.box(2, 0, 3, 4, 0, 9, MO_LIGHT)
    g.box(9, 0, 3, 11, 0, 9, MO_LIGHT)
    g.box(4, 0, 9, 9, 0, 11, MO_LIGHT)
    for x, z in [(5, 8), (8, 8), (10, 10), (3, 10)]:
        g.put(x, 0, z, MO_LIGHT)
    g.box(3, 0, 3, 3, 0, 7, MO_BLACK)
    g.box(10, 0, 3, 10, 0, 7, MO_BLACK)
    g.box(6, 0, 10, 7, 0, 10, MO_BLACK)
    for x in (3, 10):
        for z in range(2, 9, 3):
            g.box(x, 0, z, x, 2, z, MO_LIGHT)
    g.box(5, 0, 10, 5, 2, 10, MO_LIGHT)
    g.box(8, 0, 10, 8, 2, 10, MO_LIGHT)
    g.box(6, -1, 7, 7, -1, 8, MO_BLACK)
    g.water(6, -1, 3, 7, -1, 4)


class Monument:
    """MonumentBuilding's room graph and pieces, as the game makes them."""
    def __init__(self, rng):
        self.rng = rng

    def graph(self):
        rng, defs = self.rng, [None] * 75
        for y, xs, zs in ((0, range(5), range(4)), (1, range(5), range(4)), (2, range(1, 4), range(2))):
            for x in xs:
                for z in zs:
                    defs[mo_index(x, y, z)] = MORoom(mo_index(x, y, z))
        self.source = defs[mo_index(2, 0, 0)]
        for x in range(5):
            for z in range(5):
                for y in range(3):
                    r = defs[mo_index(x, y, z)]
                    if r is None:
                        continue
                    for d in (MO_DOWN, MO_UP, MO_NORTH, MO_SOUTH, MO_WEST, MO_EAST):  # Direction.values()
                        sx, sy, sz = MO_STEP[d]
                        nx, ny, nz = x + sx, y + sy, z + sz
                        if 0 <= nx < 5 and 0 <= nz < 5 and 0 <= ny < 3 and defs[mo_index(nx, ny, nz)] is not None:
                            # The game's grid has north and south the other way round: a room's NORTH is the next z up.
                            r.connect(d if nz == z else MO_OPP[d], defs[mo_index(nx, ny, nz)])
        pent, left, right = MORoom(1003), MORoom(1001), MORoom(1002)
        defs[mo_index(2, 2, 0)].connect(MO_UP, pent)
        defs[mo_index(0, 1, 0)].connect(MO_SOUTH, left)
        defs[mo_index(4, 1, 0)].connect(MO_SOUTH, right)
        pent.claimed = left.claimed = right.claimed = True
        self.source.source = True
        core = defs[mo_index(rng.randrange(4), 0, 2)]
        self.core = core
        e, n, u = core.conn[MO_EAST], core.conn[MO_NORTH], core.conn[MO_UP]
        for r in (core, e, n, e.conn[MO_NORTH], u, e.conn[MO_UP], n.conn[MO_UP], e.conn[MO_NORTH].conn[MO_UP]):
            r.claimed = True
        rooms = [r for r in defs if r is not None]
        for r in rooms:
            r.update()
        pent.update()
        rng.shuffle(rooms)
        scan = 1
        for r in rooms:
            closed = tries = 0
            while closed < 2 and tries < 5:
                tries += 1
                d = rng.randrange(6)
                if r.open[d]:
                    o = MO_OPP[d]
                    r.open[d] = r.conn[d].open[o] = False
                    ok = r.find_source(scan) and r.conn[d].find_source(scan + 1)
                    scan += 2
                    if ok:
                        closed += 1
                    else:
                        r.open[d] = r.conn[d].open[o] = True
        return rooms + [pent, left, right]

    def build(self):
        """[(kind, room, design)] in the order the game makes its pieces, and the two wings' designs."""
        rng = self.rng
        rooms = self.graph()
        self.source.claimed = True
        pieces = [("entry", self.source, None), ("core", self.core, None)]
        for r in rooms:
            if r.claimed or r.special():
                continue
            o = r.open
            c = lambda d: r.conn[d]
            if o[MO_EAST] and not c(MO_EAST).claimed and o[MO_UP] and not c(MO_UP).claimed and c(MO_EAST).open[MO_UP] and not c(MO_EAST).conn[MO_UP].claimed:
                for x in (r, c(MO_EAST), c(MO_UP), c(MO_EAST).conn[MO_UP]):
                    x.claimed = True
                pieces.append(("double xy", r, None))
            elif o[MO_NORTH] and not c(MO_NORTH).claimed and o[MO_UP] and not c(MO_UP).claimed and c(MO_NORTH).open[MO_UP] and not c(MO_NORTH).conn[MO_UP].claimed:
                for x in (r, c(MO_NORTH), c(MO_UP), c(MO_NORTH).conn[MO_UP]):
                    x.claimed = True
                pieces.append(("double yz", r, None))
            elif o[MO_NORTH] and not c(MO_NORTH).claimed:
                r.claimed = c(MO_NORTH).claimed = True
                pieces.append(("double z", r, None))
            elif o[MO_EAST] and not c(MO_EAST).claimed:
                r.claimed = c(MO_EAST).claimed = True
                pieces.append(("double x", r, None))
            elif o[MO_UP] and not c(MO_UP).claimed:
                r.claimed = c(MO_UP).claimed = True
                pieces.append(("double y", r, None))
            elif not (o[MO_WEST] or o[MO_EAST] or o[MO_NORTH] or o[MO_SOUTH] or o[MO_UP]):
                r.claimed = True
                pieces.append(("sponge room", r, None))
            else:
                r.claimed = True
                pieces.append(("simple room", r, rng.randrange(3)))
        w = rng.getrandbits(32)
        self.wings = (w & 1, (w + 1) & 1)
        return pieces


MO_PIECES = ["building", "entry", "core", "double xy", "double yz", "double z", "double x", "double y", "sponge room", "simple room 0",
             "simple room 1", "simple room 2", "wing 0", "wing 1", "penthouse"]


def monument_blocks(mo, pieces, rng, t):
    g = MonumentGrid()
    g.at(0, 0, 0, MO_PIECES.index("building"))
    t[("pillars",)] += mo_building(g)
    for kind, r, design in pieces:
        x, z, y = r.index % 5, r.index // 5 % 5, r.index // 25
        name = f"{kind} {design}" if kind == "simple room" else kind
        g.at(9 + 8 * x, 4 * y, 22 + 8 * z, MO_PIECES.index(name))
        t[("room", name)] += 1
        t[("room", name, f"floor {y + 1}")] += 1
        if kind == "entry":
            mo_entry(g, r)
        elif kind == "core":
            mo_core(g)
            t[("core room", "x", str(x))] += 1
        elif kind == "double xy":
            mo_double_xy(g, r)
        elif kind == "double yz":
            mo_double_yz(g, r)
        elif kind == "double z":
            mo_double_z(g, r)
        elif kind == "double x":
            mo_double_x(g, r)
        elif kind == "double y":
            mo_double_y(g, r)
        elif kind == "sponge room":
            mo_simple_top(g, r, rng, t)
        else:
            mo_simple(g, r, design, rng, t)
    for xo, design in zip((1, 34), mo.wings):
        g.at(xo, 1, 1, MO_PIECES.index(f"wing {design}"))
        mo_wing_room(g, design)
        t[("wing", f"design {design}")] += 1
    g.at(22, 13, 22, MO_PIECES.index("penthouse"))
    mo_penthouse(g)
    t[("elder_guardian",)] += 3
    np = g.np
    for code, name in MO_NAMES.items():
        mask = g.b == code
        t[("block", name)] += int(mask.sum())
        for p, k in zip(*np.unique(g.who[mask], return_counts=True)):
            t[("block", name, "by", MO_PIECES[p])] += int(k)
    ys = np.nonzero(g.b.any(axis=(0, 2)))[0]
    t[("Y", "top")] += 39 + int(ys.max()) - 1
    return t


def monument_counts(n, seed=1):
    """Build n ocean monuments and tell how many rooms of each kind, sponges, gold blocks, sea lanterns and prismarine they have."""
    rng, runs = random.Random(seed), []
    for _ in range(n):
        mo = Monument(rng)
        pieces = mo.build()
        t = Counter()
        monument_blocks(mo, pieces, rng, t)
        t[("sponge rooms",)] += t[("room", "sponge room")]
        runs.append(t)
    print_runs("ocean monument", runs)
    # Per sponge room: the sponges in it (each of its 36 columns: none 1 in 3, one 1 in 2, two 1 in 6).
    rooms = sum(t[("room", "sponge room")] for t in runs)
    if rooms:
        print(f"\n  wet sponges a sponge room: {sum(t[('block', 'wet_sponge')] for t in runs) / rooms:.2f} (36 columns × 5/6 = 30 expected)")
    print(f"  chance a monument has a sponge room: {sum(1 for t in runs if t[('room', 'sponge room')]) / n:.1%}")
    # The figures the page uses: each kind of block's 5% and 95% over the monuments that have any, and a sponge room's own.
    print("\n=== for the page: block, mean, 5%–95% of the monuments that have any, chance a monument has any")
    for name in MO_NAMES.values():
        v = sorted(t[("block", name)] for t in runs if t[("block", name)])
        print(f"  {name}: {sum(t[('block', name)] for t in runs) / n:.1f}, {v[len(v) // 20]}–{v[19 * len(v) // 20]}, {len(v) / n:.1%}")
    per = sorted(sum(1 + (rng.randrange(4) == 0) for _ in range(36) if rng.randrange(3)) for _ in range(20000))
    print(f"  wet sponges in one sponge room: 5%–95% {per[1000]}–{per[19000]}, {per[0]}–{per[-1]} of 20,000")
    v = sorted(t[("room", "sponge room")] for t in runs if t[("room", "sponge room")])
    print(f"  sponge rooms where there are any: mean {sum(v) / len(v):.2f}, 5%–95% {v[len(v) // 20]}–{v[19 * len(v) // 20]}")


# The elder guardians' and guardians' drops, from each edition's loot table: what one kill gives (by a player, without Looting, not on
# fire: Java's furnace_smelt and the Looting modifiers left out) and what the monument's 3 elder guardians give together.
MO_BEDROCK_IDS = {"fish": "cod", "clownfish": "tropical_fish", "prismarine_shard": "prismarine_shard"}


def mo_drops(path, java, root):
    """A mob's loot table -> {item: {count: chance}} for one kill by a player."""
    from collections import defaultdict
    t = json.loads(pathlib.Path(path).read_text())

    def conv(a, b):
        out = defaultdict(float)
        for x, p in a.items():
            for y, q in b.items():
                out[x + y] += p * q
        return dict(out)

    def count(e):
        mods = e.get("functions", []) if not java else e.get("modifier", [])
        mods = mods if isinstance(mods, list) else [mods]
        for m in mods:
            kind = (m.get("function") or m.get("type", "")).replace("minecraft:", "")
            if kind == "set_count":
                c = m["count"]
                lo, hi = (c, c) if isinstance(c, (int, float)) else (int(c["min"]), int(c["max"]))
                return {n: 1 / (hi - lo + 1) for n in range(lo, hi + 1)}
        return {1: 1.0}

    def chance(conds):
        p = 1.0
        for c in conds:
            kind = (c.get("condition") or c.get("type", "")).replace("minecraft:", "")
            if kind == "all_of":
                p *= chance(c["terms"])
            elif kind == "random_chance_with_enchanted_bonus":
                p *= c["unenchanted_chance"]
            elif kind in ("random_chance_with_looting", "random_chance"):
                p *= c["chance"]
            elif kind != "killed_by_player":
                raise ValueError(kind)
        return p

    def table(t):
        items = {}
        for pool in t["pools"]:
            conds = pool.get("conditions", []) if not java else ([pool["condition"]] if "condition" in pool else pool.get("conditions", []))
            run, total = chance(conds), sum(e.get("weight", 1) for e in pool["entries"])
            got = defaultdict(lambda: defaultdict(float))
            for e in pool["entries"]:
                share = run * e.get("weight", 1) / total
                kind = e["type"].replace("minecraft:", "")
                if kind == "item":
                    name = e["name"].replace("minecraft:", "")
                    name = name if java else MO_BEDROCK_IDS.get(name, name)
                    for n, q in count(e).items():
                        got[name][n] += share * q
                elif kind == "loot_table":
                    ref = e.get("value") or e.get("name")
                    sub = (root / "loot_table" / (ref.replace("minecraft:", "") + ".json")) if java else (root / (ref + ("" if ref.endswith(".json") else ".json")))
                    for name, d in table(json.loads(sub.read_text())).items():
                        for n, q in d.items():
                            got[name][n] += share * q
            # A pool rolls r times (a whole number, or uniform between min and max): what one roll gives is added up r times. The
            # items of one roll are taken apart, which is exact for one item and near enough for several (rolls of one pool pick
            # one entry each, so two items' counts aren't independent; each item's own is right).
            r = pool.get("rolls", 1)
            rolls = {int(r): 1.0} if isinstance(r, (int, float)) else {k: 1 / (int(r["max"]) - int(r["min"]) + 1) for k in range(int(r["min"]), int(r["max"]) + 1)}
            for name, d in got.items():
                d = dict(d)
                d[0] = d.get(0, 0) + 1 - sum(d.values())
                total, power = defaultdict(float), {0: 1.0}
                for k in range(max(rolls) + 1):
                    if k in rolls:
                        for c, q in power.items():
                            total[c] += rolls[k] * q
                    power = conv(power, d)
                items[name] = conv(items.get(name, {0: 1.0}), dict(total))
        return items

    return table(t), conv


def monument_drops(java_root, bedrock_root):
    jbase = pathlib.Path(java_root) / "data" / "minecraft"
    bbase = pathlib.Path(bedrock_root) / "behavior_pack"
    for mob in ("elder_guardian", "guardian"):
        for ed, path, root in (("java", jbase / "loot_table" / "entities" / f"{mob}.json", jbase), ("bedrock", bbase / "loot_tables" / "entities" / f"{mob}.json", bbase)):
            items, conv = mo_drops(path, ed == "java", root)
            print(f"\n=== {mob}, {ed}: one kill by a player [id, least, most, chance of any]" + ("; the monument's 3 together" if mob == "elder_guardian" else ""))
            for name, d in sorted(items.items(), key=lambda kv: -(1 - kv[1].get(0, 0))):
                some = [n for n, q in d.items() if q > 1e-12 and n]
                line = f"  {name}: {min(some)}–{max(some)}, {1 - d.get(0, 0):.4f}"
                if mob == "elder_guardian":
                    three = conv(conv(d, d), d)
                    some3 = [n for n, q in three.items() if q > 1e-12 and n]
                    line += f"; three: {min(some3)}–{max(some3)}, {1 - three.get(0, 0):.4f}"
                print(line)


# ---------- The villages: jigsaws, each kind's pieces counted ----------
# Built as the other jigsaws are (build, with their use_expansion_hack): worldgen/structure/village_<kind>.json's start pool
# (village/<kind>/town_centers), its size (6) and max_distance_from_center (80), as if on flat land (streets and farms are
# terrain_matching, so on hills they follow the ground; in water or on steep ground houses still go in). A start element under
# .../zombie/ is an abandoned village, its pieces from the zombie pools and its blocks through the zombie_<kind> processors. Normal and
# abandoned ones are built apart (as many of each) and the share of abandoned ones is the start pool's weight.
# Counted, each block as it ends up after its element's rule processors (zombie, farm, mossify: each rule in order, the first that
# matches wins, a random_block_match passing with its chance): every block (a bed once, by its head), the chests by loot table and the
# building they're in, the job site blocks by the job they give, and the entities saved in the pieces (villagers by job and age, the
# iron golem, cats, animals). Given src/structure-loot.js, also the chance a village of each kind has each find in its chests.
JOB_SITES = {"blast_furnace": "armorer", "smoker": "butcher", "cartography_table": "cartographer", "brewing_stand": "cleric",
             "composter": "farmer", "barrel": "fisherman", "fletching_table": "fletcher", "cauldron": "leatherworker",
             "water_cauldron": "leatherworker", "lava_cauldron": "leatherworker", "powder_snow_cauldron": "leatherworker",
             "lectern": "librarian", "stonecutter": "mason", "loom": "shepherd", "smithing_table": "toolsmith", "grindstone": "weaponsmith"}
VILLAGE_KINDS = ["plains", "desert", "savanna", "snowy", "taiga"]


def village_piece(data, loc):
    """A village template -> {blocks: Counter (a bed by its head, a jigsaw as its final_state), containers: Counter((block, table)),
    mobs: Counter ("villager:<job>", "villager:baby", "zombie_villager:...", "cat:<variant>", or the entity's id)}."""
    key = ("village", loc)
    if key in data._pieces:
        return data._pieces[key]
    out = {"blocks": Counter(), "containers": Counter(), "mobs": Counter()}
    path = data.base / "structure" / f"{loc}.nbt"
    if path.exists():
        t = nbt(path)
        pal = t["palette"] if "palette" in t else t["palettes"][0]
        for b in t["blocks"]:
            s = pal[b["state"]]
            name = s.get("Name", s.get("id", "")).replace("minecraft:", "")
            props = s.get("Properties", s.get("properties", {})) or {}
            e = b.get("nbt", {})
            if name == "jigsaw":
                name = e.get("final_state", "minecraft:air").replace("minecraft:", "").split("[")[0]
            if name in ("air", "structure_void", "cave_air"):
                continue
            if name.endswith("_bed") and props.get("part") == "foot":
                continue
            out["blocks"][name] += 1
            if "LootTable" in e:
                out["containers"][(name, e["LootTable"].replace("minecraft:", ""))] += 1
        for ent in t.get("entities", []):
            e = ent["nbt"]
            mid = e.get("id", "?").replace("minecraft:", "")
            if mid in ("villager", "zombie_villager"):
                job = e.get("VillagerData", {}).get("profession", "none").replace("minecraft:", "")
                mid += ":baby" if e.get("Age", 0) < 0 else f":{job}"
            elif mid == "cat":
                mid += ":" + str(e.get("variant", "?")).replace("minecraft:", "")
            out["mobs"][mid] += 1
    data._pieces[key] = out
    return out


def village_rules(data, el):
    rules = []
    for pr in processors_of(data, el):
        for r in pr.get("rules", []):
            i, o = r["input_predicate"], r["output_state"]
            o = (o if isinstance(o, str) else o.get("Name", o.get("id", ""))).replace("minecraft:", "")
            t = i.get("predicate_type", "").replace("minecraft:", "")
            if t in ("block_match", "random_block_match"):
                blocks = {i["block"].replace("minecraft:", "")}
            elif t == "tag_match":
                blocks = block_set(data, "#" + i["tag"].replace("minecraft:", ""))
            else:
                continue  # blockstate_match: the zombie villages' glass panes facing one way turn brown; left as they were
            if r.get("location_predicate", {}).get("predicate_type", "minecraft:always_true") != "minecraft:always_true":
                continue  # the streets' rules over water
            rules.append((blocks, i.get("probability", 1.0) if t == "random_block_match" else 1.0, o))
    return rules


def village_blocks(data, el, blocks):
    """A piece's blocks as they end up after its element's rule processors, as expected counts."""
    rules, out = village_rules(data, el), Counter()
    for name, n in blocks.items():
        left = 1.0
        for bs, p, o in rules:
            if name in bs:
                if o not in ("air", "cave_air"):
                    out[o] += n * left * p
                left *= 1 - p
                if left <= 0:
                    break
        if left > 0:
            out[name] += n * left
    return out


def village_tally(data, placed, boxes):
    t = Counter()
    for loc, el, d in placed:
        if loc.startswith("feature:"):
            t[("feature", loc[8:])] += 1
            continue
        pc, name = village_piece(data, loc), loc.rsplit("/", 1)[1]
        group = loc.split("/")[-2]
        if group == "houses":
            t[("building", name)] += 1
            t[("buildings",)] += 1
        for (_, table), k in pc["containers"].items():
            t[("chest", table.rsplit("/", 1)[1])] += k
            t[("chest in", table.rsplit("/", 1)[1], name)] += k
        for m, k in pc["mobs"].items():
            t[("mob", m)] += k
            t[("mob", m.split(":")[0], "any")] += k
        for b, k in village_blocks(data, el, pc["blocks"]).items():
            t[("block", b)] += k
            if b.endswith("_bed"):
                t[("beds",)] += k
            if b in JOB_SITES:
                t[("job site", JOB_SITES[b])] += k
                t[("job sites",)] += k
    lo = [min(b[i] for b in boxes) for i in range(3)]
    hi = [max(b[i + 3] for b in boxes) for i in range(3)]
    t[("across", "x")] += hi[0] - lo[0] + 1
    t[("across", "z")] += hi[2] - lo[2] + 1
    t[("across", "wider")] += max(hi[0] - lo[0], hi[2] - lo[2]) + 1
    return t


def village_counts(data, n, seed=1, loot=None, kinds=VILLAGE_KINDS, abandoned=None):
    tables = {}
    if loot:
        for line in pathlib.Path(loot).read_text().splitlines():
            if line.startswith('  "chests/village/'):
                k, v = line.split(": ", 1)
                tables.setdefault(json.loads(k).rsplit("/", 1)[1], []).append(json.loads(v.rstrip().rstrip(",")))
    for kind in kinds:
        st = json.loads((data.base / "worldgen" / "structure" / f"village_{kind}.json").read_text())
        pool = data.pool(st["start_pool"].replace("minecraft:", ""))
        starts = {False: [], True: []}
        for e in pool["elements"]:
            starts["/zombie/" in elements(data, e["element"])[0]].append((e["element"], e["weight"]))
        total = sum(w for g in starts.values() for _, w in g)
        print(f"\n##### village_{kind}: abandoned {sum(w for _, w in starts[True])}/{total} = {sum(w for _, w in starts[True]) / total:.4f}; "
              f"size {st['size']}, reach {st.get('max_distance_from_center')}, expansion {st.get('use_expansion_hack')}")
        for zombie in (False, True):
            rng, runs = random.Random(seed), []
            if zombie and abandoned is not None:
                n = abandoned
            els, ws = zip(*starts[zombie])
            for _ in range(n):
                boxes = []
                el = rng.choices(els, ws)[0]
                placed = build(data, el, st["size"], st.get("max_distance_from_center", 80), rng, expansion=st.get("use_expansion_hack", False), boxes=boxes)
                t = village_tally(data, placed, boxes)
                t[("start", elements(data, el)[0].rsplit("/", 1)[1])] += 1
                runs.append(t)
            print_runs(f"village_{kind}{' (abandoned)' if zombie else ''}", runs)
            print(f"\n=== village_{kind}{' (abandoned)' if zombie else ''}: 5%–95% of those with any, the chance of any")
            for k in sorted({k for t in runs for k in t if k[0] in ("chest", "mob", "job site", "beds", "buildings", "block")}, key=str):
                v = sorted(t[k] for t in runs if t[k])
                if v and (k[0] != "block" or sum(v) / n >= 0.5):
                    print(f"  {' · '.join(k)}: [{v[len(v) // 20]:g}, {v[19 * len(v) // 20]:g}, {len(v) / n:.3f}], mean {sum(v) / n:.2f}")
            if tables:
                for ed in (0, 1):
                    print(f"\n=== village_{kind}{' (abandoned)' if zombie else ''}: the chance a village has each find in its chests, "
                          f"{('Java', 'Bedrock')[ed]} [id, kind]: chance")
                    finds = {}
                    for tb, eds in tables.items():
                        if ed < len(eds):
                            for r in eds[ed]:
                                finds.setdefault((r[0], r[1]), {})[tb] = r[4]
                    out = []
                    for f, per in finds.items():
                        miss = sum(math_prod((1 - q) ** t[("chest", tb)] for tb, q in per.items()) for t in runs) / n
                        if 1 - miss > 0.0005:
                            out.append((1 - miss, f))
                    for p, (i, v) in sorted(out, reverse=True):
                        print(f"  {i} {v}: {p:.1%}")


# ---------- The shipwreck: Java's ShipwreckPieces ----------
# A shipwreck is one template (structure/shipwreck/*.nbt), not a jigsaw. Which, from memory of Java's ShipwreckPieces and
# ShipwreckStructure (not in its data): the structure set (shipwrecks: spacing 24, separation 4) picks shipwreck or shipwreck_beached by
# weight, 1 to 1; then a rotation (Rotation.getRandom, 4 as likely) and a template uniformly from the kind's list (Util.getRandom):
#   - beached (is_beached true): with_mast, sideways_{full,fronthalf,backhalf}, rightsideup_{full,fronthalf,backhalf}, with_mast_degraded,
#     rightsideup_{full,fronthalf,backhalf}_degraded: 11, never upside down, no degraded sideways one;
#   - ocean: all 20.
# Its palette (the template's 8: a hull wood and a trim wood each) is picked by StructureTemplate.placeInWorld from a random seeded by
# where it stands, so as likely each. Its chests are the data markers over them: map_chest, supply_chest and treasure_chest, each the
# chest under it given chests/shipwreck_map, _supply or _treasure (MARKERS_TO_LOOT). Air and structure blocks aren't placed
# (BlockIgnoreProcessor.STRUCTURE_AND_AIR), so the sea stays in it. Height: an ocean one at the mean of the ocean floor (OCEAN_FLOOR_WG)
# under its whole footprint; a beached one at the lowest surface (WORLD_SURFACE_WG) under it, less half its height and 0 to 2 more
# (calculateBeachedPosition: minY - sizeY / 2 - nextInt(3)), so it's half buried.
SHIPWRECK_BEACHED = ["with_mast", "sideways_full", "sideways_fronthalf", "sideways_backhalf", "rightsideup_full", "rightsideup_fronthalf",
                     "rightsideup_backhalf", "with_mast_degraded", "rightsideup_full_degraded", "rightsideup_fronthalf_degraded",
                     "rightsideup_backhalf_degraded"]
SHIPWRECK_OCEAN = ["with_mast", "upsidedown_full", "upsidedown_fronthalf", "upsidedown_backhalf", "sideways_full", "sideways_fronthalf",
                   "sideways_backhalf", "rightsideup_full", "rightsideup_fronthalf", "rightsideup_backhalf", "with_mast_degraded",
                   "upsidedown_full_degraded", "upsidedown_fronthalf_degraded", "upsidedown_backhalf_degraded", "sideways_full_degraded",
                   "sideways_fronthalf_degraded", "sideways_backhalf_degraded", "rightsideup_full_degraded", "rightsideup_fronthalf_degraded",
                   "rightsideup_backhalf_degraded"]
SHIPWRECK_CHESTS = {"map_chest": "chests/shipwreck_map", "supply_chest": "chests/shipwreck_supply", "treasure_chest": "chests/shipwreck_treasure"}
# Bedrock's tables for Java's.
SHIPWRECK_BEDROCK = {"chests/shipwreck_map": "chests/shipwreck", "chests/shipwreck_supply": "chests/shipwrecksupply",
                     "chests/shipwreck_treasure": "chests/shipwrecktreasure"}
WOODS = ["dark_oak", "pale_oak", "oak", "spruce", "birch", "jungle", "acacia", "mangrove", "cherry"]


def shipwreck_template(data, name):
    """A shipwreck template -> its size, its data markers, and each of its palettes' blocks (by name, counted; markers and air left out)."""
    t = nbt(data.base / "structure" / "shipwreck" / f"{name}.nbt")
    marks, pals = Counter(), []
    for pal in t["palettes"]:
        c = Counter()
        for b in t["blocks"]:
            n = pal[b["state"]].get("Name", pal[b["state"]].get("id", "")).replace("minecraft:", "")
            if n == "structure_block":
                if pal is t["palettes"][0]:
                    marks[b.get("nbt", {}).get("metadata", "")] += 1
            elif n not in ("air", "structure_void"):
                c[n] += 1
        pals.append(c)
    # A palette's woods: the hull's (its logs) and the trim's (its slabs and fences, the other wood).
    woods = []
    for c in pals:
        hull = next(w for w in WOODS if f"{w}_log" in c)
        trim = next((w for w in WOODS if w != hull and any(k.startswith(w + "_") for k in c)), hull)
        woods.append((hull, trim))
    return {"size": t["size"], "markers": marks, "palettes": pals, "woods": woods}


def shipwreck_counts(data, n, seed=1, loot=None):
    names = sorted(set(SHIPWRECK_OCEAN))
    temps = {k: shipwreck_template(data, k) for k in names}
    print("=== the templates: size [x, y, z], chests (by marker), blocks (first palette), woods by palette (hull/trim)")
    for k in names:
        t = temps[k]
        print(f"  {k}: {t['size']}, {dict(t['markers'])}, {sum(t['palettes'][0].values())} blocks, {['/'.join(w) for w in t['woods']]}")
    tables = {}
    if loot:
        for line in pathlib.Path(loot).read_text().splitlines():
            for ed, names_ in (("java", SHIPWRECK_CHESTS.values()), ("bedrock", SHIPWRECK_BEDROCK.values())):
                for tb in names_:
                    if line.startswith(f'  "{tb}": ') and (ed, tb) not in tables:
                        tables[(ed, tb)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
                        break
    for kind, pool in (("ocean", SHIPWRECK_OCEAN), ("beached", SHIPWRECK_BEACHED)):
        rng, runs = random.Random(seed), []
        for _ in range(n):
            rng.randrange(4)  # the rotation: it changes nothing counted here
            name = pool[rng.randrange(len(pool))]
            t, pal = temps[name], rng.randrange(8)
            c = Counter()
            shape = name.replace("_degraded", "")
            c[("template", name)] += 1
            c[("shape", shape)] += 1
            c[("lying", shape.split("_")[0] if shape != "with_mast" else "with mast (right side up)")] += 1
            c[("part", shape.split("_")[1] if shape != "with_mast" else "full")] += 1
            c[("degraded",)] += "_degraded" in name
            c[("mast",)] += shape == "with_mast"
            for m, k in t["markers"].items():
                c[("chest", SHIPWRECK_CHESTS[m])] += k
                c[("chests",)] += k
            hull, trim = t["woods"][pal]
            c[("woods", f"{hull} hull, {trim} trim")] += 1
            c[("hull", hull)] += 1
            c[("wood any", hull)] += 1
            if trim != hull:
                c[("wood any", trim)] += 1
            for b, k in t["palettes"][pal].items():
                c[("block", b)] += k
                c[("blocks",)] += k
                c[("block kind", next((s for s in ("planks", "stairs", "slab", "log", "fence", "trapdoor", "door") if b.endswith("_" + s)), b))] += k
            c[("buried", "blocks under the surface")] += (t["size"][1] // 2 + rng.randrange(3)) if kind == "beached" else 0
            c[("height",)] += t["size"][1]
            runs.append(c)
        print(f"\n##### shipwreck ({kind}): {n} wrecks, {len(pool)} templates, each 1/{len(pool)}")
        print_runs(f"shipwreck ({kind})", runs)
        print(f"\n=== shipwreck ({kind}): mean where any, 5%–95% of those with any, the chance of any")
        for k in sorted({k for t in runs for k in t if k[0] in ("chest", "chests", "shape", "lying", "part", "degraded", "mast", "woods", "hull", "wood any", "block kind", "blocks", "buried")}, key=str):
            v = sorted(t[k] for t in runs if t[k])
            if v:
                print(f"  {' · '.join(map(str, k))}: [{v[len(v) // 20]:g}, {v[19 * len(v) // 20]:g}, {len(v) / n:.3f}], mean where any {sum(v) / len(v):.2f}")
        # Exact, from the template list alone: the chance a wreck has each chest, and how many chests.
        exact = Counter()
        for name in pool:
            for m in temps[name]["markers"]:
                exact[m] += 1 / len(pool)
            exact[("chests", sum(temps[name]["markers"].values()))] += 1 / len(pool)
        print(f"  exact: {', '.join(f'{k}: {v:.4f}' for k, v in sorted(exact.items(), key=str))}")
        if tables:
            for ed in ("java", "bedrock"):
                finds = {}
                for jt in SHIPWRECK_CHESTS.values():
                    tb = jt if ed == "java" else SHIPWRECK_BEDROCK[jt]
                    for r in tables.get((ed, tb), []):
                        if r[1] != "*":
                            finds.setdefault((r[0], r[1]), {})[jt] = r[4]
                out = []
                for f, per in finds.items():
                    miss = sum(math_prod((1 - q) ** t[("chest", jt)] for jt, q in per.items()) for t in runs) / n
                    # And exactly, over the kind's templates.
                    ex = 1 - sum(math_prod((1 - q) ** temps[name]["markers"][[m for m, x in SHIPWRECK_CHESTS.items() if x == jt][0]]
                                           for jt, q in per.items()) for name in pool) / len(pool)
                    out.append((1 - miss, ex, f))
                print(f"\n=== shipwreck ({kind}), {ed}: the chance a wreck has each find in its chests [id, kind]: sampled, exact")
                for p, ex, (i, v) in sorted(out, key=lambda x: -x[1]):
                    print(f"  {i} {v}: {p:.1%}, {ex:.1%}")


# ---------- The ocean ruins: Java's OceanRuinPieces ----------
# Ocean ruins aren't a jigsaw: Java's code places templates (structure/underwater_ruin/*.nbt) and its data are only the two structures
# (worldgen/structure/ocean_ruin_warm and _cold: biome_temp, large_probability 0.3, cluster_probability 0.9) and their set (ocean_ruins:
# spacing 20, separation 8, the two kinds 1 to 1). How it builds one, from memory of OceanRuinStructure and OceanRuinPieces (not in the data):
#   - a rotation (4 as likely), then large if nextFloat() <= large_probability; then its piece; then, if large, a cluster if nextFloat() <=
#     cluster_probability;
#   - warm: one template, a big one (big_warm_4..7) or a small one (warm_1..8), picked uniformly; integrity 0.9 big, 0.8 small;
#   - cold: an index i picked uniformly, then three templates laid over one another at the same place and turn: brick_i (integrity 0.9 big,
#     0.8 small), cracked_i (0.7) and mossy_i (0.5), each placed after the one before, so where they all keep a block the later wins (big
#     ones have i in 1, 2, 3, 8);
#   - integrity is BlockRotProcessor's: a block is kept if a float is at most it, the float drawn from a random seeded by the block's own
#     place (StructurePlaceSettings.getRandom(pos)), so the three cold layers draw the same float for a block: mossy where it's at most 0.5,
#     cracked where at most 0.7, brick where at most 0.9 (0.8);
#   - air and structure blocks aren't placed (BlockIgnoreProcessor.STRUCTURE_AND_AIR), so the sea stays in it;
#   - suspicious blocks: each piece's last processor turns sand (warm) or gravel (cold) into suspicious sand or gravel with the loot table
#     archaeology/ocean_ruin_warm or _cold, capped at 5 a piece (CappedProcessor, ConstantInt 5) among the blocks it kept, picked at random;
#     a later cold layer's plain gravel can cover an earlier one's suspicious gravel;
#   - data markers are acted on whatever the integrity (they're read from the template as it is): "chest" places a chest of
#     chests/underwater_ruin_big (a large ruin) or _small; "drowned" places a drowned, persistent (setPersistenceRequired), and water where
#     the marker was. In a cold ruin each layer's markers count: its three chest markers are on one spot, so one chest, but its drowned are
#     each layer's own;
#   - the cluster: 4 to 8 tries (Mth.nextInt(4, 8)), each taking one of 8 spots round the big ruin (allPositions, offsets as in the code)
#     at random without putting it back, with a turn of its own; a small ruin (integrity 0.8, a small chest) is placed there unless its box
#     (5 by 6 from the spot, turned) meets the big ruin's (15 by 15);
#   - each piece then stands on the ocean floor under it (OCEAN_FLOOR_WG), lowered into it where the floor under its far corner falls away.
# The Minecraft Wiki says lower integrity "may also remove drowned": that isn't how the code above reads; --ocean-ruin prints both.
RUIN_ROT = [lambda x, z: (x, z), lambda x, z: (-z, x), lambda x, z: (-x, -z), lambda x, z: (z, -x)]
RUIN_TABLES = {"big": "chests/underwater_ruin_big", "small": "chests/underwater_ruin_small",
               "warm": "archaeology/ocean_ruin_warm", "cold": "archaeology/ocean_ruin_cold"}
RUIN_BEDROCK = {"chests/underwater_ruin_big": "chests/underwater_ruin_big", "chests/underwater_ruin_small": "chests/underwater_ruin_small",
                "archaeology/ocean_ruin_warm": "entities/warm_ocean_ruins_brushable_block",
                "archaeology/ocean_ruin_cold": "entities/cold_ocean_ruins_brushable_block"}


def ruin_template(data, name):
    """A ruin template -> its size, its blocks ({(x, y, z): name}, air and markers left out) and its markers ({name: [(x, y, z)]})."""
    t = nbt(data.base / "structure" / "underwater_ruin" / f"{name}.nbt")
    pal = t["palettes"][0] if "palettes" in t else t["palette"]
    cells, marks = {}, defaultdict(list)
    for b in t["blocks"]:
        st = pal[b["state"]]
        n = st.get("Name", st.get("id", "")).replace("minecraft:", "")
        if n == "structure_block":
            marks[b["nbt"]["metadata"]].append(tuple(b["pos"]))
        elif n not in ("air", "structure_void"):
            cells[tuple(b["pos"])] = n
    return {"size": t["size"], "cells": cells, "marks": marks}


def ruin_box(at, rot, far):
    """The box (x0, z0, x1, z1) from a spot to a far corner (x, z) turned."""
    dx, dz = RUIN_ROT[rot](*far)
    return (min(at[0], at[0] + dx), min(at[1], at[1] + dz), max(at[0], at[0] + dx), max(at[1], at[1] + dz))


def ruin_site(temps, kind, rng):
    """One ocean ruin site as the code builds it -> a Counter of what's in it."""
    c = Counter()
    rot = rng.randrange(4)
    large = rng.random() <= 0.3
    groups = [(large, (0, 0), rot)]
    if large and rng.random() <= 0.9:
        big = ruin_box((0, 0), rot, (15, 15))
        x0, z0 = big[0], big[1]
        n = lambda a, b: rng.randint(a, b)
        spots = [(-16 + n(1, 8), 16 + n(1, 7)), (-16 + n(1, 8), n(1, 7)), (-16 + n(1, 8), -16 + n(4, 8)), (n(1, 7), 16 + n(1, 7)),
                 (n(1, 7), -16 + n(4, 6)), (16 + n(1, 7), 16 + n(3, 8)), (16 + n(1, 7), n(1, 7)), (16 + n(1, 7), -16 + n(4, 8))]
        spots = [(x0 + x, z0 + z) for x, z in spots]
        c[("cluster",)] += 1
        for _ in range(rng.randint(4, 8)):
            at = spots.pop(rng.randrange(len(spots)))
            r = rng.randrange(4)
            b = ruin_box(at, r, (5, 6))
            if b[0] <= big[2] and b[2] >= big[0] and b[1] <= big[3] and b[3] >= big[1]:
                c[("cluster tries that met the big ruin",)] += 1
                continue
            groups.append((False, at, r))
    for big_one, at, r in groups:
        if kind == "warm":
            names = [(rng.choice([f"big_warm_{i}" for i in (4, 5, 6, 7)] if big_one else [f"warm_{i}" for i in range(1, 9)]), 0.9 if big_one else 0.8)]
        else:
            i = rng.choice([1, 2, 3, 8] if big_one else list(range(1, 9)))
            pre = "big_" if big_one else ""
            names = [(f"{pre}brick_{i}", 0.9 if big_one else 0.8), (f"{pre}cracked_{i}", 0.7), (f"{pre}mossy_{i}", 0.5)]
        world, f = {}, {}
        loose = "sand" if kind == "warm" else "gravel"
        for name, integrity in names:
            t = temps[name]
            kept = [p for p in t["cells"] if f.setdefault(p, rng.random()) <= integrity]
            matching = [p for p in kept if t["cells"][p] == loose]
            sus = set(rng.sample(matching, min(5, len(matching))))
            for p in kept:
                world[p] = f"suspicious_{loose}" if p in sus else t["cells"][p]
            for p in t["marks"].get("chest", []):
                world[p] = "chest"
            for p in t["marks"].get("drowned", []):
                c[("drowned",)] += 1
                c[("drowned if integrity took markers too",)] += f.setdefault(p, rng.random()) <= integrity
                world.pop(p, None)
        c[("ruins",)] += 1
        c[("big ruins" if big_one else "small ruins",)] += 1
        c[("template", names[0][0])] += 1
        for p, b in world.items():
            if b == "chest":
                c[("chest", RUIN_TABLES["big" if big_one else "small"])] += 1
                c[("chests",)] += 1
            elif b.startswith("suspicious_"):
                c[("suspicious", RUIN_TABLES[kind])] += 1
                c[("block", b)] += 1
            else:
                c[("block", b)] += 1
                c[("blocks",)] += 1
    return c


def ocean_ruin_counts(data, n, seed=1, loot=None):
    names = [f.stem for f in sorted((data.base / "structure" / "underwater_ruin").glob("*.nbt"))]
    temps = {k: ruin_template(data, k) for k in names}
    print("=== the templates: size [x, y, z], markers, blocks")
    for k in names:
        t = temps[k]
        print(f"  {k}: {t['size']}, { {m: len(v) for m, v in t['marks'].items()} }, {dict(Counter(t['cells'].values()).most_common())}")
    tables = {}
    if loot:
        for line in pathlib.Path(loot).read_text().splitlines():
            for ed, names_ in (("java", RUIN_TABLES.values()), ("bedrock", RUIN_BEDROCK.values())):
                for tb in names_:
                    if line.startswith(f'  "{tb}": ') and (ed, tb) not in tables:
                        tables[(ed, tb)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
                        break
    for kind in ("warm", "cold"):
        rng = random.Random(seed)
        runs = [ruin_site(temps, kind, rng) for _ in range(n)]
        print(f"\n##### ocean ruin ({kind}): {n} sites")
        print_runs(f"ocean ruin ({kind})", runs)
        print(f"\n=== ocean ruin ({kind}): mean, 5%–95%, the chance of any; and in big and in small sites alone")
        for part, sel in (("every site", lambda t: True), ("big sites", lambda t: t[("big ruins",)]), ("small sites", lambda t: not t[("big ruins",)]),
                          ("big sites with a cluster", lambda t: t[("cluster",)])):
            rs = [t for t in runs if sel(t)]
            print(f"  -- {part}: {len(rs)} ({len(rs) / n:.3f})")
            for k in sorted({k for t in rs for k in t if k[0] in ("ruins", "small ruins", "chest", "chests", "suspicious", "drowned", "drowned if integrity took markers too", "blocks")} , key=str):
                v = sorted(t[k] for t in rs)
                print(f"    {' · '.join(map(str, k))}: mean {sum(v) / len(v):.2f}, 5%–95% {v[len(v) // 20]:g}–{v[19 * len(v) // 20]:g}, any {sum(1 for x in v if x) / len(v):.3f}")
        bl = Counter()
        for t in runs:
            for k, v in t.items():
                if k[0] == "block":
                    bl[k[1]] += v
        print(f"  blocks, mean a site: {', '.join(f'{b} {v / n:.1f}' for b, v in bl.most_common())}")
        if tables:
            for ed in ("java", "bedrock"):
                finds = {}
                for key in ("big", "small", kind):
                    jt = RUIN_TABLES[key]
                    tb = jt if ed == "java" else RUIN_BEDROCK[jt]
                    for r in tables.get((ed, tb), []):
                        if r[1] != "*":
                            finds.setdefault((r[0], r[1]), {})[jt] = r[4]
                cnt = lambda t, jt: t[("chest", jt)] if jt.startswith("chests/") else t[("suspicious", jt)]
                out = []
                for fd, per in finds.items():
                    miss = sum(math_prod((1 - q) ** cnt(t, jt) for jt, q in per.items()) for t in runs) / n
                    by = {jt: sum(math_prod([(1 - q) ** cnt(t, jt)]) for t in runs) / n for jt, q in per.items()}
                    out.append((1 - miss, fd, {jt.split("/")[-1]: f"{1 - m:.1%}" for jt, m in by.items()}))
                print(f"\n=== ocean ruin ({kind}), {ed}: the chance a site has each find [id, kind]: all, and by container")
                for p, (i, v), by in sorted(out, key=lambda x: -x[0]):
                    print(f"  {i} {v}: {p:.1%}   {by}")


# ---------- The trail ruins: a jigsaw, its suspicious gravel counted block by block ----------
# A jigsaw (worldgen/structure/trail_ruins: start pool trail_ruins/tower, size 7, max_distance_from_center 80, start_height absolute -15,
# project_start_to_heightmap WORLD_SURFACE_WG, terrain_adaptation bury), built as the other jigsaws are (build). Its pieces are rigid,
# so each keeps its height against the tower's. Every element runs one of three processor lists, which are the whole of how its
# suspicious gravel is made:
#   - trail_ruins_houses_archaeology (the tower, its additions, the buildings, their grouped rooms and the decor): gravel becomes dirt
#     2 in 10 and else coarse dirt 1 in 10, mud bricks packed mud 1 in 10 (a rule processor: one random a block, seeded by its place);
#     then up to 6 of the gravel left become suspicious gravel with archaeology/trail_ruins_common, then up to 3 more with _rare
#     (capped processors: that many blocks the rule changes, picked at random among the piece's);
#   - trail_ruins_roads_archaeology (the roads): the same rules, then up to 2 common;
#   - trail_ruins_tower_top_archaeology (the tower's top): up to 2 common, nothing else.
# The start: Java's JigsawPlacement.addPieces (from memory) moves the start piece so that its bottom + its ground level delta (1, a pool
# element's) is start_height over the first free block of the heightmap at its middle: so its bottom is 15 under the ground's top block,
# and a block at y in the tower's template is y - 15 against that top block (0: level with it; 1 and up: over the ground, before bury
# piles the terrain round it). Bedrock's ruins are built by code that isn't in its files.
TRAIL_GROUPS = [("tower_top", "tower top"), ("tower/tower_", "tower"), ("tower/", "tower addition"), ("roads/", "road"), ("decor/", "decor"),
                ("buildings/group_hall", "house"), ("buildings/one_room", "house"), ("buildings/large_room", "house"), ("buildings/group_", "grouped room")]
TRAIL_BEDROCK = {"archaeology/trail_ruins_common": "entities/trail_ruins_brushable_block_common",
                 "archaeology/trail_ruins_rare": "entities/trail_ruins_brushable_block_rare"}


def trail_group(loc):
    return next(g for pre, g in TRAIL_GROUPS if pre in loc)


def processed_blocks(data, loc, el, rng):
    """A template's blocks after its element's processors (rule, and capped rule: Java's RuleProcessor and CappedProcessor) ->
    {(x, y, z): (name, loot table or None)}."""
    if ("blocks", loc) not in data._pieces:  # read once: a ruin has 20 or more pieces
        data._pieces[("blocks", loc)] = template_blocks(data, loc)
    cells = {p: (b, None) for p, b in data._pieces[("blocks", loc)].items()}
    tags = data._pieces.setdefault("tags", {})

    def match(pred, name):
        t = pred.get("predicate_type", "").replace("minecraft:", "")
        if t == "random_block_match":
            return name == pred["block"].replace("minecraft:", "") and rng.random() < pred["probability"]
        if t == "block_match":
            return name == pred["block"].replace("minecraft:", "")
        if t == "tag_match":
            if pred["tag"] not in tags:
                tags[pred["tag"]] = block_set(data, "#" + pred["tag"])
            return name in tags[pred["tag"]]
        if t == "always_true":
            return True
        raise ValueError(t)

    def rule(rules, name):
        for r in rules:
            if match(r["input_predicate"], name):
                table = r.get("block_entity_modifier", {}).get("loot_table")
                return r["output_state"].replace("minecraft:", "") if isinstance(r["output_state"], str) else r["output_state"]["Name"].replace("minecraft:", ""), \
                    table.replace("minecraft:", "") if table else None
        return None

    for pr in processors_of(data, el):
        kind = pr["processor_type"].replace("minecraft:", "")
        if kind == "rule":
            for p, (b, tb) in cells.items():
                out = rule(pr["rules"], b)
                if out:
                    cells[p] = out
        elif kind == "capped":
            limit = pr["limit"] if isinstance(pr["limit"], int) else pr["limit"]["value"]
            rules = pr["delegate"]["rules"]
            can = [p for p, (b, tb) in cells.items() if rule([dict(r, input_predicate=r["input_predicate"]) for r in rules], b)]
            for p in rng.sample(can, min(limit, len(can))):
                cells[p] = rule(rules, cells[p][0])
        else:
            raise ValueError(kind)
    return cells


def trail_ruin_counts(data, n, seed=1, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "trail_ruins.json").read_text())
    start = data.pool(st["start_pool"].replace("minecraft:", ""))
    under = -st["start_height"]["absolute"]
    print(f"=== trail_ruins.json: size {st['size']}, reach {st['max_distance_from_center']}, start_height {st['start_height']}, "
          f"{st.get('project_start_to_heightmap')}, terrain {st.get('terrain_adaptation')}, step {st.get('step')}")
    sset = json.loads((data.base / "worldgen" / "structure_set" / "trail_ruins.json").read_text())["placement"]
    print(f"=== structure set: spacing {sset['spacing']}, separation {sset['separation']}, salt {sset['salt']}")
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "trail_ruins.json").read_text())["values"]))
    rng, runs = random.Random(seed), []
    for _ in range(n):
        tot = sum(e["weight"] for e in start["elements"])
        x = rng.random() * tot
        for e in start["elements"]:
            x -= e["weight"]
            if x < 0:
                break
        poses, boxes = [], []
        placed = build(data, e["element"], st["size"], st["max_distance_from_center"], rng, boxes=boxes, poses=poses)
        t = Counter()
        top, low, sus_rel = -999, 999, []
        for (loc, pel, d), (rot, off) in zip(placed, poses):
            g = trail_group(loc)
            t[("pieces",)] += 1
            t[("piece", g)] += 1
            t[("template", loc.split("/", 1)[1])] += 1
            t[("depth", str(d))] += 1
            ptop = -999
            for p, (b, tb) in processed_blocks(data, loc, pel, rng).items():
                y = turn(p, rot)[1] + off[1] - under
                top, low, ptop = max(top, y), min(low, y), max(ptop, y)
                if tb:
                    t[("suspicious", tb)] += 1
                    t[("suspicious", tb, "in " + g)] += 1
                    sus_rel.append(y)
                    if y >= 1:
                        t[("suspicious over the ground", tb)] += 1
                else:
                    t[("block", b)] += 1
                    if y >= 1:
                        t[("block over the ground", b)] += 1
            if ptop >= 1:
                t[("pieces reaching over the ground", g)] += 1
            t[("piece top", g, f"{ptop:+d}")] += 1
        t[("highest block, against the ground",)] = top
        t[("lowest block, against the ground",)] = low
        t[("suspicious, mean height against the ground",)] = sum(sus_rel) / len(sus_rel) if sus_rel else 0
        t[("across", "x")] = max(b[3] for b in boxes) - min(b[0] for b in boxes) + 1
        t[("across", "z")] = max(b[5] for b in boxes) - min(b[2] for b in boxes) + 1
        t[("across", "most")] = max(t[("across", "x")], t[("across", "z")])
        runs.append(t)
    print_runs("trail ruins", runs)
    bl = Counter()
    for t in runs:
        for k, v in t.items():
            if k[0] == "block":
                bl[k[1]] += v
    print(f"\n=== blocks, mean a ruin: {', '.join(f'{b} {v / n:.1f}' for b, v in bl.most_common())}")
    if loot:
        tables = {}
        for line in pathlib.Path(loot).read_text().splitlines():
            for jt, bt in TRAIL_BEDROCK.items():
                for ed, tb in (("java", jt), ("bedrock", bt)):
                    if line.startswith(f'  "{tb}": ') and (ed, jt) not in tables:
                        tables[(ed, jt)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        for ed in ("java", "bedrock"):
            print(f"\n=== trail ruins, {ed}: the chance a ruin has each find [id, kind]: its chance a block, and a ruin's (all its blocks of that table)")
            out = []
            for jt in TRAIL_BEDROCK:
                for r in tables.get((ed, jt), []):
                    if r[1] == "*":
                        continue
                    p = 1 - sum((1 - r[4]) ** t[("suspicious", jt)] for t in runs) / n
                    out.append((p, r[0], r[1], r[4], jt.rsplit("_", 1)[1]))
            for p, i, k, q, which in sorted(out, key=lambda x: -x[0]):
                print(f"  {i} {k} ({which}): a block {q:.1%}, a ruin {p:.1%}")


# ---------- The desert pyramid: Java's DesertPyramidPiece ----------
# The desert pyramid isn't a jigsaw and has no templates: Java's code builds it block by block, and its data are only the structure
# (worldgen/structure/desert_pyramid: type desert_pyramid, no spawn_overrides), its set (desert_pyramids: spacing 32, separation 8) and
# its biome tag (has_structure/desert_pyramid: desert). How it builds one, from memory of DesertPyramidStructure and DesertPyramidPiece
# (not in the data, so not checked against them):
#   - one piece, 21 by 21 and 15 high, facing one of the 4 ways (getRandomHorizontalDirection); its floor (y 0) is put at the lowest
#     ground under it less 0 to 2 (updateHeightPositionToLowestGroundHeight(-nextInt(3))), and under its floor sandstone from 4 down,
#     then each column filled down with sandstone to the ground (fillColumnDown: only over caves and ravines);
#   - the pyramid: nine steps of sandstone (y 1 to 9), hollow; two towers at the front corners (5 by 5, 10 high, stairs round their tops)
#     with their stairs up inside; the entrance between them (5 wide, 5 high, cut sandstone round the doorway) and corridors from it
#     to the towers; the upper floor (y 4) over the hall with its hole in the middle; the side rooms filled; the side corridors (x 3-4
#     and 16-17) with cut and chiseled sandstone pillars every other block; the windows; the towers' fronts and sides patterned in
#     cut and chiseled sandstone and orange terracotta; on the floor (y 0) the wind rose: 12 orange terracotta round 1 blue;
#   - the treasure room, under the wind rose: its walls of cut sandstone (y -14 to -11), a row of chiseled (-10), cut (-9) and
#     sandstone up to -1; inside it 3 by 3 and 11 deep from the floor (-11 to -1), a stone pressure plate in the middle of its floor
#     (-11) and 9 TNT under it (-13, a 3 by 3; -12 left as it is); four alcoves, one each way, with a chest in each (createChest,
#     chests/desert_pyramid), 2 from the middle;
#   - the cellar (addCellar, 1.20): a room round (16, -4, 13), at the back on one side, its walls a ring 7 by 7 of cut sandstone
#     (y -3 and -1) and chiseled (-2) inside the pyramid's sandstone, 5 by 5 inside; buried stairs from the floor down to it
#     (addCellarStairs, three sandstone stairs at (13..15, -1..-3, 17), plugged with sand: one block's sand or sandstone a coin toss);
#     its 5 by 5 by 3 inside is all potential suspicious sand (placeSandBox); over it the floor is collapsed (placeCollapsedRoof): sand,
#     one block of it, at random, the collapsed roof's suspicious sand (getRandomCollapsedRoofPos);
#   - after it's placed (DesertPyramidStructure.afterPlace): the collapsed roof's block becomes suspicious sand, then the potential
#     places are shuffled and the first min(their count, nextInt(5, 8)) of them become suspicious sand, the rest sand: so 5 to 7 in the
#     cellar and 1 in its roof, 6 to 8 in all, each with archaeology/desert_pyramid. (The Minecraft Wiki: "Six to eight".)
# Which cells of the cellar and its roof are sand is from memory and may be off by a block or two; the counts above don't hang on it.
# Bedrock's pyramid is built by code that isn't in its files: the wiki gives no difference in its layout.
DP_W = 21
DP_TABLES = {"chest": "chests/desert_pyramid", "sand": "archaeology/desert_pyramid"}
DP_BEDROCK = {"chests/desert_pyramid": "chests/desert_pyramid", "archaeology/desert_pyramid": "entities/desert_pyramid_brushable_block"}


def desert_pyramid(rng):
    """One desert pyramid as DesertPyramidPiece builds it, on level ground -> ({(x, y, z): block}, the chests, suspicious sand)."""
    g = {}
    w = d = DP_W

    def box(x0, y0, z0, x1, y1, z1, edge, inner, skip_air=False):
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                for z in range(z0, z1 + 1):
                    if skip_air and g.get((x, y, z), "air") == "air":
                        continue
                    on_edge = x in (x0, x1) or y in (y0, y1) or z in (z0, z1)
                    g[(x, y, z)] = edge if on_edge else inner

    def put(b, x, y, z):
        g[(x, y, z)] = b

    S, CUT, CH, AIR, OT = "sandstone", "cut_sandstone", "chiseled_sandstone", "air", "orange_terracotta"
    STAIR, SLAB = "sandstone_stairs", "sandstone_slab"
    box(0, -4, 0, w - 1, 0, d - 1, S, S)
    for i in range(1, 10):
        box(i, i, i, w - 1 - i, i, d - 1 - i, S, S)
        box(i + 1, i, i + 1, w - 2 - i, i, d - 2 - i, AIR, AIR)
    for x0 in (0, w - 5):  # the towers
        box(x0, 0, 0, x0 + 4, 9, 4, S, AIR)
        box(x0 + 1, 10, 1, x0 + 3, 10, 3, S, S)
        for x, z in ((x0 + 2, 0), (x0 + 2, 4), (x0, 2), (x0 + 4, 2)):
            put(STAIR, x, 10, z)
    box(8, 0, 0, 12, 4, 4, S, AIR)  # the entrance
    box(9, 1, 0, 11, 3, 4, AIR, AIR)
    for x, y in ((9, 1), (9, 2), (9, 3), (10, 3), (11, 3), (11, 2), (11, 1)):
        put(CUT, x, y, 1)
    box(4, 1, 1, 8, 3, 3, S, AIR)
    box(4, 1, 2, 8, 2, 2, AIR, AIR)
    box(12, 1, 1, 16, 3, 3, S, AIR)
    box(12, 1, 2, 16, 2, 2, AIR, AIR)
    box(5, 4, 5, w - 6, 4, d - 6, S, S)  # the upper floor, its hole
    box(9, 4, 9, 11, 4, 11, AIR, AIR)
    for x, z in ((8, 8), (12, 8), (8, 12), (12, 12)):
        box(x, 1, z, x, 3, z, CUT, CUT)
    box(1, 1, 5, 4, 4, 11, S, S)
    box(w - 5, 1, 5, w - 2, 4, 11, S, S)
    box(6, 7, 9, 6, 7, 11, S, S)
    box(w - 7, 7, 9, w - 7, 7, 11, S, S)
    box(5, 5, 9, 5, 7, 11, CUT, CUT)
    box(w - 6, 5, 9, w - 6, 7, 11, CUT, CUT)
    for x, y in ((5, 5), (5, 6), (6, 6), (w - 6, 5), (w - 6, 6), (w - 7, 6)):
        put(AIR, x, y, 10)
    box(2, 4, 4, 2, 6, 4, AIR, AIR)
    box(w - 3, 4, 4, w - 3, 6, 4, AIR, AIR)
    for x in (2, w - 3):
        put(STAIR, x, 4, 5)
        put(STAIR, x, 3, 4)
    box(1, 1, 3, 2, 2, 3, S, S)
    box(w - 3, 1, 3, w - 2, 2, 3, S, S)
    put(S, 1, 1, 2); put(S, w - 2, 1, 2)
    put(SLAB, 1, 2, 2); put(SLAB, w - 2, 2, 2)
    put(STAIR, 2, 1, 2); put(STAIR, w - 3, 1, 2)
    box(4, 3, 5, 4, 3, 17, S, S)
    box(w - 5, 3, 5, w - 5, 3, 17, S, S)
    box(3, 1, 5, 4, 2, 16, AIR, AIR)
    box(w - 6, 1, 5, w - 5, 2, 16, AIR, AIR)
    for z in range(5, 18, 2):
        for x in (4, w - 5):
            put(CUT, x, 1, z); put(CH, x, 2, z)
    for x, z in ((10, 7), (10, 8), (9, 9), (11, 9), (8, 10), (12, 10), (7, 10), (13, 10), (9, 11), (11, 11), (10, 12), (10, 13)):
        put(OT, x, 0, z)
    put("blue_terracotta", 10, 0, 10)
    for x in (0, w - 1):  # the towers' fronts and sides
        for y, row in ((2, (CUT, OT, CUT)), (3, (CUT, OT, CUT)), (4, (OT, CH, OT)), (5, (CUT, OT, CUT)), (6, (OT, CH, OT)), (7, (OT, OT, OT)), (8, (CUT, CUT, CUT))):
            for z, b in zip((1, 2, 3), row):
                put(b, x, y, z)
    for x in (2, w - 3):
        for y, row in ((2, (CUT, OT, CUT)), (3, (CUT, OT, CUT)), (4, (OT, CH, OT)), (5, (CUT, OT, CUT)), (6, (OT, CH, OT)), (7, (OT, OT, OT)), (8, (CUT, CUT, CUT))):
            for dx, b in zip((-1, 0, 1), row):
                put(b, x + dx, y, 0)
    box(8, 4, 0, 12, 6, 0, CUT, CUT)
    put(AIR, 8, 6, 0); put(AIR, 12, 6, 0)
    put(OT, 9, 5, 0); put(CH, 10, 5, 0); put(OT, 11, 5, 0)
    # the treasure room
    box(8, -14, 8, 12, -11, 12, CUT, CUT)
    box(8, -10, 8, 12, -10, 12, CH, CH)
    box(8, -9, 8, 12, -9, 12, CUT, CUT)
    box(8, -8, 8, 12, -1, 12, S, S)
    box(9, -11, 9, 11, -1, 11, AIR, AIR)
    put("stone_pressure_plate", 10, -11, 10)
    box(9, -13, 9, 11, -13, 11, "tnt", "tnt")
    for (ax, az), (wx, wz) in (((8, 10), (7, 10)), ((12, 10), (13, 10)), ((10, 8), (10, 7)), ((10, 12), (10, 13))):
        put(AIR, ax, -11, az); put(AIR, ax, -10, az)
        put(CH, wx, -10, wz); put(CUT, wx, -11, wz)
    chests = [(10 + dx, -11, 10 + dz) for dx, dz in ((0, -2), (2, 0), (0, 2), (-2, 0))]
    for p in chests:
        g[p] = "chest"
    # the cellar
    cx, cy, cz = 16, -4, 13
    for i, y in enumerate((-1, -2, -3)):
        put(STAIR, 13 + i, y, 17)
    flag = rng.random() < 0.5
    for x in range(cx - 4, cx + 1):
        put("sand", x, cy + 4, cz + 4)
    put("sand", cx - 2, cy + 3, cz + 4)
    put("sand" if flag else S, cx - 1, cy + 3, cz + 4)
    put(S if flag else "sand", cx, cy + 3, cz + 4)
    put("sand", cx - 1, cy + 2, cz + 4); put(S, cx, cy + 2, cz + 4)
    put("sand", cx, cy + 1, cz + 4)
    for y, b in ((cy + 1, CUT), (cy + 2, CH), (-1, CUT)):
        box(cx - 3, y, cz - 3, cx - 3, y, cz + 2, b, b, True)
        box(cx + 3, y, cz - 3, cx + 3, y, cz + 2, b, b, True)
        box(cx - 3, y, cz - 3, cx + 3, y, cz - 2, b, b, True)
        box(cx - 3, y, cz + 3, cx + 3, y, cz + 3, b, b, True)
    potential = [(x, y, z) for x in range(cx - 2, cx + 3) for y in range(cy + 1, cy + 4) for z in range(cz - 2, cz + 3)]
    roof = [(x, 0, z) for x in range(cx - 2, cx + 3) for z in range(cz - 2, cz + 3) if g.get((x, 0, z)) == S]
    for p in roof:
        g[p] = "sand"
    sus = [rng.choice(roof)]
    rng.shuffle(potential)
    k = min(len(potential), rng.randrange(5, 8))
    sus += potential[:k]
    for p in potential[k:]:
        g[p] = "sand"
    for p in sus:
        g[p] = "suspicious_sand"
    return g, chests, sus


def desert_pyramid_counts(data, n, seed=1, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "desert_pyramid.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "desert_pyramids.json").read_text())["placement"]
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "desert_pyramid.json").read_text())["values"]
    print(f"=== desert_pyramid.json: {st['type']}, spawn_overrides {st['spawn_overrides']}, step {st['step']}")
    print(f"=== structure set: spacing {sset['spacing']}, separation {sset['separation']}, salt {sset['salt']}")
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    rng, runs = random.Random(seed), []
    for _ in range(n):
        g, chests, sus = desert_pyramid(rng)
        t = Counter()
        t[("chests",)] = len(chests)
        t[("suspicious sand",)] = len(sus)
        t[("suspicious sand", "in the cellar")] = sum(1 for p in sus if p[1] < 0)
        t[("suspicious sand", "in its collapsed roof")] = sum(1 for p in sus if p[1] == 0)
        t[("sunk under the lowest ground",)] = rng.randrange(3)
        for b in g.values():
            if b != "air":
                t[("block", b)] += 1
        runs.append(t)
    print_runs("desert pyramid", runs)
    g = runs[0]
    ys = [p[1] for p, b in desert_pyramid(random.Random(seed))[0].items() if b != "air"]
    print(f"\n=== its blocks reach y {min(ys)} to {max(ys)} against its floor; the chests at y -11, the TNT at -13, the cellar -3 to -1")
    if loot:
        tables = {}
        for line in pathlib.Path(loot).read_text().splitlines():
            for jt, bt in DP_BEDROCK.items():
                for ed, tb in (("java", jt), ("bedrock", bt)):
                    if line.startswith(f'  "{tb}": ') and (ed, jt) not in tables:
                        tables[(ed, jt)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        cnt = {"chests/desert_pyramid": lambda t: t[("chests",)], "archaeology/desert_pyramid": lambda t: t[("suspicious sand",)]}
        for ed in ("java", "bedrock"):
            print(f"\n=== desert pyramid, {ed}: the chance a pyramid has each find [id, kind]: a container's, and a pyramid's (all of that table)")
            finds = defaultdict(dict)
            for jt in DP_BEDROCK:
                for r in tables.get((ed, jt), []):
                    if r[1] != "*":
                        finds[(r[0], r[1])][jt] = r[4]
            out = []
            for (i, k), per in finds.items():
                miss = sum(math_prod((1 - q) ** cnt[jt](t) for jt, q in per.items()) for t in runs) / n
                out.append((1 - miss, i, k, ", ".join(f"{jt.split('/')[0]} {q:.1%}" for jt, q in per.items())))
            for p, i, k, by in sorted(out, key=lambda x: -x[0]):
                print(f"  {i} {k}: {by}; a pyramid {p:.1%}")


# ---------- The jungle pyramid: Java's JungleTemplePiece ----------
# Like the desert pyramid, built by code, no templates; its data are only the structure (worldgen/structure/jungle_pyramid: type
# jungle_temple, no spawn_overrides), its set (jungle_temples: spacing 32, separation 8) and its biome tag (has_structure/jungle_temple:
# jungle, bamboo_jungle). How it builds one, from memory of JungleTemplePiece (not in the data, so not checked against them; the
# Minecraft Wiki's Jungle Pyramid page agrees on what it tells: 3 floors, 2 chests, 2 dispensers on 2 tripwires behind vines, 3 levers
# on chiseled stone bricks, sticky pistons, a repeater, the blocks in its infobox):
#   - one piece, 12 wide, 10 high over its floor, 15 deep, facing one of the 4 ways; put at the average height of the ground under it
#     (updateAverageGroundHeight, offset 0: its floor, y 0, on the first air over the ground's mean), so on a slope part of it is
#     buried and part stands out; nothing is filled under it.
#   - every "stone" block is picked by its MossStoneSelector, one float a block as it's placed: cobblestone under 0.4, else mossy
#     cobblestone (a block placed again is picked again);
#   - a solid floor 5 deep (y -4 to 0); the ground floor's walls (y 1 to 2), the upper storey (y 3 to 6) with its windows and
#     battlements, its roof stepped in (y 7 and 8) with posts at its corners and a ridge (y 9) with stairs on it; entrance stairs at
#     its front, stairs up to the upper floor and down to the basement;
#   - the basement (y -3 to -1): a corridor along one side and across the back, its walls ribbed; two tripwires across it, each to a
#     dispenser of chests/jungle_temple_dispenser by redstone, both hidden behind vines; the first chest at the corridor's end, past
#     the second tripwire; the lever puzzle: three levers on chiseled stone bricks, redstone, a repeater and three sticky pistons that
#     open the wall to the hidden chest.
# Its exact cells are from memory and may be a block off; the counts of chests, dispensers, levers, pistons and the rest don't hang on it.
# Bedrock's temple is built by code that isn't in its files: the wiki gives no difference in its layout.
JP_TABLES = {"chests/jungle_temple": "chests/jungle_temple", "chests/jungle_temple_dispenser": "chests/dispenser_trap"}


def jungle_pyramid(rng):
    """One jungle pyramid as JungleTemplePiece builds it -> ({(x, y, z): block}, the chests, the dispensers)."""
    g = {}
    W, D = 12, 15

    def stone():
        return "cobblestone" if rng.random() < 0.4 else "mossy_cobblestone"

    def box(x0, y0, z0, x1, y1, z1, b=None):
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                for z in range(z0, z1 + 1):
                    g[(x, y, z)] = b or stone()

    def air(x0, y0, z0, x1, y1, z1):
        box(x0, y0, z0, x1, y1, z1, "air")

    def put(b, x, y, z):
        g[(x, y, z)] = b

    box(0, -4, 0, W - 1, 0, D - 1)
    box(2, 1, 2, 9, 2, 2); box(2, 1, 12, 9, 2, 12); box(2, 1, 3, 2, 2, 11); box(9, 1, 3, 9, 2, 11)
    box(1, 3, 1, 10, 6, 1); box(1, 3, 13, 10, 6, 13); box(1, 3, 2, 1, 6, 12); box(10, 3, 2, 10, 6, 12)
    box(2, 3, 2, 9, 3, 12); box(2, 6, 2, 9, 6, 12); box(3, 7, 3, 8, 7, 11); box(4, 8, 4, 7, 8, 10)
    air(3, 1, 3, 8, 2, 11); air(4, 3, 6, 7, 3, 9); air(2, 4, 2, 9, 5, 12); air(4, 6, 5, 7, 6, 9); air(5, 7, 6, 6, 7, 8)
    air(5, 1, 2, 6, 2, 2); air(5, 2, 12, 6, 2, 12); air(5, 5, 1, 6, 5, 1); air(5, 5, 13, 6, 5, 13)
    for x, z in ((1, 5), (10, 5), (1, 9), (10, 9)):
        put("air", x, 5, z)
    for z in (0, 14):
        for x in (2, 4, 7, 9):
            box(x, 4, z, x, 5, z)
    box(5, 6, 0, 6, 6, 0)
    for x in (0, 11):
        for z in range(2, 13, 2):
            box(x, 4, z, x, 5, z)
        box(x, 6, 5, x, 6, 5); box(x, 6, 9, x, 6, 9)
    for x, z in ((2, 2), (9, 2), (2, 12), (9, 12)):
        box(x, 7, z, x, 9, z)
    for x, z in ((4, 4), (7, 4), (4, 10), (7, 10)):
        box(x, 9, z, x, 9, z)
    box(5, 9, 7, 6, 9, 7)
    ST = "cobblestone_stairs"
    for x, y, z in ((5, 9, 6), (6, 9, 6), (5, 9, 8), (6, 9, 8), (4, 0, 0), (5, 0, 0), (6, 0, 0), (7, 0, 0),
                    (4, 1, 8), (4, 2, 9), (4, 3, 10), (7, 1, 8), (7, 2, 9), (7, 3, 10)):
        put(ST, x, y, z)
    box(4, 1, 9, 4, 1, 9); box(7, 1, 9, 7, 1, 9); box(4, 1, 10, 7, 2, 10); box(5, 4, 5, 6, 4, 5)
    put(ST, 4, 4, 5); put(ST, 7, 4, 5)
    for k in range(4):  # the stairs down to the basement
        put(ST, 5, -k, 6 + k); put(ST, 6, -k, 6 + k)
        air(5, -k, 7 + k, 6, -k, 9 + k)
    air(1, -3, 12, 10, -1, 13); air(1, -3, 1, 3, -1, 13); air(1, -3, 1, 9, -1, 5)
    for z in range(1, 14, 2):
        box(1, -3, z, 1, -2, z)
    for z in range(2, 13, 2):
        box(1, -1, z, 3, -1, z)
    box(2, -2, 1, 5, -2, 1); box(7, -2, 1, 9, -2, 1); box(6, -3, 1, 6, -3, 1); box(6, -1, 1, 6, -1, 1)
    # the first tripwire, across the corridor, and its dispenser
    put("tripwire_hook", 1, -3, 8); put("tripwire_hook", 4, -3, 8)
    put("tripwire", 2, -3, 8); put("tripwire", 3, -3, 8)
    for z in range(1, 8):
        put("redstone_wire", 5, -3, z)
    put("redstone_wire", 4, -3, 1)
    put("mossy_cobblestone", 3, -3, 1)
    dispensers = [(3, -2, 1)]
    put("vine", 3, -2, 2)
    # the second, in front of the first chest
    put("tripwire_hook", 7, -3, 1); put("tripwire_hook", 7, -3, 5)
    for z in (2, 3, 4):
        put("tripwire", 7, -3, z)
    for p in ((8, -3, 6), (9, -3, 6), (9, -3, 5), (9, -2, 4)):
        put("redstone_wire", *p)
    put("mossy_cobblestone", 9, -3, 4)
    dispensers.append((9, -2, 3))
    put("vine", 8, -1, 3); put("vine", 8, -2, 3)
    chests = [(8, -3, 3)]
    for p in ((9, -3, 2), (8, -3, 1), (4, -3, 5), (5, -2, 5), (5, -1, 5), (6, -3, 5), (7, -2, 5), (7, -1, 5), (8, -3, 5)):
        put("mossy_cobblestone", *p)
    box(9, -1, 1, 9, -1, 5)
    # the lever puzzle and the hidden chest
    air(8, -3, 8, 10, -1, 10)
    for x in (8, 9, 10):
        put("chiseled_stone_bricks", x, -2, 11); put("lever", x, -2, 12)
    box(8, -3, 8, 8, -3, 10); box(10, -3, 8, 10, -3, 10)
    put("mossy_cobblestone", 10, -2, 9)
    for p in ((8, -2, 9), (8, -2, 10), (10, -1, 9)):
        put("redstone_wire", *p)
    for p in ((9, -2, 8), (10, -2, 8), (10, -1, 8)):
        put("sticky_piston", *p)
    put("repeater", 10, -2, 10)
    chests.append((9, -3, 10))
    for p in dispensers:
        g[p] = "dispenser"
    for p in chests:
        g[p] = "chest"
    return g, chests, dispensers


def jungle_pyramid_counts(data, n, seed=1, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "jungle_pyramid.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "jungle_temples.json").read_text())["placement"]
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "jungle_temple.json").read_text())["values"]
    print(f"=== jungle_pyramid.json: {st['type']}, spawn_overrides {st['spawn_overrides']}, step {st['step']}")
    print(f"=== structure set: spacing {sset['spacing']}, separation {sset['separation']}, salt {sset['salt']}")
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    rng, runs = random.Random(seed), []
    for _ in range(n):
        g, chests, disp = jungle_pyramid(rng)
        t = Counter()
        t[("chests",)] = len(chests)
        t[("dispensers",)] = len(disp)
        for b in g.values():
            if b != "air":
                t[("block", b)] += 1
        for (x, y, z), b in g.items():
            if b in ("cobblestone", "mossy_cobblestone"):
                t[("over the floor" if y > 0 else "floor and basement", b)] += 1
        runs.append(t)
    print_runs("jungle pyramid", runs)
    g = jungle_pyramid(random.Random(seed))[0]
    ys = [p[1] for p, b in g.items() if b != "air"]
    print(f"\n=== its blocks reach y {min(ys)} to {max(ys)} against its floor (y 0); the chests and the tripwires at y -3, the dispensers -2")
    if loot:
        tables, part = {}, None
        for line in pathlib.Path(loot).read_text().splitlines():
            if line.startswith(" java: {") or line.startswith(" bedrock: {"):
                part = line.split(":")[0].strip()
            for jt, bt in JP_TABLES.items():
                for ed, tb in (("java", jt), ("bedrock", bt)):
                    if part == ed and line.startswith(f'  "{tb}": ') and (ed, jt) not in tables:
                        tables[(ed, jt)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        cnt = {"chests/jungle_temple": lambda t: t[("chests",)], "chests/jungle_temple_dispenser": lambda t: t[("dispensers",)]}
        for ed in ("java", "bedrock"):
            print(f"\n=== jungle pyramid, {ed}: the chance a temple has each find [id, kind]: a container's, and a temple's (all of that table)")
            finds = defaultdict(dict)
            for jt in JP_TABLES:
                for r in tables.get((ed, jt), []):
                    if r[1] != "*":
                        finds[(r[0], r[1])][jt] = r[4]
            out = []
            for (i, k), per in finds.items():
                miss = sum(math_prod((1 - q) ** cnt[jt](t) for jt, q in per.items()) for t in runs) / n
                out.append((1 - miss, i, k, ", ".join(f"{jt.split('/')[1]} {q:.1%}" for jt, q in per.items())))
            for p, i, k, by in sorted(out, key=lambda x: -x[0]):
                print(f"  {i} {k}: {by}; a temple {p:.1%}")


# ---------- The swamp hut: Java's SwampHutPiece ----------
# Built by code, no templates; its data are only the structure (worldgen/structure/swamp_hut: type swamp_hut, spawn_overrides: every
# monster in the piece's box a witch, every creature a cat), its set (swamp_huts: spacing 32, separation 8, a set of its own) and its
# biome tag (has_structure/swamp_hut: swamp). How it builds one, from memory of SwampHutPiece (not in the data, so not checked against
# them; the Minecraft Wiki's Swamp Hut page agrees on what it tells: the blocks in its infobox, the potted red mushroom, the witch and
# the black cat, oak log stilts down to the ground):
#   - one piece, 7 wide, 7 high, 9 deep, facing one of the 4 ways; put at the average height of the ground under it
#     (updateAverageGroundHeight, offset 0, MOTION_BLOCKING_NO_LEAVES: water counts as ground), so its y 0 is the first air over the
#     water or land's mean;
#   - a spruce plank floor (y 1) with a porch 3 wide in front (z 0), walls 2 high (y 2 and 3) with its doorway in the front wall (x 4)
#     and windows: a fence in the front wall's and the back wall's, an open one in each side wall, the left one's sill a potted red
#     mushroom; a flat spruce plank roof (y 4) edged all round with spruce stairs; oak logs at its 4 corners (y 0 to 3), and an oak fence
#     post at each of the porch's front corners; inside, a crafting table and a cauldron (empty) against the back wall;
#   - each corner log filled down from y -1 to the ground (fillColumnDown: through air and water), so the stilts are as long as the
#     ground is low;
#   - a witch at (2, 2, 5), persistent, and a cat (spawnCat: a black one, persistent) at the same place, placed once.
# Bedrock's hut is built by code that isn't in its files: shown as Java's (the wiki gives no difference in its layout).
def swamp_hut():
    """One swamp hut as SwampHutPiece builds it -> {(x, y, z): block} (its stilts only to y 0) and the mobs placed with it."""
    g = {}

    def box(x0, y0, z0, x1, y1, z1, b):
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                for z in range(z0, z1 + 1):
                    g[(x, y, z)] = b

    P, L, F = "spruce_planks", "oak_log", "oak_fence"
    box(1, 1, 1, 5, 1, 7, P); box(1, 4, 2, 5, 4, 7, P); box(2, 1, 0, 4, 1, 0, P)
    box(2, 2, 2, 3, 3, 2, P); box(1, 2, 3, 1, 3, 6, P); box(5, 2, 3, 5, 3, 6, P); box(2, 2, 7, 4, 3, 7, P)
    for x, z in ((1, 2), (5, 2), (1, 7), (5, 7)):
        box(x, 0, z, x, 3, z, L)
    g[(2, 3, 2)] = F; g[(3, 3, 7)] = F
    for p in ((1, 3, 4), (5, 3, 4), (5, 3, 5)):
        g[p] = "air"
    g[(1, 3, 5)] = "potted_red_mushroom"
    g[(3, 2, 6)] = "crafting_table"; g[(4, 2, 6)] = "cauldron"
    g[(1, 2, 1)] = F; g[(5, 2, 1)] = F
    ST = "spruce_stairs"
    box(0, 4, 1, 6, 4, 1, ST); box(0, 4, 2, 0, 4, 7, ST); box(6, 4, 2, 6, 4, 7, ST); box(0, 4, 8, 6, 4, 8, ST)
    mobs = [("witch", (2, 2, 5)), ("cat", (2, 2, 5))]
    return g, mobs


SH_STILTS = [(1, 2), (5, 2), (1, 7), (5, 7)]


def swamp_hut_counts(data, n, bedrock=None, seed=1):
    st = json.loads((data.base / "worldgen" / "structure" / "swamp_hut.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "swamp_huts.json").read_text())
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "swamp_hut.json").read_text())["values"]
    print(f"=== swamp_hut.json: {st['type']}, step {st['step']}")
    for cat, o in st["spawn_overrides"].items():
        print(f"    spawn_overrides {cat} ({o['bounding_box']}): " + ", ".join(f"{s['type']} x{s['count']} w{s['weight']}" for s in o["spawns"]))
    pl = sset["placement"]
    print(f"=== structure set: spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}; its structures: "
          + ", ".join(s["structure"] for s in sset["structures"]))
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    for t in ("cats_spawn_in", "cats_spawn_as_black", "on_swamp_hut_maps"):
        print(f"=== tag worldgen/structure/{t}: " + ", ".join(json.loads((data.base / "tags" / "worldgen" / "structure" / f"{t}.json").read_text())["values"]))
    # Every hut is the same but for the way it faces (its stilts' length is the ground's, not the hut's): built n times, turned.
    rng, runs = random.Random(seed), []
    for _ in range(n):
        g, mobs = swamp_hut()
        turn = rng.randrange(4)
        t = Counter()
        for (x, y, z), b in g.items():
            if b != "air":
                t[("block", b)] += 1
        for m, _ in mobs:
            t[("mob", m)] += 1
        t[("faces", "NESW"[turn])] += 1
        runs.append(t)
    print_runs("swamp hut", runs)
    g, mobs = swamp_hut()
    solid = [p for p, b in g.items() if b != "air"]
    print(f"\n=== its blocks span x {min(p[0] for p in solid)}–{max(p[0] for p in solid)}, y {min(p[1] for p in solid)}–{max(p[1] for p in solid)}, "
          f"z {min(p[2] for p in solid)}–{max(p[2] for p in solid)}; the floor y 1 (its y 0 the first air over the ground's mean), the roof y 4")
    print(f"=== stilts: {len(SH_STILTS)} corner logs filled down from y -1: each block the ground lies under y 0 adds {len(SH_STILTS)} oak logs "
          "(over water 1 deep: the water's own block, so 4 more)")
    print("=== the witch and the cat stand at " + ", ".join(f"{m} {p}" for m, p in mobs) + "; the piece's box (the spawn overrides') is 7x7x9, y 0 to 6")
    if bedrock:
        jbase = data.base
        bbase = pathlib.Path(bedrock) / "behavior_pack"
        for mob in ("witch", "cat"):
            for ed, path, root in (("java", jbase / "loot_table" / "entities" / f"{mob}.json", jbase), ("bedrock", bbase / "loot_tables" / "entities" / f"{mob}.json", bbase)):
                items, conv = mo_drops(path, ed == "java", root)
                print(f"\n=== {mob}, {ed}: one kill by a player, without Looting [id, least–most, chance of any, mean]")
                for name, d in sorted(items.items(), key=lambda kv: -(1 - kv[1].get(0, 0))):
                    some = [k for k, q in d.items() if q > 1e-12 and k]
                    print(f"  {name}: {min(some)}–{max(some)}, {1 - d.get(0, 0):.4f}, mean {sum(k * q for k, q in d.items()):.3f}")

# ---------- The igloo: Java's IglooPieces ----------
# Three templates (structure/igloo/top, middle, bottom: top the snow dome, middle a 3x3x3 ring of stone bricks round a ladder, bottom
# the basement), placed by code; its data are only the structure (worldgen/structure/igloo: type igloo, no spawn_overrides), its set
# (igloos: spacing 32, separation 8, a set of its own) and its biome tag (has_structure/igloo). How it places them, from memory of
# IglooPieces and IglooStructure (not in the data, so not checked against them; the Minecraft Wiki's Igloo page agrees on the 50%
# basement and every block it lists):
#   - the start is the chunk's corner, turned one of the 4 ways at random;
#   - half the time (random.nextDouble() < 0.5) a basement: i = nextInt(8) + 4, the bottom piece i * 3 down (its offset 0, -3, -2), and
#     i - 1 middle pieces (offset 2, -3, 4), the j-th j * 3 down, so the ladder shaft is 3 to 10 middle pieces;
#   - the top at offset 0; each piece is put with its y 0 one under the surface (WORLD_SURFACE_WG at the top's front middle), so the
#     dome's floor layer (y 0) replaces the ground's top block;
#   - the chest's data marker over the basement chest: the marker becomes air, the chest gets chests/igloo_chest;
#   - after the top is placed, if the block under its trapdoor (3, 0, 5) is neither air nor a ladder (no basement), the trapdoor becomes
#     a snow block.
# The villager and the zombie villager (both persistent, Java's cleric of the plains type, the zombie never converting: ConversionTime
# -1) and the brewing stand's splash potion of weakness are saved in the bottom template, read from it here.
# Bedrock's igloo is built by code that isn't in its files: shown as Java's but where the wiki says otherwise.
def igloo_template(data, name):
    t = nbt(data.base / "structure" / "igloo" / f"{name}.nbt")
    pal = t["palette"] if "palette" in t else t["palettes"][0]
    blocks, extra = {}, []
    for b in t["blocks"]:
        st = pal[b["state"]]
        nm = st.get("Name", st.get("id", "")).replace("minecraft:", "")
        e = b.get("nbt", {})
        if nm == "structure_block":
            extra.append(("marker", e.get("metadata"), tuple(b["pos"])))
            continue  # BlockIgnoreProcessor.STRUCTURE_BLOCK
        if nm == "brewing_stand":
            for it in e.get("Items", []):
                extra.append(("brewing", it["id"].replace("minecraft:", "") + ":" + it.get("components", {}).get("minecraft:potion_contents", {}).get("potion", "").replace("minecraft:", ""), tuple(b["pos"])))
        if nm != "air":
            blocks[tuple(b["pos"])] = nm
    for ent in t.get("entities", []):
        e = ent["nbt"]
        vd = e.get("VillagerData", {})
        extra.append(("mob", e["id"].replace("minecraft:", "") + f" ({vd.get('profession', '').replace('minecraft:', '')}, {vd.get('type', '').replace('minecraft:', '')}"
                      + f", persistent {e.get('PersistenceRequired')}" + (f", conversion {e['ConversionTime']}" if "ConversionTime" in e else "")
                      + (f", offers {[(o['buy']['count'], o['buy']['id'], o['sell']['count'], o['sell']['id']) for o in e['Offers']['Recipes']]}" if "Offers" in e else "") + ")",
                      tuple(int(x) for x in ent["blockPos"])))
    return blocks, extra, t["size"]


IG_OFFSETS = {"top": (0, 0, 0), "middle": (2, -3, 4), "bottom": (0, -3, -2)}


def igloo(data, rng):
    """One igloo as IglooPieces places it -> ({(x, y, z): block} against the top's corner, the extras (markers, the brewing stand's
    potion, the mobs) placed, and i (the basement's depth in 3s, 0 for none))."""
    temps = {k: igloo_template(data, k) for k in IG_OFFSETS}
    g, extra, i = {}, [], 0
    pieces = []
    if rng.random() < 0.5:
        i = rng.randrange(8) + 4
        pieces.append(("bottom", i * 3))
        pieces += [("middle", j * 3) for j in range(i - 1)]
    pieces.append(("top", 0))
    for name, down in pieces:
        ox, oy, oz = IG_OFFSETS[name]
        blocks, ex, _ = temps[name]
        for (x, y, z), b in blocks.items():
            g[(x + ox, y + oy - down, z + oz)] = b
        for kind, what, (x, y, z) in ex:
            extra.append((kind, what, (x + ox, y + oy - down, z + oz)))
    if g.get((3, -1, 5), "ground") not in ("air", "ladder"):
        g[(3, 0, 5)] = "snow_block"
    return g, extra, i


def igloo_counts(data, n, seed=1, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "igloo.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "igloos.json").read_text())
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "igloo.json").read_text())["values"]
    print(f"=== igloo.json: {st['type']}, spawn_overrides {st['spawn_overrides']}, step {st['step']}")
    pl = sset["placement"]
    print(f"=== structure set: spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}; its structures: "
          + ", ".join(s["structure"] for s in sset["structures"]))
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    for name in IG_OFFSETS:
        blocks, ex, size = igloo_template(data, name)
        print(f"=== {name} {size}: " + ", ".join(f"{b} {c}" for b, c in Counter(blocks.values()).most_common()))
        for e in ex:
            print(f"      {e}")
    rng, runs = random.Random(seed), []
    for _ in range(n):
        g, extra, i = igloo(data, rng)
        t = Counter()
        t[("basement",)] = 1 if i else 0
        for b in g.values():
            if b != "air":
                t[("block", b)] += 1
        for kind, what, _ in extra:
            t[(kind, what)] += 1
        if i:
            t[("middle pieces",)] = i - 1
            t[("ladders",)] = sum(1 for b in g.values() if b == "ladder")
            # From the dome's floor (its carpets, y 1) down to the basement's floor (its carpets, the bottom's y 1).
            t[("basement floor, blocks under the dome's",)] = 1 - (-3 - 3 * i + 1)
            t[("lowest block, under the dome's floor layer",)] = -min(p[1] for p in g)
        runs.append(t)
    print_runs("igloo", runs)
    with_b = [t for t in runs if t[("basement",)]]
    print_runs("igloo with a basement", with_b)
    if loot:
        tables, part = {}, None
        for line in pathlib.Path(loot).read_text().splitlines():
            if line.startswith(" java: {") or line.startswith(" bedrock: {"):
                part = line.split(":")[0].strip()
            if part and line.startswith('  "chests/igloo_chest": ') and part not in tables:
                tables[part] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        share = len(with_b) / n
        for ed in ("java", "bedrock"):
            print(f"\n=== igloo, {ed}: the chance a chest has each find, and an igloo (a basement {share:.1%} of the time, one chest in it)")
            for r in sorted(tables.get(ed, []), key=lambda r: -r[4]):
                if r[1] != "*":
                    print(f"  {r[0]} {r[1]} x{r[2]}-{r[3]}: a chest {r[4]:.1%}; an igloo {r[4] * share:.1%} (exact {r[4] * 0.5:.1%})")


# ---------- The ruined portal: Java's RuinedPortalStructure and RuinedPortalPiece ----------
# Thirteen templates (structure/ruined_portal/portal_1..10 and giant_portal_1..3), one per portal; its data are the seven structures
# (worldgen/structure/ruined_portal*.json: each kind's setups, their placement, air pocket, cold, mossiness, overgrown, vines and
# blackstone), their one set (ruined_portals: spacing 40, separation 15) and their biome tags. How the code uses them, from memory of
# RuinedPortalStructure, RuinedPortalPiece and BlockAgeProcessor (not in the data, so not checked against them; the Minecraft Wiki's
# Ruined Portal page agrees on the 5% giant, the placements' heights, crying obsidian 15% in Java (20% in Bedrock), netherrack to
# magma 7% and lava to magma 20%, none when cold, and the stone bricks' moss):
#   - a setup by weight (standard and mountain: half underground or in the mountain, with air pockets, half on the surface), a giant
#     portal 1 time in 20 (giant_portal_1-3), else one of portal_1-10; turned and mirrored at random;
#   - the processors, in order: the structure blocks ignored (and the template's air too, unless air pocket); gold blocks 30% to air;
#     lava to magma (on the ocean floor always; cold: to netherrack; else 20%); netherrack 7% to magma unless cold; BlockAgeProcessor
#     (stone, stone bricks and chiseled: half kept, else cracked or a stone brick stair, or with the mossiness's chance mossy stone
#     bricks or a mossy stair; stairs: half kept, else a stone or stone brick slab, or with the mossiness's chance a mossy stair or slab;
#     slabs and walls mossy with the mossiness's chance; obsidian 15% crying); in the Nether, BlackstoneReplaceProcessor;
#   - then netherrack spread on the ground round it (a diamond up to 20 blocks out, thinning past 13, its middle missing more on a
#     small portal), some of it magma unless cold, each with a column under it, and columns under the netherrack in its floor; then
#     vines (each block in its box, on one side at random where there's air) and, overgrown, jungle leaves on netherrack, half the time.
# Every ruin is built here on flat ground (its floor layer, y 0, replacing the ground's top block), so the spread lies on that layer.
# Cold is the biome's (snowy at the portal): a kind that can be cold is counted both ways. A jigsaw block is its final_state.
RP_KINDS = ["ruined_portal", "ruined_portal_desert", "ruined_portal_jungle", "ruined_portal_swamp", "ruined_portal_mountain",
            "ruined_portal_ocean", "ruined_portal_nether"]
RP_CRYING = [0.15]  # Java's; Bedrock's is 0.2 (the wiki), run at the end for the frames
RP_TEMPLATES = [f"portal_{i}" for i in range(1, 11)] + [f"giant_portal_{i}" for i in range(1, 4)]
RP_SPREAD = [1.0] * 13 + [0.9, 0.9, 0.8, 0.7, 0.6, 0.4, 0.2]
RP_BLACKSTONE = {"cobblestone": "blackstone", "mossy_cobblestone": "blackstone", "stone": "polished_blackstone",
                 "stone_bricks": "polished_blackstone_bricks", "mossy_stone_bricks": "polished_blackstone_bricks",
                 "cracked_stone_bricks": "cracked_polished_blackstone_bricks", "chiseled_stone_bricks": "chiseled_polished_blackstone",
                 "stone_brick_stairs": "polished_blackstone_brick_stairs", "mossy_stone_brick_stairs": "polished_blackstone_brick_stairs",
                 "stone_stairs": "polished_blackstone_stairs", "stone_slab": "polished_blackstone_slab", "smooth_stone_slab": "polished_blackstone_slab",
                 "stone_brick_slab": "polished_blackstone_brick_slab", "mossy_stone_brick_slab": "polished_blackstone_brick_slab",
                 "stone_brick_wall": "polished_blackstone_brick_wall", "mossy_stone_brick_wall": "polished_blackstone_brick_wall",
                 "iron_bars": "iron_chain"}
RP_FULL = {"netherrack", "magma_block", "obsidian", "crying_obsidian", "gold_block", "stone", "stone_bricks", "cracked_stone_bricks",
           "mossy_stone_bricks", "chiseled_stone_bricks", "ground", "blackstone", "polished_blackstone", "polished_blackstone_bricks",
           "cracked_polished_blackstone_bricks", "chiseled_polished_blackstone"}


def rp_template(data, name):
    t = nbt(data.base / "structure" / "ruined_portal" / f"{name}.nbt")
    pal = t["palette"]
    out = {}
    for b in t["blocks"]:
        st = pal[b["state"]]
        nm = st.get("Name", st.get("id", "")).replace("minecraft:", "")
        if nm == "jigsaw":
            nm = b["nbt"].get("final_state", "minecraft:air").split("[")[0].replace("minecraft:", "")
        if nm != "structure_block":
            out[tuple(b["pos"])] = nm
    return out, t["size"]


def rp_frame(blocks):
    """The frame: the plane holding most of the obsidian, and in it the least rectangle round them (at least 4 by 5) -> (its cells but
    the corners, standing or not). A frame whose plane has under 7 obsidian has fallen (portal_10's lies flat)."""
    obs = [p for p, b in blocks.items() if b == "obsidian"]
    best = max(((ax, v) for ax in (0, 2) for v in {p[ax] for p in obs}), key=lambda a: sum(1 for p in obs if p[a[0]] == a[1]))
    ax, v = best
    plane = [p for p in obs if p[ax] == v]
    if len(plane) < 7:
        return None
    o = 2 if ax == 0 else 0
    u0, u1 = min(p[o] for p in plane), max(p[o] for p in plane)
    y0, y1 = min(p[1] for p in plane), max(p[1] for p in plane)
    u1, y1 = max(u1, u0 + 3), max(y1, y0 + 4)
    cells = []
    for u in range(u0, u1 + 1):
        for y in range(y0, y1 + 1):
            edge = u in (u0, u1) or y in (y0, y1)
            corner = u in (u0, u1) and y in (y0, y1)
            if edge and not corner:
                p = [0, y, 0]; p[ax] = v; p[o] = u
                cells.append(tuple(p))
    return cells, (u1 - u0 + 1, y1 - y0 + 1)


def rp_age(rng, b, moss):
    pick = lambda normal, mossy: rng.choice(mossy if rng.random() < moss else normal)
    if b in ("stone_bricks", "stone", "chiseled_stone_bricks"):
        return b if rng.random() >= 0.5 else pick(["cracked_stone_bricks", "stone_brick_stairs"], ["mossy_stone_bricks", "mossy_stone_brick_stairs"])
    if b.endswith("_stairs"):
        return b if rng.random() >= 0.5 else pick(["stone_slab", "stone_brick_slab"], ["mossy_stone_brick_stairs", "mossy_stone_brick_slab"])
    if b.endswith("_slab"):
        return "mossy_stone_brick_slab" if rng.random() < moss else b
    if b.endswith("_wall"):
        return "mossy_stone_brick_wall" if rng.random() < moss else b
    if b == "obsidian":
        return "crying_obsidian" if rng.random() < RP_CRYING[0] else b
    return b


def ruined_portal(data, kind, rng, cold=False, temps={}):
    """One ruined portal of a kind (its structure's JSON) on flat ground -> (blocks placed by the template, the ground's own changes:
    {(x, y, z): block}, the template, the setup, the frame's cells or None, its size)."""
    if not temps:
        temps.update({n: rp_template(data, n) for n in RP_TEMPLATES})
    st = json.loads((data.base / "worldgen" / "structure" / f"{kind}.json").read_text())
    setups = st["setups"]
    f, setup = rng.random(), setups[-1]
    tot = sum(x["weight"] for x in setups)
    for x in setups:
        f -= x["weight"] / tot
        if f < 0:
            setup = x
            break
    pocket = setup["air_pocket_probability"] >= 1 or (setup["air_pocket_probability"] > 0 and rng.random() < setup["air_pocket_probability"])
    name = f"giant_portal_{rng.randrange(3) + 1}" if rng.random() < 0.05 else f"portal_{rng.randrange(10) + 1}"
    cold = cold and setup["can_be_cold"]
    blocks, size = temps[name]
    place, moss = setup["placement"], setup["mossiness"]
    g = {}
    for p, b in blocks.items():
        if b == "air" and not pocket:
            continue
        if b == "gold_block" and rng.random() < 0.3:
            b = "air"
        elif b == "lava":
            b = "magma_block" if place == "on_ocean_floor" else "netherrack" if cold else ("magma_block" if rng.random() < 0.2 else "lava")
        elif b == "netherrack" and not cold and rng.random() < 0.07:
            b = "magma_block"
        else:
            b = rp_age(rng, b, moss)
        if setup["replace_with_blackstone"]:
            b = RP_BLACKSTONE.get(b, b)
        g[p] = b
    frame = rp_frame(blocks)
    world = dict(g)
    solid = lambda p: world.get(p, "ground" if p[1] <= 0 else "air") != "air"
    ground = {}
    def put(p):
        b = "magma_block" if not cold and rng.random() < 0.07 else "netherrack"
        world[p] = b; ground[p] = b
    def drip(p):
        put(p)
        i = 8
        while i > 0 and rng.random() < 0.5:
            p = (p[0], p[1] - 1, p[2]); i -= 1
            put(p)
    def leaves(p):
        if rng.random() < 0.5 and world.get(p) == "netherrack" and not solid((p[0], p[1] + 1, p[2])):
            q = (p[0], p[1] + 1, p[2]); world[q] = "jungle_leaves"; ground[q] = "jungle_leaves"
    sx, sy, sz = size
    cx, cz = sx // 2, sz // 2
    l = (sx + sz) // 2
    i1 = rng.randrange(max(1, 8 - l // 2))
    k = len(RP_SPREAD)
    for x in range(cx - k, cx + k + 1):
        for z in range(cz - k, cz + k + 1):
            j2 = max(0, abs(x - cx) + abs(z - cz) + i1)
            if j2 < k and rng.random() < RP_SPREAD[j2]:
                p = (x, 0, z)
                b = world.get(p, "ground")
                if b not in ("air", "obsidian", "chest"):
                    put(p)
                    if setup["overgrown"]:
                        leaves(p)
                    drip((x, -1, z))
    for x in range(1, sx - 1):
        for z in range(1, sz - 1):
            if world.get((x, 0, z)) == "netherrack":
                drip((x, -1, z))
    if setup["vines"] or setup["overgrown"]:
        dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        for x in range(sx):
            for y in range(sy):
                for z in range(sz):
                    p = (x, y, z)
                    if setup["vines"]:
                        b = world.get(p, "ground" if y <= 0 else "air")
                        if b not in ("air", "vine"):
                            dx, dz = rng.choice(dirs)
                            q = (x + dx, y, z + dz)
                            if not solid(q) and b in RP_FULL:
                                world[q] = "vine"; ground[q] = "vine"
                    if setup["overgrown"]:
                        leaves(p)
    return g, ground, name, setup, frame, size


def ruined_portal_counts(data, n, seed=1, loot=None):
    sset = json.loads((data.base / "worldgen" / "structure_set" / "ruined_portals.json").read_text())
    pl = sset["placement"]
    print(f"=== structure set: spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}; its structures: "
          + ", ".join(f"{s['structure']} {s['weight']}" for s in sset["structures"]))
    for kind in RP_KINDS:
        st = json.loads((data.base / "worldgen" / "structure" / f"{kind}.json").read_text())
        tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / f"{kind.replace('ruined_portal', 'ruined_portal_standard') if kind == 'ruined_portal' else kind}.json").read_text())["values"]
        print(f"=== {kind}: spawn_overrides {st['spawn_overrides']}, step {st['step']}; biomes " + ", ".join(v.replace("minecraft:", "") for v in tag))
        for x in st["setups"]:
            print(f"      setup {x}")
    print("\n=== the templates, as saved (and their frames: size, its cells but the corners, obsidian in them)")
    for name in RP_TEMPLATES:
        blocks, size = rp_template(data, name)
        fr = rp_frame(blocks)
        c = Counter(b for b in blocks.values() if b != "air")
        print(f"  {name} {size}: " + ", ".join(f"{b} {q}" for b, q in c.most_common())
              + (f"; frame {fr[1][0]}x{fr[1][1]}, {len(fr[0])} cells, {sum(1 for p in fr[0] if blocks.get(p) == 'obsidian')} obsidian there" if fr else "; frame fallen"))
    rng = random.Random(seed)
    for kind in RP_KINDS:
        st = json.loads((data.base / "worldgen" / "structure" / f"{kind}.json").read_text())
        for cold in ([False, True] if any(x["can_be_cold"] for x in st["setups"]) else [False]):
            runs = []
            for _ in range(n):
                g, ground, name, setup, frame, size = ruined_portal(data, kind, rng, cold)
                t = Counter()
                t[("giant",)] = 1 if name.startswith("giant") else 0
                t[("placement", setup["placement"])] = 1
                for b in g.values():
                    if b != "air":
                        t[("block", b)] += 1
                for b in ground.values():
                    t[("round it", b)] += 1
                final = {**g, **{p: b for p, b in ground.items()}}
                if frame:
                    cells, (w, h) = frame
                    t[("frame standing",)] = 1
                    t[("frame: obsidian to finish it",)] = sum(1 for p in cells if final.get(p) != "obsidian")
                    t[("frame: crying obsidian in it",)] = sum(1 for p in cells if final.get(p) == "crying_obsidian")
                    t[("frame: inside, blocks",)] = (w - 2) * (h - 2)
                t[("obsidian on site",)] = sum(1 for b in final.values() if b == "obsidian")
                t[("gold blocks",)] = sum(1 for b in g.values() if b == "gold_block")
                runs.append(t)
            print_runs(f"{kind}{' (cold)' if cold else ''}", runs)
    # Bedrock's frames: its obsidian turns crying 1 time in 5 (the wiki); its templates and placement are taken to be Java's.
    RP_CRYING[0] = 0.2
    runs = []
    for _ in range(n):
        g, ground, name, setup, frame, size = ruined_portal(data, "ruined_portal", rng)
        final = {**g, **ground}
        t = Counter({("crying obsidian",): sum(1 for b in final.values() if b == "crying_obsidian"),
                     ("obsidian on site",): sum(1 for b in final.values() if b == "obsidian")})
        if frame:
            t[("frame: obsidian to finish it",)] = sum(1 for p in frame[0] if final.get(p) != "obsidian")
            t[("frame: crying obsidian in it",)] = sum(1 for p in frame[0] if final.get(p) == "crying_obsidian")
        runs.append(t)
    print_runs("Bedrock's frames (crying 20%), ruined_portal", runs)
    RP_CRYING[0] = 0.15
    if loot:
        tables, part = {}, None
        for line in pathlib.Path(loot).read_text().splitlines():
            if line.startswith(" java: {") or line.startswith(" bedrock: {"):
                part = line.split(":")[0].strip()
            if part and line.startswith('  "chests/ruined_portal": ') and part not in tables:
                tables[part] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        for ed in ("java", "bedrock"):
            print(f"\n=== ruined portal, {ed}: the chance its chest (one in every portal) has each find")
            for r in sorted(tables.get(ed, []), key=lambda r: -r[4]):
                print(f"  {r[0]} {r[1]} x{r[2]}-{r[3]}: {r[4]:.1%}")


# ---------- Buried treasure: Java's BuriedTreasureStructure and BuriedTreasurePieces ----------
# No templates: one piece, a chest. Its data are the structure (worldgen/structure/buried_treasure.json), its set (buried_treasures:
# random_spread, spacing 1, separation 0, frequency 0.01 with legacy_type_2, locate_offset 9 0 9) and its biome tag (is_beach). How the
# code uses them, from memory (not in the data, so not checked against them; the Minecraft Wiki's Buried Treasure page agrees on the
# chunk's 9, 9, the chest buried a few blocks down, the block it replaced filling round it, and its waterlogging):
#   - every chunk is a try (spacing 1), which passes 1 time in 100 (legacy_type_2: a random seeded by the chunk and salt 10387320);
#     the biome is checked at the chunk's middle (8, the ocean floor's height, 8) and must be a beach or snowy beach;
#   - the piece stands at the chunk's block 9, 9; when the chunk is decorated it goes down the column from the ocean floor's height
#     (the top block that isn't air or water) to the first block whose block under it is sandstone, stone, andesite, granite or diorite,
#     and puts the chest there, on that block; round it (its six sides), every block that's air or a liquid is filled: with the block
#     the chest replaced (or sand, if that was air or water), but a side block with air or a liquid under it gets the block the chest
#     lies on (so nothing hangs in the air); a chest that is still touching water is waterlogged.
BT_UNDER = {"sandstone", "stone", "andesite", "granite", "diorite"}
# A few kinds of column at the chunk's 9, 9, top first: (name, its blocks from the top down, water over it (the blocks of water)).
BT_COLUMNS = [
    ("dry beach: 4 sand over sandstone", ["sand"] * 4 + ["sandstone"] * 3 + ["stone"] * 20, 0),
    ("dry beach: 3 sand over sandstone", ["sand"] * 3 + ["sandstone"] * 3 + ["stone"] * 20, 0),
    ("beach under 2 water: 4 sand over sandstone", ["sand"] * 4 + ["sandstone"] * 3 + ["stone"] * 20, 2),
    ("gravelly shore: 3 gravel over stone", ["gravel"] * 3 + ["stone"] * 20, 1),
    ("over a cave: 3 sand, then air", ["sand"] * 3 + ["air"] * 4 + ["stone"] * 10, 0),
    ("dirt and gravel over deepslate only", ["dirt"] * 6 + ["deepslate"] * 20, 0),
]


def buried_treasure_column(col):
    """Where the chest goes in a column (from the top block down): its depth under the top block and what it rests on, or None."""
    for i, b in enumerate(col[:-1]):
        if col[i + 1] in BT_UNDER:
            return i, b, col[i + 1]
    return None


def bt_mean(v):
    if isinstance(v, (int, float)):
        return float(v)
    t = v.get("type", "").replace("minecraft:", "")
    if t == "constant":
        return float(v["value"])
    return (v["min"] + v["max"]) / 2


def bt_means(table):
    """The mean of each item a chest holds: over each pool's rolls, its entries' weight shares, times the count's mean."""
    out = Counter()
    for pool in table["pools"]:
        chance = 1.0
        for c in pool.get("conditions", []):
            if c.get("condition", "").replace("minecraft:", "") == "random_chance":
                chance *= c["chance"]
        entries = pool["entries"]
        total = sum(e.get("weight", 1) for e in entries)
        rolls = bt_mean(pool.get("rolls", 1)) * chance
        for e in entries:
            if e.get("type", "").replace("minecraft:", "") != "item":
                continue
            count = 1.0
            fns = e.get("functions", []) + (e["modifier"] if isinstance(e.get("modifier"), list) else [e["modifier"]] if e.get("modifier") else [])
            for f in fns:
                if (f.get("function") or f.get("type", "")).replace("minecraft:", "") == "set_count":
                    count = bt_mean(f["count"])
            out[e["name"].replace("minecraft:", "")] += rolls * e.get("weight", 1) / total * count
    return out


def buried_treasure_counts(data, bedrock, loot=None):
    st = json.loads((data.base / "worldgen" / "structure" / "buried_treasure.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "buried_treasures.json").read_text())
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "buried_treasure.json").read_text())["values"]
    print(f"=== buried_treasure.json: {st['type']}, spawn_overrides {st['spawn_overrides']}, step {st['step']}")
    pl = sset["placement"]
    print(f"=== structure set: {pl['type']}, spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}, frequency "
          f"{pl.get('frequency')} ({pl.get('frequency_reduction_method')}), locate_offset {pl.get('locate_offset')}")
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    f = pl.get("frequency", 1.0)
    print(f"\n=== how often: 1 beach chunk in {1 / f:.0f}; the chance a stretch of beach chunks has at least one")
    for n in (10, 25, 50, 69, 100, 150, 200, 300):
        print(f"  {n} chunks ({n * 16 * 16} square blocks): {1 - (1 - f) ** n:.1%}")
    print("\n=== the chest in a few columns (depth: blocks under the top block of the ground)")
    for name, col, water in BT_COLUMNS:
        at = buried_treasure_column(col)
        if not at:
            print(f"  {name}: no chest (nothing it can rest on)")
            continue
        i, replaced, under = at
        fill = replaced if replaced not in ("air", "water") else "sand"
        print(f"  {name}: {i} under the top, on {under}, replacing {replaced}; air or water round it filled with {fill}"
              f"{' (or ' + under + ' where it would hang)' if 'air' in col[i:i + 3] else ''}; under {water} water")
    tables = {"java": json.loads((data.base / "loot_table" / "chests" / "buried_treasure.json").read_text()),
              "bedrock": json.loads((pathlib.Path(bedrock) / "behavior_pack" / "loot_tables" / "chests" / "buriedtreasure.json").read_text())}
    for ed, t in tables.items():
        m = bt_means(t)
        print(f"\n=== {ed}: a chest's finds on average")
        for k, v in m.most_common():
            print(f"  {k}: {v:.2f}")
    if loot:
        rows, part = {}, None
        want = {"chests/buried_treasure", "chests/buriedtreasure", "chests/shipwreck_map", "chests/shipwreck",
                "chests/underwater_ruin_small", "chests/underwater_ruin_big"}
        for line in pathlib.Path(loot).read_text().splitlines():
            if line.startswith(" java: {") or line.startswith(" bedrock: {"):
                part = line.split(":")[0].strip()
            name = line.strip().split('": ')[0].strip('"')
            if part and name in want:
                rows[(part, name)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        for (ed, name), rs in sorted(rows.items()):
            if "treasure" in name:
                print(f"\n=== {ed} {name}: the chance a chest has each find")
                for r in sorted(rs, key=lambda r: -r[4]):
                    if r[1] != "*":
                        print(f"  {r[0]} {r[1]} x{r[2]}-{r[3]}: {r[4]:.1%}")
            else:
                for r in rs:
                    if r[0] == "buried_treasure_map":
                        print(f"=== {ed} {name}: a buried treasure map {r[4]:.1%}")


# ---------- The nether fossil: Java's NetherFossilStructure and NetherFossilPieces ----------
# Fourteen templates (structure/nether_fossils/fossil_1..14), bone blocks only; its data are the structure (worldgen/structure/
# nether_fossil.json: height uniform from Y 32 to 2 under the top, terrain_adaptation beard_thin, no spawn_overrides), its set
# (nether_fossils: random_spread, spacing 2, separation 1) and its biome tag (soul_sand_valley). How the code uses them, from memory
# of NetherFossilStructure and NetherFossilPieces (not in the data, so not checked against them; the Minecraft Wiki's Nether Fossil
# page agrees on the 14 templates and their bone block counts and that none of their blocks decay):
#   - random_spread tries one chunk in each 2 by 2 (its offset is nextInt(spacing - separation) = nextInt(1), so always the first:
#     both chunk coordinates even); in it a block at random (x and z nextInt(16)) and a height from the structure's provider;
#   - from that height it goes down the column (of the terrain before any structure) to the first air over soul sand or a block with
#     a sturdy top, and gives up at the Nether's sea level (32, the lava sea's top); the biome there must be a soul sand valley;
#   - one template picked evenly, turned at random, placed with only structure blocks and air ignored: every bone block is placed.
# The dried ghast beside 1 in 3 is the wiki's (Java 1.21.6), not the files'; Bedrock places them as a feature, not a structure (wiki).

def nether_fossil_counts(data, bedrock):
    st = json.loads((data.base / "worldgen" / "structure" / "nether_fossil.json").read_text())
    sset = json.loads((data.base / "worldgen" / "structure_set" / "nether_fossils.json").read_text())
    tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / "nether_fossil.json").read_text())["values"]
    noise = json.loads((data.base / "worldgen" / "noise_settings" / "nether.json").read_text())
    print(f"=== nether_fossil.json: {st['type']}, spawn_overrides {st['spawn_overrides']}, step {st['step']}, "
          f"terrain_adaptation {st.get('terrain_adaptation')}")
    h = st["height"]
    top = noise["noise"]["min_y"] + noise["noise"]["height"] - 1
    lo, hi = h["min_inclusive"], h["max_inclusive"]
    lo = lo.get("absolute", None) if "absolute" in lo else top - lo["below_top"]
    hi = hi["absolute"] if "absolute" in hi else top - hi["below_top"]
    print(f"=== height: {h['type']}, Y {lo} to {hi} (the Nether's generation top is {top}, its sea level {noise['sea_level']})")
    pl = sset["placement"]
    print(f"=== structure set: {pl['type']}, spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}")
    print(f"  one try in each {pl['spacing']} by {pl['spacing']} chunks ({pl['spacing'] ** 2} chunks, {(pl['spacing'] * 16) ** 2} square blocks); "
          f"its offset has {pl['spacing'] - pl['separation']} choice(s)")
    print("=== biomes: " + ", ".join(v.replace("minecraft:", "") for v in tag))
    counts, sizes = [], []
    for i in range(1, 15):
        t = nbt(data.base / "structure" / "nether_fossils" / f"fossil_{i}.nbt")
        pal = t["palette"]
        c = Counter()
        for b in t["blocks"]:
            stt = pal[b["state"]]
            c[stt.get("Name", stt.get("id", "")).replace("minecraft:", "")] += 1
        n = sum(v for k, v in c.items() if k not in ("air", "structure_void"))
        others = {k: v for k, v in c.items() if k not in ("air", "structure_void", "bone_block")}
        counts.append(n)
        sizes.append(t["size"])
        print(f"  fossil_{i}: {t['size'][0]} x {t['size'][1]} high x {t['size'][2]}, {c['bone_block']} bone blocks"
              f"{', and ' + str(others) if others else ''}, {len(t.get('entities', []))} entities")
    mean = sum(counts) / len(counts)
    print(f"\n=== bone blocks: {min(counts)} to {max(counts)}, {mean:.1f} on average (a template picked evenly); "
          f"tallest {max(s[1] for s in sizes)}, widest {max(max(s[0], s[2]) for s in sizes)}")
    print(f"  crafted into bone meal (9 a block): {min(counts) * 9} to {max(counts) * 9}, {mean * 9:.0f} on average")
    print(f"  with a dried ghast (the wiki's 1 in 3): {1 / 3:.1%}")
    rec = json.loads((data.base / "recipe" / "bone_meal_from_bone_block.json").read_text())
    print(f"  Java's recipe bone_meal_from_bone_block: {rec['result']}")
    tables = {"java": json.loads((data.base / "loot_table" / "gameplay" / "piglin_bartering.json").read_text()),
              "bedrock": json.loads((pathlib.Path(bedrock) / "behavior_pack" / "loot_tables" / "entities" / "piglin_barter.json").read_text())}
    for ed, t in tables.items():
        for pool in t["pools"]:
            total = sum(e.get("weight", 1) for e in pool["entries"])
            for e in pool["entries"]:
                if e.get("name", "").endswith("dried_ghast"):
                    w = e.get("weight", 1)
                    print(f"=== {ed} bartering: a dried ghast {w} in {total} ({w / total:.2%}); "
                          f"one in {total / w:.0f} gold ingots on average")


# ---------- The abandoned camps: 18 jigsaw structures, one a biome ----------
# Java 26.3's data: worldgen/structure/abandoned_camp_<biome> (jigsaw, size 2, max_distance_from_center 80, use_expansion_hack,
# beard_thin, start projected to WORLD_SURFACE_WG, no spawn_overrides), each in its biome tag has_structure/abandoned_camp_<biome>
# (one biome each), all 18 in one set (abandoned_camp: random_spread, spacing 37, separation 8, every structure weight 1). Its pools:
# abandoned_camp/tent/<biome> (10 tents) is the start; a tent's connector jigsaw leads to abandoned_camp/camp/<biome> (45 campsites shared
# by every biome, camp/default, and 4 of the biome's own); tents and campsites have jigsaws into abandoned_camp/trees/<tree> (a feature:
# the biome's tree, grown where the jigsaw is). Built as the other jigsaws are (build, as if on flat land), from memory of
# JigsawPlacement. From memory of the code, not the data: a set with several structures tries them in turn at its one spot a region,
# so whichever's biome is there is made (ChunkGenerator.createStructures); a FeaturePoolElement's own jigsaw is named minecraft:bottom,
# so the tree jigsaws whose target is minecraft:down (70 of them) never grow a tree; a jigsaw's final_state replaces it.
# The cushions are entities saved in the campsites (minecraft:cushion, each a dye color): they're counted from the templates.

def abandoned_camp_counts(data, n, seed=1, loot=None):
    sset = json.loads((data.base / "worldgen" / "structure_set" / "abandoned_camp.json").read_text())
    pl = sset["placement"]
    print(f"=== structure set: {pl['type']}, spacing {pl['spacing']}, separation {pl['separation']}, salt {pl['salt']}; "
          f"{len(sset['structures'])} structures, weights {sorted({s['weight'] for s in sset['structures']})}")
    print(f"  one try in each region of {pl['spacing']} by {pl['spacing']} chunks ({pl['spacing'] * 16} blocks square), "
          f"in its first {pl['spacing'] - pl['separation']} by {pl['spacing'] - pl['separation']} chunks: two are at least {pl['separation']} chunks apart")
    kinds = [s["structure"].replace("minecraft:abandoned_camp_", "") for s in sset["structures"]]
    down = Counter()
    rng = random.Random(seed)
    all_runs, by_kind = [], {}
    for kind in kinds:
        st = json.loads((data.base / "worldgen" / "structure" / f"abandoned_camp_{kind}.json").read_text())
        tag = json.loads((data.base / "tags" / "worldgen" / "biome" / "has_structure" / f"abandoned_camp_{kind}.json").read_text())["values"]
        if kind == kinds[0]:
            print(f"=== each structure (as {kind}'s): {st['type']}, size {st['size']}, max_distance_from_center {st['max_distance_from_center']}, "
                  f"expansion {st.get('use_expansion_hack')}, {st['terrain_adaptation']}, start {st['start_height']} projected to "
                  f"{st.get('project_start_to_heightmap')}, spawn_overrides {st['spawn_overrides']}, step {st['step']}")
        start = data.pool(st["start_pool"].replace("minecraft:", ""))
        camp_pool = data.pool(f"abandoned_camp/camp/{kind}")
        own = sum(e["weight"] for e in camp_pool["elements"] if f"/camp/{kind}/" in e["element"]["location"])
        total = sum(e["weight"] for e in camp_pool["elements"])
        print(f"--- {kind}: biomes {', '.join(v.replace('minecraft:', '') for v in tag)}; {len(start['elements'])} tents; campsites {total - own} shared + {own} its own")
        for e in start["elements"] + camp_pool["elements"]:
            for loc in elements(data, e["element"]):
                for j in data.piece(loc)["jigsaws"]:
                    if j["pool"].startswith("abandoned_camp/trees/") and j["target"] == "minecraft:down":
                        down[(kind, j["pool"].rsplit("/", 1)[1])] += 1
        runs = []
        for _ in range(n):
            el = rng.choices([e["element"] for e in start["elements"]], [e["weight"] for e in start["elements"]])[0]
            placed = build(data, el, st["size"], st["max_distance_from_center"], rng, expansion=st.get("use_expansion_hack", False))
            t = Counter()
            for loc, el2, d in placed:
                if loc.startswith("feature:"):
                    t[("tree", loc[8:])] += 1
                    t[("trees",)] += 1
                    continue
                part = "tent" if "/tent/" in loc else "campsite"
                t[(part,)] += 1
                if part == "campsite":
                    t[("campsite", "its own" if f"/camp/{kind}/" in loc else "shared")] += 1
                pc = data.piece(loc)
                for (b, table), k in pc["containers"].items():
                    t[("container", table)] += k
                    t[("container", table, "in the " + part)] += k
                    t[("container", table, "as " + b)] += k
                for b, k in Counter(template_blocks(data, loc).values()).items():
                    t[("block", b)] += k
                for ent in nbt(data.base / "structure" / f"{loc}.nbt").get("entities", []) if pc["mobs"] else []:
                    e2 = ent["nbt"]
                    t[("entity", e2.get("id", "?").replace("minecraft:", ""))] += 1
                    if e2.get("color"):
                        t[("cushion color", e2["color"])] += 1
            t[("bed",)] = t[("block", "straw_bed")] / 2
            runs.append(t)
        by_kind[kind] = runs
        all_runs += runs
        for key in [("container", "chests/abandoned_camp_common_chest"), ("container", "barrels/abandoned_camp_barrel"),
                    ("container", "chests/abandoned_camp_secret_chest"), ("entity", "cushion"), ("bed",), ("trees",), ("campsite",)]:
            v = [t[key] for t in runs]
            print(f"    {' · '.join(key)}: mean {sum(v) / n:.2f}, {min(v):g}–{max(v):g}, in {sum(1 for x in v if x) / n:.1%}")
        trees = Counter()
        for t in runs:
            for k, v in t.items():
                if k[0] == "tree":
                    trees[k[1]] += v
        print(f"    trees a camp: {', '.join(f'{k} {v / n:.2f}' for k, v in trees.most_common())}")
    print(f"\n=== tree jigsaws with target minecraft:down (never grow a tree): {sum(down.values())}, {dict(down)}")
    print_runs("every kind together", all_runs)
    if loot:
        text = pathlib.Path(loot).read_text()
        java, bedrock = text.split("\n bedrock: {", 1)
        tables = ["chests/abandoned_camp_common_chest", "barrels/abandoned_camp_barrel", "chests/abandoned_camp_secret_chest"]
        rows = {}
        for ed, part in (("java", java), ("bedrock", bedrock)):
            for line in part.splitlines():
                for tb in tables:
                    if line.startswith(f'  "{tb}": '):
                        rows[(ed, tb)] = json.loads(line.split(": ", 1)[1].rstrip().rstrip(","))
        for ed in ("java", "bedrock"):
            print(f"\n=== {ed}: the chance a camp has at least one of each find (every kind together; [id, kind])")
            finds = {}
            for tb in tables:
                for r in rows[(ed, tb)]:
                    finds.setdefault((r[0], r[1]), []).append((tb, r[4]))
            for (item, kind), src in finds.items():
                share = 1 - sum(math_prod((1 - q) ** t[("container", tb)] for tb, q in src) for t in all_runs) / len(all_runs)
                print(f"  {item} {kind}: {share:.1%}")



# ---------- The dungeon (monster room): a feature, not a structure ----------
# Java 26.3's data: worldgen/feature/monster_room (type monster_room, no config) placed twice, placed_feature/monster_room (count 10,
# in_square, Y uniform from 0 to the top) and monster_room_deep (count 4, from 6 over the bottom to Y -1), each in the biomes that list
# it. From memory of MonsterRoomFeature, not the data: radii xr, zr each nextInt(2) + 2, so the room inside is 5 or 7 by 5 or 7 and 4
# high (Y 0 to 3 over its origin), walls, floor (-1) and ceiling (4) round it; it's made only where every floor and ceiling block is solid
# and 1 to 5 wall spots at floor level are air with air over them (its openings: so it's always on a cave). Then, from the top down, the
# inside becomes cave air (but a chest or spawner); a wall or floor block over something not solid becomes air; any other solid one
# becomes cobblestone, or on the floor mossy cobblestone 3 times in 4. The ceiling is left as it was. Two chests are tried, each up to
# 3 times at a random spot inside on the floor (x within xr, z within zr of the middle): it goes where that's air with a solid block on
# exactly one of its four sides (a chest counts as solid), its table chests/simple_dungeon. The spawner goes in the middle, its mob
# picked from [skeleton, zombie, zombie, spider]. How the terrain cuts its openings isn't modelled: here 1 to 5 (evenly) wall spots,
# picked at random, are open 2 high, as a cave running past would leave them.

def dungeon_room(rng):
    xr, zr = rng.randrange(2) + 2, rng.randrange(2) + 2
    solid = {}
    for x in range(-xr - 1, xr + 2):
        for z in range(-zr - 1, zr + 2):
            for y in range(-2, 6):
                solid[(x, y, z)] = True
    wall = [(x, z) for x in range(-xr - 1, xr + 2) for z in range(-zr - 1, zr + 2) if abs(x) == xr + 1 or abs(z) == zr + 1]
    for x, z in rng.sample(wall, rng.randint(1, 5)):
        solid[(x, 0, z)] = solid[(x, 1, z)] = False
    blocks = Counter()
    for x in range(-xr - 1, xr + 2):
        for y in range(3, -2, -1):
            for z in range(-zr - 1, zr + 2):
                inside = abs(x) <= xr and abs(z) <= zr and y != -1
                if inside:
                    solid[(x, y, z)] = False
                elif not solid[(x, y - 1, z)]:
                    solid[(x, y, z)] = False
                elif solid[(x, y, z)]:
                    blocks["mossy_cobblestone" if y == -1 and rng.randrange(4) != 0 else "cobblestone"] += 1
    chests = []
    for _ in range(2):
        for _ in range(3):
            x, z = rng.randrange(xr * 2 + 1) - xr, rng.randrange(zr * 2 + 1) - zr
            if not solid[(x, 0, z)]:
                sides = sum(solid[(x + dx, 0, z + dz)] for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if sides == 1:
                    solid[(x, 0, z)] = True
                    chests.append((x, z))
                    break
    mob = ["skeleton", "zombie", "zombie", "spider"][rng.randrange(4)]
    return (xr * 2 + 1, zr * 2 + 1), chests, mob, blocks


def dungeon_counts(data, n, seed=1, loot=None):
    for name in ("monster_room", "monster_room_deep"):
        pf = json.loads((data.base / "worldgen" / "placed_feature" / f"{name}.json").read_text())
        say = []
        for m in pf["placement"]:
            if m["type"].endswith("count"):
                say.append(f"{m['count']} tries a chunk")
            if m["type"].endswith("height_range"):
                h = m["height"]
                say.append(f"Y {h['type'].replace('minecraft:', '')} from {h['min_inclusive']} to {h['max_inclusive']}")
        print(f"=== placed_feature/{name}: feature {pf['feature']}, " + ", ".join(say))
    biomes = sorted(p.stem for p in (data.base / "worldgen" / "biome").glob("*.json") if '"minecraft:monster_room"' in p.read_text())
    others = sorted(p.stem for p in (data.base / "worldgen" / "biome").glob("*.json") if p.stem not in biomes)
    print(f"=== biomes with it: {len(biomes)}; without: {', '.join(others)}")
    rng = random.Random(seed)
    sizes, nchests, mobs, side, blocks = Counter(), Counter(), Counter(), 0, Counter()
    for _ in range(n):
        size, chests, mob, b = dungeon_room(rng)
        sizes[size] += 1
        nchests[len(chests)] += 1
        mobs[mob] += 1
        blocks.update(b)
        if len(chests) == 2 and abs(chests[0][0] - chests[1][0]) + abs(chests[0][1] - chests[1][1]) == 1:
            side += 1
    print(f"\n=== {n} rooms (inside sizes, x by z; 4 high):")
    for k, v in sorted(sizes.items()):
        print(f"  {k[0]} x {k[1]}: {v / n:.1%}")
    print("=== chests: " + ", ".join(f"{k}: {v / n:.1%}" for k, v in sorted(nchests.items()))
          + f"; mean {sum(k * v for k, v in nchests.items()) / n:.2f}; two side by side {side / n:.1%}")
    print("=== spawner: " + ", ".join(f"{k} {v / n:.1%}" for k, v in mobs.most_common()))
    print("=== blocks a room (mean): " + ", ".join(f"{k} {v / n:.1f}" for k, v in blocks.most_common()))
    if loot:
        text = pathlib.Path(loot).read_text()
        for ed in ("java", "bedrock"):
            part = text[text.index(f"{ed}:"):] if f"{ed}:" in text else text
            line = next(l for l in part.splitlines() if '"chests/simple_dungeon"' in l)
            rows = json.loads(line.split(":", 1)[1].strip().rstrip(","))
            print(f"=== {ed}: the chance a dungeon has each find (its {sum(k * v for k, v in nchests.items()) / n:.2f} chests a room)")
            for item, kind, lo, hi, p in rows:
                share = sum(v * (1 - (1 - p) ** k) for k, v in nchests.items()) / n
                print(f"  {item} {kind}: {share:.1%}")

def math_prod(xs):
    out = 1.0
    for x in xs:
        out *= x
    return out


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--monument":
        monument_counts(int(sys.argv[2]) if len(sys.argv) > 2 else 2000)
        if len(sys.argv) > 4:
            monument_drops(sys.argv[3], sys.argv[4])
        sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == "--mineshaft":
        mineshaft_counts(int(sys.argv[2]) if len(sys.argv) > 2 else 5000)
        sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == "--stronghold":
        stronghold_counts(int(sys.argv[2]) if len(sys.argv) > 2 else 5000)
        sys.exit()
    d = Data(sys.argv[1])
    if sys.argv[2] == "--mansion":
        mansion_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 5000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--outpost":
        outpost_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--village":
        village_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None,
                       kinds=sys.argv[5].split(",") if len(sys.argv) > 5 else VILLAGE_KINDS, abandoned=int(sys.argv[6]) if len(sys.argv) > 6 else None)
        sys.exit()
    if sys.argv[2] == "--shipwreck":
        shipwreck_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 5000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--ocean-ruin":
        ocean_ruin_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 5000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--trail-ruins":
        trail_ruin_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--desert-pyramid":
        desert_pyramid_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--jungle-pyramid":
        jungle_pyramid_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--swamp-hut":
        swamp_hut_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, bedrock=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--igloo":
        igloo_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--ruined-portal":
        ruined_portal_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--buried-treasure":
        buried_treasure_counts(d, sys.argv[3], loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--nether-fossil":
        nether_fossil_counts(d, sys.argv[3])
        sys.exit()
    if sys.argv[2] == "--abandoned-camp":
        abandoned_camp_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 2000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--dungeon":
        dungeon_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 100000, loot=sys.argv[4] if len(sys.argv) > 4 else None)
        sys.exit()
    if sys.argv[2] == "--end-city":
        end_city_counts(d, int(sys.argv[3]) if len(sys.argv) > 3 else 20000)
        sys.exit()
    report(d, sys.argv[2])
    if len(sys.argv) > 3 and sys.argv[3] == "--counts":
        st = json.loads((d.base / "worldgen" / "structure" / f"{sys.argv[4]}.json").read_text())
        anchor = None
        if "start_jigsaw_name" in st and "absolute" in st.get("start_height", {}):
            # The Overworld's bottom and top (dimension_type/overworld: min_y -64, height 384): the only dimension one is in now.
            anchor = (st["start_jigsaw_name"], st["start_height"]["absolute"], -64, 319)
        counts(d, sys.argv[2], st["size"], st.get("max_distance_from_center", 80), int(sys.argv[5]) if len(sys.argv) > 5 else 2000, anchor=anchor)
