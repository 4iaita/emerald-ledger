// The Armor Stands tab's views, for the design tools (redesign step 4): every prop, each of its variants and each kind of its
// other row (PROP_ROWS), picked by clicking the buttons as a reader would; the search's queries.
export const QUERIES = ["", "wool", "snow globe", "Halloween", "glow squid", "rug", "canopy", "punch", "cluster", "brazier", "glow",
  "stocking", "Around the house", "flag", "zzz"];
// In the page: every [prop, variant, row kind] there is.
export const VIEWS = `PROP_ITEMS.flatMap(x => (PROP_VARIANTS[x.k] || [0]).flatMap((_, v) => (PROP_ROWS[x.k] ? PROP_ROWS[x.k].kinds : [0]).map((_, r) => [x.k, v, r])))`;
// In the page: show one, as clicks.
export const setView = ([k, v, r]) => `(() => {
  document.querySelector('#props button[data-prop="${k}"]').click();
  const vb = document.querySelector('#prop-variant-try button[data-variant="${v}"]'); if (vb && !$("prop-variant-bar").hidden) vb.click();
  const rb = document.querySelector('#prop-row-try button[data-kind="${r}"]'); if (rb && !$("prop-row-bar").hidden) rb.click();
})()`;
export const setQuery = q => `(() => { const i = $("prop-search"); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event("input")); })()`;
