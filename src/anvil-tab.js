/* ---------- Anvil tab ----------
 * The anvil plan (src/anvil-ui.js) on a tab of its own, as the Anvil Planner was before it became an Equipment section: the item
 * hovering on the stage as the Potions tab's potions do, shimmering once it has a book, the items to pick, and the plan. It picks
 * its item on its own, not the Equipment tab's (the user's wish), but an item's plan is the same on both (planOf). renderGear
 * (src/gear-ui.js) draws it again with its own, for the edition. It loads before gear-ui.js, whose helpers it uses only once that's run.
 * itemTab is what it shares with the Enchanting tab (src/table-tab.js): the item picker, the material row, the search and the two sub-tabs,
 * the tab's own section and Good to know (its rules, which the Equipment tab's copy only links to).
 */

// A tab about an item it picks itself (saved under key: the item, and the material picked last): its stage (an itemScene on
// <pre>-art in <pre>-stage), its picker (<pre>-picker, <pre>-name), material row (<pre>-mat, <pre>-mat-bar) and search (<pre>-search,
// <pre>-results). render() draws the last three; picked() is [item key, its material or null]; section() is "plan" or "uses" (Good to
// know, saved with the item); redraw() draws the whole tab.
function itemTab(pre, key, redraw) {
  const stage = $(`${pre}-stage`), view = itemScene($(`${pre}-art`), { onTurn: () => stage.classList.add("turned") });
  stage.style.setProperty("--ground", `url('${groundArt("plains")}')`);
  let query = "";
  const sel = { item: "sword", mat: "diamond", section: "plan" };
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved && ITEMS.some(i => i.k === saved.item)) Object.assign(sel, saved); } catch (_) {}
  if (!MATERIALS[sel.mat]) sel.mat = "diamond";
  const keep = () => { try { localStorage.setItem(key, JSON.stringify(sel)); } catch (_) {} };
  const picked = () => [sel.item, usualMat(sel.item, sel.mat)];
  const pickedItem = () => gearItem(sel.item);
  const renderSearch = () => {
    const q = query.trim().toLowerCase(), box = $(`${pre}-results`);
    if (!q) {
      box.innerHTML = `<p class="choice-hint">Type part of an item’s name, a material or an enchantment, then pick it from the list.</p>`;
      return;
    }
    // Items by name (with a material or without), or by an enchantment that goes on them.
    const has = s => s.toLowerCase().includes(q);
    const hits = ITEMS.flatMap(item => {
      const mat = usualMat(item.k, sel.mat), mats = GEAR_MATS[item.k] || [], ench = enchantsFor(item, state.edition).find(k => has(ENCH[k].n));
      if (has(item.n) || has(gearName(item, mat))) return [{ item, mat, rank: 0, why: `${item.cat}${mats.length ? ` · ${plural(mats.length, "material")}` : ""}` }];
      const named = mats.filter(m => has(gearName(item, m)));
      if (named.length) return named.map(m => ({ item, mat: m, rank: 1, why: item.cat }));
      return ench ? [{ item, mat, rank: 2, why: `Can have ${ENCH[ench].n}` }] : [];
    }).sort((a, b) => a.rank - b.rank);
    box.innerHTML = hits.length
      ? hits.map(({ item, mat, why }) => `
        <button type="button" class="search-hit" data-item="${item.k}" data-mat="${mat || ""}"${item.k === sel.item && mat === picked()[1] ? ' aria-current="true"' : ""}>
          <span class="slot sm">${iconImg(gearIcon(item, mat))}</span>
          <span><span class="who">${esc(gearName(item, mat))}</span><span class="deal">${esc(why)}</span></span>
        </button>`).join("")
      : `<p class="choice-hint">No item has anything like “${esc(query.trim())}”.</p>`;
  };
  const render = () => {
    const item = pickedItem(), mat = picked()[1], mats = GEAR_MATS[item.k] || [];
    $(`${pre}-name`).textContent = gearName(item, mat);
    $(`${pre}-picker`).innerHTML = [...new Set(ITEMS.map(i => i.cat))].map(c => `
      <div>
        <div class="cat-label">${c}</div>
        <div class="slot-grid">${ITEMS.filter(i => i.cat === c).map(i =>
          `<button type="button" class="slot slot-btn" id="${pre}-item-${i.k}" data-item="${i.k}" data-name="${esc(gearName(i, usualMat(i.k, sel.mat)))}" aria-label="${esc(gearName(i, usualMat(i.k, sel.mat)))}" aria-pressed="${i.k === sel.item}">${iconImg(gearIcon(i, usualMat(i.k, sel.mat)))}</button>`).join("")}</div>
      </div>`).join("");
    $(`${pre}-mat-bar`).hidden = !mats.length;
    $(`${pre}-mat`).innerHTML = mats.map(m => `<button type="button" class="name-chip" data-mat="${m}" aria-pressed="${m === mat}">${iconImg(gearIcon(item, m))}${MATERIALS[m].n}</button>`).join("");
    renderSearch();
  };
  // Picks an item, in a material if one is given (else in the one picked last, as the Equipment tab does).
  const pick = (k, mat) => {
    if (!gearItem(k)) return;
    if (k !== sel.item) view.turnBack();
    sel.item = k;
    if (mat && MATERIALS[mat] && (GEAR_MATS[k] || []).includes(mat)) sel.mat = mat;
    keep();
    redraw();
  };
  $(`${pre}-picker`).addEventListener("click", e => {
    const b = e.target.closest("button[data-item]");
    if (!b || b.dataset.item === sel.item) return;
    pick(b.dataset.item);
    refocus(`#${pre}-item-${sel.item}`);
  });
  $(`${pre}-mat`).addEventListener("click", e => {
    const b = e.target.closest("button[data-mat]");
    if (!b || b.dataset.mat === picked()[1]) return;
    pick(sel.item, b.dataset.mat);
    refocus(`#${pre}-mat button[data-mat="${b.dataset.mat}"]`);
  });
  $(`${pre}-results`).addEventListener("click", e => {
    const b = e.target.closest("button[data-item]");
    if (!b) return;
    pick(b.dataset.item, b.dataset.mat);
    refocus(`#${pre}-results button[data-item="${sel.item}"][data-mat="${b.dataset.mat}"]`);
  });
  $(`${pre}-search`).addEventListener("input", e => { query = e.target.value; renderSearch(); });
  // Its sub-tabs: the tab's own section ("plan") and Good to know ("uses").
  const section = () => (sel.section === "uses" ? "uses" : "plan");
  const showSection = s => {
    sel.section = s;
    keep();
    redraw();
    refocus(`#${pre}-tab-${section()}`);
  };
  hearSubTabs($(`${pre}-result`), () => ["plan", "uses"], section, showSection);
  // Opens it on an item and a section, from another tab (howLink): the item stays put if it's the one picked.
  const open = (k, mat, s) => {
    sel.section = s;
    pick(k, mat);
  };
  return { view, render, pick, picked, section, open };
}

