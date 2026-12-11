/* ---------- Anvil plan ----------
 * The anvil plan: the enchantment books you have, the options, and the cheapest order to use them in (src/solver.js). It's on the
 * page twice, as the Anvil tab (src/anvil-tab.js) and as a section of the Equipment tab's picked item (src/gear-ui.js). Each tab picks
 * its item on its own (the user's wish), but an item has one plan, whichever shows it (planOf), and the options are the same for all:
 * anvilSection puts one on the page, renderEnchants and renderPlan fill every one with its own item's (planFor).
 */
function sanitizePicked() {
  const allowed = new Set(enchantsFor(currentItem(), state.edition));
  for (const k of Object.keys(state.picked)) if (!allowed.has(k)) delete state.picked[k];
}

// When every order has a job too expensive for Survival (a block for prose()).
const ANVIL_OVER = {
  lead: "Every possible order has a job of 40+ levels, so this can't be done in Survival.",
  points: ["Drop an enchantment.", "Or use an item with fewer previous anvil uses.", "Or switch to Creative."],
};
// How the cost is worked out: the Anvil tab's How it works ([label, a block for prose()]).
const ANVIL_RULES = [
  ["Each job", {
    lead: "Each anvil job costs the left penalty, plus the right penalty, plus the enchantment cost.",
    points: ["The penalty is 2ⁿ − 1, where n is how many times that item or book has been through an anvil.",
      "The result keeps the higher of the two counts, plus one."],
  }],
  ["Enchantment cost", {
    lead: "Each enchantment on the right-hand book costs its level times its book multiplier, shown under each enchantment.",
    points: ["Bedrock only charges for levels the left item gains, so with fresh books both editions charge the same here.",
      "Impaling is cheaper in Bedrock: 1 per level instead of 2."],
  }],
  ["Too Expensive!", { lead: "In Survival, a job costing 40 levels or more is refused as “Too Expensive!”.", points: ["The planner never suggests one unless Creative mode is on."] }],
  ["XP points", {
    lead: "XP points assume you pay each job right at that level, for example by leveling up between jobs.",
    points: ["If you pay every job from one big pool of levels, only the total levels matter: pick “Fewest levels”."],
  }],
  ["Books", {
    lead: "The plan takes one fresh {enchanted_book|book} per enchantment, with no anvil uses yet.",
    points: ["From <<enchanting|the enchanting table>>, a <<trading|librarian>> or loot.",
      "Enchantments already on the item can be left unchecked: set the item’s previous anvil uses instead."],
  }],
  ["The search", "The search tries every possible merge order, so the plan shown is the true minimum, not a rule of thumb."],
];

// pre: what its ids start with ("gear", "anvil"), as both can be on the page at once. Its options are option rows on the card: the
// goal and the item's uses dropdowns, the game mode a segmented control.
function anvilSection(pre) {
  const row = (id, label, control) => `<div class="opt-row"><span class="opt-label cat-label" id="${id}-label">${label}</span>${control}</div>`;
  const picker = (id, value, list) => `<select class="mc-select" id="${id}" data-opt="${id.slice(pre.length + 1)}" aria-labelledby="${id}-label">${list.map(([v, text]) => `<option value="${v}"${String(value) === String(v) ? " selected" : ""}>${text}</option>`).join("")}</select>`;
  const mode = (on, text) => `<button type="button" class="mc-btn sm" data-opt="opt-creative" data-v="${on}" aria-pressed="${state.creative === on}">${text}</button>`;
  return `<p class="mob-lead">Pick the enchantment books you have. The planner finds the anvil order that costs the least XP, with no job over 39 levels.</p>
    <div class="anvil-head">
      <span class="cat-label">Enchantments</span>
      <div class="seg">
        <button type="button" class="mc-btn sm" data-anvil-all="full">Full set</button>
        <button type="button" class="mc-btn sm" data-anvil-all="clear">Clear</button>
      </div>
    </div>
    <div class="ench-list" data-anvil-list></div>
    <div class="anvil-opts">
      <span class="cat-label">Options</span>
      ${row(`${pre}-opt-mode`, "Optimize for", picker(`${pre}-opt-mode`, state.mode, [["xp", "Fewest XP points"], ["levels", "Fewest levels"]]))}
      ${row(`${pre}-opt-work`, "Item’s previous anvil uses", picker(`${pre}-opt-work`, state.itemUses, [[0, "0 (fresh item)"], ...[1, 2, 3, 4, 5].map(n => [n, `${n} (penalty ${penalty(n)})`])]))}
      ${row(`${pre}-opt-creative`, "Game mode", `<div class="seg" role="group" aria-labelledby="${pre}-opt-creative-label">${mode(false, "Survival")}${mode(true, "Creative: no 39-level limit")}</div>`)}
    </div>
    <div class="anvil-plan" data-anvil-plan aria-live="polite"></div>
    ${pre === "gear" ? howLink("anvil", "How the cost is calculated", `data-item="${state.item}" data-mat="${gearMat(currentItem()) || ""}"`) : ""}`;
}

