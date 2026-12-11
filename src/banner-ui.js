/* ---------- Banners ----------
 * A banner designer: pick the banner's color, then add patterns in dyes, as a loom does, up to its 6 layers. The banner stands on
 * the armor stands' stage (turning, its flag swaying as the game's does), and the sections under it say what it's called, how to
 * make it in a loom step by step, where the banner patterns come from and what else banners do. Laid out as the Potions tab is.
 */
// What the tab shows as icons.
for (const [k, spec] of Object.entries({
  "bn:bricks": C("brick_block"), "bn:vine": L("vine_carried"), "bn:daisy": L("flower_oxeye_daisy"), "bn:gapple": L("golden_apple"),
  "bn:paper": L("paper"), "bn:stick": L("stick"), "bn:pattern": L("banner_pattern"),
  ...Object.fromEntries(Object.keys(BANNER_ITEMS).map(k => [`bn:item:${k}`, L(`${k}_banner_pattern`)])),
  ...Object.fromEntries(BANNER_COLORS.flatMap(c => [[`bn:dye:${c}`, L(`${dyeId(c)}_dye`)], [`bn:wool:${c}`, C(`${dyeId(c)}_wool`)], [`bn:banner:${c}`, L(`banner_${dyeId(c)}`)]])),
})) if (artReady(spec)) ICONS[k] = spec;
const bnIcon = k => (ICONS[k] ? k : "bn:pattern");

/* Names, as the game's tooltips have them */
const patternItemName = k => `${BANNER_ITEMS[k].n} Banner Pattern`;
const bannerFull = () => bnr.ominous || bnr.layers.length >= BANNER_MAX;
const lowerFirst = s => (s.startsWith("Mojang") ? s : s[0].toLowerCase() + s.slice(1));

// What's shown: the banner, or the shield with it on.
const shownTexture = (b, edition) => (onShield() ? shieldTexture(b, edition) : bannerTexture(b, edition));

// The flag's front, flat (20×40), as a picture: for the picker, the layers and the plan.
const bannerPics = new Map();
function bannerPic(b) {
  const tex = bannerTexture(b);
  if (!tex) return "data:,";
  if (bannerPics.has(tex)) return bannerPics.get(tex);
  const cv = Object.assign(document.createElement("canvas"), { width: 20, height: 40 }), img = new ImageData(20, 40);
  for (let y = 0; y < 40; y++) img.data.set(tex.px.subarray(((y + 1) * 64 + 1) * 4, ((y + 1) * 64 + 21) * 4), y * 80);
  cv.getContext("2d").putImageData(img, 0, 0);
  const url = cv.toDataURL();
  bannerPics.set(tex, url);
  return url;
}
const bannerImg = (b, cls = "bn-pic") => `<img class="${cls}" src="${bannerPic(b)}" alt="" width="20" height="40">`;
// The shield's front, flat (12×22, its rim and all), as a picture.
const shieldPics = new Map();
function shieldPic(b, edition = bnEdition()) {
  const tex = shieldTexture(b, edition);
  if (!tex) return "data:,";
  if (shieldPics.has(tex)) return shieldPics.get(tex);
  const cv = Object.assign(document.createElement("canvas"), { width: 12, height: 22 }), img = new ImageData(12, 22);
  for (let y = 0; y < 22; y++) img.data.set(tex.px.subarray(((y + 1) * 64 + 1) * 4, ((y + 1) * 64 + 13) * 4), y * 48);
  cv.getContext("2d").putImageData(img, 0, 0);
  const url = cv.toDataURL();
  shieldPics.set(tex, url);
  return url;
}
const shieldImg = (b, cls = "sh-pic", edition) => `<img class="${cls}" src="${shieldPic(b, edition)}" alt="" width="12" height="22">`;
// The banner, or the shield with it on, as the view picked has it: in the picker, the layers, the tooltip and the title.
const designImg = (b, size = "") => (onShield() ? shieldImg(b, `sh-pic ${size}`) : bannerImg(b, `bn-pic ${size}`));
const bannerUpTo = n => ({ base: bnr.base, layers: bnr.layers.slice(0, n), ominous: bnr.ominous && n >= bnr.layers.length });

/* The stage: the banner standing, as the game's model has it (the flag 20×40×1 hung from a bar, in front of the pole), turning by
 * dragging or the arrow keys. Its flag sways about its top as the game's does, over 5 seconds, unless the reader asks for less motion. */
