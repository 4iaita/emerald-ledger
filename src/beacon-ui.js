/* ---------- Beacon ----------
 * A beacon planner: its pyramid's layers (1 to 4) and what each is made of, its powers, and a stack of glass over it that colors its
 * beam. The pyramid, the beacon and its beam stand on the armor stands' stage, turning by dragging; the sections under it say how many
 * blocks it takes, how far it reaches and for how long, and what color the beam comes out. Laid out as the Decorated Pots tab is.
 */
// What the tab shows as icons.
for (const [k, spec] of Object.entries({
  ...Object.fromEntries(BEACON_BASES.map(b => [`bcn:block:${b.k}`, C(b.tex)])),
  ...Object.fromEntries(BEACON_BASES.map(b => [`bcn:item:${b.k}`, L(b.item)])),
  ...Object.fromEntries(BEACON_GLASS.map(g => [`bcn:glass:${g.k}`, C(g.tex)])),
  "bcn:star": L("nether_star"), "bcn:obsidian": C("obsidian"), "bcn:glass": C("glass"),
})) if (artReady(spec)) ICONS[k] = spec;
if (typeof EFFECT_ART !== "undefined") for (const p of [...BEACON_POWERS, BEACON_REGEN]) if (EFFECT_ART[p.k]) iconCache[`fx:${p.fx}`] = EFFECT_ART[p.k];
const powerIcon = p => `fx:${p.fx}`;

// The plan: how many layers, each layer's block (top first), the powers (secondary: "regeneration", "two" for the primary at II, or
// null), the glass over it (bottom first), which section shows and what the search has in it.
const BEACON_MAX_GLASS = 8;
const bcn = { tier: 4, layers: ["iron", "iron", "iron", "iron"], primary: "speed", secondary: null, stack: [], section: "about", query: "" };
const BEACON_KEY = "beacon-v1";
try { Object.assign(bcn, JSON.parse(localStorage.getItem(BEACON_KEY) || "{}")); } catch (_) {}
bcn.tier = [1, 2, 3, 4].includes(bcn.tier) ? bcn.tier : 4;
bcn.layers = BEACON_LAYERS.map((_, i) => beaconBase(Array.isArray(bcn.layers) ? bcn.layers[i] : "iron").k);
if (!beaconPower(bcn.primary) || bcn.primary === "regeneration") bcn.primary = null;
if (!["regeneration", "two"].includes(bcn.secondary)) bcn.secondary = null;
bcn.stack = (Array.isArray(bcn.stack) ? bcn.stack : []).filter(beaconGlass).slice(0, BEACON_MAX_GLASS);
if (typeof bcn.query !== "string") bcn.query = "";
const saveBeacon = () => { try { localStorage.setItem(BEACON_KEY, JSON.stringify(bcn)); } catch (_) {} };
const bcnEdition = () => (state.edition === "bedrock" ? "bedrock" : "java");
// A text block in the edition picked: { java, bedrock } of blocks (byEdition can't tell one from a { lead, points } block).
const bcnText = v => (v && typeof v === "object" && !Array.isArray(v) && ("java" in v || "bedrock" in v) ? v[bcnEdition()] : v);

/* What the plan comes to */
// The powers that work on this pyramid: a primary needs its tier; the secondary needs 4 layers and a primary.
const livePrimary = () => (bcn.primary && beaconPower(bcn.primary).tier <= bcn.tier ? beaconPower(bcn.primary) : null);
const liveSecondary = () => (bcn.tier === 4 && livePrimary() ? bcn.secondary : null);
const beamOff = () => bcn.stack.some(k => beaconGlass(k).stops);
// The effects players get: [power, level], the primary at II when the secondary is "two".
function beaconEffects() {
  if (beamOff()) return [];
  const p = livePrimary(), s = liveSecondary();
  if (!p) return [];
  return s === "two" ? [[p, 2]] : s === "regeneration" ? [[p, 1], [BEACON_REGEN, 1]] : [[p, 1]];
}
const effectName = ([p, level]) => `${p.n} ${level === 2 ? "II" : "I"}`;
const layersUsed = () => bcn.layers.slice(0, bcn.tier);
// Blocks of each kind: [base, count], in BEACON_BASES' order.
function beaconCounts() {
  const n = {};
  layersUsed().forEach((k, i) => { n[k] = (n[k] || 0) + BEACON_LAYERS[i] ** 2; });
  return BEACON_BASES.filter(b => n[b.k]).map(b => [b, n[b.k]]);
}
const beamTop = () => { const c = beamColors(bcn.stack); return beamOff() ? null : c.length ? c[c.length - 1][0] : BEAM_WHITE; };
const stacks = n => (n >= 64 ? ` (${Math.floor(n / 64)} stack${n >= 128 ? "s" : ""}${n % 64 ? ` + ${n % 64}` : ""})` : "");
const glassName = k => beaconGlass(k).n;
const colorName = c => (c === null ? "No beam" : c === BEAM_WHITE ? "White" : beamHex(c).toUpperCase());
const swatch = c => `<span class="bc-swatch${c === null ? " off" : ""}" style="${c === null ? "" : `background:${beamHex(c)}`}" aria-hidden="true"></span>`;

