"""Bring the page up to date with a new Minecraft Java, Bedrock or Actions & Stuff version, without reviewing the whole project.

Every source is pinned in tools/update/sources.json, which also maps each upstream path to what it feeds: the generators (re-run and
diffed), the structure figures (tools/structure-pieces.py modes, re-run and diffed, pasted by hand), the scene generators (re-run and
put in src/backdrop.js), the hand-written facts (listed for a person to look at), the pack's importers, and the wiki pages.

    python3 tools/update/update.py status                      what's pinned, and the newest versions upstream
    python3 tools/update/update.py fetch java <version>        misode/mcmeta's <version>-data (+ lang, banner art, item components)
    python3 tools/update/update.py fetch bedrock <tag>         Mojang/bedrock-samples at a release tag (the folders the page reads)
    python3 tools/update/update.py fetch pack [<unpacked pack>] [--skins <dir>]
                                                               a pack, laid out as ../textures (no folder: snapshot ../textures)
    python3 tools/update/update.py diff <java|bedrock|pack> <new>          the files, normalized, against the pinned version
    python3 tools/update/update.py report <java|bedrock|pack> <new>        what the changes touch, by tab: tools/update/out/<run>/report.md
    python3 tools/update/update.py regen <java|bedrock|pack> <new> [--all] [--apply] [--figures]
        re-runs what the changes feed, once on the pinned version and once on the new, in copies of the repo, and compares them.
        --apply brings the difference into the repo: generated files by a three-way merge (so hand edits made after a generator ran
        stay), scene tables replaced. --figures also re-runs the structure figures the changes touch (minutes to an hour each:
        the village's is the slowest) and shows them; they're pasted by hand.
    python3 tools/update/update.py check [<java|bedrock|pack> <new>] [--quick]
        builds the page, sweeps every tab in a headless Chrome (tools/update/check.mjs), and recaptures the backgrounds whose
        templates changed, compared with tools/backdrops/out.
    python3 tools/update/update.py pin <java|bedrock|pack> <new> [--install]   the new version becomes the pinned one (--install:
                                                               the pack is copied over ../textures, skins kept)
    python3 tools/update/update.py wiki [--pin]                which wiki pages changed since their pinned revision (one request)
    python3 tools/update/update.py lint                        globs that match nothing, and whether the pinned sources still give
                                                               the page's generated files and scenes exactly

Downloads go to ~/Personal/upstream/<java|bedrock|pack>/<version> (UPSTREAM overrides it), beside ../textures; each run's report,
changes and copies to tools/update/out/<source>-<old>-to-<new>/ (gitignored). Why files and not the changelog, and the worked example
of 26.3 to 26.4-pre-1: CLAUDE.md, "Updating to a new version".
"""
import difflib
import hashlib
import importlib.util
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile
import io
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
HERE = ROOT / "tools" / "update"
UP = pathlib.Path(os.environ.get("UPSTREAM", ROOT.parent / "upstream"))
TEXTURES = ROOT.parent / "textures"
OUT = HERE / "out"
SOURCES = HERE / "sources.json"
AGENT = {"User-Agent": "survival-toolkit-updater"}
# Generated files: a hand-written fact is never looked for in them.
GENERATED = {"src/trade-tables.js", "src/structure-loot.js", "src/dimension-spawns.js", "src/mob-models.js", "src/player-models.js", "src/table-book.js"}
BEDROCK_FOLDERS = ["behavior_pack/loot_tables", "behavior_pack/trading", "behavior_pack/spawn_rules", "behavior_pack/biomes",
                   "behavior_pack/recipes", "behavior_pack/entities", "resource_pack/textures/entity/banner",
                   "resource_pack/textures/entity/shield_patterns", "resource_pack/textures/trims", "resource_pack/models",
                   "resource_pack/texts"]
# What a copy of the repo leaves out.
COPY_SKIP = [".git", "tools/backdrops/out", "tools/update/out", "__pycache__", ".DS_Store"]


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_sp = None


def sp():
    """tools/structure-pieces.py, for its NBT reader (loaded once, only when a template is compared)."""
    global _sp
    if _sp is None:
        _sp = load("structure_pieces", ROOT / "tools" / "structure-pieces.py")
    return _sp


_lenient = None


def lenient(path):
    """JSON with comments and trailing commas (bedrock-samples has both): tools/structure-loot.py's reader."""
    global _lenient
    if _lenient is None:
        _lenient = load("structure_loot", ROOT / "tools" / "structure-loot.py").lenient
    return _lenient(path)


def sources():
    return json.loads(SOURCES.read_text())


def say(*a):
    print(*a, flush=True)


# ---------- Where each version lives ----------

def vdir(source, ver):
    """The folder a version of a source is in. The pinned pack may still only be ../textures (before its first snapshot)."""
    d = UP / source / ver
    if source == "pack" and not d.exists() and pack_version(TEXTURES) == ver:
        return TEXTURES
    return d


def pack_version(folder):
    m = pathlib.Path(folder) / "full-pack" / "manifest.json"
    return json.loads(m.read_text())["header"]["version"] if m.exists() else None


def need(source, ver):
    d = vdir(source, ver)
    if not d.exists():
        sys.exit(f"{source} {ver} isn't fetched: python3 tools/update/update.py fetch {source} {ver}")
    return d


def args_for(java, bedrock):
    """The {java}, {bedrock} and {lang} a command line is given."""
    return {"java": str(java), "bedrock": str(bedrock), "lang": str(pathlib.Path(java) / "assets" / "minecraft" / "lang" / "en_us.json")}


# ---------- fetch ----------

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=120) as r:
        return r.read()


