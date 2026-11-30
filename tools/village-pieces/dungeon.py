"""The dungeon's scene for src/backdrop.js (DUNGEON_BLOCKS and DUNGEON_PIECE): a monster room cut open, drawn by gen.py from a world
of blocks made here, the room built in it as Java's MonsterRoomFeature builds one:

    python3 tools/village-pieces/dungeon.py <take> [seed]   (the take's own seed if none: one with both chests in sight)

The world: solid stone (now and then andesite, tuff, a coal ore: the cave's own rock), a cave running in from the stage's right edge at the
room's floor, 2 high (CAVE), which gives the room its openings. The room is placed in it as the feature does (from memory, as
tools/structure-pieces.py's --dungeon says): 7 by 7 inside and 4 high, its walls of cobblestone, any wall block over air left out (so
an opening is 3 high), its floor mossy cobblestone 3 times in 4, its ceiling the stone that was there; two chests, each tried at up
to 3 spots on the floor that touch exactly one solid block, and the spawner in the middle. Then everything in front of the cut is
taken away, so the room is seen from inside, as a cutaway.

The scene's: broken (the user's pick of three, 2026-11-30, with their changes: the chests apart from the spawner, a seed where they
are; the ceiling cobblestone, a frame; no cut rock face round it, which read as a glow). beside and middle were the other two.

The takes (TAKES): where the room's middle is against the stage's middle, where the cut is, and how far the cut rock face reaches
round the room.
"""
import pathlib
import random
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
from make import emit  # noqa: E402

WIDE = 35                    # columns: the stage's middle is column 17
MID = WIDE // 2
XR = ZR = 3                  # the room's radii: 7 by 7 inside
GROUND = 10                  # the room's floor level (u = 0: the floor blocks are a row under it, the stage's ground strip)
DEPTH_STEP = 3               # blocks a shade
FACE = 5                     # the cut rock face's shade, at least
ROCK = {"stone", "andesite", "tuff", "coal_ore"}
TAKES = {
    # The room left of the mob, its spawner beside it, the mob just inside its open right wall; the cave runs off to the right.
    "beside": {"seed": 5, "centre": -4, "cut": 1, "face": (-14, 4), "cave": "right"},
    # The room in the middle, the spawner right behind the mob, a chest either side.
    "middle": {"seed": 5, "centre": 0, "cut": 1, "face": (-9, 9), "cave": "right"},
    # Seen from the cave: the room on the left, its front wall standing but for the hole a player broke in it; the mob out in the cave.
    "broken": {"seed": 16, "centre": -8, "cut": 0, "face": None, "cave": "right", "frame": True, "step": 2,
               # The front wall gone but for a frame a block wide (the user's ask): its two corner columns and the ceiling over it.
               "hole": [(c, u) for c in range(-11, -4) for u in range(4)]},
}


def rock(rng):
    f = rng.random()
    return "andesite" if f < 0.12 else "tuff" if f < 0.2 else "coal_ore" if f < 0.23 else "stone"


SOLID = lambda b: b is not None and b not in ("air", "cave_air")  # noqa: E731


