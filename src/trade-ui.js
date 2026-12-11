/* ---------- Trades tab ----------
 * Every mob that trades: a villager by job (in a plains village), the wandering trader, the piglin's barters and the cat's
 * morning gifts, on the Mobs tab's stage (its own mobScene and backdrop); the trades from TRADE_TABLES (src/trade-tables.js),
 * drawn by src/trade-rows.js. It loads after the Mobs tab, whose MOB_VARIANTS and MOB_ROWS dress the villager.
 */
const TRADERS = [
  { k: "wandering_trader", n: "Wandering Trader", section: "trades" },
  { k: "piglin", n: "Piglin", section: "barter" },
  { k: "cat", n: "Cat", section: "gifts" },
];
// The villager stands in a plains village; the trades that hang on its village kind are rows with variants (src/trade-rows.js).
const trade = { who: "librarian", section: "", query: "" };
const TRADE_KEY = "trades-v1";
try {
  // Choices saved by the Villager Trades tab carry over: its villager and village biome.
  const old = JSON.parse(localStorage.getItem("villager-trades-v1") || "{}");
  if (old.villager) trade.who = old.villager;
  Object.assign(trade, JSON.parse(localStorage.getItem(TRADE_KEY) || "{}"));
} catch (_) {}
const isJob = k => VILLAGERS.some(v => v.k === k);
if (!isJob(trade.who) && !TRADERS.some(t => t.k === trade.who)) trade.who = "librarian";
const saveTrade = () => { try { localStorage.setItem(TRADE_KEY, JSON.stringify(trade)); } catch (_) {} deepWrite("trading"); };

const tradeStage = $("trade-stage");
const tradeView = mobScene($("trade-art"), $("trade-tag"), { onTurn: () => tradeStage.classList.add("turned"), yaw: MOB_YAW });
const tradeBackdrop = backdropView($("trade-backdrop"));
const jobOf = k => VILLAGERS.find(v => v.k === k);
const villageKind = k => MOB_ROWS.villager[0].kinds.find(x => x.k === k);
const traderName = k => (isJob(k) ? villagerName(jobOf(k)) : mobName(mobOf(k)));
// The sections a trader has: a villager's trades and, by Hero of the Village, gifts; the others one each; then How it works, how it
// all works (howItWorks).
const traderSections = k => [...(isJob(k) ? [["trades", "Trades", "ui:emerald"], ["gifts", "Gifts", "drop:Poppy"]]
  : { wandering_trader: [["trades", "Trades", "ui:emerald"]], piglin: [["barter", "Barters", "drop:Gold Ingot"]], cat: [["gifts", "Gifts", "drop:String"]] }[k]), HOW_IT_WORKS];
const shownTradeSection = () => {
  const list = traderSections(trade.who);
  return list.some(([k]) => k === trade.section) ? trade.section : list[0][0];
};

// Head-and-shoulders pictures of each villager, from the plains, drawn once. Until a villager's is ready it shows its item icon.
const BUST_PX = 96, busts = {};
const bustBiome = () => "plains";
const bustSrc = v => busts[`${bustBiome()}/${v.k}`] || icon(villagerIcon(v));
const bustImg = (v, cls = "bust") =>
  `<img class="${cls}" data-bust="${v.k}" src="${bustSrc(v)}" alt="" width="${BUST_PX / 2}" height="${BUST_PX / 2}">`;
async function drawBusts() {
  if (!tabOpen("trading", drawBusts)) return;
  const biome = bustBiome();
  for (const v of VILLAGERS) {
    const key = `${biome}/${v.k}`;
    if (!(key in busts)) {
      const skin = await villagerSkin(biome, v.k);
      busts[key] = skin && rgbaURL(villagerBust(skin, BUST_PX), BUST_PX, BUST_PX);
      await new Promise(done => setTimeout(done));
    }
    for (const img of document.querySelectorAll(`img[data-bust="${v.k}"]`)) img.src = bustSrc(v);
  }
}
const traderPic = (k, cls = "bust") => (isJob(k) ? bustImg(jobOf(k), cls) : `<span class="slot ${cls === "bust" ? "sm" : ""}">${iconImg(mobIcon(mobOf(k)))}</span>`);

