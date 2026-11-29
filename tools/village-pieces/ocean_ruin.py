"""An ocean ruin's scene piece for src/backdrop.js (<NAME>_BLOCKS and <NAME>_PIECE), generated from Java's template as the villages'
pieces are (gen.py):

    python3 tools/village-pieces/ocean_ruin.py <java data> [template] [side] [lowest y] [name]

<java data> is misode/mcmeta's `26.3-data` tag unpacked; the template is structure/underwater_ruin/<template>.nbt. The warm scene's:
big_warm_4 N 1 WARM_RUIN (its arched hall from the north, its sand floor, y 0, left out: the ground strip is sand). The cold scene's:
big_brick_2 N 1 COLD_RUIN (a stepped stone brick building, its window showing the room), and brick_4 N 1 COLD_HUT and
brick_7 N 1 COLD_ARCH on its far gravel.

A cold ruin is three templates laid over one another, <kind>_brick_N, _cracked_N and _mossy_N (its own and the ...brick... name
given here): Java keeps each layer's block where a float drawn for that place is at most its integrity (0.9 brick big, 0.8 small; 0.7
cracked; 0.5 mossy), the same float for all three, the later layer winning (see tools/structure-pieces.py's ocean ruin section). layered()
does that with a float of its own for each place (seeded by SEED), drawn whole: where the game would leave the place empty, the brick
layer's block (or the cracked's, or the mossy's) is drawn.

The ruins' templates hold whole blocks, sand and, in some, stairs saved "straight"; big_warm_4 has none, so nothing needs settling as the
shipwreck's did (tools/village-pieces/shipwreck.py). Its data markers (structure blocks: its chest and drowned) aren't drawn. It's drawn
whole: the game leaves 1 in 10 of a big ruin's blocks out at random (its integrity), which isn't drawn.

big_warm_4's hall stands 5 or 6 blocks behind its side walls' front (big_brick_2's left half 4 to 6): shaded by that depth it came out a muddy gray, so the depths are
drawn 3 nearer (NEARER), never nearer than 1 (the side walls' front stays as it is).

The small ones on the far sand (ROOMS: warm_1, warm_5; brick_7 on the cold one's far gravel; and
big_brick_2's window) have their openings (an empty cell with the ruin's blocks to both sides of it in
its row and over it in its column) filled with the room's dim inside (a room: token, in the ruin's wall block), as the shipwreck's
windows and the villages' houses show theirs: seen through, the water showed and the user wanted rooms. The big one's hall is open
right through, and stays so.
"""
import pathlib
import random
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
import pieces  # noqa: E402
from make import emit  # noqa: E402


SEED = 1


def layered(path):
    """A cold ruin's three layers as the game lays them (drawn whole) -> (size, blocks)."""
    p = pathlib.Path(path)
    size, brick = pieces.load(p)
    cracked = pieces.load(p.with_name(p.name.replace("brick", "cracked")))[1]
    mossy = pieces.load(p.with_name(p.name.replace("brick", "mossy")))[1]
    out = {}
    for pos in set(brick) | set(cracked) | set(mossy):
        f = random.Random(f"{SEED}:{pos}").random()
        out[pos] = (mossy.get(pos) if pos in mossy and f <= 0.5 else cracked.get(pos) if pos in cracked and f <= 0.7
                    else brick.get(pos) or cracked.get(pos) or mossy.get(pos))
    return size, out


def ruin(data, template="big_warm_4", side="N", low=1):
    gen.SKIP.add("structure_block")
    if "brick" in template:
        gen.load = layered
    gen.SHAPED_BEHIND = True
    d = gen.pieces({"ruin": [f"underwater_ruin/{template}.nbt", side, None, low]}, pathlib.Path(data) / "data/minecraft/structure")
    if NEARER.get(template):
        near = lambda c: c if c in ".0" or int(c) <= 1 else str(max(1, int(c) - NEARER[template]))  # noqa: E731
        w = d["pieces"]["ruin"]
        for key in ("depth", "behindDepth"):
            w[key] = ["".join(near(c) for c in row) for row in w[key]]
    if template in ROOMS:
        w = d["pieces"]["ruin"]
        room = gen.LETTERS[len(d["legend"])]
        d["legend"][room] = f"room:{ROOMS[template]}"
        rows = w["rows"]
        holes = [(r, c) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == "." and "." != row[:c].strip(".")[-1:] != ""
                 and row[c + 1:].strip(".") and any(rows[q][c] != "." for q in range(r))]
        for r, c in holes:
            for key, v in (("rows", room), ("depth", "0")):
                w[key][r] = w[key][r][:c] + v + w[key][r][c + 1:]
    return d


NEARER = {"big_warm_4": 3, "big_brick_2": 3}
ROOMS = {"warm_1": "cut_sandstone", "warm_5": "cut_sandstone", "brick_7": "mossy_stone_bricks", "big_brick_2": "stone_bricks"}


if __name__ == "__main__":
    a = sys.argv
    d = ruin(a[1], a[2] if len(a) > 2 else "big_warm_4", a[3] if len(a) > 3 else "N", int(a[4]) if len(a) > 4 else 1)
    name = a[5] if len(a) > 5 else "WARM_RUIN"
    print(emit(d, name).replace(f"const {name}_PIECES = {{\n  ruin: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
          .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))
