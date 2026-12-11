/* ---------- Trades: a trade as the page draws it ----------
 * Shared by the Trades tab and the Mobs tab's Trades sections (it loads before both). The rows come from TRADE_TABLES
 * (src/trade-tables.js), in the edition picked.
 */
const villagerName = v => (state.edition === "bedrock" && v.bedrockName) || v.n;
const villagerIcon = v => tradeIcon(VILLAGER_ICON[v.k]).key;
// "One" sounds like "won": a one-horned goat.
const article = word => (/^[AEIOU]/i.test(word) && !/^one/i.test(word) ? "an" : "a");
const isEarn = t => t.gives.name === "Emerald";
const ENCH_NAMES = Object.values(ENCH).map(e => e.n.toLowerCase());
const calmMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const KIND_NAMES = { plains: "Plains", desert: "Desert", jungle: "Jungle", savanna: "Savanna", snow: "Snowy", swamp: "Swamp", taiga: "Taiga" };

// A row of the tables as the page uses it: wants and gives as {count, name}, and what else the row says.
// The item a row's `of` belongs to is marked varies (at: "g", the item given, or a wanted one's place).
const asTrade = t => ({ wants: t.w.map(([count, name], i) => ({ count, name, varies: t.at === String(i) })),
  gives: { count: t.g[0], name: t.g[1], varies: t.at === "g" }, uses: t.uses, xp: t.xp,
  how: t.how || "", dup: t.dup || 1, of: t.of || null, each: Boolean(t.each), one: Boolean(t.one), kinds: t.kinds || null });
// A villager job's 5 levels in the edition picked, for a villager of that village kind: each a list of groups ({pick, trades}).
const jobLevels = (job, kind, ed = state.edition) => TRADE_TABLES[ed].jobs[job].map(groups => groups
  .map(g => ({ pick: g.pick, trades: g.trades.filter(t => !t.kinds || t.kinds.includes(kind)).map(asTrade) }))
  .filter(g => g.trades.length));
// A villager job's 5 levels in the edition picked, for a villager of any village kind: the trades that hang on the kind (the
// cartographer's maps and banners, the fisherman's boat) made one row each, with the item as variants ({name, kinds}) to pick
// from (varies: "g" or the wanted item's place). A group's n is how many trades a villager has to pick from, if that's the
// same whatever its kind.
function villagerLevels(job, ed = state.edition) {
  return TRADE_TABLES[ed].jobs[job].map(groups => groups.map(g => {
    const rows = [], merged = {};
    for (const raw of g.trades) {
      if (!raw.kinds) {
        rows.push(asTrade(raw));
        continue;
      }
      const t = asTrade(raw), side = t.gives.name === "Emerald" ? "0" : "g";
      const items = t.each ? t.of : [side === "g" ? t.gives.name : t.wants[0].name];
      const base = { ...t, each: false, one: false, of: null, kinds: null, varies: side };
      const sig = JSON.stringify([side === "g" ? t.wants : t.wants.slice(1), side === "g" ? t.gives.count : t.wants[0].count, t.gives.count, t.uses, t.xp, t.how]);
      if (!merged[sig]) rows.push(merged[sig] = { ...base, variants: [] });
      for (const name of items) {
        const v = merged[sig].variants.find(x => x.name === name);
        if (v) v.kinds = VILLAGE_KINDS.filter(k => v.kinds.includes(k) || t.kinds.includes(k));
        else merged[sig].variants.push({ name, kinds: [...t.kinds] });
      }
    }
    const counts = new Set(VILLAGE_KINDS.map(k => g.trades.filter(t => !t.kinds || t.kinds.includes(k)).reduce((n, t) => n + (t.each ? t.of.length : 1), 0)));
    return { pick: g.pick, trades: rows, n: counts.size === 1 ? [...counts][0] : null };
  }));
}
// Every trade a job has in any village kind, for the search (each listed once).
const jobAll = (job, ed = state.edition) => TRADE_TABLES[ed].jobs[job].map(groups => groups.flatMap(g => g.trades.map(asTrade)));
const wandererPools = (ed = state.edition) => TRADE_TABLES[ed].wanderer.map(p => ({ ...p, trades: p.trades.map(asTrade) }));
const WANDERER_POOLS = { buying: "Buys from you", uncommon: "Special", common: "Ordinary" };
// How many trades a group's rows are: a row of colors Java offers one by one is that many.
const tradeCount = list => list.reduce((n, t) => n + (t.each ? t.of.length : 1), 0);
// A group's picks: a row listed more than once (dup) is that many of them.
const groupDraws = list => list.reduce((n, t) => n + (t.each ? t.of.length : t.dup), 0);
function offersNote(g) {
  const n = g.n !== undefined ? g.n : tradeCount(g.trades);
  if (n === null) return `Offers ${g.pick === 1 ? "one" : g.pick} of these at random`;
  for (const t of g.trades) t.odds = t.dup > 1 ? `Comes up ${t.dup} times in ${groupDraws(g.trades)}` : "";
  if (g.pick >= n) return n === 1 ? "Always offered" : n === 2 ? "Offers both" : `Offers all ${n}`;
  return `Offers ${g.pick === 1 ? "one" : g.pick} of these ${n} at random`;
}