// The plan an item has: the Equipment tab's picked item's is state.picked (saved with it), any other's is kept in gear.plans by
// edition, as openGear keeps them (a first one is a full set). Without what doesn't go on it in the edition picked.
function planOf(k) {
  if (k === state.item) return state.picked;
  const key = `${state.edition}:${k}`, item = gearItem(k);
  if (!gear.plans[key] || typeof gear.plans[key] !== "object") gear.plans[key] = fullSet(item, state.edition);
  const allowed = new Set(enchantsFor(item, state.edition)), plan = gear.plans[key];
  for (const o of Object.keys(plan)) if (!allowed.has(o)) delete plan[o];
  return plan;
}
function setPlan(k, picked) {
  if (k === state.item) state.picked = picked;
  else gear.plans[`${state.edition}:${k}`] = picked;
}
// What a copy of the section is about (root: the tab's panel it's in): the item, its material and its plan.
function planFor(root) {
  const [k, mat] = root.id === "anvil-result" ? anvilTab.picked() : [state.item, gearMat(currentItem())];
  return { item: gearItem(k), mat, picked: planOf(k) };
}

// Each fills every copy of the section on the page with its own; the same choices are drawn once.
const anvilCache = new Map();
function anvilDrawn(kind, ctx) {
  const key = JSON.stringify([kind, ctx.item.k, ctx.mat, state.edition, ctx.picked, state.mode, state.itemUses, state.creative]);
  if (!anvilCache.has(key)) {
    if (anvilCache.size > 40) anvilCache.clear();
    anvilCache.set(key, kind === "list" ? enchantsHtml(ctx) : planHtml(ctx));
  }
  return anvilCache.get(key);
}
const fillAnvil = (sel, kind) => { for (const el of document.querySelectorAll(sel)) el.innerHTML = anvilDrawn(kind, planFor(el.closest(".result"))); };
const renderEnchants = () => fillAnvil("[data-anvil-list]", "list");
const renderPlan = () => fillAnvil("[data-anvil-plan]", "plan");
function enchantsHtml({ item, picked }) {
  return enchantsFor(item, state.edition).map(k => {
    const e = ENCH[k];
    const on = k in picked;
    const lvl = picked[k] ?? e.max;
    const m = bookMultiplier(k, state.edition);
    const clash = Object.keys(picked).filter(o => conflicts(o, k));
    const levels = e.max > 1
      ? `<div class="seg levels" role="group" aria-label="${esc(e.n)} level">${Array.from({ length: e.max }, (_, i) => i + 1).map(l =>
          `<button type="button" class="mc-btn sm" data-lvl="${l}" data-ench="${k}" aria-pressed="${on && l === lvl}">${ROMAN[l]}</button>`).join("")}</div>`
      : "";
    // Its levels and what they cost each; one that clashes with a picked one says so instead.
    const blocked = !on && clash.length > 0;
    const row = blocked ? `<span class="warn">Conflicts with ${clash.map(c => ENCH[c].n).join(", ")}</span>` : `${levels}<span>${e.max > 1 ? `${m} per level` : "One level only"}</span>`;
    return `<div class="ench ${on ? "on" : ""} ${blocked ? "blocked" : ""}" data-ench="${k}" role="checkbox" aria-checked="${on}" tabindex="0">
      ${on ? glintSlot("e:" + k, "sm") : plainSlot("e:" + k, "sm")}
      <span class="ench-name${e.curse ? " curse-name" : ""}">${esc(e.n)}</span>
      <span class="ench-worth">${blocked ? "select to swap" : `book worth ${m * lvl}`}</span>
      <span class="ench-meta">${row}</span>
    </div>`;
  }).join("");
}

