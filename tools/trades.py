"""Work out every trade of every mob that trades, in both editions, from the games' own files, and write src/trade-tables.js.

    python3 tools/trades.py <java data> <bedrock-samples> <en_us.json>

<java data> is misode/mcmeta's `26.3-data` tag unpacked (the folder holding data/minecraft); <bedrock-samples> a checkout of
Mojang/bedrock-samples with behavior_pack/trading and behavior_pack/loot_tables in it; <en_us.json> Java's English names
(misode/mcmeta's 26.3-assets). Fetch them as tools/structure-loot.py's header says, with
`git -C bedrock-samples sparse-checkout set behavior_pack/trading behavior_pack/loot_tables`.

What it reads:
  - Java: trade_set/<job>/level_N (how many trades a level offers, `amount`, from the villager_trade tag it names), each
    villager_trade (wants, additional_wants, gives, max_uses, xp, its given_item_modifier and merchant_predicate: the village
    kinds that offer it); trade_set/wandering_trader/*; loot_table/gameplay/piglin_bartering, cat_morning_gift and
    hero_of_the_village/*.
  - Bedrock: trading/economy_trades/*.json (the tables villager_v2 and the wandering trader use: tiers of groups, each group
    offering num_to_select of its trades, a choice of items one of which is picked, filters by is_mark_variant: the village
    kind); loot_tables/entities/piglin_barter and cat_gift. Bedrock has no Hero of the Village gift tables.

A villager's trades are worked out for each of the 7 village kinds, then those that are the same in every kind are kept once
(`kinds` lists the kinds a trade is only offered in). Java's trades that only differ by the color or wood they give (16 wool
trades, 10 logs) are one row, `of` listing the items and `each` saying each is a trade of its own; a Bedrock choice is one
row, `of` listing what it may turn out to be. Prices that depend on what's enchanted are ranges: enchanted gear costs its
price plus the levels it's enchanted with (5 to 19: Java's include_additional_cost_component, Bedrock's enchant_with_levels);
an enchanted book 2 + 3 a level + 0 to 4 + 10 a level emeralds, twice that for a treasure enchantment, at most 64 (Java's
enchant_randomly cost and Bedrock's enchant_book_for_trading base_cost 2, base_random_cost 5, per_level_cost 3,
per_level_random_cost 10).
"""
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
KINDS = ["plains", "desert", "jungle", "savanna", "snow", "swamp", "taiga"]
# Bedrock's mark variants, as villager_v2 sets them by biome.
MARKS = {0: "plains", 1: "desert", 2: "jungle", 3: "savanna", 4: "snow", 5: "swamp", 6: "taiga"}
JOBS = ["armorer", "butcher", "cartographer", "cleric", "farmer", "fisherman", "fletcher", "leatherworker", "librarian", "mason",
        "shepherd", "toolsmith", "weaponsmith"]
BEDROCK_JOB = {"leatherworker": "leather_worker", "mason": "stone_mason", "toolsmith": "tool_smith", "weaponsmith": "weapon_smith"}
COLORS = ["white", "orange", "magenta", "light_blue", "yellow", "lime", "pink", "gray", "light_gray", "cyan", "purple", "blue",
          "brown", "green", "red", "black"]
# Bedrock's banner and bed data values.
BEDROCK_COLORS = ["black", "red", "green", "brown", "blue", "purple", "cyan", "light_gray", "gray", "pink", "lime", "yellow",
                  "light_blue", "magenta", "orange", "white"]
# Bedrock's ids that Java names otherwise.
BEDROCK_IDS = {"coal:0": "coal", "bucket:10": "lava_bucket", "bucket:2": "cod_bucket", "muttonraw": "mutton", "dye:4": "lapis_lazuli",
               "dye:0": "ink_sac", "turtle_shell_piece": "turtle_scute", "melon_block": "melon", "speckled_melon": "glistering_melon_slice",
               "fish": "cod", "cooked_fish": "cooked_cod", "clownfish": "tropical_fish", "frame": "item_frame", "empty_map": "map",
               "potion:0": "water_bottle", "potion:8": "long_invisibility_potion", "waterlily": "lily_pad", "small_dripleaf_block": "small_dripleaf",
               "silver_glazed_terracotta": "light_gray_glazed_terracotta", "suspicious_stew:0": "suspicious_stew", "appleenchanted": "enchanted_golden_apple",
               "netherbrick": "nether_brick", "horsearmorleather": "leather_horse_armor", "dirt_with_roots": "rooted_dirt", "fireball": "fire_charge", "soul_sand": "soul_sand", "quartz": "quartz", "scute": "turtle_scute"}