const BANNER_CUBES = [
  { lo: [-10, -44, -2], size: [20, 40, 1], uv: [0, 0], flag: true },
  { lo: [-1, -42, -1], size: [2, 42, 2], uv: [44, 0] },
  { lo: [-10, -44, -1], size: [20, 2, 2], uv: [0, 42] },
];
const BANNER_LIT = 60 * EMITS, BANNER_YAW = 0.35, BANNER_FPS = 20, BANNER_MAX_SCALE = 6, SHIELD_MAX_SCALE = 8;
// How far the flag swings, by the time in seconds: the game's (-0.0125 + 0.01 cos) half turns, its sway taking 100 ticks.
const bannerSwing = t => (-0.0125 + 0.01 * Math.cos(2 * Math.PI * t / 5)) * Math.PI;
function bannerBoxes(tex, t) {
  return BANNER_CUBES.map(({ lo, size, uv, flag }) => ({
    lo: [lo[0], GROUND + lo[1], lo[2]], hi: [lo[0] + size[0], GROUND + lo[1] + size[1], lo[2] + size[2]],
    bone: flag ? { pivot: [0, GROUND - 44, -1.5], angles: [bannerSwing(t), 0, 0] } : undefined,
    color: (axis, side, fx, fy, fz) => {
      const n = skinTexel(uv, size, FACES[axis][side], fx, fy, fz);
      return tex.px[n + 3] < 128 ? -1 : BANNER_LIT + (tex.px[n] << 16 | tex.px[n + 1] << 8 | tex.px[n + 2]);
    },
  }));
}
function bannerScene(canvas, { onTurn = () => {} } = {}) {
  const ctx = canvas.getContext("2d");
  let tex = null, shield = false, yaw = BANNER_YAW, frame = 0, dragX = null, last = 0, clock = 0;
  const draw = () => {
    frame = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = dragX !== null ? 1 : Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1)));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (!tex) return;
    const scale = shield ? Math.min(SHIELD_MAX_SCALE, (h - MOB_FEET_UP - 18) / 26, (w - 40) / 20) : Math.min(BANNER_MAX_SCALE, (h - MOB_FEET_UP - 18) / 46, (w - 40) / 26);
    const view = { yaw, pitch: STAGE_PITCH, scale: scale * dpr, center: [0, GROUND, 0], origin: [canvas.width / 2, canvas.height - MOB_FEET_UP * dpr] };
    const boxes = shield ? shieldModel(tex, BANNER_LIT) : bannerBoxes(tex, calmMotion() ? 0 : clock);
    const out = renderScene(boxes, { ...view, width: canvas.width, height: canvas.height, shadows: [shield ? [0, 1, 7] : [0, 0, 3]] });
    ctx.putImageData(new ImageData(out, canvas.width, canvas.height), 0, 0);
  };
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const step = now => {
    requestAnimationFrame(step);
    if (!canvas.clientWidth || document.hidden || !tex || shield || calmMotion() || now - last < 1000 / BANNER_FPS - 2) return;
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    redraw();
  };
  requestAnimationFrame(step);
  new ResizeObserver(redraw).observe(canvas);
  const turnBy = by => { yaw += by; onTurn(); redraw(); };
  canvas.addEventListener("pointerdown", e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (dragX === null) return;
    const by = (e.clientX - dragX) * 0.015;
    dragX = e.clientX;
    turnBy(by);
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { dragX = null; redraw(); });
  canvas.addEventListener("keydown", e => {
    const by = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    turnBy(by);
  });
  // A shield doesn't sway: it's drawn again only when it changes or turns.
  return { show(t, onShield = false) { tex = t; shield = onShield; redraw(); } };
}
const bannerStage = $("banner-stage");
const bannerView = bannerScene($("banner-art"), { onTurn: () => bannerStage.classList.add("turned") });
bannerStage.style.setProperty("--ground", `url('${groundArt("plains")}')`);
function showBanner() {
  bannerView.show(shownTexture(bnr), onShield());
  $("banner-art").setAttribute("aria-label", `${onShield() ? `${shieldName()}, with the ${bannerName()} on it` : bannerName()}${bnr.layers.length && !ownOminous() ? `: ${bnr.layers.map(layerName).join(", ")}` : ""}. Drag or use the arrow keys to turn it.`);
}

