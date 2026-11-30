"""An abandoned camp's scene piece for src/backdrop.js (<NAME>_BLOCKS and <NAME>_PIECES), seen side on, generated block by block from
Java's templates: a tent (structure/abandoned_camp/tent/<biome>/tent_<biome>_<n>.nbt) and the campsite its connector jigsaw joins it
to (structure/abandoned_camp/camp/<default or biome>/campsite_..._<n>.nbt), placed as JigsawPlacement places them (the campsite's
end_connector against the tent's connector, the campsite turned to fit), as one camp; nothing in them is random (no processors):

    python3 tools/village-pieces/abandoned_camp.py <java data> <name> <tent> <campsite> <rotation 0-3> <side N|S|E|W> [--png out.png]

<tent> and <campsite> are paths under structure/abandoned_camp without .nbt; <rotation> picks which of the campsite's turns that fit
is used (the game picks one at random). What it shows: the camp from that side, its ground layer left out (the stage's floor is the
ground), each block shaded by how far back it is (DEPTH_STEP blocks a shade), and behind a stair, fence or plant the whole block
further back. Its cushions (entities, minecraft:cushion, each a dye color) are drawn where they sit (`cushion:<color>`); its campfire is
never lit (`campfire:off`); its beds and chests are left out (gen.py's), as the villages' are. Trees its jigsaws would grow aren't in
it: the scene places the biome's trees itself. --png draws it flat, a pixel a block, to look at.
"""
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
from make import emit  # noqa: E402
from pieces import load, _sp as sp  # noqa: E402

DEPTH_STEP = 2
CW = {"north": "east", "east": "south", "south": "west", "west": "north"}


def turned(props, rot):
    """A block's properties after rot quarter turns clockwise (StructureTemplate's rotation): facings, the fences' and walls' sides, axes."""
    out = dict(props)
    for _ in range(rot):
        p = dict(out)
        if p.get("facing") in CW:
            p["facing"] = CW[p["facing"]]
        if p.get("axis") in ("x", "z"):
            p["axis"] = "z" if p["axis"] == "x" else "x"
        for d in CW:
            if d in out:
                p[CW[d]] = out[d]
        out = p
    return out


def entities(path):
    t = sp.nbt(path)
    # A cushion's pos is 15/16 up its blockPos: it sits on that block, so it's drawn in the one over it.
    return [((int(e["blockPos"][0]), int(e["pos"][1] + 0.5), int(e["blockPos"][2])), e["nbt"]) for e in t.get("entities", [])]


def camp(data, tent, campsite, which):
    base = pathlib.Path(data) / "data/minecraft/structure/abandoned_camp"
    d = sp.Data(data)
    tsize, tb = load(str(base / f"{tent}.nbt"))
    csize, cb = load(str(base / f"{campsite}.nbt"))
    tj = next(j for j in d.piece(f"abandoned_camp/{tent}")["jigsaws"] if j["name"] == "minecraft:connector")
    cj = next(j for j in d.piece(f"abandoned_camp/{campsite}")["jigsaws"] if j["name"] == "minecraft:end_connector")
    tgt = tuple(a + b for a, b in zip(tj["pos"], sp.DIRS[tj["front"]]))
    fits = []
    for r in range(4):
        if sp.facing(cj["front"], r) == sp.OPP[tj["front"]]:
            fits.append((r, tuple(a - b for a, b in zip(tgt, sp.turn(cj["pos"], r)))))
    r, off = fits[which % len(fits)]
    world = {p: (n, props, "tent") for p, (n, props) in tb.items()}
    for p, (n, props) in cb.items():
        q = tuple(a + b for a, b in zip(sp.turn(p, r), off))
        if q not in world or world[q][0] in ("dirt", "grass_block", "dirt_path"):
            world[q] = (n, turned(props, r), "site")
    for p, e in entities(base / f"{campsite}.nbt"):
        if e.get("id") == "minecraft:cushion":
            q = tuple(a + b for a, b in zip(sp.turn(p, r), off))
            world.setdefault(q, (f"cushion_{e.get('color', 'white')}", {}, "site"))
    lo = [min(p[i] for p in world) for i in range(3)]
    world = {(p[0] - lo[0], p[1] - lo[1], p[2] - lo[2]): v for p, v in world.items()}
    size = [max(p[i] for p in world) + 1 for i in range(3)]
    return size, world, -lo[1]