/* The pack's textures, read whole (art() leaves out texels under alpha 64, which is most of a glass block) */
const bcTexCache = {};
function bcTex(name) {
  if (!(name in bcTexCache)) bcTexCache[name] = ART[name] ? Uint8ClampedArray.from(atob(ART[name]), c => c.charCodeAt(0)) : null;
  return bcTexCache[name];
}
const bcMod = v => ((Math.floor(v) % 16) + 16) % 16;
// A block's texel where a point of a face is: the faces across x and z show (z or x, y), the top and bottom (x, z). Blocks lie on the
// grid: their edges at whole blocks from the ground up and half blocks either side of the middle.
const texelAt = (tex, axis, x, y, z) => {
  const u = axis === 0 ? z + 8 : x + 8, v = axis === 1 ? z + 8 : y - GROUND, n = (bcMod(v) * 16 + bcMod(u)) * 4;
  return n;
};
const solidTexel = (name, lit) => (axis, side, x, y, z) => {
  const tex = bcTex(name);
  if (!tex) return lit + 0x808080;
  const n = texelAt(tex, axis, x, y, z);
  return tex[n + 3] < 128 ? -1 : lit + (tex[n] << 16 | tex[n + 1] << 8 | tex[n + 2]);
};
// A glass texel: its color, and how solid it is as glass is told (in EMITS).
const glassTexel = name => (axis, side, x, y, z) => {
  const tex = bcTex(name);
  if (!tex) return -1;
  const n = texelAt(tex, axis, x, y, z);
  return tex[n + 3] ? tex[n + 3] * EMITS + (tex[n] << 16 | tex[n + 1] << 8 | tex[n + 2]) : -1;
};
// A box's color as a function of the face and where on it, from 0 to 1 along each axis, turned into a point in the scene.
const inScene = (lo, hi, f) => (axis, side, fx, fy, fz) => f(axis, side, lo[0] + fx * (hi[0] - lo[0]), lo[1] + fy * (hi[1] - lo[1]), lo[2] + fz * (hi[2] - lo[2]));
const sceneBox = (lo, hi, f, more = {}) => ({ lo, hi, color: inScene(lo, hi, f), ...more });

// The beam's texture as how bright each texel is, 0.7 to 1 (the pack's is tinted; the game colors it).
let beamShade = null;
function beamTexel(u, v) {
  if (!beamShade) {
    const tex = bcTex("beacon_beam");
    const lum = Array.from({ length: 256 }, (_, i) => (tex ? tex[i * 4] + tex[i * 4 + 1] + tex[i * 4 + 2] : 765));
    const most = Math.max(...lum), least = Math.min(...lum);
    beamShade = lum.map(l => 0.7 + 0.3 * (most > least ? (l - least) / (most - least) : 1));
  }
  return beamShade[bcMod(v) * 16 + bcMod(u)];
}
const tintBy = (c, k) => [16, 8, 0].reduce((out, s) => out | Math.min(255, Math.round((c >> s & 255) * k)) << s, 0);

/* The scene: the pyramid's layers (each one box, its blocks' texture tiled over it), the beacon on top (the game's model: a glass
 * shell, obsidian along its bottom, the glowing core in it), the glass over it, and the beam: a bright core 0.4 of a block across and a
 * faint glow round it half a block across, as Java's BeaconRenderer draws it, each block's in its color so far, going on up. at: the
 * seconds gone by. As in Java, the core turns 45 degrees a second (it's square, so it looks the same every 2 seconds) and its texture,
 * which repeats every 0.4 of a block, scrolls up 4 times its height a second; the glow keeps still. */