/* Under the stage: the banner's color, and its layers, each of which can be moved or taken off */
const bnBtn = (attr, i, label, text, off = false) => `<button type="button" class="mc-btn sm bn-btn" data-${attr}="${i}" aria-label="${label}"${off ? " disabled" : ""}>${text}</button>`;
function renderBannerLayers() {
  $("banner-view-label").textContent = `Show: ${onShield() ? "Shield" : "Banner"}`;
  $("banner-view").innerHTML = [["banner", "Banner", bannerImg(bnr, "bn-pic xs")], ["shield", "Shield", shieldImg(bnr, "sh-pic xs")]]
    .map(([k, label, pic]) => `<button type="button" class="name-chip" data-view="${k}" aria-pressed="${k === bnr.view}">${pic}${label}</button>`).join("")
    // On a shield, a way to the Equipment tab with it in the player's off hand (it follows this tab there).
    + (onShield() ? `<button type="button" class="name-chip" data-equip="on">${iconImg("ui:armor_stand")}${gear.set.off && gear.set.off.banner ? "See it on the Equipment tab" : "Hold it on the Equipment tab"}</button>` : "");
  $("banner-base-label").textContent = `Banner: ${titled(bnr.base)}`;
  $("banner-base").innerHTML = BANNER_COLORS.map(c => dyeSwatch("base", c, c === bnr.base)).join("");
  const n = bnr.layers.length;
  $("banner-layers-label").textContent = ownOminous() ? "Layers: none" : bnr.ominous ? `Layers: ${n}, as the game has them` : `Layers: ${n} of ${BANNER_MAX}`;
  $("banner-layers").innerHTML = (ownOminous() ? `<p class="choice-hint">In Bedrock the ominous banner is an item of its own, drawn as one picture (this is the pack’s), with no layers.</p>` : n ? `<ol class="bn-layers">${bnr.layers.map((l, i) => `
    <li class="bn-layer">${designImg(bannerUpTo(i + 1), "sm")}
      <span class="bn-layer-name">${esc(layerName(l))}<span class="sub">${i + 1}. ${esc(bannerPattern(l[0]).say)}</span></span>
      ${bnr.ominous ? "" : `<span class="bn-layer-acts">${bnBtn("up", i, `Move ${esc(layerName(l))} down a layer`, "▲", i === 0)}${bnBtn("down", i, `Move ${esc(layerName(l))} up a layer`, "▼", i === n - 1)}${bnBtn("drop", i, `Take ${esc(layerName(l))} off`, "✕")}</span>`}
    </li>`).join("")}</ol>` : `<p class="choice-hint">No patterns yet: pick a dye and a pattern beside the banner to add one.</p>`) +
    `<div class="seg bn-acts">
      ${n && !bnr.ominous ? `<button type="button" class="name-chip" data-act="wash">${iconImg("site:Cauldron")}Wash off the last</button>` : ""}
      ${n ? `<button type="button" class="name-chip" data-act="clear">${bnr.ominous ? "Start a new banner" : "Take every layer off"}</button>` : ""}
      ${bnr.ominous ? "" : `<button type="button" class="name-chip" data-act="ominous">${bannerImg({ base: "white", layers: OMINOUS_LAYERS, ominous: true }, "bn-pic xs")}The ominous banner</button>`}
    </div>`;
}

/* Beside the stage: the dye for the next layer, then every pattern in it, over the banner's color */
function renderBannerPicker() {
  $("banner-name").textContent = onShield() ? shieldName() : bannerName();
  const full = bannerFull(), why = bnr.ominous ? "The ominous banner can’t go in a loom" : `A loom adds ${BANNER_MAX} layers at most`;
  const tile = p => `<button type="button" class="bn-tile" id="bn-${p.k}" data-add="${p.k}" aria-label="Add ${esc(layerName([p.k, bnr.ink]))}" title="${esc(layerName([p.k, bnr.ink]))}${p.item ? ` (needs the ${esc(patternItemName(p.item))})` : ""}"${full ? ` disabled` : ""}>
      ${designImg({ base: bnr.base, layers: [[p.k, bnr.ink]] })}</button>`;
  const groups = BANNER_GROUPS.filter(([g]) => g !== "corners").map(([g, title]) => {
    const list = BANNER_PATTERNS.filter(p => (g === "item" ? p.item : p.group === g || (g === "halves" && p.group === "corners")));
    return `<div><div class="cat-label">${title}</div><div class="bn-tiles">${list.map(tile).join("")}</div></div>`;
  }).join("");
  $("banner-picker").innerHTML = `
    <div>
      <div class="cat-label" id="banner-ink-label">Dye: ${titled(bnr.ink)}</div>
      <div class="seg" role="group" aria-labelledby="banner-ink-label">${BANNER_COLORS.map(c => dyeSwatch("ink", c, c === bnr.ink)).join("")}</div>
    </div>
    ${full ? `<p class="tag-note bn-full">${why}. ${bnr.ominous ? "Start a new banner to make one of your own." : "Take a layer off to add another."}</p>` : ""}
    ${groups}`;
}

