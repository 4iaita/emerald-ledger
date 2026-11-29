"""The trail ruins' scene for src/backdrop.js (TRAIL_RUIN_BLOCKS and TRAIL_RUIN_PIECE): its tower half dug out, generated from Java's
templates as the villages' pieces are (gen.py):

    python3 tools/village-pieces/trail_ruin.py <java data> [tower] [side]

<java data> is misode/mcmeta's `26.3-data` tag unpacked; tower is 1 to 5 (structure/trail_ruins/tower/tower_<n> and its tower_top_<n>,
which the tower's up jigsaw puts on it, unturned); side is the side it's seen from (N, S, E or W). The scene's: 3 E (tower_3's orange and cyan terracotta and its orange glazed terracotta, seen from the east, read best of
towers 3, 4 and 5 from two sides each; tower_4's white terracotta came out a plain beige).

What it shows: a pit dug down beside the tower, its floor (the stage's) 8 blocks under the ground, level with the tower's waist ledge;
the tower stands behind the mob from that floor to its top, 1 block over the ground, as the game buries it (the tower's bottom 15 under
the ground's top block: see tools/structure-pieces.py's trail ruins section). Round it, the cut earth of the pit's far side, level with
the tower's front (the land the game piles round the ruin): grass (now and then podzol or coarse dirt) on top, dirt under it, then
stone with andesite, gravel and coal; ferns on the ground. Nearer, the banks not yet dug, stepped down to the pit (BANKS). The road
isn't in it: its top lies 11 to 18 blocks down, under any floor the stage can show.

The tower's blocks go through its processor lists as the game's do (the tower's trail_ruins_houses_archaeology: gravel to dirt 2 in 10
and coarse dirt 1 in 12, mud bricks to packed mud 1 in 10, then 6 common and 3 rare suspicious gravel; its top's: 2 common), with a
random of their own (SEED), so its gravel shows some suspicious gravel and dirt, as one would find it: the seed is picked so that
two suspicious gravel blocks show (where they land is the processors' random pick among the tower's gravel).

The templates' stairs are saved with the shapes the game gives them and their walls joined (every stair checked with shipwreck.py's
stair_shape, 2026-11-29), so nothing is settled here.
"""
import importlib.util
import pathlib
import random
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
import pieces  # noqa: E402
from make import emit  # noqa: E402

_spec = importlib.util.spec_from_file_location("structure_pieces", here.parent / "structure-pieces.py")
sp = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sp)

SEED = 33   # picked so that two of the tower's suspicious gravel blocks are among what shows (most seeds show one or none)
UNDER = 15          # the tower's bottom under the ground's top block
FLOOR = -8          # the lowest row shown, against the ground's top block (the stage's floor is under it)
WIDE = 33           # columns: the tower's 7 in the middle
# The near banks' heights in rows over the floor, column by column across the scene (9: up to the ground's top): the pit dug on the
# left of the tower down to the floor, in steps, and on the right only part way.
BANKS = [9, 9, 9, 9, 9, 6, 6, 6, 3, 3] + [0] * 15 + [3, 3, 6, 6, 9, 9, 9, 9]
FERNS = {2: "fern", 4: "sweet_berry_bush", 7: "fern", 10: "fern", 23: "fern", 27: "sweet_berry_bush", 30: "fern"}   # on the far side's ground
NEAR_FERNS = {1: "fern", 31: "fern"}
FACE, TOWER_NEARER = 4, 2                                                                               # on the banks' tops


def tower_blocks(data, n, rng):
    """tower_<n> with tower_top_<n> on it, through their processors -> {(x, y, z): (name, properties)}."""
    base = pathlib.Path(data) / "data/minecraft/structure/trail_ruins/tower"
    d = sp.Data(data)
    out = {}
    a = next(j for j in d.piece(f"trail_ruins/tower/tower_{n}")["jigsaws"] if j["front"] == "up")
    b = next(j for j in d.piece(f"trail_ruins/tower/tower_top_{n}")["jigsaws"] if j["front"] == "down")
    assert a["top"] == b["top"], "the top would be turned"
    off = (a["pos"][0] - b["pos"][0], a["pos"][1] + 1 - b["pos"][1], a["pos"][2] - b["pos"][2])
    pool = d.pool("trail_ruins/tower")
    for name, at, pname in ((f"tower_{n}", (0, 0, 0), "trail_ruins/tower"), (f"tower_top_{n}", off, "trail_ruins/tower/tower_top")):
        el = next(e["element"] for e in d.pool(pname)["elements"] if e["element"]["location"].endswith(name))
        props = pieces.load(base / f"{name}.nbt")[1]
        for p, (bn, _) in sp.processed_blocks(d, f"trail_ruins/tower/{name}", el, rng).items():
            q = tuple(x + y for x, y in zip(p, at))
            orig = props.get(p, (bn, {}))
            out[q] = (bn, orig[1] if orig[0] == bn else {})
    del pool
    return out


