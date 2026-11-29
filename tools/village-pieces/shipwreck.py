"""The beached shipwreck's scene piece for src/backdrop.js (WRECK_BLOCKS and WRECK_PIECE), generated from Java's template as the
villages' pieces are (gen.py), but with its blocks first settled as the game settles them:

    python3 tools/village-pieces/shipwreck.py <java data> [template] [lowest y]

<java data> is misode/mcmeta's `26.3-data` tag unpacked; the template is structure/shipwreck/<template>.nbt (rightsideup_full), seen
from its east side, in its first palette (an oak hull, spruce trim), from the lowest y kept (4: a beached wreck is sunk 4 to 6 blocks).

The shipwreck templates save every stair as outer_right and every fence unconnected. Java places a shipwreck without its shape known
(ShipwreckPieces' settings don't set it; village pieces do), so StructureTemplate.placeInWorld updates each placed block from its
neighbours (Block.updateFromNeighbourShapes; from memory of the code): each stair takes its shape from the stairs in front and behind
(StairBlock.getStairsShape), each fence joins the wooden fences beside it and the faces of blocks that are whole toward it. settle()
does that over the template's blocks, as if nothing were round it.

Behind a thin block with no whole block behind it, a stair or slab further back is drawn (gen.py's SHAPED_BEHIND): the bowsprit's
lower stair, behind its fence post, was missing and the bowsprit floated.

Then the openings right through it (OPENINGS: the stern window, and upside down the hull's ports) show the cabin's dim inside, as
a window is never hollow: a room: token.

    python3 tools/village-pieces/shipwreck.py <java data> [template] [lowest y] [name]

The beached scene's: rightsideup_full 4 WRECK; the ocean scene's: upsidedown_full 0 OCEAN_WRECK.
"""
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
import pieces  # noqa: E402
from make import emit  # noqa: E402

STEP = {"north": (0, -1), "south": (0, 1), "east": (1, 0), "west": (-1, 0)}
CCW = {"north": "west", "west": "south", "south": "east", "east": "north"}
CW = {v: k for k, v in CCW.items()}
OPP = {"north": "south", "south": "north", "east": "west", "west": "east"}
WHOLE = ("_planks", "_log", "_wood")


def stair_shape(bl, pos, p):
    """Java's StairBlock.getStairsShape."""
    x, y, z = pos
    f, half = p["facing"], p.get("half", "bottom")
    at = lambda d: bl.get((x + STEP[d][0], y, z + STEP[d][1]))  # noqa: E731
    stair = lambda b: b and b[0].endswith("_stairs") and b[1].get("half", "bottom") == half  # noqa: E731
    # A neighbour on that side that's a stair facing the same way and of the same half stops the corner.
    can = lambda d: not (at(d) and at(d)[0].endswith("_stairs") and at(d)[1]["facing"] == f and at(d)[1].get("half", "bottom") == half)  # noqa: E731
    behind = at(f)
    if stair(behind):
        d = behind[1]["facing"]
        if (d in ("north", "south")) != (f in ("north", "south")) and can(OPP[d]):
            return "outer_left" if d == CCW[f] else "outer_right"
    front = at(OPP[f])
    if stair(front):
        d = front[1]["facing"]
        if (d in ("north", "south")) != (f in ("north", "south")) and can(d):
            return "inner_left" if d == CCW[f] else "inner_right"
    return "straight"


def whole_toward(b, d):
    """Is block b's face toward direction d (seen from the fence) whole, so a fence joins it?"""
    n, p = b
    if n.endswith(WHOLE) or (n.endswith("_slab") and p.get("type") == "double"):
        return True
    if n.endswith("_stairs"):
        f, shape = p["facing"], p.get("shape", "straight")
        face = OPP[d]  # the stair's face that looks at the fence
        return (face == f and not shape.startswith("outer")) or (shape == "inner_left" and face == CCW[f]) or (shape == "inner_right" and face == CW[f])
    return False


def settle(bl):
    out = dict(bl)
    for pos, (n, p) in bl.items():
        if n.endswith("_stairs"):
            out[pos] = (n, {**p, "shape": stair_shape(bl, pos, p)})
    for (x, y, z), (n, p) in bl.items():
        if n.endswith("_fence"):
            joins = {}
            for d, (dx, dz) in STEP.items():
                b = out.get((x + dx, y, z + dz))
                joins[d] = "true" if b and (b[0].endswith("_fence") or whole_toward(b, d)) else "false"
            out[(x, y, z)] = (n, {**p, **joins})
    return out


# The openings right through each shape as the scenes show it, [row, column] of the generated rows: drawn as the cabin's dim inside.
# rightsideup_full from y 4 (the beached scene's): its stern window. upsidedown_full whole (the ocean scene's): the same window, and the
# three ports along its hull.
OPENINGS = {("rightsideup_full", 4): [(2, 5)], ("upsidedown_full", 0): [(6, 5), (3, 9), (3, 12)]}
# Where the hull is broken open and its far side shows 6 or 7 blocks back (upside down, by the notch in its keel): drawn as if 3 back, lit
# nearly as the near side, so it reads as a shallow dent; the port beside it is left open to the water, as it is. Shaded by their depth
# the far blocks were a dark patch, and drawn as one dim opening a big random shade, which the user saw; of four ways shown, the user
# chose this.
SHALLOW = {("upsidedown_full", 0): [(2, 14), (2, 15), (3, 14)]}


def wreck(data, template="rightsideup_full", low=4):
    load = pieces.load
    gen.load = lambda path: (lambda size_bl: (size_bl[0], settle(size_bl[1])))(load(path))
    gen.SKIP.add("structure_block")
    gen.SHAPED_BEHIND = True
    d = gen.pieces({"wreck": [f"shipwreck/{template}.nbt", "E", None, low]}, pathlib.Path(data) / "data/minecraft/structure")
    w = d["pieces"]["wreck"]
    room = gen.LETTERS[len(d["legend"])]
    d["legend"][room] = "room:oak_planks"
    put = lambda key, r, c, v: w[key].__setitem__(r, w[key][r][:c] + v + w[key][r][c + 1:])  # noqa: E731
    for r, c in OPENINGS.get((template, low), []):
        assert w["rows"][r][c] == ".", (r, c)
        put("rows", r, c, room)
        put("depth", r, c, "0")
    for r, c in SHALLOW.get((template, low), []):
        assert int(w["depth"][r][c]) >= 5, (r, c)
        put("depth", r, c, "3")
    return d


if __name__ == "__main__":
    # python3 shipwreck.py <java data> [template] [lowest y] [name: WRECK, or OCEAN_WRECK...]
    a = sys.argv
    d = wreck(a[1], a[2] if len(a) > 2 else "rightsideup_full", int(a[3]) if len(a) > 3 else 4)
    name = a[4] if len(a) > 4 else "WRECK"
    print(emit(d, name).replace(f"const {name}_PIECES = {{\n  wreck: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
          .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))