const BEACON_LIT = 60 * EMITS, BEAM_UP = 4000, BEAM_TURN = Math.PI / 4, BEAM_SCROLL = 4;
function beaconBoxes({ tier, layers, stack }, { lit = BEACON_LIT, beam = true, at = 0 } = {}) {
  const boxes = [];
  layers.slice(0, tier).forEach((k, i) => {
    const half = BEACON_LAYERS[i] * 8, bottom = GROUND - 16 * (tier - 1 - i);
    boxes.push(sceneBox([-half, bottom - 16, -half], [half, bottom, half], solidTexel(beaconBase(k).tex, lit)));
  });
  const top = GROUND - 16 * tier;
  boxes.push(...beaconBlock(top, lit));
  const colors = beamColors(stack), off = colors.some(([c]) => c === null);
  stack.forEach((k, j) => {
    const g = beaconGlass(k), lo = top - 16 * (j + 2), hi = top - 16 * (j + 1), glass = glassTexel(g.tex);
    // The faces between two of the same glass aren't drawn, as in the game.
    const shown = (axis, side, x, y, z) => (axis === 1 && (side ? stack[j - 1] : stack[j + 1]) === k ? -1 : glass(axis, side, x, y, z));
    boxes.push(sceneBox([-8, lo, -8], [8, hi, 8], shown, { glass: true, culled: true }));
  });
  if (beam && !off) {
    const parts = [[top - 16, top, BEAM_WHITE], ...colors.map(([c], j) => [top - 16 * (j + 2), top - 16 * (j + 1), c])];
    parts.push([top - 16 * (stack.length + 1) - BEAM_UP, top - 16 * (stack.length + 1), colors.length ? colors[colors.length - 1][0] : BEAM_WHITE]);
    for (const [lo, hi, c] of parts) {
      const scroll = at * BEAM_SCROLL * 16, bones = [{ pivot: [0, 0, 0], angles: [0, (at * BEAM_TURN) % (Math.PI / 2), 0] }];
      boxes.push(sceneBox([-3.2, lo, -3.2], [3.2, hi, 3.2], (axis, side, x, y, z) => tintBy(c, beamTexel((axis === 0 ? z : x) / 6.4 * 16 + 8, (GROUND - y) / 6.4 * 16 - scroll)), { glow: true, bones }));
      boxes.push(sceneBox([-4, lo, -4], [4, hi, 4], () => 40 * EMITS + c, { beam: true }));
    }
  }
  return boxes;
}
// The beacon block standing with its bottom at y: Java's beacon model (glass 16 across, obsidian 12 across and 3 high, the core 10
// across and 11 high on it).
function beaconBlock(y, lit = BEACON_LIT) {
  return [
    sceneBox([-6, y - 3, -6], [6, y, 6], solidTexel("obsidian", lit)),
    sceneBox([-5, y - 14, -5], [5, y - 3, 5], solidTexel("beacon", 0), { glow: true }),
    sceneBox([-8, y - 16, -8], [8, y, 8], glassTexel("glass"), { glass: true, culled: true }),
  ];
}

// The beacon's icon, as the inventory shows a block.
const BEACON_ICON = 64;
ICONS["bcn:beacon"] = { gen: () => {
  const px = renderScene(beaconBlock(GROUND, 170 * EMITS), { yaw: Math.PI / 4, pitch: 0.55, scale: BEACON_ICON / 27, center: [0, GROUND - 8, 0], origin: [BEACON_ICON / 2, BEACON_ICON / 2], width: BEACON_ICON, height: BEACON_ICON });
  return Array.from({ length: BEACON_ICON * BEACON_ICON }, (_, i) => (px[i * 4 + 3] > 40 ? [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]] : null));
} };

/* The stage: the pyramid and its beam, turning by dragging or the arrow keys. It's framed for the widest the pyramid gets as it turns,
 * so it doesn't grow and shrink. */
// The pyramid's nearest corner stands this far over the stage's bottom; over the top glass the beam shows at least this far (CSS pixels).
const BEACON_YAW = 0.6, BEACON_PITCH = 0.3, BEACON_MAX_SCALE = 6, BEACON_FOOT = 12, BEACON_HEADROOM = 36, BEACON_FPS = 20;
function beaconScene(canvas, { onTurn = () => {} } = {}) {
  const ctx = canvas.getContext("2d");
  let plan = null, yaw = BEACON_YAW, frame = 0, dragX = null, clock = 0, last = 0, view = null;
  // The whole scene takes up to 75 ms (4 layers, twice the pixels), so as the beam moves only the strip it's in is drawn again: what's
  // in front of it and behind it there is drawn with it, the same as in the whole picture.
  const beamStrip = () => {
    if (!view || !plan) return;
    const half = Math.ceil(4 * Math.SQRT2 * view.scale) + 2, x0 = Math.max(0, Math.floor(view.origin[0]) - half), w = Math.min(canvas.width - x0, 2 * half);
    if (w <= 0) return;
    const out = renderScene(beaconBoxes(plan, { at: clock }), { ...view, origin: [view.origin[0] - x0, view.origin[1]], width: w, height: canvas.height });
    ctx.putImageData(new ImageData(out, w, canvas.height), x0, 0);
  };
  const draw = () => {
    frame = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = dragX !== null ? 1 : Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1)));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (!plan) return;
    // The nearest corner of the bottom layer comes down this far under the middle of the ground, and the top of the glass goes up this far.
    const wide = BEACON_LAYERS[plan.tier - 1] * 16 * Math.SQRT2, below = wide / 2 * Math.sin(BEACON_PITCH);
    const above = 16 * (plan.tier + 1 + plan.stack.length) * Math.cos(BEACON_PITCH) + 8 * Math.SQRT2 * Math.sin(BEACON_PITCH);
    const scale = Math.min(BEACON_MAX_SCALE, (w - 40) / wide, (h - BEACON_FOOT - BEACON_HEADROOM) / (below + above));
    view = { yaw, pitch: BEACON_PITCH, scale: scale * dpr, center: [0, GROUND, 0], origin: [canvas.width / 2, (h - BEACON_FOOT - below * scale) * dpr] };
    const out = renderScene(beaconBoxes(plan, { at: clock }), { ...view, width: canvas.width, height: canvas.height });
    ctx.putImageData(new ImageData(out, canvas.width, canvas.height), 0, 0);
  };
  const redraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  // The beam moves on its own, unless the reader asks for less motion, the stage is hidden or the beam is off.
  const step = now => {
    requestAnimationFrame(step);
    if (!canvas.clientWidth || document.hidden || !plan || frame || calmMotion() || now - last < 1000 / BEACON_FPS - 2) return;
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!plan.stack.some(k => beaconGlass(k).stops)) beamStrip();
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
  return { show(p) { plan = p; redraw(); } };
}
const beaconStage = $("beacon-stage");
const beaconView = beaconScene($("beacon-art"), { onTurn: () => beaconStage.classList.add("turned") });
beaconStage.style.setProperty("--ground", `url('${groundArt("plains")}')`);
function showBeacon() {
  beaconView.show({ tier: bcn.tier, layers: [...bcn.layers], stack: [...bcn.stack] });
  const fx = beaconEffects();
  $("beacon-art").setAttribute("aria-label", `A beacon on a pyramid of ${plural(bcn.tier, "layer")} (${beaconCounts().map(([b, n]) => `${n} ${b.n}`).join(", ")})` +
    `${bcn.stack.length ? `, under ${bcn.stack.map(glassName).join(", ")}` : ""}. ${beamOff() ? "Its beam is stopped." : `Its beam is ${colorName(beamTop())}.`}` +
    ` ${fx.length ? `It gives ${fx.map(effectName).join(" and ")}.` : ""} Drag or use the arrow keys to turn it.`);
}