def fetch_java(ver):
    dest = UP / "java" / ver
    if (dest / "data").exists():
        say(f"java {ver}: already in {dest}")
        return
    dest.mkdir(parents=True, exist_ok=True)
    say(f"java {ver}: {ver}-data ...")
    with tarfile.open(fileobj=io.BytesIO(get(f"https://codeload.github.com/misode/mcmeta/tar.gz/refs/tags/{ver}-data")), mode="r:gz") as t:
        for m in t.getmembers():
            parts = m.name.split("/", 1)
            if len(parts) < 2 or not parts[1] or ".." in m.name or m.issym() or m.islnk():
                continue
            m.name = parts[1]
            t.extract(m, dest)
    say(f"java {ver}: lang, item components, banner and shield patterns ...")
    raw = f"https://raw.githubusercontent.com/misode/mcmeta/{ver}"
    lang = dest / "assets/minecraft/lang/en_us.json"
    lang.parent.mkdir(parents=True, exist_ok=True)
    lang.write_bytes(get(f"{raw}-assets/assets/minecraft/lang/en_us.json"))
    (dest / "summary").mkdir(exist_ok=True)
    (dest / "summary/item_components.json").write_bytes(get(f"{raw}-summary/item_components/data.json"))
    for folder in ("banner", "shield"):
        listing = json.loads(get(f"https://api.github.com/repos/misode/mcmeta/contents/assets/minecraft/textures/entity/{folder}?ref={ver}-assets"))
        out = dest / "assets/minecraft/textures/entity" / folder
        out.mkdir(parents=True, exist_ok=True)
        for f in listing:
            if f["name"].endswith(".png"):
                (out / f["name"]).write_bytes(get(f["download_url"]))
    say(f"java {ver}: {dest}")


def fetch_bedrock(tag):
    dest = UP / "bedrock" / tag
    if (dest / "behavior_pack").exists():
        say(f"bedrock {tag}: already in {dest}")
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    run = lambda *a: subprocess.run(a, check=True)
    run("git", "clone", "--quiet", "--depth", "1", "--branch", tag, "--filter=blob:none", "--sparse",
        "https://github.com/Mojang/bedrock-samples.git", str(dest))
    run("git", "-C", str(dest), "sparse-checkout", "set", *BEDROCK_FOLDERS)
    say(f"bedrock {tag}: {dest}")


def fetch_pack(folder=None, skins=None):
    """A pack laid out as ../textures: full-pack is the unpacked pack, blocks, items and entity its Full Experience subpack's
    textures (that's what ../textures' are), skins the pack's skins (not in the resource pack: from --skins, else ../textures')."""
    if folder is None:
        ver = pack_version(TEXTURES)
        dest = UP / "pack" / ver
        if dest.exists():
            say(f"pack {ver}: already in {dest}")
            return
        say(f"pack {ver}: a copy of {TEXTURES} ...")
        shutil.copytree(TEXTURES, dest, ignore=shutil.ignore_patterns(".DS_Store"))
        say(f"pack {ver}: {dest}")
        return
    folder = pathlib.Path(folder)
    full = folder / "full-pack" if (folder / "full-pack" / "manifest.json").exists() else folder
    ver = json.loads((full / "manifest.json").read_text())["header"]["version"]
    dest = UP / "pack" / ver
    if dest.exists():
        say(f"pack {ver}: already in {dest}")
        return
    shutil.copytree(full, dest / "full-pack", ignore=shutil.ignore_patterns(".DS_Store"))
    for d in ("blocks", "items", "entity"):
        shutil.copytree(full / "subpacks" / "SP2" / "textures" / d, dest / d)
    shutil.copytree(pathlib.Path(skins) if skins else TEXTURES / "skins", dest / "skins", ignore=shutil.ignore_patterns(".DS_Store"))
    say(f"pack {ver}: {dest}")


# ---------- status ----------

def status():
    pins = sources()["pins"]
    say(f"Pinned: java {pins['java']}, bedrock {pins['bedrock']}, pack {pins['pack']}, wiki {len(pins['wiki'])} pages")
    try:
        tags = [t["name"] for t in json.loads(get("https://api.github.com/repos/misode/mcmeta/tags?per_page=40"))]
        vers = []
        for t in tags:
            if t.endswith("-data") and not t.endswith("-data-json"):
                v = t[:-5]
                if v not in vers:
                    vers.append(v)
        say(f"misode/mcmeta, newest: {', '.join(vers[:6])}")
        rel = json.loads(get("https://api.github.com/repos/Mojang/bedrock-samples/releases?per_page=20"))
        stable = [r["tag_name"] for r in rel if not r["prerelease"]]
        pre = [r["tag_name"] for r in rel if r["prerelease"]]
        say(f"bedrock-samples, newest release: {stable[0] if stable else '(none in the last 20)'}; preview: {pre[0] if pre else '-'}")
    except Exception as e:  # offline, or GitHub's rate limit
        say(f"(couldn't ask GitHub: {e})")
    v = pack_version(TEXTURES)
    lang = TEXTURES / "full-pack" / "texts" / "en_US.lang"
    logs = sorted({m for m in re.findall(r"orevilleANSChangelog\.(\d+\.\d+)", lang.read_text())}, key=lambda s: tuple(map(int, s.split(".")))) if lang.exists() else []
    say(f"../textures: pack {v}, its changelog's newest entry {logs[-1] if logs else '-'}")
    for s in ("java", "bedrock", "pack"):
        have = sorted(p.name for p in (UP / s).iterdir()) if (UP / s).exists() else []
        say(f"fetched {s}: {', '.join(have) or '-'}")


# ---------- listing and normalizing ----------