const anvilTab = itemTab("anvil", "anvil-tab-v1", () => renderAnvilTab());
// The shield has no flat picture: it hovers as its model, as the game drops one.
const SHIELD_HOVER = { height: 22, boxes: (up, glintAt) => shieldBoxes(ITEM_LIT, up, glintAt) };
const hoverOf = (item, mat) => (item.k === "shield" ? SHIELD_HOVER : gearIcon(item, mat));
const anvilEnchanted = () => Object.keys(planOf(anvilTab.picked()[0])).length > 0;

// What changes with the books picked: the item on the stage and in the title shimmers once it has one.
function showAnvilTab() {
  const [k, mat] = anvilTab.picked(), item = gearItem(k), on = anvilEnchanted();
  anvilTab.view.show(hoverOf(item, mat), null, on);
  $("anvil-art").setAttribute("aria-label", `${gearName(item, mat)}${on ? ", enchanted" : ""}. Drag or use the arrow keys to turn it.`);
  const slot = $("anvil-title-slot");
  if (slot) slot.outerHTML = anvilTitleSlot(item, mat);
}
const anvilTitleSlot = (item, mat) => (anvilEnchanted() ? glintSlot(gearIcon(item, mat)) : plainSlot(gearIcon(item, mat))).replace("<span ", '<span id="anvil-title-slot" ');
// A tab's title: the item, what kind it is and the edition.
const itemTabTitle = (item, mat, slot) => `
    <div class="res-top">
      <div class="res-title">${slot}
        <div><h2>${esc(gearName(item, mat))}</h2><div class="res-sub">${esc(item.cat)} · ${state.edition === "java" ? "Java" : "Bedrock"} Edition</div></div>
      </div>
    </div>`;

function renderAnvilTab() {
  const [k, mat] = anvilTab.picked(), item = gearItem(k);
  anvilTab.render();
  const on = anvilTab.section();
  $("anvil-result").innerHTML = `${itemTabTitle(item, mat, anvilTitleSlot(item, mat))}
    ${subTabs("anvil", [["plan", "Anvil plan", "ui:anvil"], GOOD_TO_KNOW], on, "Anvil")}
    <section class="mob-section" id="anvil-section" role="tabpanel" aria-labelledby="anvil-tab-${on}">${on === "plan" ? anvilSection("anvil")
      : `${sectionHead("anvil-uses-title", "ui:book", "Good to know")}${howItWorks("How the cost is calculated", ANVIL_RULES, true)}`}</section>`;
  renderEnchants();
  renderPlan();
  showAnvilTab();
}
hearAnvil($("anvil-result"));