// Amounts as a sentence says them: "20 Wheat", "Bell", "1 Emerald", "5–64 Emeralds".
const amount = it => (it.name === "Emerald"
  ? `${it.count} Emerald${it.count === "1" ? "" : "s"}`
  : `${it.count === "1" ? "" : it.count + " "}${it.name}`);
// A trade from the player's side, in the slots' order: "You give 20 Wheat, you get 1 Emerald", the goods (not the emeralds) in bold.
// No Buy or Sell chip (2026-12-11, the user's pick of four): the verb alone was read as the villager's.
function deal(t) {
  const earn = isEarn(t), bold = (s, on) => (on ? `<b>${esc(s)}</b>` : esc(s));
  return { html: `You give ${bold(t.wants.map(amount).join(" + "), earn)}, you get ${bold(amount(t.gives), !earn)}` };
}

// Each level is marked with the badge a villager wears on its belt at that level.
const LEVEL_BADGES = ["Stone", "Iron Ingot", "Gold Ingot", "Emerald", "Diamond"];
const levelBadge = (i, tag = "span", attrs = "") =>
  `<${tag} class="badge l${i}"${attrs}>${iconImg(tradeIcon(LEVEL_BADGES[i]).key)}${LEVELS[i]}</${tag}>`;

// An item's icon: the trades' own, else the Mobs tab's (the piglin's barters, the cat's gifts).
function itemIcon(name) {
  const glint = name.startsWith("Enchanted ") && name !== "Enchanted Book";
  const base = glint ? name.slice("Enchanted ".length) : name;
  if (!TRADE_ICONS[base] && ICONS[`drop:${base}`]) return { key: `drop:${base}`, glint: glint || name === "Enchanted Book" };
  return { ...tradeIcon(name), glint: tradeIcon(name).glint || name === "Enchanted Book" };
}