// The picker: the jobs (each with its job site) and the other traders.
function renderTradePicker() {
  $("trade-jobs").innerHTML = VILLAGERS.map(x => `
    <button type="button" class="prof" id="trader-${x.k}" data-who="${x.k}" aria-pressed="${x.k === trade.who}">
      ${bustImg(x)}<span class="prof-name">${esc(villagerName(x))}<span class="prof-site">${esc(x.site)}</span></span>
    </button>`).join("");
  $("trade-others").innerHTML = TRADERS.map(x => `
    <button type="button" class="prof" id="trader-${x.k}" data-who="${x.k}" aria-pressed="${x.k === trade.who}">
      <span class="slot sm">${iconImg(mobIcon(mobOf(x.k)))}</span><span class="prof-name">${esc(mobName(mobOf(x.k)))}<span class="prof-site">${{ wandering_trader: "Trades", piglin: "Barters for gold", cat: "Morning gifts" }[x.k]}</span></span>
    </button>`).join("");
  $("trader-name").textContent = traderName(trade.who);
}

// The stage: a villager in its job's outfit in a plains village; the others on their own biome, as the Mobs tab shows them.
function renderTradeStage() {
  const job = isJob(trade.who), m = mobOf(job ? "villager" : trade.who);
  const kind = villageKind("plains"), variant = job ? MOB_VARIANTS.villager.find(x => x.k === trade.who) : null;
  const biome = job ? kind.biome : m.biome || "plains";
  tradeStage.dataset.biome = biome;
  tradeStage.style.setProperty("--ground", `url('${groundArt(biome)}')`);
  tradeBackdrop.show(biome);
  // The villager's outfit: its job's over the plains', as the Mobs tab's pickedSkins puts them together.
  let skins = null;
  if (job) {
    const out = { ...((variant && variant.skins) || {}) }, over = kind.skins || {};
    for (const [from, to] of Object.entries(out)) if (over[to]) out[from] = over[to];
    for (const [from, to] of Object.entries(over)) if (!(from in out)) out[from] = to;
    skins = Object.keys(out).length ? out : null;
  }
  tradeView.show(m.k, 0, { stand: m.stand, zoom: m.zoom || 1, skins, climate: (variant && variant.climate) || null, tint: { color: [255, 255, 255] } });
  $("trade-art").setAttribute("aria-label", job
    ? `${article(villagerName(jobOf(trade.who)))} ${villagerName(jobOf(trade.who))} ${kind.say || ""}. Drag or use the arrow keys to turn them.`
    : `${article(mobName(m))} ${mobName(m)}. Drag or use the arrow keys to turn it.`);
}