/* Under the stage: the layers, the powers and the glass in the beam */
function renderBeaconBars() {
  const p = livePrimary(), s = liveSecondary(), lockedS = bcn.tier < 4 || !p;
  $("beacon-primary-label").textContent = `Primary${p ? `: ${p.n}` : ""}`;
  $("beacon-primary").innerHTML = BEACON_POWERS.map(q => {
    const off = q.tier > bcn.tier;
    return `<button type="button" class="name-chip" data-primary="${q.k}" aria-pressed="${bcn.primary === q.k && !off}"${off ? ` disabled title="Needs ${plural(q.tier, "layer")}" aria-label="${q.n}: needs ${plural(q.tier, "layer")}"` : ""}>${iconImg(powerIcon(q))}${q.n}</button>`;
  }).join("");
  $("beacon-secondary-label").textContent = `Secondary${bcn.tier < 4 ? ": needs 4 layers" : p ? "" : ": pick a primary first"}`;
  const two = [["regeneration", powerIcon(BEACON_REGEN), "Regeneration"], ["two", p ? powerIcon(p) : "fx:Speed", `${p ? p.n : "The primary"} II`]];
  $("beacon-secondary").innerHTML = two.map(([k, ico, n]) => `<button type="button" class="name-chip" data-secondary="${k}" aria-pressed="${s === k}"${lockedS ? ` disabled aria-label="${n}${bcn.tier < 4 ? ": needs 4 layers" : ""}"` : ""}>${iconImg(ico)}${esc(n)}</button>`).join("");
  $("beacon-tiers-label").textContent = `Pyramid: ${plural(bcn.tier, "layer")}`;
  $("beacon-tiers").innerHTML = [1, 2, 3, 4].map(t => `<button type="button" class="name-chip" data-tier="${t}" aria-pressed="${t === bcn.tier}">${iconImg(`bcn:block:${bcn.layers[t - 1]}`)}${plural(t, "layer")} · ${beaconBlocks(t)} blocks</button>`).join("");
  const top = beamTop();
  $("beacon-stack-label").innerHTML = `Glass: ${bcn.stack.length ? `${plural(bcn.stack.length, "block")} · ` : ""}${swatch(top)}${esc(top === null ? "beam stopped" : colorName(top) === "White" ? "white beam" : `beam ${colorName(top)}`)}`;
  $("beacon-stack").innerHTML = bcn.stack.length
    ? `${bcn.stack.map((k, j) => `<button type="button" class="name-chip" data-drop="${j}" title="Take it out">${iconImg(`bcn:glass:${k}`)}${j + 1}. ${esc(glassName(k).replace(" Stained Glass", ""))}</button>`).join("")}
      <button type="button" class="name-chip" data-drop="all">Take it all out</button>`
    : `<span class="choice-hint">None: the beam is white. Add glass to color it.</span>`;
}

