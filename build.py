"""Combine src/ into a single self-contained index.html and draw the site icons."""
import base64
import hashlib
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
<title>Emerald Ledger</title>
<meta name="description" content="A Minecraft companion for Java and Bedrock: gear, enchanting, potions, banners, fireworks, pots, beacons, trades, mobs and structures.">
<link rel="canonical" href="https://4iaita.github.io/emerald-ledger/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Emerald Ledger">
<meta property="og:title" content="Emerald Ledger">
<meta property="og:description" content="A Minecraft companion for Java and Bedrock: gear, enchanting, potions, banners, fireworks, pots, beacons, trades, mobs and structures.">
<meta property="og:url" content="https://4iaita.github.io/emerald-ledger/">
<meta property="og:image" content="https://4iaita.github.io/emerald-ledger/social.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Emerald Ledger book and quill and its name on deepslate, with a sword, a book, a potion, a banner, a beacon and an emerald">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="theme-color" content="#101114">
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
    scripts = ["load.js", "brew-data.js", "potion-data.js", "art.js", "icons.js", "icons2.js", "icons3.js", "icons4.js", "icons5.js", "gear-data.js", "table-data.js", "table-book.js",
               "villager.js", "backdrop-motion.js", "backdrop.js", "trade-tables.js", "trade-data.js", "mob-models.js", "player-models.js", "particles.js", "mobs.js", "player.js", "mob-data.js", "mob-info.js", "tag-data.js", "tag-data-more.js", "prop-data.js", "prop-data-more.js",
               "dropdown.js", "ui.js", "tabs.js", "trade-rows.js", "mob-ui.js", "trade-ui.js", "item-stage.js", "potion-ui.js", "prop-ui.js", "anvil-ui.js", "anvil-tab.js", "table-ui.js", "table-tab.js", "banner-data.js", "banner-art.js", "gear-ui.js", "banner-ui.js", "firework-data.js", "firework-show.js", "firework-ui.js", "pot-data.js", "pot-ui.js", "beacon-data.js", "beacon-ui.js", "structure-loot.js", "dimension-spawns.js", "structure-data.js", "structure-ui.js", "search.js", "share.js"]
    models_here, models_side = split_models()
    skins_here, skins_side = mob_skins_script()
    side = {"models": models_side, "skins": skins_side}
    (root / "data").mkdir(exist_ok=True)
    urls = []
    for name, text in side.items():
        text += f'\nsideLoaded("{name}");\n'
        (root / "data" / f"{name}.js").write_text(text)
        urls.append(f"data/{name}.js?v={hashlib.sha1(text.encode()).hexdigest()[:10]}")
        print(f"data/{name}.js: {len(text)} bytes")
    code = "\n".join(models_here if f == "mob-models.js" else read(f) for f in scripts)
    out = (head + "".join(read(f) for f in CSS) + "</style>\n</head>\n<body>\n" + body +
           '\n<script id="solver">\n' + read("solver.js") + "</script>\n<script>\n" +
           art_script() + "\n" + effects_script() + "\n" + frames_script() + "\n" + skins_script() + "\n" + skins_here + "\n" + banners_script() + "\n" + pots_script() + "\n" + code +
           "</script>\n" + "".join(f'<script async src="{u}"></script>\n' for u in urls) + "</body>\n</html>\n")
    (root / "index.html").write_text(out)
    print(f"index.html: {len(out)} bytes")
    return urls


# ---------- The side files (src/load.js) ----------
# What only a mob or a prop needs goes in data/models.js and data/skins.js, which come in after the page; the rest stays in it.

SIDE_TABLES = ("MOB_MODELS", "MOB_MOTIONS", "MOB_ACTS", "PROP_ACTS")