function planHtml({ item, mat, picked }) {
  const itemName = gearName(item, mat), itemIcon = gearIcon(item, mat);
  const books = Object.entries(picked).map(([key, level]) => ({
    key, level, val: level * bookMultiplier(key, state.edition),
  }));
  if (!books.length) return emptyState("ui:book", `Select at least one enchantment to see the cheapest anvil order for your ${esc(itemName.toLowerCase())}.`);

  const opts = { itemUses: state.itemUses, mode: state.mode };
  let res = solve(books, { ...opts, cap: !state.creative });
  let overLimit = false;
  if (!res) { res = solve(books, { ...opts, cap: false }); overLimit = true; }

  const steps = toSteps(res.tree);
  const priciest = Math.max(...steps.map(s => s.cost));
  const nv = naive(books, state.itemUses);
  const saved = nv.levels - res.levels;
  let compare;
  if (books.length === 1) compare = `One book, one anvil job.`;
  else if (saved > 0) compare = `Adding the books one at a time would cost <b>${nv.levels} levels</b>${nv.worst > MAX_COST ? `, and would hit “Too Expensive!” at ${nv.worst}` : ""}. This order saves <b>${saved}</b>.`;
  else compare = nv.worst > MAX_COST && !overLimit
    ? `Adding the books one at a time costs the same in total but would hit “Too Expensive!” at ${nv.worst}.`
    : `Adding the books one at a time costs the same here.`;

  const contents = node => books.filter((_, i) => node.mask & (1 << (i + 1)));
  const slotFor = node => {
    const isItem = node.mask & 1;
    const name = isItem ? itemIcon : "ui:book";
    return !isItem || node.leaf === undefined || state.itemUses ? glintSlot(name) : plainSlot(name);
  };
  const describe = node => {
    if (node.mask & 1) {
      const sub = node.leaf === 0
        ? (state.itemUses ? `${state.itemUses} previous anvil use${state.itemUses > 1 ? "s" : ""}` : "no enchantments yet")
        : `from step ${node.step}`;
      return `${esc(itemName)} <span class="sub">(${sub})</span>`;
    }
    const sub = node.leaf !== undefined ? "fresh" : `from step ${node.step}`;
    return `Book <span class="sub">(${sub})</span><div class="tips">${contents(node).map(b =>
      `<span class="chip game tip ${ENCH[b.key].curse ? "bad curse" : ""}">${levelText(b.key, b.level)}</span>`).join("")}</div>`;
  };

  // A step is one row: its number, the slots, the left and right side by side, then its cost with the sum under it (a grid,
  // .anvil-step in src/anvil.css; on phones the number and cost over the slots, the sum last).
  const stepHtml = steps.map(s => `
    <li class="step anvil-step">
      <span class="step-no"><span class="step-word">Step </span>${s.step}</span>
      <div class="anvil-row">
        ${slotFor(s.left)}<span class="op">+</span>${slotFor(s.right)}${iconImg("ui:arrow")}${slotFor(s)}
      </div>
      <div class="what">
        <div><span class="lbl">Left:</span> ${describe(s.left)}</div>
        <div><span class="lbl">Right:</span> ${describe(s.right)}</div>
      </div>
      <span class="chip cost ${s.cost > MAX_COST ? "bad" : ""}">${s.cost > MAX_COST && !state.creative ? `Too Expensive! (${s.cost})` : `Enchantment Cost: ${s.cost}`}</span>
      <div class="breakdown">Enchantments ${s.parts.ench} + left penalty ${s.parts.leftPen} + right penalty ${s.parts.rightPen}</div>
    </li>`).join("");

  // The numbers: what it costs (the goal marked), how many jobs and the priciest; then the books one at a time, the steps, and the
  // item as the game's tooltip shows it.
  const goal = mode => (state.mode === mode ? " (the goal)" : "");
  const nextPen = penalty(res.uses);
  return `
    ${keyNumbers([[res.levels, `levels in all${goal("levels")}`], [Math.round(res.xp).toLocaleString(), `XP points${goal("xp")}`],
      [steps.length, steps.length === 1 ? "anvil job" : "anvil jobs"], [priciest, "levels for the priciest job"]])}
    <p class="compare">${compare}</p>
    ${overLimit ? `<div class="anvil-warn">${prose(ANVIL_OVER)}</div>` : ""}
    <ol class="steps">${stepHtml}</ol>
    <div class="final">
      <div class="mc-tooltip">
        ${glintSlot(itemIcon)}
        <div>
          <div class="tname">${esc(itemName)}</div>
          <ul>${books.map(b => `<li class="${ENCH[b.key].curse ? "curse" : ""}">${levelText(b.key, b.level)}</li>`).join("")}</ul>
        </div>
      </div>
    </div>
    <p class="prose-note anvil-uses">Anvil uses: ${res.uses}. The next anvil job on it adds a penalty of ${nextPen} level${nextPen === 1 ? "" : "s"}.</p>`;
}