def listing(source, root):
    """Every file of a version, by the path sources.json names it with."""
    root = pathlib.Path(root)
    out = {}
    if source == "java":
        for base, pre in ((root / "data" / "minecraft", ""), (root / "assets", "assets/"), (root / "summary", "summary/")):
            if base.exists():
                for p in base.rglob("*"):
                    if p.is_file():
                        out[pre + p.relative_to(base).as_posix()] = p
    else:
        for p in root.rglob("*"):
            rel = p.relative_to(root).as_posix()
            if p.is_file() and not rel.startswith(".git/") and p.name != ".DS_Store":
                out[rel] = p
    return out


_globs = {}


def glob_re(g):
    if g not in _globs:
        s = re.escape(g).replace(r"\*\*/", "(?:.*/)?").replace(r"\*\*", ".*").replace(r"\*", "[^/]*").replace(r"\?", "[^/]")
        _globs[g] = re.compile(s + "$")
    return _globs[g]


def matches(path, globs):
    return any(glob_re(g).match(path) for g in globs)


def digest(p):
    return hashlib.md5(p.read_bytes()).hexdigest()


def strings(x, out):
    if isinstance(x, str):
        out.add(x)
    elif isinstance(x, dict):
        for k, v in x.items():
            out.add(k) if isinstance(k, str) else None
            strings(v, out)
    elif isinstance(x, (list, tuple)):
        for v in x:
            strings(v, out)
    return out


def pretty(x):
    return json.dumps(x, sort_keys=True, indent=1, default=str, ensure_ascii=False).splitlines()


def lang_map(p):
    out = {}
    for line in p.read_text(encoding="utf-8-sig", errors="replace").splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            out[k.strip()] = v.split("\t#")[0].rstrip()
    return out


def pixels(p):
    from PIL import Image
    with Image.open(p) as im:
        im = im.convert("RGBA")
        return im.size, im.tobytes()


def compare(path, a, b):
    """Two versions of a file -> (None, ...) if they only differ in ways that don't matter, else ("changed", detail lines,
    strings that went). Noise: JSON formatting, a template's DataVersion, a picture's encoding."""
    ext = pathlib.Path(path).suffix.lower()
    try:
        if path.endswith("lang/en_us.json"):
            x, y = json.loads(a.read_text()), json.loads(b.read_text())
            if x == y:
                return None, "format", []
            add, gone = sorted(set(y) - set(x)), sorted(set(x) - set(y))
            changed = [k for k in set(x) & set(y) if x[k] != y[k]]
            d = [f"{len(add)} names added, {len(changed)} reworded, {len(gone)} removed"]
            d += [f"+ {k}: {y[k]}" for k in add if NAME_KEY.match(k)][:40]
            return "changed", d, gone
        if ext == ".json" or path.endswith(".mcmeta"):
            x, y = lenient(a), lenient(b)
            if x == y:
                return None, "format", []
            d = list(difflib.unified_diff(pretty(x), pretty(y), lineterm="", n=1))[2:]
            return "changed", d, sorted(strings(x, set()) - strings(y, set()))
        if ext == ".nbt":
            x, y = dict(sp().nbt(a)), dict(sp().nbt(b))
            x.pop("DataVersion", None), y.pop("DataVersion", None)
            if x == y:
                return None, "DataVersion", []
            pa = {json.dumps(s, sort_keys=True, default=str) for s in x.get("palette", [])}
            pb = {json.dumps(s, sort_keys=True, default=str) for s in y.get("palette", [])}
            d = [f"size {x.get('size')} -> {y.get('size')}"] if x.get("size") != y.get("size") else []
            d += [f"+ {s}" for s in sorted(pb - pa)][:12] + [f"- {s}" for s in sorted(pa - pb)][:12]
            bx, by = x.get("blocks", []), y.get("blocks", [])
            nb = [(i, u, v) for i, (u, v) in enumerate(zip(bx, by)) if u.get("nbt") != v.get("nbt")]
            for i, u, v in nb[:6]:
                d.append(f"block nbt {u.get('nbt')} -> {v.get('nbt')}")
            if len(bx) != len(by):
                d.append(f"blocks {len(bx)} -> {len(by)}")
            elif not d:
                d.append(f"{sum(u != v for u, v in zip(bx, by))} blocks changed")
            if x.get("entities") != y.get("entities"):
                d.append("entities changed")
            return "changed", d, sorted(strings(x, set()) - strings(y, set()))
        if ext in (".png", ".tga"):
            if pixels(a) == pixels(b):
                return None, "encoding", []
            (sa, _), (sb, _) = pixels(a), pixels(b)
            return "changed", [f"pixels changed ({sa[0]}x{sa[1]} -> {sb[0]}x{sb[1]})"], []
        if ext == ".lang":
            x, y = lang_map(a), lang_map(b)
            if x == y:
                return None, "format", []
            d = [f"+ {k}={y[k]}" for k in sorted(set(y) - set(x))] + [f"- {k}" for k in sorted(set(x) - set(y))] + \
                [f"~ {k}: {x[k]} -> {y[k]}" for k in sorted(set(x) & set(y)) if x[k] != y[k]]
            return "changed", d, []
    except Exception as e:
        return "changed", [f"(couldn't compare: {e})"], []
    return "changed", ["bytes differ"], []


NAME_KEY = re.compile(r"^(item|block|entity|biome|effect|enchantment|structure)\.minecraft\.[a-z0-9_]+$")


def run_dir(source, old, new):
    return OUT / f"{source}-{old}-to-{new}"


