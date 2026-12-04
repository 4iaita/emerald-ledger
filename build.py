"""Combine src/ into a single self-contained index.html and draw the site icons."""
import base64
import pathlib
import struct
import zlib

root = pathlib.Path(__file__).parent
read = lambda n: (root / "src" / n).read_text()

head = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Survival Toolkit</title>
<meta name="description" content="Equipment guide, anvil enchanting planner, enchanting table odds, potion guide with brewing plans, banner designer with loom plans, firework designer with crafting plans, decorated pot designer with where to find every sherd, beacon planner with its pyramid, powers and beam color, trade guide for every mob that trades, mobs and name tag secrets, and armor stand props for Minecraft, Java and Bedrock.">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&family=Karla:wght@400;500;600;700;800&display=swap">
<style>
body { margin: 0; }
[hidden] { display: none !important; }
"""


CSS = ["tokens.css", "components.css", "style.css", "gear.css", "anvil.css", "table.css", "potion.css", "banner.css", "firework.css", "pot.css", "beacon.css",
       "trade.css", "mob.css", "structure.css", "prop.css"]


def build_page():
    body = read("body.html")
    for part in ("gear.html", "anvil.html", "enchanting.html", "potion.html", "banner.html", "firework.html", "pot.html", "beacon.html", "trade.html", "mob.html", "structure.html", "prop.html"):
        body = body.replace(f"<!-- {part} -->\n", read(part))
    scripts = ["brew-data.js", "potion-data.js", "art.js", "icons.js", "icons2.js", "icons3.js", "icons4.js", "icons5.js", "gear-data.js", "table-data.js", "table-book.js",
               "villager.js", "backdrop-motion.js", "backdrop.js", "trade-tables.js", "trade-data.js", "mob-models.js", "player-models.js", "particles.js", "mobs.js", "player.js", "mob-data.js", "mob-info.js", "tag-data.js", "tag-data-more.js", "prop-data.js", "prop-data-more.js",
               "dropdown.js", "ui.js", "tabs.js", "trade-rows.js", "mob-ui.js", "trade-ui.js", "item-stage.js", "potion-ui.js", "prop-ui.js", "anvil-ui.js", "anvil-tab.js", "table-ui.js", "table-tab.js", "banner-data.js", "banner-art.js", "gear-ui.js", "banner-ui.js", "firework-data.js", "firework-show.js", "firework-ui.js", "pot-data.js", "pot-ui.js", "beacon-data.js", "beacon-ui.js", "structure-loot.js", "dimension-spawns.js", "structure-data.js", "structure-ui.js"]
    out = (head + "".join(read(f) for f in CSS) + "</style>\n</head>\n<body>\n" + body +
           '\n<script id="solver">\n' + read("solver.js") + "</script>\n<script>\n" +
           art_script() + "\n" + effects_script() + "\n" + frames_script() + "\n" + skins_script() + "\n" + mob_skins_script() + "\n" + banners_script() + "\n" + pots_script() + "\n" + "\n".join(read(f) for f in scripts) +
           "</script>\n</body>\n</html>\n")
    (root / "index.html").write_text(out)
    print(f"index.html: {len(out)} bytes")


# ---------- Texture pack art ----------
# Every 16x16 PNG in art/ is embedded as base64 RGBA so the page stays one self-contained file.

def read_png(path):
    """Decode a non-interlaced PNG to the RGBA bytes of its top-left 16x16 frame. A wider texture is a bigger picture of
    the same block, so it's sampled down to 16x16 (a tall one of width 16 is frames of animation, one under the next)."""
    data = path.read_bytes()
    pos, idat, plte, trns = 8, b"", None, None
    while pos < len(data):
        n = struct.unpack(">I", data[pos:pos + 4])[0]
        tag, body = data[pos + 4:pos + 8], data[pos + 8:pos + 8 + n]
        pos += 12 + n
        if tag == b"IHDR":
            w, h, depth, ctype, _, _, interlace = struct.unpack(">IIBBBBB", body)
        elif tag == b"PLTE":
            plte = [tuple(body[i:i + 3]) for i in range(0, len(body), 3)]
        elif tag == b"tRNS":
            trns = body
        elif tag == b"IDAT":
            idat += body
    assert interlace == 0, f"{path.name}: interlaced PNGs are not supported"
    channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ctype]
    bpp, stride = max(1, channels * depth // 8), (w * channels * depth + 7) // 8
    raw, rows, prev, i = zlib.decompress(idat), [], bytearray(stride), 0
    for _ in range(h):
        f, line = raw[i], bytearray(raw[i + 1:i + 1 + stride])
        i += 1 + stride
        for x in range(stride):
            a, b = (line[x - bpp] if x >= bpp else 0), prev[x]
            c = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append(line)
        prev = line

    def sample(line, x):
        if depth == 8:
            return tuple(line[x * channels:(x + 1) * channels])
        if depth == 16:
            return tuple(line[(x * channels + k) * 2] for k in range(channels))
        bit = x * depth
        return ((line[bit // 8] >> (8 - depth - bit % 8)) & ((1 << depth) - 1),)

    out = bytearray()
    step = max(1, w // 16)
    for y in range(16):
        for x in range(16):
            s = sample(rows[y * step], x * step)
            if ctype == 6: out += bytes(s)
            elif ctype == 4: out += bytes((s[0], s[0], s[0], s[1]))
            elif ctype == 3: out += bytes((*plte[s[0]], trns[s[0]] if trns and s[0] < len(trns) else 255))
            elif ctype == 2:
                clear = trns and depth == 8 and s == tuple(struct.unpack(">HHH", trns))
                out += bytes((*s, 0 if clear else 255))
            else:
                v = s[0] * 255 // ((1 << depth) - 1)
                out += bytes((v, v, v, 255))
    return bytes(out)


def art_script():
    files = sorted((root / "art").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"{base64.b64encode(read_png(f)).decode()}"' for f in files)
    return f"const ART = {{{entries}}};"


def skins_script():
    """Villager skins from art/villager/, kept as PNG data URLs; the page decodes them when it draws a villager."""
    files = sorted((root / "art" / "villager").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const SKINS = {{{entries}}};"


def frames_script():
    """Animated textures from art/frames/ (every frame, one under the next), kept as PNG data URLs like SKINS."""
    files = sorted((root / "art" / "frames").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const ART_FRAMES = {{{entries}}};"


def effects_script():
    """The effects' icons and swirls, and the fireworks' sparks and flash, from art/effects/, kept as PNG data URLs like SKINS."""
    files = sorted((root / "art" / "effects").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const EFFECT_ART = {{{entries}}};"


def banners_script():
    """The banner patterns and the pack's banners from art/banners/ (import_banner_patterns.py), kept as PNG data URLs like SKINS."""
    files = sorted((root / "art" / "banners").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const BANNER_ART = {{{entries}}};"


def pots_script():
    """The decorated pot's textures from art/pots/ (import_pots.py), kept as PNG data URLs like SKINS."""
    files = sorted((root / "art" / "pots").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const POT_ART = {{{entries}}};"


def mob_skins_script():
    """Mob textures from art/mobs/ (copied from the pack by import_models.py), kept as PNG data URLs like SKINS."""
    files = sorted((root / "art" / "mobs").glob("*.png"))
    entries = ",".join(f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"' for f in files)
    return f"const MOB_SKINS = {{{entries}}};"


# ---------- Icons ----------
# The favicon is the page's "ui:logo": the texture pack's chest as an isometric block,
# drawn with the same projection as cube() in src/icons2.js so both match.

def logo_pixels(size):
    face = lambda n: [tuple(b[i:i + 4]) for b in [read_png(root / "art" / f"chest_{n}.png")] for i in range(0, 1024, 4)]
    left, top, right = face("front"), face("top"), face("side")
    k = size / 16
    out = [[None] * size for _ in range(size)]
    for y in range(size):
        for x in range(size):
            px, py = (x + 0.5) / k, (y + 0.5) / k
            dx, dy = (px - 8) / 8, (py - 4) / 4
            if abs(dx) + abs(dy) <= 1:
                u, v, f, src = (dx + dy + 1) / 2, (dy - dx + 1) / 2, 1, top
            elif px < 8 and 4 + px / 2 <= py < 12 + px / 2:
                u, v, f, src = px / 8, (py - 4 - px / 2) / 8, 0.8, left
            elif px >= 8 and 12 - px / 2 <= py < 20 - px / 2:
                u, v, f, src = (px - 8) / 8, (py - 12 + px / 2) / 8, 0.62, right
            else:
                continue
            p = src[min(15, int(v * 16)) * 16 + min(15, int(u * 16))]
            if p[3] >= 64:
                out[y][x] = tuple(round(c * f) for c in p[:3])
    return out


def png(px, scale):
    h, w = len(px) * scale, len(px[0]) * scale
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w):
            p = px[y // scale][x // scale]
            raw += bytes((*p, 255)) if p else b"\0\0\0\0"
    chunk = lambda tag, data: struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) +
            chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b""))


def ico(images):
    """ICO file holding PNG images, one per size."""
    offset = 6 + 16 * len(images)
    entries, data = b"", b""
    for size, blob in images:
        entries += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(blob), offset + len(data))
        data += blob
    return struct.pack("<HHH", 0, 1, len(images)) + entries + data


def svg(px):
    n, rects = len(px), []
    for y, row in enumerate(px):
        x = 0
        while x < n:
            p = row[x]
            if not p:
                x += 1
                continue
            w = 1
            while x + w < n and row[x + w] == p:
                w += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{w}" height="1" fill="#{p[0]:02x}{p[1]:02x}{p[2]:02x}"/>')
            x += w
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">' + "".join(rects) + "</svg>\n"


def apple_icon(px):
    """180×180 home-screen icon: the 32px logo at 5× on the page's deepslate backdrop."""
    tiles = read_png(root / "art" / "deepslate_tiles.png")
    grid = [[tuple(round(c * 0.55) for c in tiles[((y // 2) % 16 * 16 + (x // 2) % 16) * 4:][:3]) for x in range(36)] for y in range(36)]
    for y, row in enumerate(px):
        for x, p in enumerate(row):
            if p:
                grid[y + 2][x + 2] = p
    return png(grid, 5)


def build_icons():
    small, px = logo_pixels(16), logo_pixels(32)
    (root / "favicon.ico").write_bytes(ico([(16, png(small, 1)), (32, png(px, 1)), (64, png(px, 2))]))
    (root / "icon.svg").write_text(svg(px))
    (root / "apple-touch-icon.png").write_bytes(apple_icon(px))
    print("icons: favicon.ico, icon.svg, apple-touch-icon.png")


# ---------- The design kit ----------
# tools/design/kit.html: every shared component and every token on the page's own CSS (docs/design-system.md), not shipped.

KIT_CSS = """
.kit { max-width: 1400px; margin: 0 auto; padding: 24px 16px 48px; }
.kit-top h1 { margin: 0; font: 600 var(--t-h1)/1.1 var(--font-pixel); }
.kit-top p, .kit-note { color: var(--c-chrome-mute); font-size: var(--t-small); margin: 4px 0 0; }
.kit-cols { display: grid; grid-template-columns: minmax(0, 260px) minmax(0, 1fr); gap: 20px; margin-top: 16px; align-items: start; }
.kit-wide { grid-column: 1 / -1; }
.kit-tokens { background: var(--c-chrome-solid); border: 2px solid var(--c-chrome-edge); padding: 16px; }
.kit-h { margin: 0 0 8px; font: 700 var(--t-label)/1.2 var(--font-body); letter-spacing: .08em; text-transform: uppercase; color: var(--c-chrome-mute); }
.kit-side { background: var(--c-chrome); border: 2px solid var(--c-chrome-edge); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.kit-side .brand-text, .kit-side h1 { position: static; }
.kit-side .seg-edition .mc-btn { flex: 1; } .kit-side .seg-edition .mc-btn .ico { display: block; }
.kit-side .nav-group { display: flex; flex-direction: column; gap: 2px; }
.kit-side .nav-link { padding: 4px 8px; background: none; }
.kit-side .nav-link.kit-hover { background: var(--c-chrome-hover); color: var(--c-light-ink); }
.kit-inline { display: inline-flex; width: 180px; vertical-align: middle; }
.kit-stage { height: 160px; }
.kit-play .picker-more.kit-show { display: flex; }
.kit-results { margin-top: 12px; padding: 4px; background: var(--c-inv); box-shadow: var(--shadow-float-panel); border: 3px solid var(--c-edge); }
.kit-cells { gap: 0; }
.mc-btn.kit-hover, .name-chip.kit-hover { border-color: var(--c-light-ink); }
.sub-tab.kit-hover { color: var(--c-card-ink); border-bottom-color: var(--c-card-line); }
.kit-focus { outline: 3px solid var(--c-focus); outline-offset: 2px; }
.sub-tab.kit-focus { outline-offset: -3px; }
.kit-gap { margin-top: 8px; }
.kit-steps { padding: 0; }
.kit-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
.kit-tip { position: static; display: block; max-width: 260px; }
.kit-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 6px; }
.kit-sw { display: flex; align-items: center; gap: 8px; font: 500 12px/1.3 var(--font-mono); color: var(--c-chrome-ink); min-width: 0; }
.kit-sw i { flex: none; width: 28px; height: 28px; border: 1px solid #000; background-image: linear-gradient(45deg, #555 25%, transparent 25%, transparent 75%, #555 75%), linear-gradient(45deg, #555 25%, transparent 25%, transparent 75%, #555 75%); background-size: 8px 8px; background-position: 0 0, 4px 4px; position: relative; }
.kit-sw i::after { content: ""; position: absolute; inset: 0; background: var(--v); }
.kit-sw span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kit-sub { margin: 16px 0 8px; font: 700 var(--t-label)/1.2 var(--font-body); letter-spacing: .08em; text-transform: uppercase; color: var(--c-chrome-mute); }
.kit-type { display: grid; gap: 6px; } .kit-type div { display: flex; gap: 16px; align-items: baseline; }
.kit-type code, .kit-space code { flex: none; width: 140px; font: 500 12px var(--font-mono); color: var(--c-chrome-mute); }
.kit-space { display: grid; gap: 4px; } .kit-space div { display: flex; align-items: center; gap: 16px; }
.kit-space b { display: block; height: 12px; background: var(--c-accent); }
.kit-bevels { display: flex; flex-wrap: wrap; gap: 12px; } .kit-bevels div { width: 120px; height: 56px; background: var(--c-inv); border: 2px solid #000; font: 500 11px var(--font-mono); color: var(--c-inv-ink); padding: 4px; }
@media (max-width: 1023px) { .kit-cols { grid-template-columns: minmax(0, 1fr); } }
"""


def kit_tokens():
    """The token tables: colors as swatches, the seven type sizes set in their font, the spacing scale as bars, the bevels."""
    import re
    text = re.sub(r"/\*.*?\*/", "", read("tokens.css"), flags=re.S)
    toks = re.findall(r"(--[a-z0-9-]+):\s*([^;]+);", text)
    colors = [n for n, v in toks if n.startswith("--c-")]
    out = ['<div class="kit-sub">Color</div><div class="kit-swatches">']
    out += [f'<div class="kit-sw"><i style="--v:var({n})"></i><span>{n[4:]}</span></div>' for n in colors]
    out.append('</div><div class="kit-sub">Type: seven sizes</div><div class="kit-type">')
    fonts = {"display": "600 var(--t-display)/1.05 var(--font-pixel)", "h1": "600 var(--t-h1)/1.1 var(--font-pixel)",
             "h2": "600 var(--t-h2)/1.2 var(--font-pixel)", "btn": "400 var(--t-btn)/1 var(--font-pixel)",
             "body": "400 var(--t-body)/1.5 var(--font-body)", "small": "500 var(--t-small)/1.45 var(--font-body)",
             "label": "700 var(--t-label)/1.2 var(--font-body); letter-spacing: .08em; text-transform: uppercase"}
    px = dict(toks)
    for k, f in fonts.items():
        out.append(f'<div><code>--t-{k} {px["--t-" + k]}</code><span style="font: {f}">Survival Toolkit 0123456789</span></div>')
    out.append('</div><div class="kit-sub">Spacing: the 4px scale, and nudges</div><div class="kit-space">')
    for n, v in toks:
        if re.fullmatch(r"--[sn]-\d+", n):
            out.append(f'<div><code>{n} {v}</code><b style="width: var({n})"></b></div>')
    out.append('</div><div class="kit-sub">Bevels and shadows</div><div class="kit-bevels">')
    for n, v in toks:
        if n.startswith("--bevel-"):
            out.append(f'<div style="box-shadow: var({n})">{n[2:]}</div>')
    out.append("</div>")
    return "\n".join(out)


def build_kit():
    import re
    body = (root / "tools" / "design" / "kit.src.html").read_text()
    art = lambda m: "data:image/png;base64," + base64.b64encode((root / "art" / f"{m.group(1)}.png").read_bytes()).decode()
    body = re.sub(r"\{\{art:([a-z0-9_]+)\}\}", art, body).replace("{{tokens}}", kit_tokens())
    page = (head.replace("<title>Survival Toolkit</title>", "<title>Design kit</title>")
            + "".join(read(f) for f in CSS) + KIT_CSS + "</style>\n</head>\n<body>\n" + body
            + '<script>/* the deepslate behind everything, as the page draws it */ document.body.style.backgroundImage = "url({})";</script>\n</body>\n</html>\n'.format(
                "data:image/png;base64," + base64.b64encode((root / "art" / "deepslate.png").read_bytes()).decode()))
    (root / "tools" / "design" / "kit.html").write_text(page)
    print(f"tools/design/kit.html: {len(page)} bytes")


if __name__ == "__main__":
    build_page()
    build_kit()
    build_icons()