/* Beside the stage: each layer's block, and the glass to add */
function renderBeaconPicker() {
  const tile = (attrs, icon, label, pressed, disabled = false) =>
    `<button type="button" class="slot slot-btn" ${attrs} data-name="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${pressed}"${disabled ? ' aria-disabled="true"' : ""}>${iconImg(icon)}</button>`;
  const layerRow = i => `
    <div class="bc-layer"><span class="bc-layer-name">${i ? `Layer ${i + 1}` : "Top"} <span class="sub">${BEACON_LAYERS[i]}×${BEACON_LAYERS[i]}</span></span>
      <div class="slot-grid">${BEACON_BASES.map(b => tile(`data-layer="${i}" data-base="${b.k}"`, `bcn:block:${b.k}`, `${b.n} for ${i ? `layer ${i + 1}` : "the top layer"}`, bcn.layers[i] === b.k)).join("")}</div>
    </div>`;
  const same = layersUsed().every(k => k === bcn.layers[0]);
  $("beacon-picker").innerHTML = `
    <div>
      <div class="cat-label">Pyramid, top down</div>
      ${BEACON_LAYERS.slice(0, bcn.tier).map((_, i) => layerRow(i)).join("")}
      ${same || bcn.tier === 1 ? "" : `<button type="button" class="name-chip" data-act="same">${iconImg(`bcn:block:${bcn.layers[0]}`)}Every layer as the top</button>`}
    </div>
    <div>
      <div class="cat-label">Add glass over it${bcn.stack.length >= BEACON_MAX_GLASS ? ` <span class="sub">${BEACON_MAX_GLASS} at most here</span>` : ""}</div>
      <div class="slot-grid">${BEACON_GLASS.map(g => tile(`data-glass="${g.k}"`, `bcn:glass:${g.k}`, g.n, false, bcn.stack.length >= BEACON_MAX_GLASS)).join("")}</div>
    </div>`;
}

/* The sections */
const BEACON_SECTIONS = [["about", "Overview"], ["pyramid", "Pyramid"], ["powers", "Powers"], ["beam", "Beam"], ["uses", "Good to know"]];
const bcnSectionIcon = s => ({ about: "bcn:beacon", pyramid: `bcn:block:${bcn.layers[0]}`, powers: livePrimary() ? powerIcon(livePrimary()) : "fx:Speed", beam: `bcn:glass:${bcn.stack.length ? bcn.stack[bcn.stack.length - 1] : "white"}`, uses: "ui:crafting" }[s]);
const bcnHead = (s, note = "") => sectionHead("beacon-section-title", bcnSectionIcon(s), BEACON_SECTIONS.find(([k]) => k === s)[1], note);
// A fact row: its text a block for prose() (src/ui.js), left out when there is none.
const bcFact = (label, t) => (t ? `<div class="fact-row"><dt>${label}</dt><dd>${prose(t)}</dd></div>` : "");
const bcStat = (label, value, sub) => factCell(label, value, sub, " text");
const rangeSay = t => { const r = beaconRange(t, bcnEdition()); return r.near === r.far ? `${r.near} blocks` : `${r.near}–${r.far} blocks`; };
const rangeMore = t => { const r = beaconRange(t, bcnEdition()); return r.near === r.far ? "Each way, out from the beacon" : `${r.near} south and east, ${r.far} north and west`; };
const edNote = () => (bcnEdition() === "java" ? "Java Edition" : "Bedrock Edition");
const effectRow = ([p, level]) => `<li class="item-row">${plainSlot(powerIcon(p), "sm")}<span class="item-name">${esc(effectName([p, level]))}<span class="sub">${esc(p.say)}</span></span><span class="item-chance">${beaconSeconds(bcn.tier, bcnEdition())} s</span></li>`;

function beaconAbout() {
  const fx = beaconEffects(), t = bcn.tier, top = beamTop();
  return `${bcnHead("about", edNote())}
    ${factCells([
      bcStat("Pyramid", `${beaconBlocks(t)} blocks`, plural(t, "layer")),
      bcStat("Range", rangeSay(t), rangeMore(t)),
      bcStat("Effects last", `${beaconSeconds(t, bcnEdition())} s`, "Given again every 4 s"),
      bcStat("Beam", top === null ? "Off" : colorName(top), top === null ? "Tinted glass stops it" : bcn.stack.length ? plural(bcn.stack.length, "glass block") : "No glass over it"),
    ])}
    <div class="cat-label sec-label">What players in range get</div>
    ${fx.length ? `<ul class="item-list wide">${fx.map(effectRow).join("")}</ul>`
      : beamOff() ? emptyState("bcn:glass:tinted", "Nothing: tinted glass stops the beam, and a beacon without a beam gives no powers.")
      : bcn.primary ? emptyState(powerIcon(beaconPower(bcn.primary)), `Nothing yet: ${beaconPower(bcn.primary).n} needs ${plural(beaconPower(bcn.primary).tier, "layer")}. Pick another primary power.`)
      : emptyState("fx:Speed", "Nothing yet: pick a primary power.")}
    ${t === 4 && livePrimary() && !liveSecondary() && !beamOff() ? `<p class="tag-note sec-note">With 4 layers it can also give Regeneration I, or ${esc(livePrimary().n)} II: pick a secondary power.</p>` : ""}
    <dl class="fact-list">
      ${bcFact("Range", BEACON_FACTS.range)}
      ${bcFact("Players", BEACON_FACTS.players)}
      ${bcFact("Paying", BEACON_FACTS.pay)}
    </dl>`;
}