// What an item in a trade can turn out to be, or null: list, its kinds; cycle, whether its slot steps through them
// (enchanted things look the same whatever they carry, so they stay still); button, the label of the button that shows
// the list; note, a block of text above the list (prose()).
const inEdition = k => ENCH[k] && (!ENCH[k].only || ENCH[k].only === state.edition);
const enchantKind = k => ({ name: ENCH[k].n, short: ENCH[k].n, icon: `e:${k}` });
const GEAR = /^Enchanted (?:.+ )?(Helmet|Chestplate|Leggings|Boots|Sword|Axe|Pickaxe|Shovel|Bow|Crossbow|Fishing Rod)$/;
const OF_NOUNS = { Log: "woods", Sapling: "trees", "Coral Block": "corals", Boat: "woods" };
function kindsOf(it, t) {
  if (t && t.of && it.varies) {
    const list = t.of.map(n => ({ name: n, short: n.endsWith(` ${it.name}`) ? n.slice(0, -it.name.length - 1) : n }));
    const noun = OF_NOUNS[it.name] || (list.every(k => COLOR_NAMES.includes(k.short)) ? "colors" : "kinds");
    return { list, cycle: true, button: `${t.each ? "All" : "One of"} ${list.length} ${noun}`,
      note: t.each ? "Each is a trade of its own: the villager may offer any of them." : "One of these, picked when the trade is offered." };
  }
  if (it.name === "Enchanted Book") {
    const list = Object.keys(ENCH).filter(k => !UNSOLD_BOOKS.includes(k) && inEdition(k))
      .map(k => ({ ...enchantKind(k), detail: ENCH[k].max > 1 ? `I–${ROMAN[ENCH[k].max]}` : "" }));
    return { list, cycle: false, button: `All ${list.length} enchantments`,
      note: { lead: "One enchantment, at any of its levels.", points: ["Anything but Soul Speed, Swift Sneak and Wind Burst.",
        "A higher level costs more, and Mending and the other treasure enchantments twice as much."] } };
  }
  const gear = it.name.match(GEAR);
  if (gear) {
    const keys = [...TABLE_ENCHANTS[gear[1]], ...((state.edition === "bedrock" && BEDROCK_TABLE_EXTRA[gear[1]]) || [])];
    const list = keys.filter(inEdition).map(enchantKind);
    return { list, cycle: false, button: `${list.length} possible enchantments`,
      note: { lead: "Enchanted like an <<enchanting|enchanting table>> at level 5 to 19.", points: ["Those levels add as many emeralds to its price.",
        "One or more of these, never Mending or another treasure enchantment."] } };
  }
  if (it.name === "Tipped Arrow") return { ...tippedKinds(), cycle: true, button: `All ${tippedKinds().list.length} effects` };
  if (t && t.how === "stew" && it.name === "Suspicious Stew") return { ...stewKinds(), cycle: false, button: "6 effects" };
  const kinds = KINDS[it.name];
  return kinds ? { list: kinds.list, cycle: true, button: `All ${kinds.list.length} ${kinds.noun}`, note: kinds.note } : null;
}
const kindHit = (k, q) => Boolean(q) && k.name.toLowerCase().includes(q) || Boolean(q) && k.short.toLowerCase().includes(q);
// The kinds a slot steps through: the ones the search matches, if any; otherwise all of them.
function cycleKinds(list, q) {
  const hits = list.filter(k => kindHit(k, q));
  return hits.length ? hits : list;
}

// A trade matches the search by any item name or kind (so an enchantment name finds the gear that can carry it).
function matches(t, q) {
  if (!q) return false;
  const items = [...t.wants, t.gives];
  if ((t.variants || []).some(v => v.name.toLowerCase().includes(q))) return true;
  if (items.some(it => it.name.toLowerCase().includes(q) || (kindsOf(it, t)?.list || []).some(k => kindHit(k, q)))) return true;
  return t.gives.name === "Enchanted Book" && ENCH_NAMES.some(n => n.includes(q));
}

// An item's slot. For an item that comes in several kinds, the slot steps through them (data-cycle: their icon keys).
const kindIcon = k => k.icon || (TRADE_ICONS[k.name] || ICONS[`drop:${k.name}`] ? itemIcon(k.name).key : /^Arrow of /.test(k.name) ? tradeIcon("Tipped Arrow").key : itemIcon(k.name).key);
let cycleStep = 0;
function itemSlot(it, q, t) {
  const { key, glint } = itemIcon(it.name);
  const count = /^\d+$/.test(it.count) && +it.count > 1 ? `<span class="count">${it.count}</span>` : "";
  const kinds = kindsOf(it, t);
  if (kinds && kinds.cycle) {
    const keys = cycleKinds(kinds.list, q).map(kindIcon);
    return `<span class="slot sm" data-cycle="${esc(keys.join("|"))}">${iconImg(keys[cycleStep % keys.length])}${count}</span>`;
  }
  return glint
    ? `<span class="slot sm glint" style="--m:url('${icon(key)}')">${iconImg(key)}${count}</span>`
    : `<span class="slot sm">${iconImg(key)}${count}</span>`;
}