def diff(source, new):
    old = sources()["pins"][source]
    a, b = listing(source, need(source, old)), listing(source, need(source, new))
    changes, noise = [], {}
    for p in sorted(set(a) | set(b)):
        if p not in b:
            changes.append({"status": "removed", "path": p})
        elif p not in a:
            entry = {"status": "added", "path": p}
            if p.endswith(".json") and b[p].stat().st_size < 3000:
                try:
                    entry["detail"] = pretty(lenient(b[p]))[:30]
                except Exception:
                    pass
            changes.append(entry)
        elif a[p].stat().st_size != b[p].stat().st_size or digest(a[p]) != digest(b[p]):
            kind, detail, gone = compare(p, a[p], b[p])
            if kind is None:
                noise[detail] = noise.get(detail, 0) + 1
            else:
                changes.append({"status": "changed", "path": p, "detail": detail[:60], "gone": gone[:200]})
    d = run_dir(source, old, new)
    d.mkdir(parents=True, exist_ok=True)
    (d / "changes.json").write_text(json.dumps({"source": source, "old": old, "new": new, "noise": noise, "changes": changes}, indent=1))
    count = lambda s: sum(c["status"] == s for c in changes)
    say(f"{source} {old} -> {new}: {count('changed')} changed, {count('added')} added, {count('removed')} removed; "
        f"left out as noise: {', '.join(f'{n} ({k})' for k, n in noise.items()) or 'none'}")
    say(f"written: {d / 'changes.json'}")
    return d


def changes_of(source, new):
    old = sources()["pins"][source]
    f = run_dir(source, old, new) / "changes.json"
    if not f.exists():
        diff(source, new)
    return json.loads(f.read_text())


# ---------- report ----------

def page_texts():
    files = [p for p in sorted((ROOT / "src").glob("*.js")) if f"src/{p.name}" not in GENERATED] + [ROOT / "CLAUDE.md"]
    return {p.relative_to(ROOT).as_posix(): p.read_text().splitlines() for p in files}


def corpus(source, ver):
    """All the text of a version (its JSON, lang and mcfunction files), to tell a string that left one file from one that left the game."""
    parts = []
    for p in listing(source, vdir(source, ver)).values():
        if p.suffix in (".json", ".lang", ".mcmeta", ".txt"):
            parts.append(p.read_text(errors="replace"))
    return "\n".join(parts)


def mentions(gone, texts):
    """Where the page or CLAUDE.md names something that went from a file (a jigsaw's misspelt name, a loot entry, a key): only
    rare, specific strings (8 or more letters, found in at most 3 lines), so a common block name doesn't match everything."""
    hits = []
    for s in gone:
        t = s.split(":", 1)[1] if s.startswith("minecraft:") else s
        if len(t) < 8 or not re.search(r"[a-z]", t) or re.fullmatch(r"[\d.\-e]+", t):
            continue
        found = [(f, i + 1, line.strip()) for f, lines in texts.items() for i, line in enumerate(lines) if t in line]
        if 0 < len(found) <= 5:
            hits += [(t, *x) for x in found]
    return hits


def consumers(source):
    s = sources()
    out = []
    for group in ("generators", "figures", "scenes", "facts"):
        for c in s[group]:
            globs = c.get("paths", {}).get(source, [])
            if globs:
                out.append((group, c, globs))
    if source == "pack":
        out += [("pack", c, c["paths"]) for c in s["pack"]]
    return out


def art_files():
    """import_textures.py's FILES and FRAMES: art name -> its file in the pack (as sources.json names pack paths, without the extension)."""
    argv, sys.argv = sys.argv, ["import_textures.py"]
    try:
        it = load("import_textures", ROOT / "import_textures.py")
    finally:
        sys.argv = argv
    out = dict(it.FILES)
    out.update({f"frames/{k}": v[0] for k, v in it.FRAMES.items()})
    return out