# Where an explorer map leads: Bedrock's destination, Java's map item.
MAP_ITEMS = {"village_taiga": "taiga_village_map", "village_snowy": "snowy_village_map", "village_savanna": "savanna_village_map",
             "village_plains": "plains_village_map", "village_desert": "desert_village_map", "swamp_hut": "swamp_hut_map",
             "jungle_temple": "jungle_pyramid_map", "monument": "ocean_monument_map", "trial_chambers": "buried_trial_chambers_map",
             "mansion": "woodland_mansion_map"}
# Names the page uses for what isn't a plain item.
NAMES = {"water_bottle": "Water Bottle", "globe_banner_pattern": "Globe Banner Pattern", "long_invisibility_potion": "Potion of Invisibility", "enchanted_book": "Enchanted Book",
         "lava_bucket": "Lava Bucket", "potion": "Potion"}
# A row of items that only differ by color (or wood, tree, coral) is named by what they share.
GROUPS = [(re.compile(r"^(%s)_(wool|carpet|bed|banner|terracotta|glazed_terracotta|dye)$" % "|".join(COLORS)), lambda m: m.group(2)),
          (re.compile(r"^[a-z_]+_(log|sapling|coral_block)$"), lambda m: m.group(1)),
          (re.compile(r"^mangrove_propagule$"), lambda m: "sapling"),
          (re.compile(r"^[a-z_]+_boat$"), lambda m: "boat")]


def lenient(path):
    """JSON with // comments and trailing commas (bedrock-samples has both)."""
    s = path.read_text(encoding="utf-8-sig")
    s = re.sub(r'(?m)^\s*//[^\n]*', '', s)
    s = re.sub(r',(\s*[}\]])', r'\1', s)
    return json.loads(s)


class Names:
    def __init__(self, lang):
        self.lang = json.loads(pathlib.Path(lang).read_text())

    def __call__(self, i):
        i = i.replace("minecraft:", "")
        if i in NAMES:
            return NAMES[i]
        for k in (f"item.minecraft.{i}", f"block.minecraft.{i}"):
            if k in self.lang:
                return self.lang[k]
        raise KeyError(i)


GROUP_NAMES = {"wool": "Wool", "carpet": "Carpet", "bed": "Bed", "banner": "Banner", "terracotta": "Terracotta",
               "glazed_terracotta": "Glazed Terracotta", "dye": "Dye", "log": "Log", "sapling": "Sapling", "coral_block": "Coral Block",
               "boat": "Boat"}


def group_of(i):
    for pat, name in GROUPS:
        m = pat.match(i)
        if m:
            return name(m)
    return None


def group_name(names, ids):
    """What a row of several items is called (Wool for every color of wool), or None if they aren't one kind of thing."""
    keys = {group_of(i) for i in ids}
    return GROUP_NAMES[keys.pop()] if len(keys) == 1 and None not in keys else None


def choice_name(names, ids, shown):
    """What a Bedrock choice of items is called: what they share (Wool, Terracotta), else each named (Granite, Diorite or Andesite)."""
    if all(i.endswith("terracotta") for i in ids):
        return "Terracotta"
    return group_name(names, ids) or ", ".join(shown[:-1]) + " or " + shown[-1]


def count_text(lo, hi=None):
    hi = lo if hi is None else hi
    return str(lo) if lo == hi else f"{lo}–{hi}"


BOOK_PRICE = count_text(5, 64)


def gear_price(base):
    return count_text(base + 5, base + 19)


# ---------- Java ----------

