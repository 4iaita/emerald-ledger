/* ---------- Enchanting tab ----------
 * The Enchanting table section (src/table-ui.js) on a tab of its own: the item (or a book, when that's in the table) hovering on the
 * stage, the items to pick (itemTab, src/anvil-tab.js) and the section. It picks its item on its own (the user's wish), but its other
 * choices (tbl) are the Equipment section's, so renderGear and redrawTable draw it again with theirs. It's worked out only while it
 * shows (a first look at an item can take a few hundred milliseconds), and drawn once it's opened.
 */
const tableTab = itemTab("enchanting", "enchanting-tab-v1", () => renderTableTab());
let tableStale = true;
function renderTableTab() {
  if ($("view-enchanting").hidden) { tableStale = true; return; }
  tableStale = false;
  const [k, mat] = tableTab.picked(), item = gearItem(k), book = tbl.book || !tableKeys(item).length;
  tableTab.render();
  drawingSlot = "enchanting";
  const on = tableTab.section();
  $("enchanting-result").innerHTML = `${itemTabTitle(item, mat, plainSlot(gearIcon(item, mat)))}
    ${subTabs("enchanting", [["plan", "Enchanting table", "ui:table"], HOW_IT_WORKS], on, "Enchanting Table")}
    <section class="mob-section" id="enchanting-section" role="tabpanel" aria-labelledby="enchanting-tab-${on}">${on === "plan" ? tableSection(item, mat)
      : `${sectionHead("enchanting-uses-title", "ui:book", "How it works")}${tableRules()}`}</section>`;
  tableTab.view.show(book ? "ui:book" : hoverOf(item, mat));
  $("enchanting-art").setAttribute("aria-label", `${book ? "A book" : gearName(item, mat)}, as it goes in the table. Drag or use the arrow keys to turn it.`);
}
window.addEventListener("hashchange", () => { if (tableStale) renderTableTab(); });
hearTable($("enchanting-result"));