def build(take, seed):
    t = TAKES[take]
    rng = random.Random(seed)
    cx, cz = MID + t["centre"], ZR + 1         # the room's middle (screen column, depth: its front wall at depth 0)
    top = GROUND + 4 + 2
    w = {}
    for c in range(WIDE):
        for d in range(0, 2 * ZR + 3 + 2):
            for y in range(GROUND - 1, top + 1):
                w[(c, y, d)] = rock(rng)
    # The cave: from the room's right wall out to the stage's right edge, 2 high at the floor, along the room's middle three rows.
    for c in range(cx + XR + 1, WIDE):
        for d in range(cz - 1, cz + 2):
            for y in (GROUND, GROUND + 1):
                w[(c, y, d)] = "air"
    # MonsterRoomFeature: check, then build from the top down.
    lx, mx, lz, mz = cx - XR - 1, cx + XR + 1, cz - ZR - 1, cz + ZR + 1
    opens = 0
    for c in range(lx, mx + 1):
        for u in range(-1, 5):
            for d in range(lz, mz + 1):
                b = w.get((c, GROUND + u, d))
                if u in (-1, 4) and not SOLID(b):
                    raise SystemExit(f"no room: floor or ceiling open at {c, u, d}")
                if (c in (lx, mx) or d in (lz, mz)) and u == 0 and not SOLID(b) and not SOLID(w.get((c, GROUND + 1, d))):
                    opens += 1
    if not 1 <= opens <= 5:
        raise SystemExit(f"no room: {opens} openings")
    for c in range(lx, mx + 1):
        for u in range(3, -2, -1):
            for d in range(lz, mz + 1):
                p = (c, GROUND + u, d)
                if lx < c < mx and lz < d < mz and u != -1:
                    w[p] = "cave_air"
                elif not SOLID(w.get((c, GROUND + u - 1, d))):
                    w[p] = "cave_air"
                elif SOLID(w.get(p)):
                    w[p] = "mossy_cobblestone" if u == -1 and rng.randrange(4) != 0 else "cobblestone"
    chests = []
    for _ in range(2):
        for _ in range(3):
            c, d = cx + rng.randrange(XR * 2 + 1) - XR, cz + rng.randrange(ZR * 2 + 1) - ZR
            if not SOLID(w[(c, GROUND, d)]):
                if sum(SOLID(w.get((c + a, GROUND, d + b))) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) == 1:
                    w[(c, GROUND, d)] = "chest"
                    chests.append((c - MID, d))
                    break
    w[(cx, GROUND, cz)] = "mob_spawner"
    # The cut: nothing in front of it; and of the rock face it leaves, only the columns in `face` (the rest is the scene's cave).
    f0, f1 = t["face"] or (99, -99)
    out = {}
    for (c, y, d), b in w.items():
        if d < t["cut"] or y < GROUND or not SOLID(b):
            continue
        inroom = lx <= c <= mx and d <= mz and y <= GROUND + 4
        if not inroom and not (MID + f0 <= c <= MID + f1):
            continue
        if (c - MID, y - GROUND) in t.get("hole", []) and d == lz:
            continue
        # The frame (the user's ask, 2026-11-30): the ceiling over the room in cobblestone too, so the room reads as a box of it. In the
        # game the ceiling is whatever rock was there.
        if t.get("frame") and inroom and y == GROUND + 4:
            b = "cobblestone"
        out[(c, y, d)] = b
    return out, opens, chests


def scene(take, seed):
    world, opens, chests = build(take, seed)
    big = 64
    f = gen.SIDES["S"][0]
    where = {f(x, z, big, big): (x, z) for x in range(big) for z in range(big)}
    blocks = {}
    for (c, y, d), b in world.items():
        x, z = where[(c, d + 10)]
        blocks[(x, y, z)] = (b, {})
    ys = [p[1] for p in blocks]
    gen.load = lambda path: ((big, max(ys) + 1, big), blocks)  # noqa: E731
    gen.SKIP.discard("chest")
    d = gen.pieces({"room": ["", "S", [0, WIDE], GROUND]}, pathlib.Path("."))
    p = d["pieces"]["room"]
    lift = 0 if TAKES[take]["cut"] else 1   # the cut face shaded as the room's first row, not brighter
    k = TAKES[take].get("step", DEPTH_STEP)
    step = lambda ch: ch if ch == "." else str(min(6, (int(ch) + lift + k - 1) // k))  # noqa: E731
    for key in ("depth", "behindDepth"):
        p[key] = ["".join(step(ch) for ch in row) for row in p[key]]
    # The rock the cut leaves (not the room's blocks) shaded FACE at least: shaded by its depth it was a bright slab over the cave.
    rocky = {k for k, t in d["legend"].items() if t.split(":")[1] in ROCK}
    p["depth"] = ["".join(str(max(FACE, int(dc))) if ch in rocky else dc for ch, dc in zip(row, drow))
                  for row, drow in zip(p["rows"], p["depth"])]
    return d, opens, chests


if __name__ == "__main__":
    take = sys.argv[1]
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else TAKES[take]["seed"]
    d, opens, chests = scene(take, seed)
    name = "DUNGEON"
    print(f"// Generated by tools/village-pieces/dungeon.py {take} {seed}: {opens} openings, chests at {chests}.")
    print(emit(d, name).replace(f"const {name}_PIECES = {{\n  room: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
          .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))