class Java:
    def __init__(self, data, names):
        self.d = pathlib.Path(data) / "data/minecraft"
        self.names = names

    def tag(self, name):
        out = []
        for v in json.loads((self.d / "tags/villager_trade" / f"{name}.json").read_text())["values"]:
            v = v.replace("minecraft:", "")
            out += self.tag(v[1:]) if v.startswith("#") else [v]
        return out

    def kinds(self, t):
        p = t.get("merchant_predicate")
        if not p:
            return set(KINDS)
        v = p["predicate"]["minecraft:predicates"]["minecraft:villager/variant"]
        return {x.replace("minecraft:", "") for x in ([v] if isinstance(v, str) else v)}

    def trade(self, key):
        t = json.loads((self.d / "villager_trade" / f"{key}.json").read_text())
        mods = t.get("given_item_modifier", [])
        mods = mods if isinstance(mods, list) else [mods]
        types = {m["type"].replace("minecraft:", ""): m for m in mods}
        gid = t["gives"]["id"].replace("minecraft:", "")
        price = t["wants"].get("count", 1)
        note = ""
        if "enchant_randomly" in types:
            want = [BOOK_PRICE, "Emerald"]
            note = "book"
        elif "enchant_with_levels" in types:
            lv = types["enchant_with_levels"]["levels"]
            assert (lv["min"], lv["max"]) == (5, 19), key
            want = [gear_price(price), self.names(t["wants"]["id"])]
            note = "enchanted"
        else:
            want = [str(price), self.names(t["wants"]["id"])]
        if "set_random_dyes" in types:
            note = "dyed"
        if "set_random_potion" in types:
            note = "tipped"
        if "set_stew_effect" in types:
            note = "stew"
        name = self.names(gid)
        if "set_potion" in types:
            name = {"minecraft:long_invisibility": "Potion of Invisibility"}[types["set_potion"]["id"]]
            note = "long"
        if note == "enchanted":
            name = f"Enchanted {name}"
        wants = [want] + ([[str(t["additional_wants"].get("count", 1)), self.names(t["additional_wants"]["id"])]] if "additional_wants" in t else [])
        out = {"w": wants, "g": [str(t["gives"].get("count", 1)), name], "uses": t.get("max_uses", 4), "xp": t.get("xp", 1), "id": gid}
        if note:
            out["how"] = note
        return out, self.kinds(t)

    def job(self, job):
        levels = []
        for n in range(1, 6):
            ts = json.loads((self.d / "trade_set" / job / f"level_{n}.json").read_text())
            trades = [self.trade(k) for k in self.tag(ts["trades"][1:].replace("minecraft:", ""))]
            levels.append([{"pick": ts["amount"], "trades": trades}])
        return levels

    def wanderer(self):
        out = []
        for pool in ("buying", "uncommon", "common"):
            ts = json.loads((self.d / "trade_set/wandering_trader" / f"{pool}.json").read_text())
            out.append({"n": pool, "pick": ts["amount"], "trades": [self.trade(k) for k in self.tag(ts["trades"][1:].replace("minecraft:", ""))]})
        return out

    def table(self, path):
        return weighted(json.loads((self.d / "loot_table" / path).read_text()), self.names, java=True)


# ---------- Bedrock ----------

def mark_kinds(f):
    """The village kinds a Bedrock filter lets through."""
    if not f:
        return set(KINDS)
    if "all_of" in f:
        out = set(KINDS)
        for x in f["all_of"]:
            out &= mark_kinds(x)
        return out
    if "any_of" in f:
        out = set()
        for x in f["any_of"]:
            out |= mark_kinds(x)
        return out
    if f["test"] == "is_mark_variant":
        assert f.get("operator", "=") in ("=", "==", "equals"), f
        return {MARKS[f["value"]]}
    if f["test"] == "in_overworld":
        return set(KINDS)
    raise ValueError(f)