// Pyramid: the layers, what they take, and every size side by side.
function beaconPyramid() {
  const counts = beaconCounts(), t = bcn.tier;
  const rows = BEACON_LAYERS.slice(0, t).map((w, i) => `<tr><td>${i ? `Layer ${i + 1}` : "Top"}</td><td>${w}×${w}</td><td>${w * w}</td><td>${iconImg(`bcn:block:${bcn.layers[i]}`, "ico bc-ico")}${esc(beaconBase(bcn.layers[i]).n)}</td></tr>`).join("");
  const need = ([b, n]) => `<div class="need-item">${plainSlot(`bcn:block:${b.k}`)}<span>${esc(b.n)}<span class="sub">× ${n}${stacks(n)}: ${n * 9} ${esc(b.itemN.toLowerCase())}s</span></span></div>`;
  const tiers = [1, 2, 3, 4].map(n => `<tr${n === t ? ' class="on"' : ""}><td>${plural(n, "layer")}</td><td>${beaconBlocks(n)}</td><td>${rangeSay(n)}</td><td>${beaconSeconds(n, bcnEdition())} s</td><td>${esc([...BEACON_POWERS.filter(p => p.tier === n).map(p => p.n), ...(n === 4 ? ["Regeneration or a primary at II"] : [])].join(", "))}</td></tr>`).join("");
  return `${bcnHead("pyramid", `${beaconBlocks(t)} blocks`)}
    <div class="need">${counts.map(need).join("")}</div>
    <table class="bc-table">
      <thead><tr><th>Layer</th><th>Size</th><th>Blocks</th><th>Made of</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="mob-lead">${prose(BEACON_FACTS.layers)}</div>
    <div class="cat-label sec-label">Every size</div>
    <table class="bc-table">
      <thead><tr><th>Pyramid</th><th>Blocks</th><th>Range</th><th>Effects last</th><th>Adds</th></tr></thead>
      <tbody>${tiers}</tbody>
    </table>
    <dl class="fact-list">
      ${bcFact("Blocks", BEACON_FACTS.base)}
      ${bcFact("Sharing", BEACON_FACTS.share)}
    </dl>`;
}

// Powers: every one, which it has, and paying for them.
function beaconPowers() {
  const p = livePrimary(), s = liveSecondary();
  const row = q => {
    const on = (p && p.k === q.k) || (q.k === "regeneration" && s === "regeneration"), locked = q.tier > bcn.tier;
    const level = p && p.k === q.k && s === "two" ? " II" : on ? " I" : "";
    return `<li class="item-row${on ? " bc-used" : ""}">${plainSlot(powerIcon(q), "sm")}<span class="item-name">${esc(q.n)}${level}${on ? ' <span class="sub">Picked</span>' : ""}<span class="sub">${esc(q.say)}</span></span><span class="item-chance">${locked ? `${q.tier} layers` : q.k === "regeneration" ? "Secondary" : "Primary"}</span></li>`;
  };
  return `${bcnHead("powers", beaconEffects().map(effectName).join(" + ") || "None")}
    <p class="mob-lead">The primary power is level I. With 4 layers a secondary is added: Regeneration I, or the primary again, which makes it level II.</p>
    <ul class="item-list wide">${[...BEACON_POWERS, BEACON_REGEN].map(row).join("")}</ul>
    <div class="cat-label sec-label">To set them, pay one of these</div>
    <div class="need">${BEACON_PAYMENTS.map(k => `<div class="need-item">${plainSlot(`bcn:item:${BEACON_BASES.find(b => b.item === k).k}`)}<span>${esc(BEACON_PAYMENT_N[k])}</span></div>`).join("")}</div>
    <dl class="fact-list">
      ${bcFact("Paying", BEACON_FACTS.pay)}
      ${bcFact("How long", { lead: `${beaconSeconds(bcn.tier, bcnEdition())} seconds with ${plural(bcn.tier, "layer")}.`,
        keys: [1, 2, 3, 4].map(n => [`${beaconSeconds(n, bcnEdition())} s`, plural(n, "layer")]), points: BEACON_FACTS.reapply })}
      ${bcFact("Players", BEACON_FACTS.players)}
    </dl>`;
}

