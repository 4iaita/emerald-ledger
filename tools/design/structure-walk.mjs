// The Structures tab's every view, for structure-sections.mjs and structure-text.mjs: run WALK in the page, then
// __stWalk(visit) calls visit(key, element) for each view, in the edition picked: every dimension's Structures and Mobs (no structure
// picked), every structure and kind in each of its sections (Loot once per container), the dimension list and some searches.
export const SEARCHES = ["", "saddle", "trident", "enchanted golden apple", "swift sneak", "breeze", "strider", "purpur", "village", "zzz", "e"];
export const WALK = `window.__stWalk = visit => {
  const ed = state.edition, keep = { ...st };
  for (const d of STRUCTURE_DIMS) {
    Object.assign(st, { dim: d.k, k: "", kind: "", box: "" });
    for (const [sec] of DIM_SECTIONS) { st.section = sec; renderStResult(); visit([ed, "dim", d.k, sec].join("/"), $("st-result")); }
  }
  for (const s of STRUCTURES) {
    for (const kind of s.kinds || [null]) {
      Object.assign(st, { k: s.k, kind: kind ? kind.k : "", box: "", dim: kind ? kindDim(s, kind) : s.dim });
      for (const [sec] of ST_SECTIONS) {
        st.section = sec;
        const boxes = sec === "loot" ? stBoxes(shownStructure()) : [];
        for (const b of boxes.length ? boxes : [null]) {
          st.box = b ? b.k : "";
          renderStResult();
          visit([ed, s.k, kind ? kind.k : "-", sec, b ? b.k : "-"].join("/"), $("st-result"));
        }
      }
    }
  }
  Object.assign(st, { dim: "overworld", k: "", kind: "", box: "" });
  renderStPicker();
  visit(ed + "/picker", $("st-dims"));
  for (const q of ${JSON.stringify(SEARCHES)}) { st.query = q; renderStSearch(); visit(ed + "/search/" + q, $("st-results")); }
  Object.assign(st, keep);
  renderStructures();
};`;