class Bedrock:
    def __init__(self, samples, names):
        self.b = pathlib.Path(samples) / "behavior_pack"
        self.names = names

    def item(self, x, kind):
        """[count, name, id, how] for one of a trade's items, or None if a filter keeps it from this kind."""
        if kind not in mark_kinds(x.get("filters")):
            return None
        i = x["item"].replace("minecraft:", "")
        q = x.get("quantity", 1)
        q = count_text(q["min"], q["max"]) if isinstance(q, dict) else str(q)
        fns = {f["function"]: f for f in x.get("functions", [])}
        how = ""
        if "exploration_map" in fns:
            i = MAP_ITEMS[fns["exploration_map"]["destination"]]
        m = re.match(r"^(banner|bed):(\d+)$", i)
        if m:
            i = f"{BEDROCK_COLORS[int(m.group(2))]}_{m.group(1)}"
        i = BEDROCK_IDS.get(i, i)
        if i == "banner" and "random_aux_value" not in fns:
            i = "black_banner"  # data value 0
        if ":" in i and i.split(":")[0].endswith("_log"):
            i = i.split(":")[0]
        if i == "book" and "enchant_book_for_trading" in fns:
            f = fns["enchant_book_for_trading"]
            assert (f["base_cost"], f["base_random_cost"], f["per_level_cost"], f["per_level_random_cost"]) == (2, 5, 3, 10), f
            return [BOOK_PRICE, "Enchanted Book", "enchanted_book", "book"]
        if "enchant_with_levels" in fns:
            lv = fns["enchant_with_levels"]["levels"]
            assert (lv["min"], lv["max"]) == (5, 19), lv
            return [q, f"Enchanted {self.names(i)}", i, "enchanted"]
        if i == "long_invisibility_potion":
            how = "long"
        if "random_dye" in fns:
            how = "dyed"
        if "set_potion" in fns and i == "arrow":
            return [q, "Tipped Arrow", "tipped_arrow", "tipped"]
        if "random_aux_value" in fns:
            if i in ("bed", "banner"):
                return [q, self.names(f"white_{i}").split(" ")[-1], i, "any"]
            if i == "suspicious_stew":
                how = "stew"
        return [q, self.names(i), i, how]

    def side(self, xs, kind, price):
        """A trade's wants or gives in this kind: each item, a choice as its kinds (of), None if none is left."""
        out = []
        for x in xs:
            if "choice" in x:
                opts = [o for o in (self.item(c, kind) for c in x["choice"]) if o]
                if not opts:
                    return None
                if len({tuple(o[:2]) for o in opts}) == 1:
                    out.append(opts[0])
                else:
                    ids = [o[2] for o in opts]
                    assert len({o[0] for o in opts}) == 1 and len({o[3] for o in opts}) == 1, opts
                    out.append([opts[0][0], choice_name(self.names, ids, [o[1] for o in opts]), ids[0], opts[0][3], [o[1] for o in opts]])
            else:
                it = self.item(x, kind)
                if not it:
                    return None
                out.append(it)
        return out

    def trade(self, t, kind):
        if kind not in mark_kinds(t.get("filters")):
            return None
        w, g = self.side(t["wants"], kind, True), self.side(t["gives"], kind, False)
        if not w or not g:
            return None
        assert len(g) == 1, t
        # An enchanted book's price is the book's: what Bedrock writes as its emerald is the cost's stand-in.
        if g[0][3] == "book":
            w = [[BOOK_PRICE, "Emerald", "emerald", ""]] + [x for x in w if x[2] != "emerald"]
            g = [["1", "Enchanted Book", "enchanted_book", "book"]]
        elif g[0][3] == "enchanted":
            w = [[gear_price(int(x[0])), *x[1:]] if x[2] == "emerald" else x for x in w]
        out = {"w": [x[:2] for x in w], "g": g[0][:2], "uses": t.get("max_uses", 4), "xp": t.get("trader_exp", 1), "id": g[0][2]}
        hows = [x[3] for x in w + g if x[3] and x[3] != "any"]
        if hows:
            out["how"] = hows[0]
        for side, x in [(str(n), x) for n, x in enumerate(w)] + [("g", g[0])]:
            if len(x) > 4:
                out.update({"of": x[4], "one": True, "at": side})
        if g[0][3] == "any":
            out.update({"of": [self.names(f"{c}_{g[0][2]}") for c in COLORS], "one": True, "at": "g"})
        return out

    def tiers(self, file, kind):
        d = lenient(self.b / "trading/economy_trades" / f"{file}.json")
        levels = []
        for tier in d["tiers"]:
            groups = tier.get("groups") or [{"trades": tier["trades"]}]
            lv = []
            for g in groups:
                trades = []
                for x in (self.trade(t, kind) for t in g["trades"]):
                    if not x:
                        continue
                    # The same trade listed more than once is that much likelier to be picked (Bedrock's librarian's red candle).
                    same = [y for y in trades if {k: v for k, v in y.items() if k != "dup"} == x]
                    if same:
                        same[0]["dup"] = same[0].get("dup", 1) + 1
                    else:
                        trades.append(x)
                pick = g.get("num_to_select")
                lv.append({"pick": sum(t.get("dup", 1) for t in trades) if pick in (None, -1) else pick, "trades": trades})
            levels.append(lv)
        return levels

    def table(self, path):
        return weighted(lenient(self.b / "loot_tables" / path), self.names, java=False)


# ---------- Loot tables: one pool, one roll, by weight ----------

