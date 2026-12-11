/* ---------- Share links ----------
 * Review item 8 (2026-12-12, the user's picks, one question at a time): the Banners, Fireworks, Decorated Pots and Beacons tabs and
 * Equipment's worn set each have a last option row under the stage, "Share", whose Copy link copies an address that opens the design
 * on anyone's page, and says "Link copied". The address is the tab's, then a version, then the design in the game's own words, "." in a
 * group and "/" between groups: #pots/1/flow.brick.skull.skull. It doesn't carry the edition. Opened, the design replaces the tab's
 * saved one and the address goes back to the tab's (#pots); where the reader had a design of their own that differs, the row says so
 * with Undo, which puts theirs back, until their next change. A version or a word the page doesn't know opens the tab as it was.
 *
 * Each tab is { noun, now(), write(snap), read(words), put(snap), blank }: now() is the design as a plain object, write() its words
 * (the groups after the version), read() the design back from them (null for anything it doesn't know), put() makes it the tab's,
 * drawn and saved, blank the tab's starting design. A new version of a tab's words: give read() the version, and keep reading "1".
 * Loads last: Equipment's share needs the Banners tab's functions, which load after it.
 */
const SHARE_VERSION = "1";
const shareId = s => s.replace(/ /g, "_");   // a dye as the game's id ("light blue" -> light_blue)
const shareDye = (w, table) => { const c = w.replace(/_/g, " "); return Object.hasOwn(table, c) ? c : null; };
const shareCopy = o => JSON.parse(JSON.stringify(o));

/* Banners: <color>/<pattern>.<dye>/... (bottom layer first), or ominous */
const shareBannerWords = b => (b.ominous ? ["ominous"] : [shareId(b.base), ...b.layers.map(([k, c]) => `${k}.${shareId(c)}`)]);
function shareBannerRead(words) {
  if (words.length === 1 && words[0] === "ominous") return { base: "white", layers: OMINOUS_LAYERS.map(l => [...l]), ominous: true };
  const base = words.length ? shareDye(words[0], DYES) : null;
  if (!base || words.length - 1 > BANNER_MAX) return null;
  const layers = words.slice(1).map(w => w.split(".")).map(([k, c, more]) => (more === undefined && bannerPattern(k) && c && shareDye(c, DYES) ? [k, shareDye(c, DYES)] : null));
  return layers.every(Boolean) ? { base, layers, ominous: false } : null;
}
const shareBannerNow = () => ({ base: bnr.base, layers: bnr.layers.map(l => [...l]), ominous: bnr.ominous });
function shareBannerPut(b) {
  Object.assign(bnr, { base: b.base, layers: b.layers.map(l => [...l]), ominous: b.ominous });
  saveBanner();
}