/* The sections */
const BANNER_SECTIONS = [["about", "Overview"], ["loom", "Loom plan"], ["items", "Banner patterns"], ["uses", "Good to know"]];
const bannerSectionIcon = s => ({ about: bnIcon(`bn:banner:${bnr.base}`), loom: "site:Loom", items: "bn:pattern", uses: "shield" }[s]);
const bannerHead = (s, note = "") => sectionHead("banner-section-title", bannerSectionIcon(s), BANNER_SECTIONS.find(([k]) => k === s)[1], note);
// A fact row: its text a block for prose() (src/ui.js), left out when there is none.
const bnFact = (label, t) => (t ? `<div class="fact-row"><dt>${label}</dt><dd>${prose(t)}</dd></div>` : "");
// The edition's block of a both() (byEdition can't tell a { lead, points } from it).
const bnForEdition = v => (v && typeof v === "object" && ("java" in v || "bedrock" in v) ? v[state.edition] : v);
const bnSlot = b => `<span class="slot bn-slot">${bannerImg(b, "bn-pic sm")}</span>`;
const shSlot = b => `<span class="slot bn-slot">${shieldImg(b, "sh-pic sm")}</span>`;
const shownSlot = b => (onShield() ? shSlot(b) : bnSlot(b));
// What the layers need: each dye and how many, and each banner pattern.
const bannerDyes = () => BANNER_COLORS.map(c => [c, bnr.layers.filter(l => l[1] === c).length]).filter(([, n]) => n);
const bannerItemsUsed = () => [...new Set(bnr.layers.map(([k]) => bannerPattern(k).item).filter(Boolean))];
// The game's tooltip: its name, then its layers (Java lists the first 6 only). On a shield the name is the shield's, plain (a shield is
// common, the ominous banner uncommon), and Java lists the ominous banner's layers as any others (its name and rarity don't go on).
function bannerTooltip(shield = onShield()) {
  const own = ownOminous(), shown = own ? [] : bnEdition() === "java" ? bnr.layers.slice(0, 6) : bnr.layers;
  return `<div class="mc-tooltip">${shield ? shSlot(bnr) : bnSlot(bnr)}<div>
      <div class="tname ${bnr.ominous && !shield ? "bn-uncommon" : "plain"}">${esc(shield ? shieldName() : bannerName())}</div>
      ${shown.length ? `<ul>${shown.map(l => `<li class="bn-tip-layer">${esc(layerName(l))}</li>`).join("")}${shown.length < bnr.layers.length ? `<li class="bn-tip-layer">…</li>` : ""}</ul>` : ""}
    </div></div>
    <p class="tag-note sec-note">${own ? (shield ? "The ominous banner’s own picture, with no layers." : "An item of its own, with no layers.") : bnr.layers.length ? `${plural(bnr.layers.length, "layer")}, the first at the bottom.` : shield ? "Only the banner’s color." : "No patterns."}</p>`;
}

function bannerAbout() {
  const dyes = bannerDyes(), items = bannerItemsUsed(), n = bnr.layers.length;
  const stat = (label, value, sub) => factCell(label, value, sub, " text");
  return `${bannerHead("about", bnEdition() === "java" ? "Java Edition" : "Bedrock Edition")}
    ${factCells([
      stat("Layers", ownOminous() ? "–" : bnr.ominous ? `${n}` : `${n} of ${BANNER_MAX}`, ownOminous() ? "An item of its own" : bnr.ominous ? "More than a loom adds" : n >= BANNER_MAX ? "Full" : `Room for ${BANNER_MAX - n} more`),
      stat("Dyes", bnr.ominous ? "–" : `${n}`, bnr.ominous ? "Not made with dyes" : dyes.length ? esc(dyes.map(([c, k]) => `${k} ${titled(c)}`).join(", ")) : "None yet"),
      stat("Banner patterns", bnr.ominous ? "–" : `${items.length}`, items.length ? esc(items.map(k => BANNER_ITEMS[k].n).join(", ")) : "None needed"),
      onShield() ? stat("Made in", bnr.ominous ? "A crafting grid" : "A loom, then a grid", bnr.ominous ? "With a raid captain’s banner" : `${plural(n + 2, "step")}, with the banner and the shield`)
        : stat("Made in", bnr.ominous ? "No block" : "A loom", bnr.ominous ? "Carried by raid captains" : `${plural(n + 1, "step")}, with crafting the banner`),
    ])}
    <div class="cat-label sec-label">How the game shows it</div>
    ${bannerTooltip()}
    ${onShield() ? `<dl class="fact-list">
      ${bnr.ominous ? bnFact("Ominous banner", bnForEdition(SHIELD_FACTS.ominous)) : ""}
      ${bnFact("On a shield", SHIELD_FACTS.look)}
      ${bnFact("Its name", SHIELD_FACTS.name)}
      ${bnFact("Took a wrong one?", SHIELD_FACTS.only)}
    </dl>` : `<dl class="fact-list">
      ${bnr.ominous ? bnFact("Ominous banner", bnForEdition(BANNER_FACTS.ominous)) : ""}
      ${bnFact("Layers", bnForEdition(BANNER_FACTS.limit))}
      ${bnFact("Took a wrong one?", BANNER_FACTS.wash)}
    </dl>`}`;
}