// One kind in a trade's list of kinds: its icon and name, the search's matches marked.
function kindChip(k, q) {
  return `<span class="kind${kindHit(k, q) ? " hit" : ""}">
    <span class="slot sm">${iconImg(kindIcon(k))}</span>
    <span class="kind-name">${esc(k.short)}${k.detail ? `<span class="kind-detail">${esc(k.detail)}</span>` : ""}</span>
  </span>`;
}

// What a row says under it: what's random about it, the village kinds it's only offered in, and how often it trades.
const HOW = { enchanted: "Random enchantments", book: "Random enchantment", dyed: "Dyed a random color", tipped: "Random effect", stew: "Random effect", long: "Lasts 8 minutes" };
const kindList = ks => ks.map(k => KIND_NAMES[k]).join(", ").replace(/, ([^,]+)$/, " and $1");
function tradeNote(t, stock) {
  return [HOW[t.how], t.odds, t.kinds && t.kinds.length < VILLAGE_KINDS.length && `Only ${kindList(t.kinds).toLowerCase()} villagers`,
    stock && t.uses && (stock === "wanderer" ? `${t.uses} in stock` : `${t.uses} times, then it restocks`)].filter(Boolean).join(" · ");
}

// A trade. id names it (trader, level, place) so a list of its kinds stays open while the page redraws. stock: "villager" or
// "wanderer", to say how often it trades.
const openKinds = new Set();
// The variant picked on each row that has them (by the row's id), the first to start with.
const variantPick = new Map();
// What a variant's buttons say: its name without what they all share (Oak for Oak Boat, Taiga Village for Taiga Village Map).
function variantLabels(names) {
  const last = names.map(n => n.split(" ").pop());
  return last.every(w => w === last[0]) ? names.map(n => n.split(" ").slice(0, -1).join(" ")) : names;
}
function tradeRow(t, q, id, stock = "") {
  let variantBar = "";
  if (t.variants) {
    const at = Math.min(variantPick.get(id) || 0, t.variants.length - 1), v = t.variants[at], labels = variantLabels(t.variants.map(x => x.name));
    const item = it => ({ ...it, name: v.name });
    t = t.varies === "g" ? { ...t, gives: item(t.gives) } : { ...t, wants: t.wants.map((it, i) => (String(i) === t.varies ? item(it) : it)) };
    const where = v.kinds.length === VILLAGE_KINDS.length ? "every village" : `${kindList(v.kinds).toLowerCase()} villages`;
    variantBar = `<div class="variant-row">
      <div class="seg" role="group" aria-label="Variant">${t.variants.map((x, i) => `<button type="button" class="name-chip${q && x.name.toLowerCase().includes(q) ? " hit" : ""}" data-variant-of="${id}" data-variant="${i}" aria-pressed="${i === at}">${esc(labels[i])}</button>`).join("")}</div>
      <p class="variant-note">${t.varies === "g" ? "Sold" : "Bought"} by villagers from ${esc(where)}.</p>
    </div>`;
  }
  const { html } = deal(t);
  const varying = [t.gives, ...t.wants].find(it => kindsOf(it, t));
  const kinds = varying ? kindsOf(varying, t) : null, open = Boolean(kinds) && openKinds.has(id);
  const more = kinds
    ? `<button type="button" class="kinds-btn" data-kinds="${id}" aria-expanded="${open}" aria-controls="kinds-${id}">${kinds.button}</button>` : "";
  const noteText = esc(tradeNote(t, stock));
  const note = noteText || more ? `<span class="sub">${noteText}${more}</span>` : "";
  const list = kinds ? `<div class="kinds" id="kinds-${id}"${open ? "" : " hidden"}>
    ${kinds.note ? `<div class="kinds-note">${prose(kinds.note)}</div>` : ""}${kinds.list.map(k => kindChip(k, q)).join("")}
  </div>` : "";
  return `
  <li class="trade${matches(t, q) ? " hit" : ""}">
    <div class="trade-slots">${t.wants.map(it => itemSlot(it, q, t)).join('<span class="op">+</span>')}${iconImg("ui:arrow")}${itemSlot(t.gives, q, t)}</div>
    <div class="trade-text">${html}${note}</div>
    ${variantBar}${list}
  </li>`;
}
// The click that opens or shuts a row's list of kinds, for a container of rows.
function kindsToggle(e) {
  const more = e.target.closest("button[data-kinds]");
  if (!more) return false;
  const id = more.dataset.kinds, open = !openKinds.has(id);
  if (open) openKinds.add(id);
  else openKinds.delete(id);
  more.setAttribute("aria-expanded", open);
  document.getElementById(`kinds-${id}`).hidden = !open;
  return true;
}
// The click on a row's variant button: picks it, and redraws (rerender) if it did.
function variantClick(e, rerender) {
  const b = e.target.closest("button[data-variant-of]");
  if (!b) return false;
  variantPick.set(b.dataset.variantOf, +b.dataset.variant);
  rerender();
  refocus(`button[data-variant-of="${b.dataset.variantOf}"][data-variant="${b.dataset.variant}"]`);
  return true;
}
// A villager job's levels as lists of rows, a group's note over it (q: the search, to mark; prefix: the rows' ids).
const jobLevelsHtml = (levels, q, prefix, head = "h4") => levels.map((groups, i) => `
  <section class="lvl" id="${prefix}-level-${i}">
    <div class="lvl-head">${levelBadge(i, head)}${groups.length === 1 ? `<span class="lvl-note">${offersNote(groups[0])}</span>` : ""}</div>
    ${groups.map((g, gi) => `${groups.length > 1 ? `<div class="group-note">${offersNote(g)}</div>` : ""}
    <ul class="trades">${g.trades.map((t, j) => tradeRow(t, q, `${prefix}-${i}-${gi}-${j}`, "villager")).join("")}</ul>`).join("")}
  </section>`).join("");