// Beam: the glass going up, and the color after each.
function beaconBeam() {
  const colors = beamColors(bcn.stack), top = beamTop();
  const step = ([c, g], j) => `<li class="item-row">${plainSlot(`bcn:glass:${g.k}`, "sm")}<span class="item-name">${j + 1}. ${esc(g.n)}<span class="sub">${g.stops ? "Stops the beam: the beacon goes off" : g.rgb === undefined ? "Changes nothing" : j === colors.findIndex(([, h]) => h.rgb !== undefined) ? `The first stained glass: its color, ${beamHex(g.rgb).toUpperCase()}` : `Averaged with the color under it`}</span></span><span class="item-chance">${c === null ? "Off" : `${swatch(c)}${colorName(c)}`}</span></li>`;
  return `${bcnHead("beam", top === null ? "Stopped" : colorName(top))}
    <div class="bc-beam-top">${swatch(top)}<div><b>${top === null ? "No beam" : colorName(top) === "White" ? "A white beam" : `The beam: ${colorName(top)}`}</b><span class="sub">${bcn.stack.length ? `Through ${plural(bcn.stack.length, "glass block")}, bottom first` : "No glass over the beacon"}</span></div></div>
    ${bcn.stack.length ? `<ul class="item-list wide">${colors.map(step).join("")}</ul>` : emptyState("bcn:glass:white", "Add glass to color it: stained glass right over the beacon, or anywhere higher up its beam.")}
    <dl class="fact-list">
      ${bcFact("Mixing", BEACON_FACTS.mixing)}
      ${bcFact("Panes", BEACON_FACTS.panes)}
      ${bcFact("Tinted glass", BEACON_FACTS.tinted)}
      ${bcFact("In the way", BEACON_FACTS.sky)}
      ${bcFact("Beacons", bcnText(BEACON_FACTS.beaconsTint))}
      ${bcFact("Changing", bcnText(BEACON_FACTS.update))}
      ${bcFact("How high", bcnText(BEACON_FACTS.height))}
    </dl>`;
}

// Good to know: making one, and the rest.
function beaconUses() {
  const cells = ["bcn:glass", "bcn:glass", "bcn:glass", "bcn:glass", "bcn:star", "bcn:glass", "bcn:obsidian", "bcn:obsidian", "bcn:obsidian"];
  return `${bcnHead("uses")}
    <div class="cat-label sec-label">Making one</div>
    <div class="arrow-craft"><div class="craft-grid">${cells.map(k => `<span class="slot sm">${iconImg(k)}</span>`).join("")}</div>${iconImg("ui:arrow")}${plainSlot("bcn:beacon")}</div>
    <dl class="fact-list">
      ${bcFact("Recipe", BEACON_FACTS.recipe)}
      ${bcFact("Nether star", bcnText(BEACON_FACTS.star))}
      ${bcFact("Light", BEACON_FACTS.light)}
      ${bcFact("Moving it", BEACON_FACTS.pistons)}
      ${bcFact("Advancements", BEACON_FACTS.advance)}
    </dl>`;
}

function renderBeaconResult() {
  const on = BEACON_SECTIONS.some(([k]) => k === bcn.section) ? bcn.section : "about";
  const body = { about: beaconAbout, pyramid: beaconPyramid, powers: beaconPowers, beam: beaconBeam, uses: beaconUses }[on]();
  const fx = beaconEffects();
  $("beacon-result").innerHTML = `
    ${resultHead(plainSlot("bcn:beacon"), `Beacon`, `${esc([plural(bcn.tier, "layer"), `${beaconBlocks(bcn.tier)} blocks`, fx.length ? fx.map(effectName).join(" + ") : "No powers", beamOff() ? "Beam stopped" : `${colorName(beamTop())} beam`].join(" · "))}`)}
    ${subTabs("beacon", BEACON_SECTIONS.map(([k, title]) => [k, title, bcnSectionIcon(k)]), on, "Beacons")}
    <section class="mob-section" id="beacon-section" role="tabpanel" aria-labelledby="beacon-tab-${on}">${body}</section>`;
}

// Search: powers, base blocks and glass by name; picking one puts it in the plan.
function beaconHits(q) {
  const has = s => s.toLowerCase().includes(q);
  return [
    ...[...BEACON_POWERS, BEACON_REGEN].filter(p => has(p.n) || has(p.say)).map(p => ({ attr: `data-power="${p.k}"`, icon: powerIcon(p), who: p.n, deal: p.k === "regeneration" ? "Secondary power, 4 layers" : `Primary power, ${plural(p.tier, "layer")}` })),
    ...BEACON_BASES.filter(b => has(b.n) || has(b.k) || has(b.itemN)).map(b => ({ attr: `data-every="${b.k}"`, icon: `bcn:block:${b.k}`, who: b.n, deal: "Every layer of the pyramid" })),
    ...BEACON_GLASS.filter(g => has(g.n) || has(g.k.replace("_", " "))).map(g => ({ attr: `data-glass="${g.k}"`, icon: `bcn:glass:${g.k}`, who: g.n, deal: g.stops ? "Stops the beam" : g.rgb === undefined ? "Lets the beam through" : `Colors the beam ${beamHex(g.rgb).toUpperCase()}` })),
  ];
}
// The tab's hits for q (lower case, trimmed) as buttons: its own results and the search across every tab's (src/search.js).
function beaconSearchRows(q) {
  const hits = beaconHits(q);
  return hits.map(h => `
      <button type="button" class="search-hit" ${h.attr}>
        <span class="slot sm">${iconImg(h.icon)}</span>
        <span><span class="who">${esc(h.who)}</span><span class="deal">${esc(h.deal)}</span></span>
      </button>`);
}
function renderBeaconSearch() {
  const q = bcn.query.trim().toLowerCase(), box = $("beacon-results");
  if (!q) {
    box.innerHTML = `<p class="choice-hint">Type a power (“haste”), a block (“diamond”) or a glass color (“red”), then pick it to put it in the plan.</p>`;
    return;
  }
  const rows = beaconSearchRows(q);
  box.innerHTML = rows.length
    ? rows.join("")
    : `<p class="choice-hint">No power, block or glass is called anything like “${esc(bcn.query.trim())}”.</p>`;
}