// Loom plan: what it takes, then each layer as the loom adds it.
// With the shield shown, a last step puts the banner on a shield in a crafting grid.
function shieldStep(no) {
  return `
    <li class="step">
      <div class="step-top"><span class="step-no">Step ${no}</span><span class="chip cost">Crafting table</span></div>
      <div class="brew-row">${plainSlot("shield")}<span class="op">+</span>${bnSlot(bnr)}${iconImg("ui:arrow")}${shSlot(bnr)}</div>
      <div class="what">
        <div><span class="lbl">Craft:</span> a shield without patterns and the ${esc(bannerName())}, anywhere in the grid</div>
        <div><span class="lbl">Makes:</span> ${esc(shieldName())} <span class="sub">(the banner is used up)</span></div>
      </div>
    </li>`;
}
// Bedrock: the same layer in a crafting table, its grid beside the loom's (BANNER_GRIDS); under it on phones.
function bannerCraftStep([k, c], i) {
  if (bnEdition() !== "bedrock") return "";
  const item = bannerPattern(k).item, made = item && BANNER_ITEMS[item].made, rows = BANNER_GRIDS[k] || (made && "...|IDB|...");
  if (!rows) return "";
  const dye = titled(c) + " Dye", n = bannerGridDyes(k), anywhere = !BANNER_GRIDS[k], banner = bannerUpTo(i);
  const cell = ch => ch === "D" ? plainSlot(bnIcon(`bn:dye:${c}`), "sm") : ch === "B" ? `<span class="slot sm bn-cell">${bannerImg(banner, "bn-pic gr")}</span>`
    : ch === "I" ? (made[1] === "bn:gapple" ? glintSlot : plainSlot)(bnIcon(made[1]), "sm") : '<span class="slot sm"></span>';
  return `
      <div class="bn-craft">
        <div class="arrow-craft"><div class="craft-grid">${rows.replace(/\|/g, "").split("").map(cell).join("")}</div>${iconImg("ui:arrow")}${bnSlot(bannerUpTo(i + 1))}</div>
        <div class="what">
          <div><span class="lbl">Or in a crafting table:</span> ${anywhere ? `${esc(dye)} and ${esc(made[0])}, anywhere in the grid with the banner` : `${n} ${esc(dye)} laid out as shown${k === "border" ? ", the banner in the middle" : ", the banner in any empty slot"}`}</div>
          ${anywhere ? `<div><span class="lbl">Used up:</span> the ${esc(made[0])} too <span class="sub">(the loom keeps its banner pattern)</span></div>` : ""}
        </div>
      </div>`;
}
const shieldNeed = need => need("shield", "Shield", 1, "× 1, without patterns: 6 planks and an iron ingot");
const shieldRules = () => [["Shield", SHIELD_FACTS.shield], ["Putting it on", SHIELD_FACTS.apply], ["Which shields", SHIELD_FACTS.only], ["Shield repairs", SHIELD_FACTS.repair]];
function bannerLoom() {
  const need = (icon, name, n, sub) => `<div class="need-item">${countSlot(icon, n)}<span>${esc(name)}<span class="sub">${sub}</span></span></div>`;
  if (bnr.ominous) return onShield()
    ? `${bannerHead("loom", "1 step")}<div class="mob-lead">${prose({ lead: "The ominous banner can’t be made, only taken from a raid captain.", points: [bnForEdition(SHIELD_FACTS.ominous)] })}</div>
      <div class="need">${shieldNeed(need)}${need(bnIcon("bn:banner:white"), "Ominous Banner", 1, "× 1, from a raid captain")}</div>
      <ol class="steps bn-steps">${shieldStep(1)}</ol>
      <div class="final">${bannerTooltip()}</div>`
    : `${bannerHead("loom")}<div class="empty">${bannerImg({ base: "white", layers: OMINOUS_LAYERS, ominous: true })}<p>The ominous banner can’t be made.</p></div>
      <dl class="fact-list">${bnFact("Ominous banner", bnForEdition(BANNER_FACTS.ominous))}</dl>`;
  const items = bannerItemsUsed();
  const steps = [`
    <li class="step">
      <div class="step-top"><span class="step-no">Step 1</span><span class="chip cost">Crafting table</span></div>
      <div class="brew-row">${countSlot(bnIcon(`bn:wool:${bnr.base}`), 6)}<span class="op">+</span>${plainSlot("bn:stick")}${iconImg("ui:arrow")}${bnSlot(bannerUpTo(0))}</div>
      <div class="what"><div><span class="lbl">Craft:</span> 6 ${esc(titled(bnr.base))} Wool in two rows with a stick under the middle</div></div>
    </li>`, ...bnr.layers.map((l, i) => {
    const item = bannerPattern(l[0]).item, craft = bannerCraftStep(l, i);
    return `
    <li class="step">
      <div class="step-top"><span class="step-no">Step ${i + 2}</span><span class="chip cost">Loom</span></div>
      <div class="bn-ways${craft ? " two" : ""}"><div class="bn-loom">
      <div class="brew-row">${bnSlot(bannerUpTo(i))}<span class="op">+</span>${plainSlot(bnIcon(`bn:dye:${l[1]}`))}${item ? `<span class="op">+</span>${plainSlot(bnIcon(`bn:item:${item}`))}` : ""}${iconImg("ui:arrow")}${bnSlot(bannerUpTo(i + 1))}</div>
      <div class="what">
        <div><span class="lbl">Pattern:</span> ${esc(patternName(l[0]))} <span class="sub">(${esc(lowerFirst(bannerPattern(l[0]).say))})</span></div>
        <div><span class="lbl">Dye:</span> ${esc(titled(l[1]))} Dye</div>
        ${item ? `<div><span class="lbl">Banner pattern:</span> ${esc(patternItemName(item))} <span class="sub">(kept)</span></div>` : ""}
      </div></div>${craft}</div>
    </li>`;
  }), ...(onShield() ? [shieldStep(bnr.layers.length + 2)] : [])].join("");
  return `${bannerHead("loom", plural(bnr.layers.length + (onShield() ? 2 : 1), "step"))}
    <div class="need">
      ${need(bnIcon(`bn:wool:${bnr.base}`), `${titled(bnr.base)} Wool`, 6, "× 6, for the banner")}
      ${need("bn:stick", "Stick", 1, "× 1")}
      ${bannerDyes().map(([c, n]) => need(bnIcon(`bn:dye:${c}`), `${titled(c)} Dye`, n, `× ${n}, one a layer`)).join("")}
      ${items.map(k => need(bnIcon(`bn:item:${k}`), patternItemName(k), 1, "Not used up")).join("")}
      ${onShield() ? shieldNeed(need) : ""}
    </div>
    <ol class="steps bn-steps">${steps}</ol>
    <div class="final">${bannerTooltip()}</div>
    ${howItWorks(`How the loom works${onShield() ? ", and the shield" : ""}`, [["Banner", BANNER_FACTS.banner], ["Loom", BANNER_FACTS.loom], ["Using it", bnForEdition(BANNER_FACTS.how)],
      ["Layers", bnForEdition(BANNER_FACTS.limit)], ["Washing", BANNER_FACTS.wash], ...(onShield() ? shieldRules() : [])].map(([l, t]) => [l, prose(t)]), true)}`;
}

