---
name: update-sources
description: Bring the Survival Toolkit up to date with a new Minecraft Java version (misode/mcmeta), Bedrock version (Mojang/bedrock-samples) or Actions & Stuff pack, by diffing the files against the pinned version and re-running what they feed. Use when the user says a new Minecraft or Actions & Stuff version is out, asks to update the page to one, or types /update-sources.
argument-hint: "[java <version> | bedrock <tag> | pack <unpacked pack folder> | wiki | status]"
---

# Updating the page to a new version

Everything runs through `python3 tools/update/update.py` (its header lists the steps). `tools/update/sources.json` pins each
source and maps every upstream path to what it feeds. CLAUDE.md's "Updating to a new version" explains why it works this way.
Follow CLAUDE.md as on any task: one question at a time with short options, nothing committed unless the user asks, and backgrounds
shown to the user before they're kept.

## 0. Which version

With no argument, run `status`: it shows the pinned versions and the newest upstream. Ask which one to update to. Prefer releases:
mcmeta's `<version>` without `-pre` or `-snapshot`, and bedrock-samples' tags without `-preview`, unless the user asks for a
pre-release. Do one source per run; Java first if both changed, then Bedrock.

For the pack, the user gives the folder of the new pack, unpacked. Its version is its `manifest.json` `header.version`.

## 1. Fetch, diff, report

```bash
python3 tools/update/update.py fetch java 26.4
python3 tools/update/update.py diff java 26.4
python3 tools/update/update.py report java 26.4
```

For the pack, use `fetch pack <folder>` (add `--skins <dir>` if the skins changed). Read
`tools/update/out/<source>-<old>-to-<new>/report.md` whole. Tell the user, in a few lines, which tabs it touches, what's new in
the game (the "New names" and "New in the game" sections), and the hand-written facts it flags. Don't paste the report.

## 2. Regenerate

```bash
python3 tools/update/update.py regen java 26.4
```

It takes seconds for Java or Bedrock and about 7 minutes for the pack (run that in the background). If `regen.md` starts with
Problems, a generator crashed on the new version (26.4-pre-1 broke `structure-loot.py` on a disc with no description line and
`dimension-spawns.py` on a biome Bedrock hasn't got, both since handled). Fix the generator so it handles the new data, check it still gives the pinned
version's output exactly (`lint`), and run regen again. Then `regen ... --figures` in the background re-runs the structure figures
the changes touch; the village's takes an hour. Then read `regen.md` and the diffs in `diffs/` and
`figures/`. Check that each generated change matches a change in the report: a loot table's new entry, a trade's new uses, a
biome's new spawn. If a diff makes no sense, stop and say so before applying.

Once the diffs look right, ask the user before applying. Then run `regen <source> <new> --apply`. It three-way-merges the
generated files (hand edits made after a generator ran stay), puts the changed scene tables into `src/backdrop.js`, and rebuilds
the page. Structure figures (`figures/<id>.diff`) are never applied: change those numbers in `src/structure-data.js` by hand,
saying which.

## 3. The facts that need a look

Take the report's "Needs a look" items one at a time:
- **Text that names something gone** (for example, `buidling_entrance` in a fact saying the snowy shepherd's house never
  generates): the fact is probably wrong now. Read the new file, tell the user what changed, and offer the fix.
- **Hand-written copies** (chest chances in `src/gear-data.js`, enchantments in `src/solver.js` and `src/table-data.js`, recipes,
  tags): compare them with the new files or the regenerated `src/structure-loot.js`. Change only what differs. After `ENCH`,
  `TABLE_ENCH` or `TABLE_SETS` change, run `node tools/table-book.js`.
- **New in the game** (a mob, biome, potion, item): ask whether to add it. Adding one follows the tab's own section in CLAUDE.md,
  and usually needs the pack's textures first. Freezing, for example, waits on the pack's bottle.
- **Code, not in any file**: ask the user whether the release notes mention any of the listed mechanics. If they do, the user
  decides whether to change the page.
- **The pack**: textures that changed in `art/`, and models whose importer output changed. Draw them large and compare with the
  page before keeping them (CLAUDE.md, "Armor Stands, section by section", step 7).

## 4. Check

```bash
python3 tools/update/update.py check java 26.4
```

This builds the page and clicks through every tab, edition and picker in a headless Chrome. It checks for console errors, "undefined",
"NaN" and "null", sideways scroll at 390, and icons that fall back to the book. It also recaptures the backgrounds whose templates
changed. Fix whatever it finds.

For a changed background, follow CLAUDE.md's loop: copy the new capture into `tools/backdrops/out`, rebuild the gallery, send it to
the user and wait for a yes.

## 5. Pin

```bash
python3 tools/update/update.py pin java 26.4
```

For the pack, add `--install`: it copies the pack over `../textures` and keeps the skins. Ask first, because it overwrites the folder.

Then:
- update the version named in CLAUDE.md's "checked against" lines and in the generators' headers (`26.3-data` → the new one);
- run `python3 tools/update/update.py lint`: every glob should match something, and the generators and scenes should reproduce the
  page;
- if the wiki was part of it, run `python3 tools/update/update.py wiki --pin`.

Say what changed on the page, tab by tab, and what's left open. Don't commit unless the user asks.

## The wiki

`python3 tools/update/update.py wiki` lists the wiki pages in `sources.json` that changed since their pinned revision, with diff
links, in one request (the wiki refuses many scripted reads). Read a changed page with the web-fetch agent only where it feeds a
fact (the page's tabs are listed beside it). After checking, run `wiki --pin`.
