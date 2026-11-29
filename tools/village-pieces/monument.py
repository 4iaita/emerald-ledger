"""The ocean monument's scene piece for src/backdrop.js (MONUMENT_BLOCKS and MONUMENT_PIECE), seen from its front (the entrance's
side), generated block by block from tools/structure-pieces.py's port of Java's OceanMonumentPieces (the monument has no
templates: it's built in code):

    python3 tools/village-pieces/monument.py [seed] [pillar blocks] [--png out.png]

seed: which monument (its rooms and wings are random; the front shows the wings' designs and, through the openings, some rooms).
pillar blocks: how far its pillars go down to the sea floor under its base (2).
Between its pillars, under it, its shadow (a room: token) rather than the water right through it. Each column's frontmost block, its depth in blocks from the front of the building, squeezed (DEPTH_STEP blocks a shade) so the
entrance's recess and the far walls read as further off. All its blocks are whole: nothing is drawn behind them.
--png draws it flat, a pixel a block, to look at.
"""
import importlib.util
import json
import pathlib
import random
import sys
from collections import Counter

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("structure_pieces", here.parent / "structure-pieces.py")
sp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sp)

TEX = {sp.MO_GRAY: "full:prismarine_rough", sp.MO_LIGHT: "full:prismarine_bricks", sp.MO_BLACK: "full:prismarine_dark",
       sp.MO_LAMP: "full:sea_lantern", sp.MO_SPONGE: "full:wet_sponge", sp.MO_GOLD: "full:gold_block", "room": "room:prismarine_bricks"}
DEPTH_STEP = 4
LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def grid(seed):
    rng = random.Random(seed)
    mo = sp.Monument(rng)
    pieces = mo.build()
    t = Counter()
    # monument_blocks builds the grid and counts; keep its grid.
    made = {}
    real = sp.MonumentGrid

    class Keep(real):
        def __init__(self):
            super().__init__()
            made["g"] = self
    sp.MonumentGrid = Keep
    try:
        sp.monument_blocks(mo, pieces, rng, t)
    finally:
        sp.MonumentGrid = real
    return made["g"], mo.wings


def front(seed, pillars):
    g, wings = grid(seed)
    b = g.b  # [x, y + 1, z]
    sx, sy, sz = b.shape
    # Its pillars, down to the sea floor: under each pillar's foot at the base.
    feet = [(x, z) for x in range(sx) for z in range(sz) if b[x, 1, z] == sp.MO_LIGHT and b[x, 0, z] == 0]
    rows, depth = [], []
    for y in range(sy - 1, -pillars, -1):
        row, drow = "", ""
        for x in range(58):
            if y >= 0:
                zs = [z for z in range(sz) if b[x, y, z]]
            else:
                zs = []
            if y < 1:
                # Under the base: the pillars, seen from the front (the first in each column).
                zs = [z for z in range(sz) if (x, z) in pillar_set(b)] if y < 1 else zs
            if not zs and y < 1:
                # Between its pillars, under the building: its shadow, as a building's room is drawn (room:), not the water
                # right through it (the user's wish).
                row += "G"
                drow += "0"
                continue
            if not zs:
                row += "."
                drow += "."
                continue
            z = zs[0]
            blk = b[x, y, z] if y >= 1 else sp.MO_LIGHT
            row += LETTERS[list(TEX).index(blk)]
            drow += str(min(6, z // DEPTH_STEP))
        rows.append(row)
        depth.append(drow)
    while rows and set(rows[0]) == {"."}:
        rows.pop(0)
        depth.pop(0)
    return rows, depth, wings


_pillars = {}


def pillar_set(b):
    key = id(b)
    if key not in _pillars:
        # The pillar feet: 4 by 4 boxes of bricks at the base (y 0 of the building, index 1), as mo_building places them.
        s = set()
        for x in range(7):
            z = 0
            while z < 7:
                if z == 0 and x == 3:
                    z = 6
                for dx in range(4):
                    for dz in range(4):
                        s.add((x * 9 + dx, z * 9 + dz))
                z += 6 if x not in (0, 6) else 1
        _pillars[key] = s
    return _pillars[key]


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    seed = int(args[0]) if args else 1
    pillars = int(args[1]) if len(args) > 1 else 2
    rows, depth, wings = front(seed, pillars)
    if "--png" in sys.argv:
        from PIL import Image
        colors = {"A": (99, 156, 151), "B": (99, 171, 158), "C": (51, 92, 75), "D": (220, 235, 230), "E": (195, 195, 60), "F": (250, 210, 60)}
        im = Image.new("RGB", (len(rows[0]), len(rows)), (20, 60, 120))
        for r, (row, drow) in enumerate(zip(rows, depth)):
            for c, (ch, d) in enumerate(zip(row, drow)):
                if ch != ".":
                    k = 1 - 0.1 * int(d)
                    im.putpixel((c, r), tuple(int(v * k) for v in colors[ch]))
        im.resize((im.width * 8, im.height * 8), Image.NEAREST).save(sys.argv[sys.argv.index("--png") + 1])
    q = lambda rr: "[" + ", ".join(json.dumps(r) for r in rr) + "]"  # noqa: E731
    used = sorted({ch for row in rows for ch in row if ch != "."})
    print(f"// Generated by tools/village-pieces/monument.py {seed} {pillars} (its wings: designs {wings[0]} and {wings[1]}).")
    print("const MONUMENT_BLOCKS = { " + ", ".join(f"{ch}: {json.dumps(TEX[list(TEX)[LETTERS.index(ch)]])}" for ch in used) + " };")
    print(f"const MONUMENT_PIECE = {{ rows: {q(rows)},\n  depth: {q(depth)},\n  behind: {q(['.' * len(r) for r in rows])},\n  behindDepth: {q(['.' * len(r) for r in rows])} }};")
