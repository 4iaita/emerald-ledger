"""A ruined portal's scene piece for src/backdrop.js (RUINED_PORTAL_BLOCKS and RUINED_PORTAL_PIECE), seen side on, generated block by
block from one of Java's templates (structure/ruined_portal/<template>.nbt) with the processors tools/structure-pieces.py's port of
RuinedPortalPiece runs (the scenes': portal_8 E 1 0.2, and with --blackstone portal_8 E 1 0, the user's ask for a smaller
portal; gold blocks 30% gone, netherrack 7% and lava 20% to magma, stone bricks aged by the mossiness, obsidian 15%
crying: rp_age), seeded, so the picture is one the game could make:

    python3 tools/village-pieces/ruined_portal.py <java data> <template> <side N|S|E|W> [seed] [mossiness] [--blackstone] [--png out.png]

--blackstone is the nether kind's (RUINED_PORTAL_NETHER_BLOCKS and _PIECE): its setup has no moss (0) and replaces stone and its
bricks, stairs, slabs and walls with polished blackstone's (structure-pieces.py's RP_BLACKSTONE), after the rest, as the game does.

What it shows: the template from that side, its ground layer (y 0) left out as it lies in the ground (the stage's floor is netherrack),
each block shaded by how far back it is (DEPTH_STEP blocks a shade), and behind a slab, stair, wall or bars the whole block further back.
The portal's frame stands open: through it, what's behind (the hills). Its chest is left out (gen.py's SKIP), as the villages' are.
--png draws it flat, a pixel a block, to look at.
"""
import importlib.util
import pathlib
import random
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import gen  # noqa: E402
from make import emit  # noqa: E402
from pieces import load  # noqa: E402

_spec = importlib.util.spec_from_file_location("structure_pieces", here.parent / "structure-pieces.py")
sp = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sp)

DEPTH_STEP = 2


def world(data, template, seed, moss, blackstone=False):
    size, bl = load(str(pathlib.Path(data) / "data/minecraft/structure/ruined_portal" / f"{template}.nbt"))
    rng = random.Random(seed)
    out = {}
    for p, (n, props) in sorted(bl.items()):
        if n == "gold_block" and rng.random() < 0.3:
            continue
        if n == "lava":
            n = "magma_block" if rng.random() < 0.2 else n
        elif n == "netherrack" and rng.random() < 0.07:
            n = "magma_block"
        else:
            m = sp.rp_age(rng, n, moss)
            if m != n:
                # A stair or slab that the age processor makes of a full block, or a slab of a stair: keep its facing where it has one,
                # else a bottom slab, a straight stair facing as the block's neighbours don't matter here.
                if m.endswith("_stairs"):
                    props = {"facing": props.get("facing", "north"), "half": props.get("half", "bottom"), "shape": "straight"}
                elif m.endswith("_slab"):
                    props = {"type": props.get("type", "bottom") if props.get("type") else "bottom"}
                else:
                    props = {}
                n = m
        # The nether kind (--blackstone): BlackstoneReplaceProcessor, last, as the game runs it.
        if blackstone:
            n = sp.RP_BLACKSTONE.get(n, n)
        out[p] = (n, props)
    return size, out


def scene(data, template, side, seed=1, moss=0.2, blackstone=False):
    size, w = world(data, template, seed, moss, blackstone)
    gen.load = lambda path: (size, w)  # noqa: E731
    d = gen.pieces({"portal": ["", side, None, 1]}, pathlib.Path("."))
    p = d["pieces"]["portal"]
    step = lambda ch: ch if ch == "." else str(min(6, (int(ch) + DEPTH_STEP - 1) // DEPTH_STEP))  # noqa: E731
    p["depth"] = ["".join(step(ch) for ch in row) for row in p["depth"]]
    p["behindDepth"] = ["".join(step(ch) for ch in row) for row in p["behindDepth"]]
    return d


if __name__ == "__main__":
    png = sys.argv[sys.argv.index("--png") + 1] if "--png" in sys.argv else None
    args = [a for a in sys.argv[1:] if not a.startswith("--") and a != png]
    data, template, side = args[:3]
    seed = int(args[3]) if len(args) > 3 else 1
    moss = float(args[4]) if len(args) > 4 else 0.2
    blackstone = "--blackstone" in sys.argv
    d = scene(data, template, side, seed, moss, blackstone)
    p = d["pieces"]["portal"]
    if png:
        from PIL import Image
        colors = {"obsidian": (30, 20, 50), "crying_obsidian": (90, 30, 160), "netherrack": (120, 40, 40), "magma_block": (200, 90, 20),
                  "lava": (230, 120, 20), "gold_block": (240, 200, 40), "iron_bars": (150, 150, 150)}
        im = Image.new("RGB", (len(p["rows"][0]), len(p["rows"])), (127, 176, 238))
        for r, (row, drow) in enumerate(zip(p["rows"], p["depth"])):
            for c, (ch, dd) in enumerate(zip(row, drow)):
                if ch != ".":
                    t = d["legend"][ch].split(":")
                    col = colors.get(t[1], (130, 130, 130))
                    im.putpixel((c, r), tuple(int(v * (1 - 0.08 * int(dd))) for v in col))
        im.resize((im.width * 16, im.height * 16), Image.NEAREST).save(png)
    name = "RUINED_PORTAL_NETHER" if blackstone else "RUINED_PORTAL"
    print(f"// Generated by tools/village-pieces/ruined_portal.py {template} {side} {seed} {moss}{' --blackstone' if blackstone else ''}.")
    print(emit(d, name).replace(f"const {name}_PIECES = {{\n  portal: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
          .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))
