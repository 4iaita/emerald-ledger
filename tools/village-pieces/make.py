"""A village kind's pieces for src/backdrop.js, generated from Java's own templates: prints its <KIND>_BLOCKS and <KIND>_PIECES, to
paste over the ones there.

    python3 tools/village-pieces/make.py <java data> <kind>

<java data> is misode/mcmeta's `26.3-data` tag unpacked (see tools/structure-loot.py's header); the templates are its
data/minecraft/structure/village/<kind>/. <kind>.json beside this file names the pieces: {name: [template under structure/village/,
the side you look from (N, S, E, W), the columns kept ([c0, c1] or null for all), the lowest y kept (1 if not given: the ground layer
left out; 2 for a meeting point whose ground is y 1; 0 for a lamp post or decoration standing on the ground)]}. <kind>_fix.py, if
there is one, changes the result by hand (fix(d)) before it's printed, so a regenerate keeps those changes.

Pick a piece's side with view.py first. Only the taiga's spec was kept: the desert's and savanna's were made before this folder, with
an older gen.py (nothing behind any plant), so regenerating them would differ.
"""
import importlib.util
import json
import pathlib
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from gen import pieces  # noqa: E402


def emit(d, name):
    q = lambda rows: "[" + ", ".join(json.dumps(r) for r in rows) + "]"  # noqa: E731
    out = [f"const {name}_BLOCKS = {{ " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in d["legend"].items()) + " };", f"const {name}_PIECES = {{"]
    for k, p in d["pieces"].items():
        out.append(f"  {k}: {{ rows: {q(p['rows'])},\n    depth: {q(p['depth'])},\n    behind: {q(p['behind'])},\n    behindDepth: {q(p['behindDepth'])} }},")
    return "\n".join(out + ["};"])


# What the one-piece scenes (the structures' generators: shipwreck.py, ruined_portal.py, ...) share.

def emit_one(d, name, key):
    """A scene of one piece, d["pieces"][key]: <NAME>_BLOCKS and <NAME>_PIECE (the piece itself, not a table of pieces)."""
    return (emit(d, name).replace(f"const {name}_PIECES = {{\n  {key}: ", f"const {name}_PIECE = ").replace(" },\n};", " };")
            .replace("\n    depth:", "\n  depth:").replace("\n    behind:", "\n  behind:").replace("\n    behindDepth:", "\n  behindDepth:"))


def from_blocks(size, blocks):
    """Makes gen.pieces read these blocks ({(x, y, z): (name, properties)}, a template's size) for any template it's given."""
    import gen
    gen.load = lambda path: (size, blocks)  # noqa: E731


def letter(legend, tok):
    """The legend's letter for a token, given one if it hasn't one yet."""
    import gen
    have = next((k for k, v in legend.items() if v == tok), None)
    if have is None:
        have = gen.LETTERS[len(legend)]
        legend[have] = tok
    return have


def reshade(piece, f):
    """Each depth digit of a piece (its depth and behindDepth) put through f; "." (nothing there) stays."""
    for k in ("depth", "behindDepth"):
        piece[k] = ["".join(ch if ch == "." else f(ch) for ch in row) for row in piece[k]]


def squeeze(piece, step, lift=0):
    """Depths drawn `step` blocks a shade (and `lift` blocks further back), 6 at most."""
    reshade(piece, lambda ch: str(min(6, (int(ch) + lift + step - 1) // step)))


def preview(d, key, color, path, scale=16):
    """A PNG of a piece, a pixel a block (scaled up), each block's color(token's parts) darkened by its depth: for looking at it."""
    from PIL import Image
    p = d["pieces"][key]
    im = Image.new("RGB", (len(p["rows"][0]), len(p["rows"])), (127, 176, 238))
    for r, (row, drow) in enumerate(zip(p["rows"], p["depth"])):
        for c, (ch, dd) in enumerate(zip(row, drow)):
            if ch != ".":
                im.putpixel((c, r), tuple(int(v * (1 - 0.08 * int(dd))) for v in color(d["legend"][ch].split(":"))))
    im.resize((im.width * scale, im.height * scale), Image.NEAREST).save(path)


if __name__ == "__main__":
    data, kind = pathlib.Path(sys.argv[1]), sys.argv[2]
    d = pieces(json.loads((here / f"{kind}.json").read_text()), data / "data/minecraft/structure/village")
    fixer = here / f"{kind}_fix.py"
    if fixer.exists():
        spec = importlib.util.spec_from_file_location(f"{kind}_fix", fixer)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        mod.fix(d)
    print(emit(d, kind.upper()))
