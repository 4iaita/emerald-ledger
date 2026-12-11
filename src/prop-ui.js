/* ---------- Armor stand props ---------- */
const stand = { prop: "white_wool", query: "" };
const STAND_KEY = "armor-stands-v1";
try { Object.assign(stand, JSON.parse(localStorage.getItem(STAND_KEY) || "{}")); } catch (_) {}
if (!PROP_LOOKS[stand.prop]) stand.prop = "white_wool";
const saveStand = () => { try { localStorage.setItem(STAND_KEY, JSON.stringify(stand)); } catch (_) {} };

// The picked prop on its stage, and every item as a slot showing its prop (drawn once each, a few at a time, the
// first time the tab is open; until then a slot shows the armor stand).
const propView = mobScene($("prop-art"), $("prop-tag"), { onTurn: () => $("prop-stage").classList.add("turned") });
$("prop-stage").style.setProperty("--ground", `url('${groundArt("plains")}')`);
const PROP_ITEMS = PROP_GROUPS.flatMap(g => g.items).filter(x => PROP_LOOKS[x.k]);
const propOf = k => PROP_ITEMS.find(x => x.k === k) || PROP_ITEMS[0];
// Which of its variants (PROP_VARIANTS) the picked prop shows, and which of its other row (PROP_ROWS).
let propVariant = 0, propRow = 0;
const PROP_PX = 72, propPictures = {};
const propSrc = k => propPictures[k] || icon("ui:armor_stand");
let drawingProps = false;
async function drawPropPictures() {
  if (drawingProps || $("view-armorstands").hidden || !packOn()) return;
  drawingProps = true;
  for (const x of PROP_ITEMS) {
    if (x.k in propPictures) continue;
    propPictures[x.k] = await propPicture(x.k, PROP_PX);
    for (const img of document.querySelectorAll(`img[data-prop="${x.k}"]`)) img.src = propSrc(x.k);
    await new Promise(done => setTimeout(done));
  }
}

// A prop's description (what) as plain text, for labels and the search; its first sentence, for a search hit.
const propPlain = t => (typeof t === "string" ? t : [t.lead, ...t.points].join(" "));
const propFirst = t => (typeof t === "string" ? t.split(". ")[0] : t.lead).replace(/\.$/, "");
// A name drawn as the chip the stage's line shows (§§, Prop): ⟦name⟧ in Good to know's blocks.
const propNameChip = n => `<span class="name-chip code"><span class="src" aria-hidden="true"></span>${n}</span>`;
const propRule = t => prose(t).replace(/⟦([^⟧]+)⟧/g, (_, n) => propNameChip(n));
// The item in the stand's hand, as an item chip (its prop's icon, held:<k>): the campfire's two items are two chips.
const heldChip = p => {
  const ks = p.icons || [p.k], names = ks.length > 1 ? p.n.split(" or ") : [p.n];
  return ks.map((k, i) => (ICONS[`held:${k}`] ? `<span class="it">${iconImg(`held:${k}`, "ico it-ico")}${esc(names[i])}</span>` : esc(names[i]))).join(" or ");
};

function renderProps() {
  if (!tabOpen("armorstands", renderProps)) return;
  // The props come from the pack, which is Bedrock's: Java only gets a note saying so.
  for (const el of document.querySelectorAll("#view-armorstands [data-ed]")) el.hidden = el.dataset.ed !== state.edition;
  if (!packOn()) return;
  $("props").innerHTML = PROP_GROUPS.map(g => `
    <div>
      <div class="cat-label">${g.n}${g.what ? `<span class="cat-hint">${g.what}</span>` : ""}</div>
      <div class="slot-grid">${g.items.filter(x => PROP_LOOKS[x.k]).map(x =>
        `<button type="button" class="slot slot-btn" id="prop-${x.k}" data-prop="${x.k}" data-name="${esc(x.n)}" aria-label="${esc(x.n)}: ${esc(propPlain(x.what))}" aria-pressed="${x.k === stand.prop}"><img class="ico" data-prop="${x.k}" src="${propSrc(x.k)}" alt="" width="36" height="36"></button>`).join("")}</div>
    </div>`).join("");
  showProp();
  drawPropPictures();
}
// squish: the prop is already there and changes variants, so it squishes instead of coming in.
function showProp(squish = false) {
  const p = propOf(stand.prop), kinds = PROP_VARIANTS[p.k], row = PROP_ROWS[p.k], verb = p.worn ? "wearing" : "holding", picked = row && row.kinds[propRow];
  const version = [...(kinds ? [kinds[propVariant]] : []), ...(row ? [`${picked.is ? `${picked.is}, ` : ""}${picked.n.toLowerCase()} ${row.what}`] : [])];
  $("prop-line").innerHTML = `<p class="prop-held">${propNameChip("§§")} ${verb} ${heldChip(p)}</p><div class="prop-what">${prose(p.what)}</div>`;
  $("prop-art").setAttribute("aria-label", `${propPlain(p.what).replace(/\.$/, "")}${version.length ? ` (${version.join(", ")})` : ""}, from an armor stand named §§ ${verb} ${p.n}. Drag or use the arrow keys to turn it.`);
  $("prop-variant-bar").hidden = !kinds;
  if (kinds) {
    $("prop-variant-label").textContent = `Variant: ${kinds[propVariant]}`;
    $("prop-variant-how").textContent = PROP_SWITCH[p.k] || "Change the stand’s pose to switch.";
    $("prop-variant-try").innerHTML = kinds.map((n, i) => `<button type="button" class="name-chip" data-variant="${i}" aria-pressed="${i === propVariant}">${n}</button>`).join("");
  }
  // A second choice that goes with each variant: a button in each color.
  $("prop-row-bar").hidden = !row;
  if (row) {
    $("prop-row-label").textContent = `${row.n}: ${picked.n}${picked.is ? ` (${picked.is})` : ""}`;
    $("prop-row-how").textContent = row.how;
    $("prop-row-try").innerHTML = row.kinds.map(({ n, swatch, is }, i) => `<button type="button" class="collar-swatch" data-kind="${i}" style="background:${swatch}" title="${is ? `${n}: ${is}` : n}" aria-label="${is ? `${n}: ${is}` : n}" aria-pressed="${i === propRow}"></button>`).join("");
  }
  propView.show(`prop:${p.k}`, row ? propRow * (kinds ? kinds.length : 1) + propVariant : propVariant, { squish });
}