def report(source, new):
    ch = changes_of(source, new)
    old = ch["old"]
    real = ch["changes"]
    texts = page_texts()
    by_tab, hit_paths = {}, set()
    lines = [f"# {source} {old} → {new}", ""]
    count = lambda s: sum(c["status"] == s for c in real)
    lines += [f"{count('changed')} files changed, {count('added')} added, {count('removed')} removed. Left out as noise: " +
              (", ".join(f"{n} ({k})" for k, n in ch["noise"].items()) or "none") + ".", ""]
    sections = {"generators": [], "figures": [], "scenes": [], "facts": [], "pack": []}
    for group, c, globs in consumers(source):
        hit = [x for x in real if matches(x["path"], globs)]
        if not hit:
            continue
        hit_paths |= {x["path"] for x in hit}
        sections[group].append((c, hit))
        for t in c.get("tabs", []):
            by_tab.setdefault(t, set()).add(c["id"])

    def files(hit, n=8, detail=0):
        out = []
        for x in hit[:n]:
            out.append(f"  - `{x['status']}` {x['path']}")
            for d in (x.get("detail") or [])[:detail]:
                out.append(f"      {d}")
        if len(hit) > n:
            out.append(f"  - … and {len(hit) - n} more")
        return out

    lines += ["## Tabs touched", ""] + [f"- **{t}**: {', '.join(sorted(ids))}" for t, ids in sorted(by_tab.items())] + [""]
    if sections["generators"]:
        lines += ["## Automatic: generators to re-run (`regen`)", ""]
        for c, hit in sections["generators"]:
            lines += [f"- **{c['id']}** → {', '.join(c['writes'])} (`{c['run']}`)"] + files(hit, 6, 6)
        lines.append("")
    if sections["scenes"]:
        lines += ["## Backgrounds whose templates changed", ""]
        for c, hit in sections["scenes"]:
            how = f"`regen` re-runs `{c['run']}`" if c.get("run") else f"by hand: {c.get('note', '')}"
            lines += [f"- **{c['id']}**: {how}; then recapture and show the user (CLAUDE.md, The loop)"] + files(hit, 6, 4)
        lines.append("")
    if sections["figures"]:
        lines += ["## Structure figures to re-run (`regen` shows old and new; paste by hand)", ""]
        for c, hit in sections["figures"]:
            lines += [f"- **{c['id']}** → {c['into']}"] + files(hit, 5, 4)
        lines.append("")
    hits = []
    everything = corpus(source, new) if source != "pack" else ""
    for x in real:
        left = [g for g in x.get("gone", []) if (g.split(":", 1)[1] if g.startswith("minecraft:") else g) not in everything]
        for h in mentions(left, texts):
            hits.append((x["path"], *h))
    if sections["facts"] or hits:
        lines += ["## Needs a look: hand-written facts", ""]
        if hits:
            lines += ["Text on the page or in CLAUDE.md that names something these files no longer have:", ""]
            for path, s, f, n, line in hits:
                lines.append(f"- `{s}` (gone from {path}): [{f}:{n}]({'../../../../' + f}:{n}) — {line[:160]}")
            lines.append("")
        for c, hit in sections["facts"]:
            lines += [f"- **{c['id']}** ({', '.join(c['tabs'])}): {c['at']}" + (f". {c['what']}" if c.get("what") else "")] + files(hit, 6, 10)
        lines.append("")
    if sections["pack"]:
        lines += ["## The pack's parts that changed", ""]
        for c, hit in sections["pack"]:
            lines += [f"- **{c['id']}** ({', '.join(c['tabs'])}): {c['at']}" + (f". {c['how']}" if c.get("how") else "")] + files(hit, 6, 6)
        lines.append("")
    if source == "pack":
        lines += pack_section(old, new, real)
    unmatched = [x for x in real if x["path"] not in hit_paths]
    if unmatched:
        lines += ["## New in the game, not on the page (nothing maps these)", ""]
        groups = {}
        for x in unmatched:
            parts = x["path"].split("/")[:-1]
            key = "/".join(parts[:2 if source != "pack" else 3]) or "(top)"
            groups.setdefault(key, []).append(x)
        for k, xs in sorted(groups.items(), key=lambda kv: -len(kv[1])):
            st = {s: sum(x["status"] == s for x in xs) for s in ("added", "changed", "removed")}
            names = ", ".join(pathlib.Path(x["path"]).stem for x in xs[:8]) + (" …" if len(xs) > 8 else "")
            lines.append(f"- **{k}**: " + ", ".join(f"{n} {s}" for s, n in st.items() if n) + f" — {names}")
        lines.append("")
    lang = next((x for x in real if x["path"].endswith("lang/en_us.json")), None)
    if lang and len(lang.get("detail", [])) > 1:
        lines += ["## New names in the game (from the language file)", ""] + [f"- {d[2:]}" for d in lang["detail"][1:]] + [""]
    if source in ("java", "bedrock"):
        code = sources()["code"]
        lines += ["## Read against the release notes (code, not in any file)", "", code["about"], ""] + [f"- **{t}**: {w}" for t, w in code["items"]] + [""]
    lines += ["## Next", "", f"1. `python3 tools/update/update.py regen {source} {new}` (add `--apply` once the diffs look right)",
              "2. The facts above, one at a time with the user", f"3. `python3 tools/update/update.py check {source} {new}`",
              f"4. `python3 tools/update/update.py pin {source} {new}`" + (" --install" if source == "pack" else "") + ", and CLAUDE.md's version lines", ""]
    d = run_dir(source, old, new)
    (d / "report.md").write_text("\n".join(lines))
    say("\n".join(lines))
    say(f"written: {d / 'report.md'}")


def pack_section(old, new, real):
    lines = []
    changed = {x["path"]: x for x in real}
    stems = {}
    for p in changed:
        stems.setdefault(re.sub(r"\.(png|tga|jpg)$", "", p), p)
    art = [(k, v) for k, v in art_files().items() if v in stems]
    if art:
        lines += ["## Textures the page copies that changed (`import_textures.py` FILES)", ""]
        lines += [f"- `art/{k}.png` ← {stems[v]} ({changed[stems[v]]['status']})" for k, v in art] + [""]
    lang_new = vdir("pack", new) / "full-pack" / "texts" / "en_US.lang"
    if lang_new.exists():
        old_lang = vdir("pack", old) / "full-pack" / "texts" / "en_US.lang"
        before = lang_map(old_lang) if old_lang.exists() else {}
        log = [(k, v) for k, v in lang_map(lang_new).items() if "orevilleANSChangelog" in k and k not in before]
        if log:
            lines += ["## The pack's own changelog, new entries (hints only: check what the importers say)", ""]
            lines += [f"- {re.sub(r'§.', '', v)}" for k, v in log[:80]] + [""]
    lines += [f"The pack's model and texture names are scrambled and can change between versions, so a file list says little: "
              f"`regen pack {new}` runs every importer on both packs and compares what they write.", ""]
    return lines


# ---------- regen ----------

def copy_repo(dest):
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(ROOT, dest, ignore=lambda d, names: [n for n in names if n in COPY_SKIP or
                                                          (pathlib.Path(d) / n).relative_to(ROOT).as_posix() in COPY_SKIP])


def sh(cmd, cwd, log=None):
    r = subprocess.run(cmd, cwd=cwd, shell=True, capture_output=True, text=True)
    if log:
        log.write_text(r.stdout + ("\n--- stderr ---\n" + r.stderr if r.stderr else ""))
    return r


def both(sides, f):
    """f on the pinned side and the new one at once (each in its own copy of the repo)."""
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(2) as ex:
        futures = {side: ex.submit(f, v) for side, v in sides.items()}
        return {side: fu.result() for side, fu in futures.items()}