def split_models():
    """src/mob-models.js as two scripts: the page's (its header, SIDE_TABLES as empty objects, every other table as it is) and the side
    file's (SIDE_TABLES' contents, put into those objects)."""
    import re
    text = read("mob-models.js")
    starts = [m for m in re.finditer(r"^const (\w+) = ", text, re.M)]
    here, side = [text[:starts[0].start()], f"const {', '.join(t + ' = {}' for t in SIDE_TABLES)};\n"], ["// Written by build.py from src/mob-models.js (src/load.js).\n"]
    for m, nxt in zip(starts, starts[1:] + [None]):
        seg = text[m.start():nxt.start() if nxt else len(text)]
        if m.group(1) in SIDE_TABLES:
            body = seg[m.end() - m.start():].rstrip()
            assert body.endswith(";"), m.group(1)
            side.append(f"Object.assign({m.group(1)}, {body[:-1]});\n")
        else:
            here.append(seg)
    assert len(side) == len(SIDE_TABLES) + 1
    return "".join(here), "".join(side)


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
    """Mob textures from art/mobs/ (copied from the pack by import_models.py), kept as PNG data URLs like SKINS: the player's and the
    particles' in the page, the mobs' and props' in data/skins.js (src/load.js)."""
    files = sorted((root / "art" / "mobs").glob("*.png"))
    entry = lambda f: f'"{f.stem}":"data:image/png;base64,{base64.b64encode(f.read_bytes()).decode()}"'
    here = lambda f: f.stem.startswith(("player_", "particle_"))
    return (f"const MOB_SKINS = {{{','.join(entry(f) for f in files if here(f))}}};",
            "// Written by build.py from art/mobs/ (src/load.js).\n"
            f"Object.assign(MOB_SKINS, {{{','.join(entry(f) for f in files if not here(f))}}});")


# ---------- Icons ----------
# The favicon is the page's "ui:brand": the texture pack's book and quill, flat as the inventory draws it
# (step 6, 2026-12-10: it was the chest block, "ui:logo", which now only means a chest).