def earth(rel, rng):
    if rel == 0:
        f = rng.random()
        return "podzol" if f < 0.15 else "coarse_dirt" if f < 0.25 else "grass_block"
    if rel >= -3:
        return "coarse_dirt" if rng.random() < 0.12 else "dirt"
    if rel == -4 and rng.random() < 0.5:
        return "dirt"
    f = rng.random()
    return "andesite" if f < 0.1 else "gravel" if f < 0.15 else "coal_ore" if f < 0.18 else "stone"


def scene(data, n=3, side="E"):
    rng = random.Random(SEED)
    tower = tower_blocks(data, n, rng)
    big = 60
    X0 = Z0 = 26
    world = {(x + X0, y, z + Z0): v for (x, y, z), v in tower.items()}
    span = [max(p[i] for p in tower) + 1 for i in range(3)]
    f = gen.SIDES[side][0]
    where = {f(x, z, big, big): (x, z) for x in range(big) for z in range(big)}   # (col, depth) -> (x, z)
    cells = [f(x, z, big, big) for (x, y, z) in world]
    tc0, dmin = min(c for c, _ in cells), min(d for _, d in cells)
    lines = {(y, f(x, z, big, big)[0]) for (x, y, z) in world}
    c0 = tc0 - (WIDE - 7) // 2
    ground = UNDER                                     # the ground's top block's y in the tower's template
    erng = random.Random(SEED + 1)
    for i in range(WIDE):
        c = c0 + i
        for y in range(ground + FLOOR, ground + 1):
            rel = y - ground
            # The far side's cut face, level with the tower's front, and the earth behind it and round the tower.
            for d in range(dmin, dmin + 9):
                x, z = where[(c, d)]
                # Not in the tower's own box where the tower has a block in that line (its front row's gaps are dug out, round its
                # walls); where it has none all the way back (its box's corners), the cut face goes on across, as round it.
                inbox = X0 <= x < X0 + span[0] and Z0 <= z < Z0 + span[2]
                if (x, y, z) not in world and (not inbox or (y, c) not in lines):
                    world[(x, y, z)] = (earth(rel, erng), {})
            # The banks not yet dug, nearer.
            if rel - FLOOR < BANKS[i]:
                for d in (dmin - 2, dmin - 1):
                    x, z = where[(c, d)]
                    world[(x, y, z)] = (earth(rel, erng), {})
        for plants, d, top in ((FERNS, dmin, 0), (NEAR_FERNS, dmin - 2, BANKS[i] - 1 + FLOOR)):
            if i in plants and top == 0:
                x, z = where[(c, d)]
                if (x, ground + 1, z) not in world:
                    world[(x, ground + 1, z)] = (plants[i], {})
    ys = [p[1] for p in world]
    gen.load = lambda path: ((big, max(ys) + 1, big), world)  # noqa: E731
    gen.SKIP.discard("ladder")
    d = gen.pieces({"ruin": ["", side, [c0, c0 + WIDE], ground + FLOOR]}, pathlib.Path("."))
    # gen.pieces measures depth from the nearest block: the banks (0); the pit's far side is 2 behind them, the tower's walls 3 to 5
    # (and the earth behind the tower's box 9). Shaded so, the three came out one flat wall, the pit not reading as one: the far side
    # is drawn in the pit's shade (FACE) and the tower nearer (TOWER_NEARER), standing out of it, as the warm ocean ruin's hall was.
    shade = lambda ch: ch if ch in ".0" else str(FACE) if ch == "2" else str(max(1, int(ch) - TOWER_NEARER))  # noqa: E731
    w = d["pieces"]["ruin"]
    for key in ("depth", "behindDepth"):
        w[key] = ["".join(shade(ch) for ch in row) for row in w[key]]
    return d


if __name__ == "__main__":
    a = sys.argv
    d = scene(a[1], int(a[2]) if len(a) > 2 else 3, a[3] if len(a) > 3 else "E")
    name = "TRAIL_RUIN"
    print(emit(d, name).replace(f"const {name}_PIECES = {{\n  ruin: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
          .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))