// The wandering trader's pools as lists of rows.
const poolsHtml = (pools, q, prefix) => pools.map((p, i) => `
  <section class="lvl" id="${prefix}-pool-${i}">
    <div class="lvl-head"><h4 class="pool-name">${esc(WANDERER_POOLS[p.n])}</h4><span class="lvl-note">${offersNote(p)}</span></div>
    <ul class="trades">${p.trades.map((t, j) => tradeRow(t, q, `${prefix}-${i}-${j}`, "wanderer")).join("")}</ul>
  </section>`).join("");
// A loot table that one item comes out of ([item, count, weight, note]), most likely first, each with its chance.
const NOTES = { soul_speed: "Soul Speed, any level" };
function chanceList(rows, q = "") {
  const total = rows.reduce((sum, r) => sum + r[2], 0);
  const pct = w => { const v = (100 * w) / total; return `${v < 10 ? +v.toFixed(1) : Math.round(v)}%`; };
  return `<ul class="item-list">${[...rows].sort((a, b) => b[2] - a[2]).map(([item, count, w, note]) => {
    const { key, glint } = itemIcon(item);
    const sub = [NOTES[note], count === "0–1" && "Or nothing, half the time"].filter(Boolean).join(" · ");
    return `<li class="item-row${q && item.toLowerCase().includes(q) ? " hit" : ""}">${glint ? `<span class="slot sm glint" style="--m:url('${icon(key)}')">${iconImg(key)}</span>` : `<span class="slot sm">${iconImg(key)}</span>`}
      <span class="item-name">${esc(item)}${sub ? `<span class="sub">${esc(sub)}</span>` : ""}</span>
      <span class="item-count">${esc(count === "0–1" ? "1" : count)}</span><span class="item-chance">${pct(w)}</span></li>`;
  }).join("")}</ul>`;
}

// Slots of items that come in several kinds step through them together, unless the reader asks for less motion.
const CYCLE_MS = 1400;
setInterval(() => {
  if (calmMotion() || document.hidden) return;
  cycleStep++;
  for (const slot of document.querySelectorAll("[data-cycle]")) {
    if (!slot.offsetParent) continue;
    const keys = slot.dataset.cycle.split("|");
    slot.querySelector("img").src = icon(keys[cycleStep % keys.length]);
  }
}, CYCLE_MS);