// Another prop starts as it comes: its first variant (or the one given), facing the way they all start (as another mob does), or its
// own (yaw).
function pickProp(k, variant = 0) {
  if (k === stand.prop && variant === propVariant) return;
  const turn = k !== stand.prop;
  stand.prop = k;
  propVariant = variant;
  propRow = turn ? 0 : propRow;
  if (turn) propView.turnBack(propOf(stand.prop).yaw);
  for (const x of $("props").querySelectorAll("button[data-prop]")) x.setAttribute("aria-pressed", x.dataset.prop === stand.prop);
  showProp(!turn);
  renderPropSearch();
  saveStand();
}
$("props").addEventListener("click", e => {
  const b = e.target.closest("button[data-prop]");
  if (b) pickProp(b.dataset.prop);
});

// The search: props by their item, what they are, their section, or a variant's name; picking one shows it (in that variant).
function propHits(q) {
  const has = s => s.toLowerCase().includes(q);
  return PROP_GROUPS.flatMap(g => g.items.filter(x => PROP_LOOKS[x.k]).map(x => {
    const kinds = PROP_VARIANTS[x.k] || [], v = kinds.findIndex(has);
    const rank = has(x.n) ? 0 : v >= 0 ? 1 : has(propPlain(x.what)) ? 2 : has(g.n) ? 3 : -1;
    return { x, g, rank, v: rank === 1 ? v : 0, deal: `${g.n} · ${rank === 1 ? kinds[v] : propFirst(x.what)}` };
  })).filter(h => h.rank >= 0).sort((a, b) => a.rank - b.rank);
}
// The tab's hits for q (lower case, trimmed) as buttons: its own results and the search across every tab's (src/search.js).
function propSearchRows(q) {
  const hits = propHits(q);
  return hits.map(({ x, v, deal }) => `
      <button type="button" class="search-hit" data-prop="${x.k}" data-variant="${v}"${x.k === stand.prop && v === propVariant ? ' aria-current="true"' : ""}>
        <span class="slot sm"><img class="ico" data-prop="${x.k}" src="${propSrc(x.k)}" alt="" width="32" height="32"></span>
        <span><span class="who">${esc(x.n)}</span><span class="deal">${esc(deal)}</span></span>
      </button>`);
}
function renderPropSearch() {
  const q = stand.query.trim().toLowerCase(), box = $("prop-results");
  if (!q) {
    box.innerHTML = `<p class="choice-hint">Type an item (“wool”), a prop (“snow globe”) or a section (“Halloween”), then pick it to put it on the stand.</p>`;
    return;
  }
  const rows = propSearchRows(q);
  box.innerHTML = rows.length
    ? rows.join("")
    : `<p class="choice-hint">No prop is anything like “${esc(stand.query.trim())}”.</p>`;
}
$("prop-results").addEventListener("click", e => {
  const b = e.target.closest("button[data-prop]");
  if (!b) return;
  pickProp(b.dataset.prop, Number(b.dataset.variant) || 0);
  refocus(`#prop-results button[data-prop="${b.dataset.prop}"][data-variant="${b.dataset.variant}"]`);
});
$("prop-search").addEventListener("input", e => { stand.query = e.target.value; renderPropSearch(); saveStand(); });
$("prop-search").value = stand.query;
$("prop-variant-try").addEventListener("click", e => {
  const b = e.target.closest("button[data-variant]");
  if (!b || Number(b.dataset.variant) === propVariant) return;
  propVariant = Number(b.dataset.variant);
  showProp(true);
  refocus(`#prop-variant-try button[data-variant="${propVariant}"]`);
});
$("prop-row-try").addEventListener("click", e => {
  const b = e.target.closest("button[data-kind]");
  if (!b || Number(b.dataset.kind) === propRow) return;
  propRow = Number(b.dataset.kind);
  showProp(true);
  refocus(`#prop-row-try button[data-kind="${propRow}"]`);
});
window.addEventListener("hashchange", drawPropPictures);
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]")) renderProps(); });

// Good to know: how props work, then the stand itself (howItWorks).
// Drawn again once the page has loaded: the item chips' pictures come from src/structure-data.js, which loads later (itemRef).
const renderStandFacts = () => { $("stand-facts").innerHTML = howItWorks("How props work", PROP_RULES.map(([l, t]) => [l, propRule(t)]), true)
  + howItWorks("The armor stand", STAND_RULES.map(([l, t]) => [l, prose(t)]), true); };
renderStandFacts();
addEventListener("load", renderStandFacts);
renderPropSearch();

propView.turnBack(propOf(stand.prop).yaw);
renderProps();