def const_blocks(text):
    return dict((n, b) for b, n in re.findall(r"^(const (\w+) = .*?;)\n(?=const |\Z|\n)", text, re.S | re.M))


def merge(repo_file, base_file, new_file):
    """Three-way: the repo's file, what the generator gave on the pinned version, what it gives on the new one."""
    r = subprocess.run(["git", "merge-file", "-p", str(repo_file), str(base_file), str(new_file)], capture_output=True, text=True)
    return r.stdout, r.returncode


IMPORT_FIRST = ["import_textures.py", "import_pots.py", "import_additions.py"]
IMPORT_SKIP = {"import_port.py", "import_models.py", "import_banner_patterns.py"}


def importers():
    rest = sorted(p.name for p in ROOT.glob("import_*.py") if p.name not in IMPORT_SKIP and p.name not in IMPORT_FIRST)
    return IMPORT_FIRST + rest


def import_cmd(name, pack):
    if name in ("import_textures.py", "import_pots.py"):
        return f"python3 {name} {pack}"
    return f"python3 {name} {pack}/full-pack {pack} --write"


def outputs(folder):
    """What generators and importers write: src/ and art/."""
    out = {}
    for base in ("src", "art"):
        for p in (folder / base).rglob("*"):
            if p.is_file() and p.name != ".DS_Store":
                out[p.relative_to(folder).as_posix()] = p
    return out


def data_lines(text):
    """A generated data file (const X = <JSON>;) as one line per value, "X.a.b = v", so a diff shows what changed, not one long line."""
    out = []

    def walk(path, v):
        if isinstance(v, dict):
            for k, x in v.items():
                walk(f"{path}.{k}", x)
        elif isinstance(v, list) and any(isinstance(x, (dict, list)) for x in v):
            for i, x in enumerate(v):
                walk(f"{path}[{i}]", x)
        else:
            out.append(f"{path} = {json.dumps(v, ensure_ascii=False)}")
    for m in re.finditer(r"^const (\w+) = ", text, re.M):
        i, depth, quote = m.end(), 0, False
        for j in range(i, len(text)):
            ch = text[j]
            if quote:
                quote = not (ch == '"' and text[j - 1] != "\\")
            elif ch == '"':
                quote = True
            elif ch in "{[":
                depth += 1
            elif ch in "}]":
                depth -= 1
                if depth == 0:
                    break
        body = re.sub(r"(?m)^(\s*)([A-Za-z_]\w*):", r'\1"\2":', text[i:j + 1])  # the multi-line tables' bare keys (java:, bedrock:)
        try:
            walk(m.group(1), json.loads(body))
        except ValueError:
            out.append(f"{m.group(1)} = {body[:200]}")
    return out or text.splitlines()