// After a change: both copies, and the Anvil tab's stage (its item shimmers once it has a book); its plan is saved with the
// Equipment tab's choices.
function renderAnvil() {
  renderEnchants();
  renderPlan();
  showAnvilTab();
  save();
  saveGear();
}

function toggleEnchant(picked, k) {
  if (k in picked) { delete picked[k]; return; }
  for (const o of Object.keys(picked)) if (conflicts(o, k)) delete picked[o];
  picked[k] = ENCH[k].max;
}
// Each copy is drawn anew with its tab, so its controls are heard on the tab's panel (root), and focus goes back within it.
function hearAnvil(root) {
  const inside = sel => refocus(`#${root.id} ${sel}`);
  root.addEventListener("click", e => {
    const all = e.target.closest("button[data-anvil-all]"), lv = e.target.closest("button[data-lvl]"), row = e.target.closest(".ench");
    const mode = e.target.closest('button[data-opt="opt-creative"]');
    const { item, picked } = planFor(root);
    if (mode) {
      state.creative = mode.dataset.v === "true";
      for (const b of document.querySelectorAll('button[data-opt="opt-creative"]')) b.setAttribute("aria-pressed", String(b.dataset.v === String(state.creative)));
      renderPlan();
      save();
    } else if (all) {
      setPlan(item.k, all.dataset.anvilAll === "full" ? fullSet(item, state.edition) : {});
      renderAnvil();
    } else if (lv) {
      picked[lv.dataset.ench] = +lv.dataset.lvl;
      for (const o of Object.keys(picked)) if (conflicts(o, lv.dataset.ench)) delete picked[o];
      renderAnvil();
      inside(`.levels button[data-ench="${lv.dataset.ench}"][data-lvl="${lv.dataset.lvl}"]`);
    } else if (row) {
      toggleEnchant(picked, row.dataset.ench);
      renderAnvil();
      inside(`.ench[data-ench="${row.dataset.ench}"]`);
    }
  });
  root.addEventListener("keydown", e => {
    const row = e.target.closest(".ench");
    if (!row || e.target !== row || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault();
    toggleEnchant(planFor(root).picked, row.dataset.ench);
    renderAnvil();
    inside(`.ench[data-ench="${row.dataset.ench}"]`);
  });
  // The options are drawn as they're saved, so the other copy's are set to match.
  root.addEventListener("change", e => {
    const set = { "opt-mode": () => { state.mode = e.target.value; }, "opt-work": () => { state.itemUses = +e.target.value; } }[e.target.dataset.opt];
    if (!set) return;
    set();
    for (const el of document.querySelectorAll(`select[data-opt="${e.target.dataset.opt}"]`)) el.value = String(e.target.dataset.opt === "opt-mode" ? state.mode : state.itemUses);
    renderPlan();
    save();
  });
}
hearAnvil($("gear-result"));