// Banner patterns: the ten items, how each is made or found; the banner's own first.
function bannerItems() {
  const used = bannerItemsUsed(), keys = [...used, ...Object.keys(BANNER_ITEMS).filter(k => !used.includes(k))];
  const pattern = k => BANNER_PATTERNS.find(p => p.item === k);
  const row = k => {
    const it = BANNER_ITEMS[k], p = pattern(k), how = it.made ? [`Craft from Paper and ${esc(it.made[0])}.`, it.note && esc(it.note)] : it.from.map(([, , what]) => esc(what));
    const chance = it.from ? it.from.map(f => f[3]).filter(Boolean).join(", ") : "";
    return `<li class="item-row${used.includes(k) ? " bn-used" : ""}">${plainSlot(bnIcon(`bn:item:${k}`), "sm")}
      <span class="item-name">${esc(patternItemName(k))}${[`Adds the ${esc(patternName(p.k))} (${esc(lowerFirst(p.say))}).`, ...how].filter(Boolean).map(x => `<span class="sub">${x}</span>`).join("")}</span>
      ${it.made ? `<span class="bn-recipe">${plainSlot("bn:paper", "sm")}<span class="op">+</span>${(it.made[1] === "bn:gapple" ? glintSlot : plainSlot)(bnIcon(it.made[1]), "sm")}</span>` : chance ? `<span class="item-chance">${chance}</span>` : `<span class="bn-recipe">${plainSlot("ui:emerald", "sm")}</span>`}</li>`;
  };
  return `${bannerHead("items", used.length ? `${used.length} in this banner` : "None in this banner")}
    <p class="mob-lead">Ten patterns need a banner pattern in the loom as well as a dye. It isn’t used up, and doesn’t stack.</p>
    <ul class="item-list wide">${keys.map(row).join("")}</ul>
    <p class="tag-note sec-note">Chances are for each chest or vault, the same in both editions. ${state.edition === "java" ? "Field Masoned and Bordure Indented have needed one since 1.21.2." : ""}</p>`;
}