def regen(source, new, all_=False, apply=False, figures=False):
    s = sources()
    pins = s["pins"]
    old = pins[source]
    ch = changes_of(source, new)
    real = [x for x in ch["changes"]]
    d = run_dir(source, old, new)
    sides = {}
    for side, ver in (("old", old), ("new", new)):
        java = need("java", ver if source == "java" else pins["java"])
        bed = need("bedrock", ver if source == "bedrock" else pins["bedrock"])
        pack = need("pack", ver if source == "pack" else pins["pack"])
        sides[side] = {"args": args_for(java, bed), "pack": pack, "dir": d / side}
    for side in sides.values():
        say(f"copying the repo to {side['dir']} ...")
        copy_repo(side["dir"])
    touched = lambda globs: all_ or any(matches(x["path"], globs) for x in real)
    summary = []

    if source == "pack":
        from concurrent.futures import ThreadPoolExecutor

        def side_run(side):
            v = sides[side]
            logs = v["dir"] / "_logs"
            logs.mkdir(exist_ok=True)
            for name in importers():
                r = sh(import_cmd(name, v["pack"]), v["dir"], logs / f"{name}.txt")
                if r.returncode:
                    summary.append(f"- {name} failed on the {side} pack (see {logs / name}.txt)")
                if side == "new":
                    say(f"  {name}")
        say(f"running {len(importers())} importers on each pack (about 7 minutes) ...")
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(side_run, sides))
        say("built both; comparing src/ and art/ ...")
    else:
        for c in s["generators"]:
            if not c.get("paths", {}).get(source) or not touched(c["paths"][source]):
                continue
            for side, r in both(sides, lambda v: sh(c["run"].format(**v["args"]), v["dir"], v["dir"] / f"_{c['id']}.log")).items():
                if r.returncode:
                    last = (r.stderr.strip().splitlines() or ["?"])[-1]
                    summary.append(f"- **{c['id']}** failed on the {side} version: {last} (log: {sides[side]['dir'] / ('_' + c['id'] + '.log')})")
            say(f"  generator {c['id']}")

    # Whole files the generators and importers write.
    o, n = outputs(sides["old"]["dir"]), outputs(sides["new"]["dir"])
    def same(x, y):
        if x.read_bytes() == y.read_bytes():
            return True
        return x.suffix == ".png" and pixels(x) == pixels(y)
    moved = sorted(p for p in set(o) | set(n) if p not in o or p not in n or not same(o[p], n[p]))
    lines = [f"# regen {source} {old} → {new}", ""]
    if moved:
        lines += ["## Files the new version changes", ""]
        for p in moved:
            repo = ROOT / p
            if p not in n:
                lines.append(f"- {p}: no longer written")
                continue
            if p not in o:
                lines.append(f"- {p}: new")
                if apply:
                    repo.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(n[p], repo)
                continue
            text = p.endswith((".js", ".json", ".css", ".html"))
            drift = repo.exists() and not same(repo, o[p])
            if text:
                a, b = (data_lines(o[p].read_text()), data_lines(n[p].read_text())) if p in GENERATED else \
                    (o[p].read_text().splitlines(), n[p].read_text().splitlines())
                diffl = list(difflib.unified_diff(a, b, lineterm="", n=0))
                lines.append(f"- {p}: {sum(l.startswith('+') for l in diffl[2:])} values in, {sum(l.startswith('-') for l in diffl[2:])} out (diffs/{p.replace('/', '_')}.diff)" +
                             (" (the repo's copy was edited after it was generated: three-way merge)" if drift else ""))
                (d / "diffs").mkdir(exist_ok=True)
                (d / "diffs" / (p.replace("/", "_") + ".diff")).write_text("\n".join(diffl))
                if apply:
                    if drift:
                        merged, conflicts = merge(repo, o[p], n[p])
                        repo.write_text(merged)
                        if conflicts:
                            lines.append(f"  - **{conflicts} conflicts** left marked in {p}")
                    else:
                        shutil.copyfile(n[p], repo)
            else:
                lines.append(f"- {p}: changed" + (" (but the repo's differs from what the pinned version gives: not copied)" if drift else ""))
                if apply and not drift:
                    shutil.copyfile(n[p], repo)
        lines.append("")

    if source == "java" or all_:
        # Scenes: their tables in src/backdrop.js.
        page = (ROOT / "src" / "backdrop.js").read_text()
        sc = []
        for c in s["scenes"]:
            if not c.get("run") or c.get("code") and not all_:
                continue
            if not touched(c["paths"].get("java", [])) and not c.get("code"):
                continue
            got = {side: const_blocks(r.stdout) for side, r in both(sides, lambda v: sh(c["run"].format(**v["args"]), v["dir"])).items()}
            for name, block in got["new"].items():
                was = got["old"].get(name)
                if block == was:
                    continue
                if not was or was not in page:
                    sc.append(f"- {c['id']} {name}: changed, but the page's table isn't what the pinned version gives: regenerate by hand")
                    continue
                sc.append(f"- {c['id']} {name}: changed" + (" (put in src/backdrop.js)" if apply else ""))
                if apply:
                    page = page.replace(was, block)
        if apply:
            (ROOT / "src" / "backdrop.js").write_text(page)
        if sc:
            lines += ["## Backgrounds (recapture these: `check`)", ""] + sc + [""]
        for c in s["scenes"]:
            if not c.get("run") and touched(c["paths"].get("java", [])):
                lines.append(f"- {c['id']}: its templates changed; {c.get('note', 'by hand')}")
        lines.append("")
    if source != "pack" and not figures:
        lines += ["Structure figures weren't re-run (they take minutes to an hour each): `--figures` runs those the changes touch.", ""]
    if source != "pack" and figures:
        # Figures: shown, not applied.
        fig = []
        for c in s["figures"]:
            globs = c["paths"].get(source, [])
            if not c.get("run") or not globs or not touched(globs):
                continue
            outs = {side: r.stdout.splitlines() for side, r in both(sides, lambda v: sh(c["run"].format(**v["args"]), v["dir"])).items()}
            dl = list(difflib.unified_diff(outs["old"], outs["new"], "pinned", "new", lineterm="", n=0))
            (d / "figures").mkdir(exist_ok=True)
            (d / "figures" / f"{c['id']}.diff").write_text("\n".join(dl))
            fig.append(f"- {c['id']}: " + (f"{len(dl) - 2} lines differ → {c['into']} (figures/{c['id']}.diff)" if dl else "the same"))
            say(f"  figures {c['id']}")
        if fig:
            lines += ["## Structure figures (paste the changed ones by hand)", ""] + fig + [""]
    if summary:
        lines[2:2] = ["## Problems (fix these first: a generator that fails on the new version wrote nothing there)", ""] + summary + [""]
    if not apply:
        lines += ["Nothing was written to the repo. `--apply` brings these in; then `python3 build.py` and `check`.", ""]
    else:
        sh("python3 build.py", ROOT)
        lines += ["Applied, and the page rebuilt. Next: `check`.", ""]
    (d / "regen.md").write_text("\n".join(lines))
    say("\n".join(lines))
    say(f"written: {d / 'regen.md'}")


# ---------- check ----------

def check(source=None, new=None, quick=False):
    say("building the page ...")
    r = sh("python3 build.py", ROOT)
    if r.returncode:
        sys.exit(r.stderr)
    d = run_dir(source, sources()["pins"][source], new) if source else OUT / "check"
    d.mkdir(parents=True, exist_ok=True)
    say("sweeping every tab in a headless Chrome ...")
    r = subprocess.run(["node", str(HERE / "check.mjs"), str(d / "check.json")] + (["--quick"] if quick else []), cwd=ROOT, text=True)
    if source:
        scenes = set()
        ch = changes_of(source, new)
        for c in sources()["scenes"]:
            if any(matches(x["path"], c["paths"].get(source, [])) for x in ch["changes"]):
                scenes.add(c["id"])
        if scenes:
            shots = d / "backdrops"
            say(f"recapturing {', '.join(sorted(scenes))} ...")
            sh(f"node tools/backdrops/capture.mjs {shots} {','.join(sorted(scenes))}", ROOT)
            for p in sorted(shots.glob("*.png")):
                old = ROOT / "tools" / "backdrops" / "out" / p.name
                same = old.exists() and pixels(old) == pixels(p)
                say(f"  {p.name}: {'the same' if same else 'changed: show the user (and copy it into tools/backdrops/out, then rebuild the gallery)'}")
    sys.exit(r.returncode)


# ---------- pin ----------