const SHARE = {
  banners: {
    noun: "banner",
    blank: { base: "white", layers: [], ominous: false },
    now: shareBannerNow,
    write: shareBannerWords,
    read: shareBannerRead,
    put(b) { shareBannerPut(b); renderBanner(); },
  },

  /* Fireworks: <flight>/<star>/<star>..., a star <shape>[.<dye>...][.fade.<dye>...][.trail][.twinkle] */
  fireworks: {
    noun: "rocket",
    blank: { flight: 1, stars: [fwNewStar()] },
    now: () => ({ flight: fw.flight, stars: shareCopy(fw.stars) }),
    write: r => [String(r.flight), ...r.stars.map(s => [s.shape, ...s.colors.map(shareId), ...(s.fades.length ? ["fade", ...s.fades.map(shareId)] : []),
      ...(s.trail ? ["trail"] : []), ...(s.twinkle ? ["twinkle"] : [])].join("."))],
    read(words) {
      const flight = ["1", "2", "3"].indexOf(words[0]) + 1;
      if (!flight || words.length - 1 > fwMaxStars(flight)) return null;
      const stars = words.slice(1).map(w => {
        const [shape, ...rest] = w.split("."), star = { colors: [], fades: [], shape, trail: false, twinkle: false };
        if (!fwShape(shape)) return null;
        let into = star.colors;
        for (const t of rest) {
          if (t === "fade" && into === star.colors) into = star.fades;
          else if ((t === "trail" || t === "twinkle") && !star[t]) { star[t] = true; into = null; }
          else if (into && shareDye(t, FW_COLORS)) into.push(shareDye(t, FW_COLORS));
          else return null;
        }
        return star.colors.length <= fwMaxDyes(star) && star.fades.length <= FW_SLOTS - 1 ? star : null;
      });
      return stars.every(Boolean) ? { flight, stars } : null;
    },
    put(r) { Object.assign(fw, { flight: r.flight, stars: shareCopy(r.stars), pick: 0 }); saveFirework(); renderFirework(); },
  },

  /* Decorated Pots: <back>.<left>.<right>.<front>, each brick or a sherd */
  pots: {
    noun: "pot",
    blank: { back: "brick", left: "brick", right: "brick", front: "brick" },
    now: () => ({ ...pot.sides }),
    write: s => [POT_SIDES.map(k => s[k]).join(".")],
    read(words) {
      const ks = words.length === 1 ? words[0].split(".") : [];
      return ks.length === POT_SIDES.length && ks.every(k => k === "brick" || sherd(k)) ? Object.fromEntries(POT_SIDES.map((s, i) => [s, ks[i]])) : null;
    },
    put(s) { pot.sides = { ...s }; savePot(); renderPot(); },
  },

  /* Beacons: <each layer's block, top first>/<primary or none>[.<secondary>][/<glass, bottom first>] (the layers say how many) */
  beacon: {
    noun: "beacon",
    blank: { tier: 4, layers: ["iron", "iron", "iron", "iron"], primary: "speed", secondary: null, stack: [] },
    now: () => ({ tier: bcn.tier, layers: [...bcn.layers], primary: bcn.primary, secondary: bcn.secondary, stack: [...bcn.stack] }),
    write: b => [b.layers.slice(0, b.tier).join("."), [b.primary || "none", ...(b.secondary ? [b.secondary] : [])].join("."), ...(b.stack.length ? [b.stack.join(".")] : [])],
    read(words) {
      if (words.length < 2 || words.length > 3) return null;
      const layers = words[0].split("."), [primary, secondary, more] = words[1].split("."), stack = words[2] ? words[2].split(".") : [];
      const ok = layers.length >= 1 && layers.length <= 4 && layers.every(k => BEACON_BASES.some(b => b.k === k))
        && (primary === "none" || BEACON_POWERS.some(p => p.k === primary)) && (secondary === undefined || ["regeneration", "two"].includes(secondary)) && more === undefined
        && stack.length <= BEACON_MAX_GLASS && stack.every(k => beaconGlass(k));
      if (!ok) return null;
      // Layers past the pyramid's are kept as the reader has them.
      return { tier: layers.length, layers: [...layers, ...bcn.layers.slice(layers.length)], primary: primary === "none" ? null : primary, secondary: secondary || null, stack };
    },
    put(b) { Object.assign(bcn, { tier: b.tier, layers: [...b.layers], primary: b.primary, secondary: b.secondary, stack: [...b.stack] }); saveBeacon(); renderBeacon(); },
  },

  /* Equipment: <skin>/<worn thing>/... in the order they were put on, a thing <material>_<item>[.<trim>.<material>][.<dye>][.glint]
   * [.banner], then, if the shield has the banner, banner/<the banner's words> */
  equipment: {
    noun: "set",
    blank: { who: "steve", set: [] },
    now: () => ({
      who: gear.who,
      set: GEAR_SLOTS.map(([slot], i) => ({ w: gear.set[slot], i })).filter(x => x.w).sort((a, b) => (a.w.on || 0) - (b.w.on || 0) || a.i - b.i)
        .map(({ w }) => { const { on, ...rest } = w; return shareCopy(rest); }),
      banner: shareBannerNow(),
    }),
    write: g => [g.who, ...g.set.map(w => [w.mat ? `${w.mat}_${w.k}` : w.k, ...(w.trim ? [w.trim, w.trimMat] : []), ...(w.dye ? [shareId(w.dye)] : []),
      ...(w.glint ? ["glint"] : []), ...(w.banner ? ["banner"] : [])].join(".")), ...(g.set.some(w => w.banner) ? ["banner", ...shareBannerWords(g.banner)] : [])],
    read(words) {
      if (!words.length || !Object.hasOwn(PLAYER_SKINS, words[0])) return null;
      const cut = words.indexOf("banner", 1), things = words.slice(1, cut < 0 ? undefined : cut), slots = new Set(), set = [];
      for (const t of things) {
        const [id, ...rest] = t.split(".");
        let k = id, mat = null;
        if (!gearItem(k) || GEAR_MATS[k]) {
          mat = Object.keys(MATERIALS).find(m => id.startsWith(`${m}_`) && GEAR_MATS[id.slice(m.length + 1)]?.includes(m));
          if (!mat) return null;
          k = id.slice(mat.length + 1);
        }
        const item = gearItem(k), w = { k, mat };
        if (slots.has(slotOf(item))) return null;
        slots.add(slotOf(item));
        for (let i = 0; i < rest.length; i++) {
          const x = rest[i];
          if (Object.hasOwn(TRIMS, x) && !w.trim && canTrim(item) && Object.hasOwn(TRIM_MATERIALS, rest[i + 1] || "")) Object.assign(w, { trim: x, trimMat: rest[++i] });
          else if (shareDye(x, DYES) && !w.dye && canDye(item, mat)) w.dye = shareDye(x, DYES);
          else if (x === "glint" && !w.glint) w.glint = true;
          else if (x === "banner" && !w.banner && canBanner(item)) w.banner = true;
          else return null;
        }
        set.push(w);
      }
      const banner = cut < 0 ? null : shareBannerRead(words.slice(cut + 1));
      if ((cut >= 0) !== set.some(w => w.banner) || (cut >= 0 && !banner)) return null;
      return { who: words[0], set, ...(banner ? { banner } : {}) };
    },
    put(g) {
      if (g.banner) { shareBannerPut(g.banner); renderBanner(); }
      const at = Date.now();
      gear.who = g.who;
      gear.set = Object.fromEntries(g.set.map((w, i) => [slotOf(gearItem(w.k)), { ...shareCopy(w), on: at + i }]));
      if (g.set.length) openGear(g.set[g.set.length - 1].k);
      saveGear();
      renderGear();
    },
  },
};
const shareWords = (v, snap) => SHARE[v].write(snap).join("/");
const shareLink = v => `${location.href.split("#")[0]}#${[v, SHARE_VERSION, ...SHARE[v].write(SHARE[v].now())].join("/")}`;