// Good to know: what else a banner does.
function bannerUses() {
  return `${bannerHead("uses")}
    <dl class="fact-list">
      ${bnFact("Copies", bnForEdition(BANNER_FACTS.copy))}
      ${bnFact("Shields", { lead: SHIELD_FACTS.apply.lead, points: SHIELD_ON.points })}
      ${bnFact("Shield repairs", SHIELD_FACTS.repair)}
      ${bnFact("Washing", BANNER_FACTS.wash)}
      ${bnFact("Maps", bnForEdition(BANNER_FACTS.map))}
      ${bnFact("Placing", bnForEdition(BANNER_FACTS.place))}
      ${bnFact("Buying", BANNER_FACTS.buy)}
      ${bnFact("Ominous banner", bnForEdition(BANNER_FACTS.ominous))}
    </dl>
    ${bnr.ominous ? "" : `<div class="seg bn-acts"><button type="button" class="name-chip" data-act="ominous">${bannerImg({ base: "white", layers: OMINOUS_LAYERS, ominous: true }, "bn-pic xs")}Show the ominous banner</button></div>`}`;
}

function renderBannerResult() {
  const on = BANNER_SECTIONS.some(([k]) => k === bnr.section) ? bnr.section : "about";
  const body = { about: bannerAbout, loom: bannerLoom, items: bannerItems, uses: bannerUses }[on]();
  $("banner-result").innerHTML = `
    ${resultHead(shownSlot(bnr), esc(onShield() ? shieldName() : bannerName()), ownOminous() ? "Carried by raid captains" : bnr.layers.length ? esc(bnr.layers.map(layerName).join(" · ")) : "No patterns yet")}
    ${subTabs("banner", BANNER_SECTIONS.map(([k, title]) => [k, title, bannerSectionIcon(k)]), on, "Banner")}
    <section class="mob-section" id="banner-section" role="tabpanel" aria-labelledby="banner-tab-${on}">${body}</section>`;
}

// Search: patterns by either edition's name or by what they look like; picking one adds it.
// The tab's hits for q (lower case, trimmed) as buttons: its own results and the search across every tab's (src/search.js).
function bannerSearchRows(q) {
  const hits = BANNER_PATTERNS.filter(p => [p.n, p.be, p.say, p.item && patternItemName(p.item)].some(s => s && s.toLowerCase().includes(q)));
  return hits.map(p => `
      <button type="button" class="search-hit" data-add="${p.k}"${bannerFull() ? " disabled" : ""}>
        <span class="slot sm">${designImg({ base: bnr.base, layers: [[p.k, bnr.ink]] }, "sm")}</span>
        <span><span class="who">${esc(patternName(p.k))}</span><span class="deal">${esc(p.say)}${p.be && p.be !== patternName(p.k) ? ` · ${bnEdition() === "java" ? "Bedrock" : "Java"}: ${esc(bnEdition() === "java" ? p.be : p.n)}` : ""}${p.item ? ` · Needs the ${esc(patternItemName(p.item))}` : ""}</span></span>
      </button>`);
}
function renderBannerSearch() {
  const q = bnr.query.trim().toLowerCase(), box = $("banner-results");
  if (!q) {
    box.innerHTML = `<p class="choice-hint">Type a pattern’s name in either edition, or its shape (“stripe”, “corner”, “border”), then pick it to add it in the dye picked.</p>`;
    return;
  }
  const rows = bannerSearchRows(q);
  box.innerHTML = rows.length
    ? rows.join("")
    : `<p class="choice-hint">No pattern is called anything like “${esc(bnr.query.trim())}”.</p>`;
}