def weighted(d, names, java):
    (pool,) = d["pools"]
    assert pool.get("rolls", 1) == 1, pool.get("rolls")
    rows = []
    for e in pool["entries"]:
        i = e["name"].replace("minecraft:", "")
        fns = e.get("modifier", []) if java else e.get("functions", [])
        fns = fns if isinstance(fns, list) else [fns]
        count, note = "1", ""
        for f in fns:
            fn = (f.get("type") or f.get("function")).replace("minecraft:", "")
            if fn == "set_count":
                c = f["count"]
                count = count_text(c["min"], c["max"]) if isinstance(c, dict) else str(c)
            elif fn in ("enchant_randomly", "specific_enchants"):
                ench = f.get("options") or [x["id"] for x in f.get("enchants", [])]
                ench = [x.replace("minecraft:", "") for x in ([ench] if isinstance(ench, str) else ench)]
                assert ench == ["soul_speed"], ench
                note = "soul_speed"
            elif fn == "set_potion":
                p = f["id"].replace("minecraft:", "")
                if i == "tipped_arrow":
                    i = f"tipped_arrow.effect.{p}"
                    continue
                i = {("potion", "water"): "water_bottle", ("potion", "fire_resistance"): "fire_resistance_potion",
                     ("splash_potion", "fire_resistance"): "fire_resistance_splash_potion"}[(i, p)]
            else:
                raise ValueError(fn)
        i = BEDROCK_IDS.get(i, i)
        name = {"fire_resistance_potion": "Potion of Fire Resistance", "fire_resistance_splash_potion": "Splash Potion of Fire Resistance",
                "water_bottle": "Water Bottle", "book": "Enchanted Book" if note else "Book"}.get(i) or names(i)
        rows.append([name, count, e.get("weight", 1), note])
    return rows


# ---------- Both together ----------

def merge(per_kind):
    """A villager's levels worked out for each kind -> one list, each trade with the kinds it's offered in (all: none listed)."""
    out = []
    for n in range(5):
        groups = []
        for gi in range(len(per_kind[KINDS[0]][n])):
            seen = []
            for kind in KINDS:
                g = per_kind[kind][n][gi]
                for t in g["trades"]:
                    for s in seen:
                        if s["t"] == t:
                            s["kinds"].append(kind)
                            break
                    else:
                        seen.append({"t": t, "kinds": [kind]})
            picks = {per_kind[k][n][gi]["pick"] for k in KINDS}
            groups.append({"pick": max(picks), "trades": [dict(s["t"], **({"kinds": s["kinds"]} if len(s["kinds"]) < len(KINDS) else {})) for s in seen]})
        out.append(groups)
    return out


def collapse(trades, names):
    """Java's rows that sell the same at the same price, differing only by color or wood: one row, each a trade of its own."""
    out = []
    for t in trades:
        prev = out[-1] if out else None
        if prev and prev["g"][0] == t["g"][0] and prev["w"] == t["w"] and prev["uses"] == t["uses"] and prev["xp"] == t["xp"] \
                and prev.get("kinds") == t.get("kinds") and prev.get("how") == t.get("how") and t["g"][1] != "Emerald":
            ids = prev.get("ids", [prev["id"]]) + [t["id"]]
            if group_name(names, ids):
                prev["ids"] = ids
                prev["of"] = prev.get("of", [prev["g"][1]]) + [t["g"][1]]
                prev["g"] = [prev["g"][0], group_name(names, ids)]
                prev["each"] = True
                prev["at"] = "g"
                continue
        out.append(dict(t))
    for t in out:
        t.pop("ids", None)
    return out


def tidy(t):
    t = dict(t)
    t.pop("id", None)
    return t


def forms(ids):
    """Potion ids -> [[base, its forms (long, strong)]], in order."""
    out = {}
    for i in ids:
        m = re.match(r"^(long_|strong_)?(.+)$", i)
        out.setdefault(m.group(2), [])
        if m.group(1):
            out[m.group(2)].append(m.group(1)[:-1])
    return out


def java_tipped(java_dir, names):
    tag = json.loads((pathlib.Path(java_dir) / "data/minecraft/tags/potion/tradeable.json").read_text())["values"]
    return [[names.lang[f"item.minecraft.tipped_arrow.effect.{k}"], f] for k, f in forms(x.replace("minecraft:", "") for x in tag).items()]