/* The Share row: Copy link, and its note (Link copied; Opened a shared <noun>, with Undo) */
const shareOpened = {};  // a tab's { words: what was opened, undo: the design it replaced }
const shareNote = (v, html) => { $(`${v}-share-note`).innerHTML = html; };
function shareCopied(v, ok, link) {
  delete shareOpened[v];
  shareNote(v, ok ? "Link copied" : `Couldn’t copy it. The link: <span class="share-link">${esc(link)}</span>`);
  clearTimeout(shareCopied[v]);
  if (ok) shareCopied[v] = setTimeout(() => { if (!shareOpened[v]) shareNote(v, ""); }, 4000);
}
async function shareClick(v) {
  const link = shareLink(v);
  let ok = false;
  try { await navigator.clipboard.writeText(link); ok = true; } catch (_) {
    // The clipboard API can be refused (an old browser, a page without focus): the older way, through a selected field.
    const t = document.createElement("textarea");
    t.value = link; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand("copy"); } catch (_) {}
    t.remove();
    $(`${v}-share`).focus();
  }
  shareCopied(v, ok, link);
}
// Opens a link's words on its tab: the version, then the design. Anything it doesn't know leaves the tab as it was.
function shareOpen(v, parts) {
  const s = SHARE[v], snap = parts[0] === SHARE_VERSION ? s.read(parts.slice(1)) : null;
  if (!snap) return;
  const before = s.now(), was = shareWords(v, before), words = shareWords(v, snap);
  if (was === words) return;
  s.put(snap);
  clearTimeout(shareCopied[v]);
  if (was === shareWords(v, s.blank)) return shareNote(v, ""), delete shareOpened[v];
  shareOpened[v] = { words: shareWords(v, s.now()), undo: before };
  shareNote(v, `Opened a shared ${s.noun}. <button type="button" class="mc-btn sm" id="${v}-share-undo">Undo</button>`);
}
for (const v of Object.keys(SHARE)) {
  $(`${v}-share`).addEventListener("click", () => shareClick(v));
  $(`${v}-share-note`).addEventListener("click", e => {
    if (!e.target.closest(`#${v}-share-undo`) || !shareOpened[v]) return;
    SHARE[v].put(shareOpened[v].undo);
    delete shareOpened[v];
    shareNote(v, "");
    $(`${v}-share`).focus();
  });
  // The note about an opened design goes at the reader's next change to it.
  const check = () => setTimeout(() => {
    if (shareOpened[v] && shareWords(v, SHARE[v].now()) !== shareOpened[v].words) { delete shareOpened[v]; shareNote(v, ""); }
  });
  $(`view-${v}`).addEventListener("click", check);
  $(`view-${v}`).addEventListener("keyup", check);
  deepLink(v, { open: parts => shareOpen(v, parts), path: () => [] });
}