// How trading with each works, for the edition picked: [label, a block of text for prose()] rows.
const TRADE_HOW = {
  villager: () => [
    ["Jobs", "A villager takes its job from the job site block it claims. Unemployed villagers and nitwits don’t trade."],
    ["Levels", { lead: "Trading gives a villager experience, and each level adds that level’s trades.",
      keys: [["10", "experience for Apprentice"], ["70", "for Journeyman"], ["150", "for Expert"], ["250", "for Master"]],
      points: ["A level’s trades are picked at random from its list."] }],
    ["Restocking", { lead: "A trade can only be used so many times, then it locks.",
      points: ["It opens again when the villager restocks at its job site, up to twice a day."] }],
    ["Village kinds", { lead: "The village kind it comes from sets a few trades.",
      points: ["The cartographer’s {filled_map|maps} and banners, and the {oak_boat|boat} a fisherman buys.", "Those rows have a button for each item, saying which villagers have it."] }],
    ["Prices", { lead: "Prices change with how villagers are treated.",
      points: ["They go up when a trade is used a lot or villagers are hurt.", "They go down after you cure a [[zombie_villager|zombie villager]] or while you have Hero of the Village."] }],
    ["Librarians", "A librarian’s first offers can be rolled again: break and replace its lectern before you trade with it."],
  ],
  wandering_trader: () => [
    ["Offers", `It offers ${wandererPools().reduce((n, p) => n + p.pick, 0)} trades: ${wandererPools().map(p => `${p.pick} ${WANDERER_POOLS[p.n].toLowerCase()}`).join(", ").replace(/, ([^,]+)$/, " and $1")}, each picked at random.`],
    ["Restocking", "A trade locks for good once it’s used up: wandering traders never restock, level up or change their prices."],
    ["Hero of the Village", state.edition === "bedrock" ? "Hero of the Village lowers its prices too." : "Hero of the Village doesn’t lower its prices."],
    ["When it comes", { lead: "It appears now and then near a player or a village {bell|bell}, with two [[trader_llama|trader llamas]].",
      keys: [["40–60", "minutes, then it leaves"]],
      points: ["It drinks a potion of invisibility at dusk and {milk_bucket|milk} at dawn."] }],
  ],
  piglin: () => [
    ["Bartering", { lead: "Throw a {gold_ingot|gold ingot} near an adult piglin, or use one on it.",
      points: ["It looks at the ingot for 6 seconds, then throws you one barter."] }],
    ["One at a time", "One ingot buys one barter. A piglin takes its next ingot after about 6 seconds on Java, 8 on Bedrock."],
    ["Gold armor", "Wear at least one piece of {golden_helmet|gold armor}, or piglins attack you on sight."],
    ["Who barters", "Baby piglins take the gold and keep it. [[piglin_brute|Piglin brutes]] and [[zombified_piglin|zombified piglins]] don't barter."],
    ["Interrupting", "Hit a piglin while it looks at the ingot and it keeps the gold without bartering."],
  ],
  cat: () => [
    ["When", { lead: "A tamed cat that sleeps on your bed with you may leave one of these by the bed when you wake up.",
      points: ["It does so 7 mornings in 10."] }],
    ["Which cats", { lead: "It only does so if you slept through the night.",
      points: ["Not every cat at once: each tamed cat on the bed tries on its own."] }],
  ],
  gifts: () => (state.edition === "java" ? [
    ["Gifts", { lead: "With Hero of the Village, villagers throw you a gift now and then.",
      keys: [["5 blocks", "or nearer"], ["30 s–5 min 30 s", "wait before each gift"]],
      points: ["You get Hero of the Village for winning a raid."] }],
    ["Who throws them", { lead: "Only while they work, idle or meet at the {bell|bell}, not while they sleep.",
      points: ["Babies throw a {poppy|poppy}.", "Unemployed villagers throw {wheat_seeds|wheat seeds}.", "Nitwits throw nothing."] }],
    ["Discount", "The effect lasts 40 minutes and lowers every villager’s prices by 30%, and 6.25% more for each level after I."],
  ] : [
    ["Hero of the Village", "Villagers don’t throw gifts in Bedrock Edition: Hero of the Village, which you get for winning a raid, lowers their prices instead."],
    ["Discount", "It lasts 40 minutes and lowers every price by 30%, and the wandering trader’s too."],
  ]),
};
// How it works: how trading (and gifts) work with the trader picked.
const tradeHowList = (title, rows) => howItWorks(title, rows.map(([l, t]) => [l, prose(t)]), true);
function tradeUses(k) {
  const how = isJob(k) ? tradeHowList("How trading works", TRADE_HOW.villager()) + tradeHowList("How gifts work", TRADE_HOW.gifts())
    : k === "wandering_trader" ? tradeHowList("How trading works", TRADE_HOW.wandering_trader())
    : k === "piglin" ? tradeHowList("How bartering works", TRADE_HOW.piglin()) : tradeHowList("How gifts work", TRADE_HOW.cat());
  return `${sectionHead("trade-section-title", "ui:book", "How it works")}${how}`;
}