function renderBeacon() {
  if (!tabOpen("beacon", renderBeacon)) return;
  renderBeaconBars();
  renderBeaconPicker();
  renderBeaconResult();
  renderBeaconSearch();
  showBeacon();
  saveBeacon();
}

/* What the buttons do */
const setPrimary = k => {
  const p = beaconPower(k);
  if (!p) return;
  if (p.k === "regeneration") { if (bcn.tier < 4) bcn.tier = 4; if (!bcn.primary) bcn.primary = "speed"; bcn.secondary = "regeneration"; return; }
  if (p.tier > bcn.tier) bcn.tier = p.tier;
  bcn.primary = p.k;
};
const addGlass = k => { if (bcn.stack.length < BEACON_MAX_GLASS) bcn.stack.push(k); };
$("beacon-tiers").addEventListener("click", e => {
  const b = e.target.closest("button[data-tier]");
  if (!b) return;
  bcn.tier = +b.dataset.tier;
  renderBeacon();
  refocus(`#beacon-tiers button[data-tier="${bcn.tier}"]`);
});
for (const id of ["beacon-primary", "beacon-secondary"]) $(id).addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.primary) bcn.primary = d.primary;
  else bcn.secondary = bcn.secondary === d.secondary ? null : d.secondary;
  renderBeacon();
  refocus(`#${id} button[data-${d.primary ? "primary" : "secondary"}="${d.primary || d.secondary}"]`);
});
$("beacon-stack").addEventListener("click", e => {
  const b = e.target.closest("button[data-drop]");
  if (!b) return;
  if (b.dataset.drop === "all") bcn.stack = [];
  else bcn.stack.splice(+b.dataset.drop, 1);
  renderBeacon();
  refocus(bcn.stack.length ? `#beacon-stack button[data-drop="${Math.min(+b.dataset.drop || 0, bcn.stack.length - 1)}"]` : "#beacon-picker button[data-glass]");
});
$("beacon-picker").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.getAttribute("aria-disabled") === "true") return;
  const d = b.dataset;
  let again = null;
  if (d.layer !== undefined) { bcn.layers[+d.layer] = d.base; again = `#beacon-picker button[data-layer="${d.layer}"][data-base="${d.base}"]`; }
  else if (d.act === "same") { bcn.layers = bcn.layers.map(() => bcn.layers[0]); again = "#beacon-picker button[data-layer=\"0\"][aria-pressed=\"true\"]"; }
  else if (d.glass) { addGlass(d.glass); again = `#beacon-picker button[data-glass="${d.glass}"]`; }
  else return;
  renderBeacon();
  refocus(again);
});
$("beacon-results").addEventListener("click", e => {
  const b = e.target.closest("button.search-hit");
  if (!b) return;
  const d = b.dataset;
  if (d.power) setPrimary(d.power);
  if (d.every) bcn.layers = bcn.layers.map(() => d.every);
  if (d.glass) addGlass(d.glass);
  renderBeacon();
});
const pickBeaconSection = k => {
  bcn.section = k;
  renderBeaconResult();
  saveBeacon();
  refocus(`#beacon-tab-${k}`);
};
$("beacon-result").addEventListener("click", e => {
  const tab = e.target.closest("button[data-section]");
  if (tab) pickBeaconSection(tab.dataset.section);
});
$("beacon-result").addEventListener("keydown", e => {
  if (!e.target.closest("[role=tab]")) return;
  const i = BEACON_SECTIONS.findIndex(([k]) => k === bcn.section), n = BEACON_SECTIONS.length;
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  pickBeaconSection(BEACON_SECTIONS[to % n][0]);
});
$("beacon-search").addEventListener("input", e => { bcn.query = e.target.value; renderBeaconSearch(); saveBeacon(); });
$("edition").addEventListener("click", e => { if (e.target.closest("button[data-ed]")) renderBeacon(); });

$("beacon-search").value = bcn.query;
{
  const tab = document.querySelector("#tab-beacon img");
  if (tab) tab.src = icon("bcn:beacon");
}
renderBeacon();