function renderBanner() {
  if (!tabOpen("banners", renderBanner)) return;
  renderBannerLayers();
  renderBannerPicker();
  renderBannerResult();
  renderBannerSearch();
  showBanner();
  saveBanner();
  // The Equipment tab's shield follows the banner.
  if (gear.set.off && gear.set.off.banner) renderGear();
}

/* What the buttons do */
function addLayer(k) {
  if (bannerFull() || !bannerPattern(k)) return;
  bnr.layers.push([k, bnr.ink]);
  renderBanner();
}
$("banner-picker").addEventListener("click", e => {
  const ink = e.target.closest("button[data-ink]"), add = e.target.closest("button[data-add]");
  if (ink) {
    bnr.ink = ink.dataset.ink;
    renderBanner();
    refocus(`#banner-picker button[data-ink="${bnr.ink}"]`);
  }
  if (add) {
    addLayer(add.dataset.add);
    refocus(bannerFull() ? "#banner-picker button[data-ink]" : `#bn-${add.dataset.add}`);
  }
});
$("banner-results").addEventListener("click", e => {
  const add = e.target.closest("button[data-add]");
  if (!add) return;
  addLayer(add.dataset.add);
  refocus(`#banner-results button[data-add="${add.dataset.add}"]`);
});
$("banner-view").addEventListener("click", e => {
  if (e.target.closest("button[data-equip]")) {
    if (!(gear.set.off && gear.set.off.banner)) pickGear("shield", null, { banner: true });
    else openGear("shield");
    location.hash = "equipment";
    showView();
    renderGear();
    $("view-equipment").scrollIntoView();
    return refocus("#gear-slot-off");
  }
  const b = e.target.closest("button[data-view]");
  if (!b) return;
  bnr.view = b.dataset.view;
  renderBanner();
  refocus(`#banner-view button[data-view="${bnr.view}"]`);
});
$("banner-base").addEventListener("click", e => {
  const b = e.target.closest("button[data-base]");
  if (!b) return;
  bnr.base = b.dataset.base;
  if (bnr.ominous) { bnr.ominous = false; bnr.layers = []; }
  renderBanner();
  refocus(`#banner-base button[data-base="${bnr.base}"]`);
});
function bannerAct(act) {
  if (act === "wash") bnr.layers.pop();
  if (act === "clear") { bnr.layers = []; bnr.ominous = false; }
  if (act === "ominous") { bnr.base = "white"; bnr.layers = OMINOUS_LAYERS.map(l => [...l]); bnr.ominous = true; }
  renderBanner();
}
$("banner-layers").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || bnr.ominous && !b.dataset.act) return;
  const i = Number(b.dataset.up ?? b.dataset.down ?? b.dataset.drop), L_ = bnr.layers;
  if (b.dataset.act) return bannerAct(b.dataset.act), refocus(`#banner-layers button[data-act]`);
  if (b.dataset.up !== undefined && i > 0) [L_[i - 1], L_[i]] = [L_[i], L_[i - 1]];
  if (b.dataset.down !== undefined && i < L_.length - 1) [L_[i + 1], L_[i]] = [L_[i], L_[i + 1]];
  if (b.dataset.drop !== undefined) L_.splice(i, 1);
  renderBanner();
  const to = b.dataset.up !== undefined ? i - 1 : b.dataset.down !== undefined ? i + 1 : Math.min(i, L_.length - 1);
  refocus(to >= 0 && L_.length ? `#banner-layers button[data-drop="${to}"]` : "#banner-base button[aria-pressed=true]");
});
const pickBannerSection = k => {
  bnr.section = k;
  renderBannerResult();
  saveBanner();
  refocus(`#banner-tab-${k}`);
};
$("banner-result").addEventListener("click", e => {
  const tab = e.target.closest("button[data-section]"), act = e.target.closest("button[data-act]");
  if (tab) pickBannerSection(tab.dataset.section);
  if (act) bannerAct(act.dataset.act);
});
$("banner-result").addEventListener("keydown", e => {
  if (!e.target.closest("[role=tab]")) return;
  const i = BANNER_SECTIONS.findIndex(([k]) => k === bnr.section), n = BANNER_SECTIONS.length;
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  pickBannerSection(BANNER_SECTIONS[to % n][0]);
});
$("banner-search").addEventListener("input", e => { bnr.query = e.target.value; renderBannerSearch(); saveBanner(); });
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]")) renderBanner(); });

$("banner-search").value = bnr.query;
bannerArtReady.then(renderBanner);