def bedrock_tipped(samples, names):
    d = lenient(pathlib.Path(samples) / "behavior_pack/trading/economy_trades/fletcher_trades.json")
    ids = re.findall(r'"function": "set_potion", "id": "([a-z_]+)"', json.dumps(d))
    fix = {"nightvision": "night_vision"}
    return [["Arrow of Decay" if k == "wither" else names.lang[f"item.minecraft.tipped_arrow.effect.{fix.get(k, k)}"], []] for k in ids]


def java_stew(java_dir, names):
    d = json.loads((pathlib.Path(java_dir) / "data/minecraft/villager_trade/farmer/4").glob("*stew*").__next__().read_text())
    return [[names.lang[f"effect.minecraft.{e['type'].replace('minecraft:', '')}"], e["duration"]] for e in d["given_item_modifier"]["effects"]]


def build(java_dir, samples, lang):
    names = Names(lang)
    j, b = Java(java_dir, names), Bedrock(samples, names)
    out = {}
    # Java: each level's trades with the kinds they need, worked out per kind like Bedrock's, so both merge the same way.
    jobs = {}
    for job in JOBS:
        raw = j.job(job)
        per_kind = {k: [[{"pick": g["pick"], "trades": collapse([t for t, ks in g["trades"] if k in ks], names)} for g in lv] for lv in raw] for k in KINDS}
        jobs[job] = [[{"pick": g["pick"], "trades": [tidy(t) for t in g["trades"]]} for g in lv] for lv in merge(per_kind)]
    out["java"] = {
        "jobs": jobs,
        "wanderer": [{"n": p["n"], "pick": p["pick"], "trades": [tidy(t) for t in collapse([t for t, _ in p["trades"]], names)]} for p in j.wanderer()],
        "barter": j.table("gameplay/piglin_bartering.json"),
        "cat": j.table("gameplay/cat_morning_gift.json"),
        "tipped": java_tipped(java_dir, names),
        "stew": java_stew(java_dir, names),
        "hero": {job: j.table(f"gameplay/hero_of_the_village/{job}_gift.json") for job in JOBS + ["unemployed", "baby"]},
    }
    jobs = {}
    for job in JOBS:
        per_kind = {k: [[{"pick": g["pick"], "trades": collapse(g["trades"], names)} for g in lv] for lv in b.tiers(f"{BEDROCK_JOB.get(job, job)}_trades", k)] for k in KINDS}
        levels = merge(per_kind)
        jobs[job] = [[{"pick": g["pick"], "trades": [tidy(t) for t in g["trades"]]} for g in lv] for lv in levels]
    wd = b.tiers("wandering_trader_trades", "plains")
    assert len(wd) == 1 and len(wd[0]) == 3
    out["bedrock"] = {
        "jobs": jobs,
        "wanderer": [{"n": n, "pick": g["pick"], "trades": [tidy(t) for t in collapse(g["trades"], names)]} for n, g in zip(("buying", "uncommon", "common"), wd[0])],
        "barter": b.table("entities/piglin_barter.json"),
        "cat": b.table("entities/cat_gift.json"),
        "tipped": bedrock_tipped(samples, names),
    }
    return out


def emit(data, jv, bv):
    lines = ["/* ---------- Every trade, from the games' files ----------",
             f" * Written by tools/trades.py from Java {jv}'s trade_set, villager_trade and loot tables (misode/mcmeta {jv}-data) and",
             f" * Bedrock {bv}'s trading/economy_trades and loot tables (Mojang/bedrock-samples): don't edit it, run that again.",
             " * TRADE_TABLES[edition]: jobs (a villager job's 5 levels, each a list of groups: pick, how many of its trades a villager",
             " * offers; trades: w, what it wants, [count, name] each; g, what it gives; uses, how often before it restocks; xp, the",
             " * villager's experience; kinds, the village kinds it's only offered in; how: book, enchanted, dyed, tipped, stew or long;",
             " * of, the items a row stands for, each its own trade (each) or one picked when it's offered (one)), wanderer (its",
             " * pools, n buying, uncommon or common), barter, cat and hero (by job, and baby: Java only): [item, count, weight, note].",
             " */",
             "const TRADE_TABLES = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";", ""]
    return "\n".join(lines)


if __name__ == "__main__":
    import importlib.util
    spec = importlib.util.spec_from_file_location("structure_loot", root / "tools" / "structure-loot.py")
    loot = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loot)
    data = build(*sys.argv[1:4])
    (root / "src/trade-tables.js").write_text(emit(data, *loot.versions(*sys.argv[1:3])))
    print("src/trade-tables.js written")