function tradeBody(on, q) {
  const k = trade.who;
  if (on === "uses") return tradeUses(k);
  if (isJob(k)) {
    const v = jobOf(k);
    if (on === "gifts") {
      const java = state.edition === "java", rows = java ? TRADE_TABLES.java.hero[k] : [];
      return `${sectionHead("trade-section-title", "drop:Poppy", "Gifts", java ? `With Hero of the Village · ${plural(rows.length, "gift")}` : "No gifts")}
        ${java ? `<div class="cat-label sec-label">Throws you one of these</div>${chanceList(rows, q)}`
    : emptyState("drop:Poppy", "Villagers don’t throw gifts in Bedrock Edition.")}`;
    }
    const levels = villagerLevels(k), all = levels.flat().flatMap(g => g.trades);
    const earn = all.filter(isEarn).length;
    return `${sectionHead("trade-section-title", "ui:emerald", "Trades", `${plural(all.length, "trade")}, ${earn} paying emeralds`)}
      ${jobSite(v.site, `Job site: <b>${esc(v.site)}</b>. An ${mobRef("villager", "unemployed villager")} that claims one becomes ${article(villagerName(v))} ${esc(villagerName(v))}.`)}
      <div class="mob-lead">${prose(v.tip)}</div>
      <div class="level-nav" role="group" aria-labelledby="level-nav-label">
        <span class="cat-label" id="level-nav-label">Jump to</span>${LEVELS.map((_, i) => levelBadge(i, "button", ` type="button" data-level="${i}"`)).join("")}
      </div>
      ${jobLevelsHtml(levels, q, "trade", "h4")}`;
  }
  if (k === "wandering_trader") {
    const pools = wandererPools();
    return `${sectionHead("trade-section-title", "ui:emerald", "Trades", `${pools.reduce((n, p) => n + p.pick, 0)} offers, picked from ${pools.reduce((n, p) => n + tradeCount(p.trades), 0)} trades`)}
      ${poolsHtml(pools, q, "trade")}`;
  }
  if (k === "piglin") {
    const rows = TRADE_TABLES[state.edition].barter;
    return `${sectionHead("trade-section-title", "drop:Gold Ingot", "Barters", `${plural(rows.length, "item")} for a gold ingot`)}
      ${itemList(["Gold Ingot"], "Give it")}
      <div class="cat-label sec-label">Get one of these</div>
      ${chanceList(rows, q)}`;
  }
  const rows = TRADE_TABLES[state.edition].cat;
  return `${sectionHead("trade-section-title", "drop:String", "Gifts", `${plural(rows.length, "gift")}, for nothing`)}
    <div class="cat-label sec-label">Leaves one of these</div>
    ${chanceList(rows, q)}`;
}

function renderTradeResult() {
  const k = trade.who, on = shownTradeSection(), q = trade.query.trim().toLowerCase();
  const sub = `${state.edition === "java" ? "Java" : "Bedrock"} Edition`;
  const sections = traderSections(k);
  $("trade-result").innerHTML = `
    ${resultHead(traderPic(k, "bust lg"), esc(traderName(k)), sub)}
    ${subTabs("trade", sections, on, traderName(k))}
    <section class="mob-section" id="trade-section" role="tabpanel" aria-labelledby="trade-tab-${on}">${tradeBody(on, q)}</section>`;
}

// The search: every trader’s trades and gifts in the edition picked, a villager’s in any village kind.
const TRADE_SUGGESTIONS = ["Mending", "Bell", "Golden Carrot", "Ender Pearl", "Name Tag", "Obsidian"];
function tradeHits(q) {
  const ed = state.edition, hits = [], seen = new Set();
  const add = (h, key) => { if (!seen.has(key)) { seen.add(key); hits.push(h); } };
  for (const v of VILLAGERS) {
    jobAll(v.k).forEach((list, i) => list.forEach(t => {
      if (!matches(t, q)) return;
      const { verb, html } = deal(t);
      add({ who: v.k, level: i, where: LEVELS[i], text: `${verb} ${html}`,
        also: t.kinds ? `Only ${kindList(t.kinds).toLowerCase()} villagers` : "" }, `${v.k}/${i}/${verb} ${html}/${t.kinds || ""}`);
    }));
    if (ed === "java") TRADE_TABLES.java.hero[v.k].forEach(([item]) => {
      if (item.toLowerCase().includes(q)) add({ who: v.k, section: "gifts", where: "Gift", text: `Throws <b>${esc(item)}</b> with Hero of the Village` }, `${v.k}/gift/${item}`);
    });
  }
  wandererPools().forEach(p => p.trades.forEach(t => {
    if (!matches(t, q)) return;
    const { verb, html } = deal(t);
    add({ who: "wandering_trader", where: WANDERER_POOLS[p.n], text: `${verb} ${html}` }, `w/${verb} ${html}`);
  }));
  for (const [who, rows, say] of [["piglin", TRADE_TABLES[ed].barter, "Barters"], ["cat", TRADE_TABLES[ed].cat, "Leaves"]]) {
    rows.forEach(([item, count]) => {
      if (item.toLowerCase().includes(q)) add({ who, where: who === "piglin" ? "Barter" : "Gift", text: `${say} <b>${esc(amount({ count: count === "0–1" ? "1" : count, name: item }))}</b>${who === "piglin" ? " for a gold ingot" : ""}` }, `${who}/${item}`);
    });
  }
  return hits;
}
function renderTradeSearch() {
  const q = trade.query.trim().toLowerCase(), box = $("trade-results");
  if (!q) {
    box.innerHTML = `<p class="choice-hint">Matches from every trader show here as you type. Or try one of these:</p>
      <div class="suggest">${TRADE_SUGGESTIONS.map(s => `<button type="button" class="mc-btn sm" data-suggest="${s}">${s}</button>`).join("")}</div>`;
    return;
  }
  const rows = tradeSearchRows(q);
  const enchNote = ENCH_NAMES.some(n => n.includes(q))
    ? `<p class="choice-hint">Enchanted books come with a random enchantment from librarians, so keep rerolling a novice librarian’s lectern until the one you want shows up.</p>` : "";
  box.innerHTML = enchNote + (rows.length
    ? rows.slice(0, 30).join("") + (rows.length > 30 ? `<p class="choice-hint">And ${rows.length - 30} more. Type more of the name to narrow it down.</p>` : "")
    : `<p class="choice-hint">Nothing trades anything called “${esc(trade.query.trim())}”.</p>`);
}
// The tab's hits for q (lower case, trimmed) as buttons: its own results and the search across every tab's (src/search.js).
const tradeSearchRows = q => tradeHits(q).map(h => `
        <button type="button" class="search-hit" data-who="${h.who}"${h.level !== undefined ? ` data-level="${h.level}"` : ""}${h.section ? ` data-section="${h.section}"` : ""}>
          ${traderPic(h.who)}
          <span><span class="who">${esc(traderName(h.who))}<span class="lvl-note">${esc(h.where)}</span></span><span class="deal">${h.text}</span>${h.also ? `<span class="lvl-note">${esc(h.also)}</span>` : ""}</span>
        </button>`);