def pin(source, new, install=False):
    s = json.loads(SOURCES.read_text())
    need(source, new)
    old = s["pins"][source]
    s["pins"][source] = new
    SOURCES.write_text(json.dumps(s, indent=2, ensure_ascii=False) + "\n")
    say(f"{source}: {old} -> {new} in {SOURCES.relative_to(ROOT)}")
    if source == "pack" and install:
        src = vdir("pack", new)
        for d in ("blocks", "items", "entity", "full-pack"):
            if (TEXTURES / d).exists():
                shutil.rmtree(TEXTURES / d)
            shutil.copytree(src / d, TEXTURES / d)
        say(f"pack {new} copied over {TEXTURES} (skins kept)")
    say("Now update the version lines in CLAUDE.md (and any generator header that names the version).")


# ---------- wiki ----------

def wiki(do_pin=False):
    s = json.loads(SOURCES.read_text())
    pages = [w["page"] for w in s["wiki"]]
    got = {}
    for i in range(0, len(pages), 50):
        q = urllib.parse.urlencode({"action": "query", "prop": "revisions", "rvprop": "ids|timestamp", "format": "json",
                                    "formatversion": "2", "redirects": "1", "titles": "|".join(pages[i:i + 50])})
        data = json.loads(get(f"https://minecraft.wiki/api.php?{q}"))
        names = {r["to"]: r["from"] for r in data["query"].get("redirects", [])}
        names.update({n["to"]: n["from"] for n in data["query"].get("normalized", [])})
        for p in data["query"]["pages"]:
            if "revisions" in p:
                title = names.get(p["title"], p["title"])
                got[title] = (p["revisions"][0]["revid"], p["revisions"][0]["timestamp"])
    pinned = s["pins"]["wiki"]
    changed = [(t, pinned[t], got[t]) for t in pages if t in got and t in pinned and pinned[t] != got[t][0]]
    missing = [t for t in pages if t not in got]
    for t, was, (now, when) in changed:
        tabs = next(w["tabs"] for w in s["wiki"] if w["page"] == t)
        say(f"- {t} ({', '.join(tabs)}): changed {when[:10]}: https://minecraft.wiki/?diff={now}&oldid={was}")
    if not changed:
        say("No pinned wiki page changed." if pinned else "No pages pinned yet: `wiki --pin` records today's revisions.")
    for t in missing:
        say(f"- {t}: not found on the wiki")
    if do_pin:
        s["pins"]["wiki"] = {t: got[t][0] for t in pages if t in got}
        SOURCES.write_text(json.dumps(s, indent=2, ensure_ascii=False) + "\n")
        say(f"pinned {len(got)} pages")


# ---------- lint ----------

def lint():
    s = sources()
    pins = s["pins"]
    bad = 0
    files = {src: set(listing(src, vdir(src, pins[src]))) for src in ("java", "bedrock", "pack") if vdir(src, pins[src]).exists()}
    for group in ("generators", "figures", "scenes", "facts", "pack"):
        for c in s[group]:
            paths = c.get("paths", {})
            paths = {"pack": paths} if isinstance(paths, list) else paths
            for src, globs in paths.items():
                if src not in files:
                    continue
                for g in globs:
                    if not any(glob_re(g).match(p) for p in files[src]):
                        say(f"- {group} {c['id']}: {src} {g} matches nothing in {pins[src]}")
                        bad += 1
    say(f"{bad} globs match nothing." if bad else "Every glob matches something.")
    if "java" not in files or "bedrock" not in files:
        return say("(fetch the pinned java and bedrock to check the generators)")
    args = args_for(vdir("java", pins["java"]), vdir("bedrock", pins["bedrock"]))
    tmp = OUT / "lint"
    copy_repo(tmp)
    for c in s["generators"]:
        if not c.get("paths"):
            continue
        sh(c["run"].format(**args), tmp)
        for w in c["writes"]:
            same = (tmp / w).read_bytes() == (ROOT / w).read_bytes()
            say(f"- {c['id']}: {w} {'is what the pinned version gives' if same else 'DIFFERS from what the pinned version gives (edited by hand since?)'}")
    page = (ROOT / "src" / "backdrop.js").read_text()
    for c in s["scenes"]:
        if not c.get("run"):
            continue
        got = const_blocks(sh(c["run"].format(**args), tmp).stdout)
        ok = got and all(v in page for v in got.values())
        say(f"- scene {c['id']}: {', '.join(got) or '(no output)'} {'match the page' if ok else 'DIFFER from the page'}")


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        return say(__doc__)
    cmd, rest = argv[0], argv[1:]
    flags = {a for a in rest if a.startswith("--")}
    pos = [a for a in rest if not a.startswith("--")]
    opt = lambda f: rest[rest.index(f) + 1] if f in rest else None
    if cmd == "status":
        status()
    elif cmd == "fetch":
        {"java": lambda: fetch_java(pos[1]), "bedrock": lambda: fetch_bedrock(pos[1]),
         "pack": lambda: fetch_pack(pos[1] if len(pos) > 1 and pos[1] != opt("--skins") else None, opt("--skins"))}[pos[0]]()
    elif cmd == "diff":
        diff(pos[0], pos[1])
    elif cmd == "report":
        report(pos[0], pos[1])
    elif cmd == "regen":
        regen(pos[0], pos[1], "--all" in flags, "--apply" in flags, "--figures" in flags)
    elif cmd == "check":
        check(*(pos[:2] or [None, None]), quick="--quick" in flags)
    elif cmd == "pin":
        pin(pos[0], pos[1], "--install" in flags)
    elif cmd == "wiki":
        wiki("--pin" in flags)
    elif cmd == "lint":
        lint()
    else:
        say(__doc__)


if __name__ == "__main__":
    import urllib.parse
    main(sys.argv[1:])