def logo_pixels(size):
    b = read_png(root / "art" / "writable_book.png")
    k = size // 16
    return [[tuple(b[i:i + 3]) if b[(i := ((y // k) * 16 + x // k) * 4) + 3] >= 64 else None for x in range(size)] for y in range(size)]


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


def home_icon(px, size, k):
    """A size×size app icon (the manifest's): the 32px logo at k× in the middle of the page's deepslate backdrop."""
    tiles = read_png(root / "art" / "deepslate_tiles.png")
    t, off = max(1, round(size / 18)), (size - 32 * k) // 2
    grid = [[tuple(round(c * 0.55) for c in tiles[((y // t) % 16 * 16 + (x // t) % 16) * 4:][:3]) for x in range(size)] for y in range(size)]
    for y, row in enumerate(px):
        for x, p in enumerate(row):
            if p:
                for yy in range(off + y * k, off + (y + 1) * k):
                    grid[yy][off + x * k:off + (x + 1) * k] = [p] * k
    return png(grid, 1)


# ---------- The link preview ----------
# social.png (og:image, 1200×630, item 10 of the review, 2026-12-12, the user's pick of three: the logo and name, over a Mobs tab
# screenshot and a strip of backgrounds): the logo, the name and a line, and six items, on the page's deepslate. Its letters are
# drawn here in the style of the page's pixel font (Pixelify Sans isn't on a whole-pixel grid, so it can't be read off as pixels),
# 7 rows to the cap, 5 to the x-height, 2 under; rows are top first, the descenders' last two.

SOCIAL_FONT = {
    "A": ".###.|#...#|#...#|#####|#...#|#...#|#...#", "B": "####.|#...#|#...#|####.|#...#|#...#|####.",
    "E": ".###.|#...#|#....|###..|#....|#...#|.###.", "J": "...#|...#|...#|...#|...#|#..#|.##.",
    "L": "#....|#....|#....|#....|#....|#....|.####", "M": "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    "a": ".....|.....|.###.|....#|.####|#...#|.####", "c": "....|....|.###|#...|#...|#...|.###",
    "d": "....#|....#|.####|#...#|#...#|#...#|.####", "e": ".....|.....|.###.|#...#|#####|#....|.####",
    "f": "..##|.#..|####|.#..|.#..|.#..|.#..", "g": ".....|.....|.####|#...#|#...#|#...#|.####|....#|.###.",
    "i": "#|.|#|#|#|#|#", "k": "#...|#...|#..#|#.#.|##..|#.#.|#..#", "l": "#|#|#|#|#|#|#",
    "m": ".......|.......|###.##.|#..#..#|#..#..#|#..#..#|#..#..#", "n": "....|....|###.|#..#|#..#|#..#|#..#",
    "o": ".....|.....|.###.|#...#|#...#|#...#|.###.", "p": "....|....|###.|#..#|#..#|#..#|###.|#...|#...",
    "r": "....|....|#.##|##..|#...|#...|#...", "t": "...|.#.|###|.#.|.#.|.#.|..#",
    "v": ".....|.....|#...#|#...#|#...#|.#.#.|..#..", " ": "..",
}
SOCIAL_INK, SOCIAL_MUTE, SOCIAL_GREEN = (0xdd, 0xdd, 0xdd), (0x8a, 0x8d, 0x93), (0x6c, 0xc6, 0x44)  # --c-chrome-ink, -mute, --c-accent
SOCIAL_ITEMS = ["diamond_sword", "enchanted_book", "drink_healing", "banner_red", "beacon", "emerald"]


def social_card(px):
    W, H = 1200, 630
    tiles = read_png(root / "art" / "deepslate_tiles.png")
    grid = [[tuple(round(c * 0.45 + 9) for c in tiles[((y // 4) % 16 * 16 + (x // 4) % 16) * 4:][:3]) for x in range(W)] for y in range(H)]

    def put(art, x0, y0, k):  # a picture's rows of (r, g, b) or None, at k×
        for y, row in enumerate(art):
            for x, p in enumerate(row):
                if p:
                    for yy in range(y0 + y * k, y0 + (y + 1) * k):
                        grid[yy][x0 + x * k:x0 + (x + 1) * k] = [p] * k

    def text(parts, x0, y0, k):  # parts: (words, color); returns its width
        x = x0
        for words, color in parts:
            for ch in words:
                rows = SOCIAL_FONT[ch].split("|")
                put([[color if c == "#" else None for c in r] for r in rows], x, y0, k)
                x += (len(rows[0]) + 1) * k
        return x - x0

    put(px, 90, (H - 32 * 9) // 2, 9)
    x, y = 90 + 32 * 9 + 60, 88
    text([("Emerald", SOCIAL_INK)], x, y, 12)
    text([("Ledger", SOCIAL_INK)], x, y + 120, 12)
    text([("A Minecraft companion", SOCIAL_MUTE)], x, y + 258, 5)
    text([("for ", SOCIAL_MUTE), ("Java", SOCIAL_GREEN), (" and ", SOCIAL_MUTE), ("Bedrock", SOCIAL_GREEN)], x, y + 318, 5)
    for i, k in enumerate(SOCIAL_ITEMS):
        b = read_png(root / "art" / f"{k}.png")
        put([[tuple(b[j:j + 3]) if b[(j := (r * 16 + c) * 4) + 3] >= 64 else None for c in range(16)] for r in range(16)], x + i * 82, y + 400, 4)
    return png(grid, 1)


def build_icons():
    small, px = logo_pixels(16), logo_pixels(32)
    (root / "favicon.ico").write_bytes(ico([(16, png(small, 1)), (32, png(px, 1)), (64, png(px, 2))]))
    (root / "icon.svg").write_text(svg(px))
    (root / "apple-touch-icon.png").write_bytes(apple_icon(px))
    (root / "icon-192.png").write_bytes(home_icon(px, 192, 5))
    (root / "icon-512.png").write_bytes(home_icon(px, 512, 13))
    (root / "social.png").write_bytes(social_card(px))
    print("icons: favicon.ico, icon.svg, apple-touch-icon.png, icon-192.png, icon-512.png, social.png")


# ---------- Offline (src/load.js) ----------
# The web manifest (so a phone can add the page to its home screen) and the service worker, which keeps this build's files
# for offline use. The worker names the build, so a new build is a new worker: the browser fetches it on a visit, it fetches the
# new files, and the next visit uses them.

MANIFEST = {
    "name": "Emerald Ledger", "short_name": "Emerald Ledger", "id": "./", "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#1d1d21", "theme_color": "#101114",
    "description": "A Minecraft companion for Java and Bedrock: equipment, the anvil and enchanting table, potions, banners, fireworks, pots, beacons, trades, mobs, structures and armor stand props.",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "icon.svg", "sizes": "any", "type": "image/svg+xml"}],
}

SW = """// Written by build.py (src/load.js): keeps this build's files for offline use. Don't edit; build again.
const BUILD = "%s";
const FILES = %s;
const FONTS = "%s";
const CACHE = "emerald-ledger-" + BUILD, FONT_CACHE = "emerald-ledger-fonts";
// Each file fresh from the server (not the browser's own cache, which may hold the last build's page), then the fonts, if it can.
self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  try {
    const fonts = await caches.open(FONT_CACHE), css = await fetch(FONTS);
    const urls = [...(await css.clone().text()).matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
    await fonts.put(FONTS, css);
    await Promise.all(urls.map(async u => { if (!(await fonts.match(u))) await fonts.put(u, await fetch(u)); }));
  } catch {}
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("emerald-ledger-") && k !== CACHE && k !== FONT_CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// This build's files from the cache, the page whatever its address (the folder, index.html, a #tab); the fonts from theirs once
// they've been fetched; anything else from the server as usual.
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url), home = new URL("./", self.registration.scope);
  if (req.method !== "GET") return;
  if (url.origin === location.origin) {
    const page = req.mode === "navigate" && (url.pathname === home.pathname || url.pathname === home.pathname + "index.html");
    e.respondWith(caches.open(CACHE).then(c => c.match(page ? home.href : req)).then(hit => hit || fetch(req)));
  } else if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONT_CACHE).then(async c => (await c.match(req)) || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    })));
  }
});
"""


def build_offline(side_urls):
    import json
    import re
    (root / "manifest.webmanifest").write_text(json.dumps(MANIFEST, indent=1) + "\n")
    files = ["./", *side_urls, "manifest.webmanifest", "favicon.ico", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png"]
    fonts = re.search(r'<link rel="stylesheet" href="(https://fonts[^"]+)"', head).group(1)
    stamp = hashlib.sha1()
    for f in ["index.html", "manifest.webmanifest", "icon.svg", "favicon.ico"]:
        stamp.update((root / f).read_bytes())
    (root / "sw.js").write_text(SW % (stamp.hexdigest()[:12], json.dumps(files), fonts))
    print("offline: manifest.webmanifest, sw.js")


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
.find-panel.kit-find { position: static; width: auto; margin-top: 12px; }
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
        out.append(f'<div><code>--t-{k} {px["--t-" + k]}</code><span style="font: {f}">Emerald Ledger 0123456789</span></div>')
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
    page = (head.replace("<title>Emerald Ledger</title>", "<title>Design kit</title>")
            + "".join(read(f) for f in CSS) + KIT_CSS + "</style>\n</head>\n<body>\n" + body
            + '<script>/* the deepslate behind everything, as the page draws it */ document.body.style.backgroundImage = "url({})";</script>\n</body>\n</html>\n'.format(
                "data:image/png;base64," + base64.b64encode((root / "art" / "deepslate.png").read_bytes()).decode()))
    (root / "tools" / "design" / "kit.html").write_text(page)
    print(f"tools/design/kit.html: {len(page)} bytes")


if __name__ == "__main__":
    urls = build_page()
    build_kit()
    build_icons()
    build_offline(urls)