function renderTrades() {
  if (!tabOpen("trading", renderTrades)) return;
  renderTradePicker();
  renderTradeStage();
  renderTradeResult();
  renderTradeSearch();
  saveTrade();
}

// Scroll a level's trades into view and flash them.
function showLevel(i) {
  const lvl = $(`trade-level-${i}`);
  if (!lvl) return;
  lvl.scrollIntoView({ block: "start", behavior: calmMotion() ? "auto" : "smooth" });
  lvl.classList.remove("flash");
  void lvl.offsetWidth;
  lvl.classList.add("flash");
}
function setTradeQuery(text) {
  trade.query = text;
  renderTradeResult();
  renderTradeSearch();
  saveTrade();
}
function pickTrader(k) {
  if (trade.who !== k) trade.section = "";
  trade.who = k;
  renderTrades();
}

for (const id of ["trade-jobs", "trade-others"]) {
  $(id).addEventListener("click", e => {
    const b = e.target.closest("button[data-who]");
    if (!b) return;
    pickTrader(b.dataset.who);
    refocus(`#trader-${trade.who}`);
  });
}
$("trade-result").addEventListener("click", e => {
  const lvl = e.target.closest("button[data-level]");
  if (lvl) return showLevel(+lvl.dataset.level);
  if (e.target.closest("[role=tab][data-section]")) return;  // (hearSubTabs, under)
  if (!variantClick(e, renderTradeResult)) kindsToggle(e);
});
// The sub-tabs: clicks, and arrow keys, Home and End (they had no keys before 2026-12-03).
hearSubTabs($("trade-result"), () => traderSections(trade.who).map(([k]) => k), shownTradeSection, k => {
  trade.section = k;
  renderTradeResult();
  saveTrade();
  refocus(`#trade-tab-${k}`);
});
$("trade-results").addEventListener("click", e => {
  const s = e.target.closest("button[data-suggest]");
  if (s) {
    $("trade-search").value = s.dataset.suggest;
    setTradeQuery(s.dataset.suggest);
    return;
  }
  const b = e.target.closest("button[data-who]");
  if (!b) return;
  trade.who = b.dataset.who;
  trade.section = b.dataset.section || "";
  renderTrades();
  if (b.dataset.level) showLevel(+b.dataset.level);
  else $("trade-result").scrollIntoView({ block: "start", behavior: calmMotion() ? "auto" : "smooth" });
});
$("trade-search").addEventListener("input", e => setTradeQuery(e.target.value));
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]")) renderTrades(); });

$("trade-search").value = trade.query;
renderTrades();
drawBusts();
// #trading/<job or trader> (deepLink in src/tabs.js).
deepLink("trading", {
  open: ([k]) => { if (k !== trade.who && (isJob(k) || TRADERS.some(t => t.k === k))) pickTrader(k); },
  path: () => [trade.who],
});