TOKEN = gen.token


def token(n, p, v, r):
    if n.startswith("cushion_"):
        return f"cushion:{n[8:]}", False
    if n == "campfire":
        return "campfire:off", False
    if n in ("cobweb", "bush", "firefly_bush", "wildflowers", "pink_petals", "leaf_litter", "dead_bush", "blue_orchid", "oxeye_daisy",
             "cornflower", "azure_bluet", "lily_of_the_valley", "allium", "red_tulip", "orange_tulip", "white_tulip", "pink_tulip",
             "red_mushroom", "brown_mushroom", "pale_moss_carpet", "pale_hanging_moss", "vine", "seagrass", "lily_pad"):
        return f"plant:{n}:{p.get('half', '')}", False
    if n in ("rose_bush", "lilac", "peony", "sunflower"):
        return f"plant:{n}:{p.get('half', '')}", False
    return TOKEN(n, p, v, r)


def scene(data, tent, campsite, which, side):
    """Two pieces the same width, to be placed at the same spot: the tent and the campsite, each shaded by its own depth."""
    size, world, ground = camp(data, tent, campsite, which)
    gen.token = token
    parts = {k: {p: (n, pr) for p, (n, pr, part) in world.items() if part == k} for k in ("tent", "site")}
    gen.load = lambda path: (size, parts[path])  # noqa: E731
    d = gen.pieces({"tent": ["tent", side, None, ground + 1], "site": ["site", side, None, ground + 1]}, pathlib.Path("."))
    # Under the tent's roof: from its open end you look into it, at the inside of its far end and roof, in shadow, one even shade (the house
    # windows' rule: never hollow; a room's block edges made it a grid). Each row between its two roof stairs, where nothing whole is in front.
    t = d["pieces"]["tent"]
    legend = d["legend"]
    room = next((k for k, v in legend.items() if v == "under:white_wool"), None)
    if room is None:
        room = gen.LETTERS[len(legend)]
        legend[room] = "under:white_wool"
    whole = lambda ch: ch != "." and (legend[ch].startswith("full:") or legend[ch].startswith("under:"))  # noqa: E731
    for i, row in enumerate(t["rows"]):
        stairs = [c for c, ch in enumerate(row) if ch != "." and legend[ch].startswith("stair:")]
        if len(stairs) < 2:
            continue
        r, dp, b, bd = map(list, (row, t["depth"][i], t["behind"][i], t["behindDepth"][i]))
        for c in range(stairs[0] + 1, stairs[-1]):
            if r[c] == ".":
                r[c], dp[c] = room, "6"
            elif not whole(r[c]) and b[c] == ".":
                b[c], bd[c] = room, "6"
        t["rows"][i], t["depth"][i], t["behind"][i], t["behindDepth"][i] = map("".join, (r, dp, b, bd))
    # The same height: the lower one padded at its top.
    h = max(len(p["rows"]) for p in d["pieces"].values())
    for p in d["pieces"].values():
        for k in p:
            p[k] = ["." * len(p[k][0])] * (h - len(p[k])) + p[k]
    step = lambda ch: ch if ch == "." else str(min(6, (int(ch) + DEPTH_STEP - 1) // DEPTH_STEP))  # noqa: E731
    for p in d["pieces"].values():
        p["depth"] = ["".join(step(ch) for ch in row) for row in p["depth"]]
        p["behindDepth"] = ["".join(step(ch) for ch in row) for row in p["behindDepth"]]
    return d


if __name__ == "__main__":
    png = sys.argv[sys.argv.index("--png") + 1] if "--png" in sys.argv else None
    args = [a for a in sys.argv[1:] if not a.startswith("--") and a != png]
    data, name, tent, campsite, which, side = args[:6]
    d = scene(data, tent, campsite, int(which), side)
    if png:
        for k, p in d["pieces"].items():
            print(k)
            for row, dep in zip(p["rows"], p["depth"]):
                print(row, " ", dep)
        print(d["legend"])
    else:
        print(f"// Generated by tools/village-pieces/abandoned_camp.py {' '.join(args[1:])}.")
        print(emit(d, name))
