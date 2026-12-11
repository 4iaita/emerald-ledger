# Emerald Ledger: design system

The reference for how the page looks, reads and is found: the one place for the system. Built in the redesign (`docs/redesign-plan.md`,
steps 1 to 3c, 2026-12-03); every tab moved onto it in step 4, its addresses came in step 5 and its leftovers went in step 7's cleanup
(2026-12-10). CLAUDE.md's "Design system" section only points here, with the rules most often needed.

- **Tokens:** `src/tokens.css`, every value the CSS uses, nothing else. First in `build.py`'s `CSS` list.
- **Components:** `src/components.css` (second), the shared parts; `src/style.css` still holds the oldest shared ones (buttons, slots,
  the tooltip, the empty state). Markup helpers are in `src/ui.js`.
- **A tab's own file** (`src/<tab>.css`) holds only what that tab alone draws, every value a token.
- **The kit:** `tools/design/kit.html`, written by `python3 build.py` from `tools/design/kit.src.html` and the page's own CSS (not
  shipped): every component in its states and every token on one page. `node tools/design/shoot.mjs <outdir> --kit` screenshots it.
- **The lint:** `node tools/design/lint.mjs` (`--list` for each value and line). It counts raw values (colors, font sizes, spacing,
  shadows, media widths) outside `tokens.css`, fails if the shared CSS (`components.css`, `style.css`) has any, and checks the contrast
  of every text color pair. Every CSS file is at zero: keep it there.

## Tokens

Names are by role, never by color. The values are in `src/tokens.css`, each with a comment saying what it's for.

### Color

| group | tokens | for |
|---|---|---|
| Page | `--c-page` | behind everything; the deepslate tile (`--stone`) is set over it by `src/ui.js` |
| Chrome | `--c-chrome`, `-solid`, `-tile`, `-hover`, `-edge`, `-ink`, `-mute` | the sidebar, the phone bar and its tool sheet |
| Card | `--c-card`, `-raise`, `-hover`, `-line`, `-ink`, `-ink-2`, `-mute`, `-picked`, `-picked-edge`, `-bad`, `-good`, `-gold`; `--c-accent` | what you read: dark, flat; the accent marks the open sub-tab, fact cells and links |
| Inventory | `--c-inv`, `-hi`, `-lo`, `-ink`, `-mute`, `-off`; `--c-edge`, `--c-well`, `--c-hover`; `--c-slot`, `-hi`, `-lo`, `-on` | the play area: the game's gray panel, its wells and slots |
| Buttons | `--c-btn`, `-hi`, `-lo`; `--c-on`, `-hi`, `-lo`; `--c-light-ink`, `--c-text-shadow` | the game's buttons; green is "on" |
| Picked | `--c-picked`, `--c-picked-edge` | the purple of a picked row or slot |
| Game | `--c-xp*`, `--c-bad*`, `--c-tip-*`, `--c-fx-good` | only where the page shows what the game shows (tooltips, XP, "Too Expensive!") |
| Focus | `--c-focus` | the 3px yellow outline (`:focus-visible`), everywhere |
| One part's own | `--c-warn-*`, `--c-plate*`, `--c-pack`, `--c-gold-mark`, `--c-field*`, `--c-badge-*`, `--c-world-*`, `--c-best-*`, `--c-off-*`, `--c-cloud*`, `--c-grass`, `--c-glint*` | the warning box, the brewing plan's stat boxes, name plates, the search field, level badges, the world list, the beacon's "no color", the stage's clouds and grass, the shimmer |
| Overlays | `--c-dark-NN`, `--c-light-NN` | black or white at NN% for shades, rims and hovers |

Inside a `.card`, the inventory's tokens take the card's values (`--c-inv-ink` is `--c-card-ink`, `--c-well` is `--c-card-raise`, and so
on, in `src/components.css`), so a tab's rows drawn for the gray panel come out dark and flat on the card with no rule of their own.

A stage's own colors (`--sky`, `--haze` and `--ground` per biome, in `src/mob.css` and `src/trade.css`) are the scene's data, like its
textures: not tokens, and listed apart by the lint.

**Contrast.** Every text color is at least 4.5:1 on every background it's drawn on (3:1 for text 18px and up). The lint checks each pair
(its `PAIRS` list: add a pair when a new text color or background comes in). Step 3c darkened `--c-inv-mute` (#444), `--c-bad-ink`,
`--c-best-ink` and `--c-on`, and lightened `--c-world-mute`, to get there.

### Type

Two families: `--font-pixel` (Pixelify Sans) for headings, buttons and big words; `--font-body` (Karla) for everything you read.
`--font-mono` only in the design kit. Seven sizes, whole pixels:

| token | size | font | for |
|---|---|---|---|
| `--t-display` | 26 | pixel 600 | the brand; the brewing plan's big numbers (in the body font, as they're numbers) |
| `--t-h1` | 22 | pixel 600 | the result's title |
| `--t-h2` | 17 | pixel 600 | a section's heading; big numbers in fact cells (body, 800) |
| `--t-btn` | 14 | pixel 400 | buttons, segmented controls, labels in the pixel font |
| `--t-body` | 15 | body 400 | everything you read, names in rows (700) |
| `--t-small` | 13 | body 500 | notes, sub-lines, chips |
| `--t-label` | 11 | body 700, caps, .08em | group labels, fact cell labels, pills |

- **The pixel font only at 14px and up** (the lint fails a `font:` with `--font-pixel` under `--t-btn`).
- **Numbers in the body font:** the pixel font's 2 and 8, and 5 and S, look alike. `factCell` sets a value with a digit in the body
  font by itself (`.num`).
- Line heights are set where a size is used (1 for buttons, 1.1 to 1.2 for headings, 1.4 to 1.5 for text).

### Spacing

The 4px scale: `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 20, `--s-6` 24, `--s-8` 32, and `--s-10` 40, `--s-12` 48 for the page's
own frame. Every padding, gap and margin is one of these.

Nudges, `--n-1` 1px, `--n-2` 2px, `--n-3` 3px: the pixel art's own offsets (a texel, a bevel), only inside a control or between a line
and its sub-line, never the space between blocks. Pixel art's sizes (slots 44/40, icons 32/24/20/16, bevels 2/3) are widths, not
spacing.

### Edges, elevation and motion

- No rounded corners.
- **Flat:** the card's 1px `--c-card-line`, or nothing.
- **Raised:** `--bevel-raised` (the inventory panel; `-sm` for smaller boxes), `--bevel-btn` and `--bevel-on` (the game's buttons; `-sm`
  for the smaller ones).
- **Sunk:** `--bevel-sunk` (slots, the search field), `--bevel-well` (a well in the panel).
- **Picked:** `--bevel-picked` (a purple rim), `--bevel-slot-on` (a picked slot's white and black frame).
- **Floating:** `--shadow-float`, only for the phone's tool and search sheets, the search results (`--shadow-float-panel`, a tab's and
  every tab's) and tooltips.
- Text shadows: `--shadow-text-1/2` (the game's 1 and 2 pixel drop), `--shadow-xp`, `--shadow-bad`.
- Motion only inside `prefers-reduced-motion: no-preference`.

### Layout and breakpoints

`--w-page` 1400 (the sidebar and the main column), `--w-side` 200, `--w-opt-label` 104 (an option row's label column), `--w-fact-label`
120 (a fact row's label column).

Two breakpoints. Media queries can't read variables, so they're written as numbers with a comment naming the token, and the lint fails
on any other width:

- `--bp-wide` 1024: `min-width: 1024px` the sidebar shows and the play area is two columns (stage, picker); `max-width: 1023px` the
  phone bar with its tool sheet, and the play area stacked.
- `--bp-phone` 600: `max-width: 599px` one column everywhere: the picker cut to two rows with "Show all" (a `.picker.scroll` scrolls instead; `.pick-well` is no box under 1024), option labels over their
  buttons, fact cells two across, fact rows and name tag rows stacked, tables and job columns tightened, the ingredient list one
  column; `min-width: 600px` the other side.

## Components

Each: what it's for · its markup or helper · variants and states. The old names that stood beside the new ones (`villager-*`,
`try-*`, `mob-stat`, `mob-tab`, `res-top`...) are gone (step 7). A few parts kept the only name they ever had, and it's theirs now:
`.mob-panel` (a play area whose stage is 300 tall), `.mob-section` (a sub-tab's panel), `.mob-lead` (a section's block of text),
`.trade-grid` (the column the result card sits in), `.trade-slots` and `.trade-text` (a trade row's parts), `.cat-label` (a small label:
an option row's, a section's `.sec-label`, a picker group's). Scripts and the `tools/design` checks find elements by them.

1. **App shell** · `body > .app` > `aside.app-side` (`.app-side-in`: `.app-brand`, `button.app-menu`, `button.app-find`, `#edition`,
   `#find-all` (component 32), `nav.app-nav`) and
   `main.app-main` (`src/body.html`) · from 1024 up the sidebar is a column; under it a bar whose "<tool> ▾" button opens the nav as a
   sheet (`.app-side.open`), closed by a pick, Escape or a click outside (`src/tabs.js`, which also sets the button's label).
2. **Nav link** · `a.nav-link#tab-<view>` with a 20px icon, in `.nav-group` under a `.nav-label` · hover; current
   (`aria-current="page"`: the green bevel); focus. Tiles two across in the phone sheet. Armor Stands' is hidden in Java.
3. **Edition switch** · `#edition.seg-edition > button.mc-btn[data-ed]` (scripts click `#edition button[data-ed=...]`) · on is green;
   icons only in the sidebar.
4. **Inventory panel** · `.panel` · the game's gray, raised (`--bevel-raised`, 3px black edge). The play area only; nothing inside it is
   a raised panel again.
5. **Play area** · `section.panel.play` > `.play-stage` (the stage and its option rows) + `.play-pick` (the search, then `.pick-well`
   holding the picker or pickers) · two columns from 1024, stacked under. From 1024 both columns are as tall as the taller and the well
   fills its column under the search: sunken (`--c-well`, `--bevel-well`), as tall as the stage's column (at least 200; 320 round a
   `.picker.scroll`), scrolling when what's in it is longer. So the panel never shows a block of empty gray beside the shorter column
   (2026-12-11, the user's pick of two, over option rows run full width under both). Under 1024 the well is no box (`display: contents`):
   phones are as before. What stays outside the well: the search, a picker's `h2.sr-only`, `.picker-sort`, a `.panel-head`.
6. **Stage frame** · `.stage` (`.prop-stage`: plain sky, clouds and grass; else a backdrop's `data-biome`) with `canvas.stage-scene`,
   `.stage-hint` ("Drag to turn", hidden once turned) · its colors are the scene's (`--sky`, `--haze`).
7. **Option row** · `optionRow(id, label, items, {sub})` · `.opt-row` > `.opt-label` + `.seg[role=group][aria-labelledby]` · the label
   beside its buttons from 600 up, over them on phones; `.opt-sub` a row inside a row, `.opt-subs` rows under a label. The tabs' fixed rows
   are in their `.html` with the same classes. On the card they're the same rows (the anvil's options; the Enchanting table's
   bookshelves' stepper, item or book, its level and the enchantment wanted), the label a `.cat-label`, a hint under the control.
8. **Segmented control** · `.seg > button[aria-pressed]` (`.mc-btn.sm` or `.name-chip`; an `a.name-chip` is a link among them, the shield's "Change it in the Banners tab") · one tab stop, arrow keys, Home and End move
   (roving tabindex, `src/ui.js`); on is green; hover a white edge; focus the yellow outline. For choices, never navigation.
9. **Search** · `.play-search` > `label.sr-only` + `.search-box` (`svg.search-icon`, `input.mc-input`) + `.search-results` (`.search-hit`
   buttons) · the results float over the picker while the field has focus (`--shadow-float-panel`); Escape closes them, a second clears.
10. **Picker grid** · `.picker` (`.cats` with `.cat-label` + `.slot-grid` of `button.slot.slot-btn`; named cells: `.prof-grid` of
    `button.prof` (a picture, `.prof-name`, its `.prof-site` line), the traders'; `.prof-grid.compact`, the name alone by a 32px slot,
    the Mobs tab's 88; the world list `.picker.list`) · one tab stop with arrow keys (`data-rove="group"`: a stop per group); picked:
    `aria-pressed` (the white and black frame, or a named cell's purple); on phones `data-cut="<noun>"` cuts it to two rows with
    `button.picker-more` ("Show all N <noun>" / "Show fewer"). `.picker.scroll` (the Mobs tab's) scrolls in a box of its own instead
    under 1024, 360 tall (from 1024 its well scrolls). `scrollPicked(picker or well)` (`src/ui.js`) scrolls the picked cell into view
    in whichever box scrolls: after a redraw on the Mobs tab, after any hit in a tab's own search is pressed (the sidebar's search
    presses those), and when a tab is first drawn with a saved pick (`showView`). Arrow keys scroll the well as focus moves.
11. **Result card** · `article.panel.card.result` in `.trade-grid` under the play area · dark and flat, `--c-card`, 1px line.
12. **Result head** · `resultHead(icon, title, sub, id)` · `.res-head` > `.res-title` (the icon, `h2` in `--t-h1`, `.res-sub`: one line,
    "Passive · Overworld").
13. **Sub-tabs** · `subTabs(pre, [[key, title, icon]], on, label)` and `hearSubTabs(root, keys, on, pick)` · `.sub-tabs > button.sub-tab
    [role=tab]` · underline tabs; open: the accent underline; hover: a line; they wrap on phones. `GOOD_TO_KNOW` is the last one where a tab
    has rules.
14. **Fact cells** · `factCell(label, value, sub, cls)`, `factCells(cells)` · `.facts > .fact` (`.fact-label`, `.fact-value`, `.fact-note`)
    · four across, two on phones; a value with a digit `.num` (body font), a long one `.text`.
15. **Fact rows** · `howItWorks(title, [[label, text]], html)` · `.how-label` over `dl.fact-list > .fact-row` (`dt`, `dd`) · a line between
    rows, the label column 120px, stacked on phones. A row with no text is left out.
16. **Section heading** · `sectionHead(id, icon, title, note, shown)` · `.section-head` > `h3` (`--t-h2`) + `.lvl-note`; under sub-tabs the
    `h3` is for screen readers only (`.quiet`), as the sub-tab says it; `shown` for one that says something else (Your set). In a card,
    `.cat-label` is a small capital label (`--t-label`).
17. **Step card** · `ol.steps > li.step` > `.step-top` (`.step-no`, a cost chip) + the step's slots and text · flat raised blocks (the anvil,
    loom, brewing and crafting plans).
    The anvil's (`src/anvil.css`, `li.step.anvil-step`, 2026-12-11): one row a step, a grid with no `.step-top`: `.step-no` (the
    number; "Step" in `.step-word`, shown on phones only), its slots (`.anvil-row`), `.what` (Left and Right side by side), the cost
    chip and `.breakdown` (the sum) under it on the right. Under 1024 Left and Right go under the slots; on phones "Step N" and the
    cost over the slots, the sum last. A full diamond sword's 7 steps went from about 1,000 px to 510 at 1400.
    A plan's parts (`src/components.css`, step 4, Potions): `.brew-row` (a step's slots in a row, `.op` the + between them, `.what` its
    words), `.need > .need-item` (what it takes: `countSlot(name, n)`, a slot with the game's stack count `.slot .count`, and its name),
    `.arrow-craft > .craft-grid` (a 3 by 3 crafting grid, an arrow and what it makes). Brewing, the loom, fireworks, pots and the beacon.
18. **Game tooltip** · `.mc-tooltip` (`.tname`, `ul > li`, `li.curse`, `.foot`) · the game's purple box, only where the page shows what the
    game shows (an item's name and lines). `.tname.plain`: a name the game writes in white (a potion, a firework, a pot).
19. **Chip** · `.chip` · plain; `.game` (the tooltip's purple), `.cost` (XP green), `.bad` (red), `.game.bad` (a curse). Old names:
    `.tip`, `.cost`. (`.tag`, small capitals for a trade's Buy and Sell, went on 2026-12-11: a trade says "You give …, you get …".)
20. **Empty state** · `emptyState(icon, text, action)` · `.empty` (a 64px icon, one line, a button when there's something to do); in a
    section (`.mob-section .empty`) smaller, a 32px icon on a raised block (the Mobs tab's "It drops no items.", "The pack has no names for
    this mob.", the Trades tab's "Villagers don’t throw gifts in Bedrock Edition."); in the card itself the big form, with a `.mc-btn` (Equipment's "Nothing equipped…" with "Put on a full diamond set").
21. **Link button** · `.link-btn` · a button that reads as a link; `tabLink` is the one in use.
22. **Slot** · `.slot` (44px, `.sm` 40px), `plainSlot(name)`, `glintSlot(name)` (the enchantment shimmer, masked to the icon) · sunk;
    picked `--bevel-slot-on`.
23. **Item in text** · `itemRef(key, text)` · `span.it` (16px icon, the name as the game names it); an item with no picture of its own is
    the bare name, as the sentence round it (no frame, no chip font), never the book. **Mob in text** · `mobRef(key, text)` ·
    `button.it.it-mob`, opens the Mobs tab on it; a mob with no `mob:<key>` icon is the bare name too.
    The icon is `lootIcon`'s (`LOOT_ART`, `LOOT_CUBES`, `LOOT_MODELS` in `src/structure-data.js`), else the Mobs tab's `drop:<Name>`.
    A new item's picture: copy the pack's texture alone into `art/` and add it to `import_textures.py`'s `FILES`; a block goes in
    `LOOT_CUBES`. Checked 2026-12-04: all 66 chips in the text have an icon (the armadillo scute, wolf armor, mushroom stew, copper
    nugget, copper chest and carved pumpkin were added then), every mob too.
    **Missing icons** (chips drawn as plain text, to add when the pack has the texture: the item, and the texture to look for):
    smooth stone slab (`smooth_stone_slab`: the pack's `stone_slab_top`/`stone_slab_side` as a slab) and minecart (`minecart_normal`), both
    in the Armor Stands tab's Good to know.
24. **Link to another tab** · `tabLink(tab, text, attrs)` · `button.tl` (the tab's icon, the label, ›, in the accent); with `data-how-tab`
    and `data-item`/`data-mat`/`data-who` it opens that tab's How it works there (`howLink(tab, title, attrs)` is the one-line form at a
    section's end).
25. **Key numbers** · `keyNumbers([[number, words]])` · `.facts.keys`: fact cells without a label, inside a block of text, for the two to
    four numbers a fact turns on. The anvil plan's cost is four of them; the Enchanting table's how many come is up to four.
    A tab's overview starts with them too: the Structures tab's, with no structure picked (2026-12-12, review item 7), is key
    numbers (structures, mobs, biomes), then `.cat-label` groups: its structures as `ul.item-list.st-glances` (item rows in columns,
    each a slot, the name and its best finds as 24px icons, `.st-finds`, named on hover and for screen readers), its mobs as
    `button.st-face` heads, and a `button.tl[data-section]` that opens its Mobs sub-tab (`src/structure.css`). A fact cell
    can be a `button.fact[aria-pressed]` to pick (the Enchanting table's three slots, `src/table.css`: picked the card's purple).
26. **Text block** · `prose(t)` · a string as it is, or `{ lead, keys, points, note }`: `p.prose-lead`, key numbers, `ul.points` (one fact
    a point; a point `{ head, list }` is a few words over a short list in two columns, `.points.cols`) and `p.prose-note`. It goes in a
    fact row's `dd`, a section's `div.mob-lead` or a name tag row. Inside every string (`richText`): `{item_id}` or `{item_id|words}` is an
    `itemRef`, `[[mob]]` or `[[mob|words]]` a `mobRef`, `<<tab|words>>` a `tabLink`; the rest is escaped. (Step 4, Mobs.)
27. **Dropdown in an option row** · `button.name-chip.drop-btn[aria-expanded]` in the row's `.seg`, opening `div.drop-panel` under the row
    · for more choices than fit as buttons (the Mobs tab's name tags: a button for each section of names); the section holding the pick
    is `.picked` and shows it (`.pick`). (Was `.tag-group-btn`, `.tag-group-panel`.)
28. **Swatch** · `button.collar-swatch[aria-pressed]` with its color as `background` · a dye as a choice (a collar, a fish's colors, a
    carpet, a prop's design); picked: a white edge.
29. **Name plate** · `.name-chip` (an icon in it is 18px, on every tab) · a name as the plate over a named mob (white pixel letters on dark glass), `.src` (pink: the pack;
    `.game` green), `.none`, `.code` (§§); in a `.seg` it takes the game's button look.
30. **Picker sort** · `div.picker-sort > select.mc-select` over the picker · orders or groups it (the Mobs tab's Alphabetical, Dimension,
    Behavior). (Was `.mob-order`.)
31. **Dropdown** · a plain `select.mc-select` (`src/dropdown.js` does the rest) · one choice from a list (the anvil's goal and uses, the
    Enchanting table's wanted enchantment and level, the Mobs sort, a structure's kinds in an option row under its line). From 600px up the select is hidden and `button.dd-btn` (the same
    look) opens `ul.dd-list[role=listbox]`: the reading card's dark gray in the body font, the picked row a green edge and a check
    (2026-12-04, the user's pick of three, over the game's tooltip and the inventory panel). Under 600px the select shows, for the
    system's picker. Its name: a `<label>`'s `.opt-label`, else the select's `aria-labelledby` (an option row's label), else its `aria-label`. An `<option>` may carry `data-icon` (an ICONS name) and `data-tone="bad"` (red: curses). Keep listening to the
    select's `change` and setting its `value` from code: both reach the button. Keyboard: the ARIA select-only combobox.
32. **Search every tab** · `#find-all[role=search]` in the sidebar under `#edition` (`label.sr-only`, `.search-box` with
    `input#find-all-input.mc-input` and `kbd.find-key`) + `.find-panel#find-all-results`; on phones `button.app-find` in the bar ·
    `src/search.js` (2026-12-11, the user's pick of three). The panel floats beside the sidebar from 1024 up (`position: fixed`, its left
    and top set as `--find-left`, `--find-top`), and on phones the box and panel are a sheet under the bar (`.app-side.finding`), as the
    tool sheet is. Hits are grouped by tab in the sidebar's order (`.find-group` > `.find-head`: the tab's icon and name, how many), each
    group the tab's own `.search-hit` rows, at most three, then `button.mc-btn.sm.find-more` "All N in <tab>". Each tab gives its hits
    as `<tab>SearchRows(q)` (its own list draws the same), listed in `FIND_TABS`: a new tab with a search adds its line there. A hit
    opens its tab, types the words into the tab's own search and presses the same hit there, then focuses the stage; "All N" opens
    the tab with its list showing. Keys: "/" anywhere focuses the box (opens the sheet on phones), up and down move through the hits,
    Enter in the box picks the first, Escape closes the panel, a second clears the box (and closes the sheet). Armor Stands' hits only in
    Bedrock; the Anvil and Enchanting Table tabs' items are Equipment's hits.

33. **Share row** · the last `.opt-row` under the stage, `#<view>-share-bar` > `.opt-label` "Share" + `div.share[role=group]`
    (`button.mc-btn.sm#<view>-share`, "Copy link" with its icon, and `span.choice-hint#<view>-share-note[aria-live]`) · on the
    Banners, Fireworks, Decorated Pots and Beacons tabs and Equipment (hidden with nothing on), in each tab's `.html`; `src/share.js`
    does the rest (review item 8, 2026-12-12, the user's picks of three mockups each: an option row, over the card's title line and
    the stage's corner; always copy, over the share sheet on phones and the link in a field; the game's words, over short codes and a
    packed code; replace with Undo, over silently and asking first). Copy link copies the link and the note says "Link copied" for 4
    seconds ("Couldn’t copy it. The link: …", selectable, if the browser refuses). A link opened over a design of the reader's own
    that differs makes the note "Opened a shared <noun>." with `button.mc-btn.sm#<view>-share-undo` (Undo: theirs back, focus on
    Copy link), until their next change (a click or key in the tab that changes the design's words). Not a `.seg`: they're actions,
    each its own tab stop.

Also shared: item rows (`ul.item-list > li.item-row`: a slot, `.item-name` with `.sub`, one fact a line where there are several, `.item-count`, `.item-chance`; `.item-list.wide` is one to a line: Equipment's Where to find, the Decorated Pots tab's sherds, the Beacons tab's effects and glass), the XP row
(`.xp-row`), trade rows (`ul.trades > li.trade`, `src/trade-rows.js`, on the Trades and Mobs tabs: a level's `.lvl` with its `.lvl-head`
(the level's `.badge`, or a `.pool-name`) and a `.group-note`; an item's kinds, `button.kinds-btn` opening `.kinds` (a `.kinds-note`, a
`prose()` block, over each `.kind`); a row's village variants, `.variant-row` with a `.seg` of name chips and a `.variant-note`; all in
`src/components.css`, step 4, Trades), `.job-site`, drawn by `jobSite` in `src/mob-ui.js` for the Mobs and Trades tabs), the game's buttons (`.mc-btn`, `.mc-btn.sm`), notes (`.tag-note`). Inside a section: `.cat-label.sec-label` over a part of it (the Potions tab's Effect,
Found ready-made; the trades' Get one of these, was `.trade-label`) and `.sec-note` under one (old names `.potion-label`, `.potion-note`: gone, the Beacons tab's step 4 took the last); a `.stepper` (− number +, in an option row: how many bottles, bookshelves) and
a `.choice-hint` (a line beside or under a control).

## Writing

How the page's text is written, for new text and for step 4's review (`docs/redesign-mockups/copy.png` is the example):

- **Every fact stays.** Shorter means easier to scan, never less true. A review lists a block's facts before and after, and they match.
- **A short lead, then points.** One short sentence says what it is; the rest goes in short points (a `ul`, or `howItWorks` rows), one
  fact each. Under about 25 words a block stays a sentence.
- **Key numbers.** When a fact turns on numbers, they go in `keyNumbers` (15 bookshelves, 2 blocks away), not inside a sentence.
  One number alone stays in its sentence ("grows up in 20 minutes").
- **In the data, not the markup.** A block of 25 words or more becomes `{ lead, keys, points }` in the tab's data file, drawn by `prose()`
  (component 26); a list of many short pairs (each profession's mask, each variant's color) is a point `{ head, list }`. A field another
  tab reads as a string (the Structures tab quotes some of the Mobs tab's spawns and health) stays a string.
- **Items and mobs with icons.** An item, block or mob named in text is `itemRef` or `mobRef`, the first time it's named in a block. Not
  inside a look's description (a name tag's costume): an item there is part of the costume, not the item.
- **Link, don't repeat.** Where another tab explains it (curing a zombie villager: Mobs; enchanting: Enchanting; brewing: Potions), one
  `tabLink` instead of the explanation.
- **Plain words.** Short sentences, everyday words; game terms as the game spells them. The page's own voice stays: no "isn't
  documented" or "as in Java" notes, no command rows (CLAUDE.md, "No commands, no notes").
- **No tab intros.** What a tool does is shown by its picker and sections, not described above them; instructions go in its Good to know (How it works on the Anvil, Enchanting Table and Trades tabs).

## A new tab

1. `src/<tab>.html`, this skeleton (and add it to `build_page`'s list in `build.py`):

   ```html
   <section id="view-<tab>" aria-label="<Tab name>" hidden>
     <section class="panel play" aria-label="<what's on the stage>">
       <div class="play-stage">
         <div class="stage prop-stage" id="<tab>-stage">
           <canvas class="stage-scene" id="<tab>-art" tabindex="0" role="img"></canvas>
           <span class="stage-hint" aria-hidden="true">Drag to turn</span>
         </div>
         <div class="opt-row">
           <span class="opt-label cat-label" id="<tab>-kind-label">Kind</span>
           <div class="seg" id="<tab>-kind" role="group" aria-labelledby="<tab>-kind-label"></div>
         </div>
       </div>
       <div class="play-pick">
         <div class="play-search search" role="search">
           <label class="sr-only" for="<tab>-search">Find a …</label>
           <div class="search-box">
             <svg class="search-icon" …></svg>
             <input type="search" class="mc-input" id="<tab>-search" placeholder="Find a …: A, B, C…" autocomplete="off" spellcheck="false">
           </div>
           <div class="search-results" id="<tab>-results" aria-live="polite"></div>
         </div>
         <div class="pick-well">
           <div class="cats picker" id="<tab>-picker" data-cut="<noun>" role="group" aria-label="…"></div>
         </div>
       </div>
     </section>
     <div class="trade-grid">
       <article class="panel card result" id="<tab>-result"></article>
     </div>
   </section>
   ```

2. Its link in the sidebar group it belongs to (`src/body.html`: Gear, Craft or World), and its key in `VIEWS` (`src/tabs.js`).
3. Draw option rows with `optionRow`, the head with `resultHead`, sections with `subTabs` / `hearSubTabs` and `sectionHead`, numbers with
   `factCells` and `keyNumbers`, rules with `howItWorks` (in How it works, or Good to know), items in text with `itemRef`, other tabs with `tabLink`.
4. A CSS file of its own only for what nothing else draws, every value a token; `node tools/design/lint.mjs` at zero for it.
5. Its render starts with `if (!tabOpen("<tab>", render<Tab>)) return;` (`src/tabs.js`): a tab is drawn when it's first opened, not at
   load. Anything that draws a mob or a prop waits for the side files by itself (`sideReady`, `src/load.js`; see "Loading").

## Loading

The page comes in two stages (2026-12-11). `index.html` holds the code, the block art, the player and every table a tab needs for its
text; `data/models.js` and `data/skins.js` (written by `build.py`, the mobs' and props' models, animations and textures) come in after
it by `<script async>`, which works from file:// too. Each tab is drawn when first opened (`tabOpen`). On the web a service worker
(`sw.js`, written by `build.py`) keeps the build's files for offline use, and `manifest.webmanifest` lets a phone add the page to its
home screen; neither is used from file:// or on localhost. CLAUDE.md's "Loading and offline" has the details.

## Addresses

One address a tab (`#<view>`, `VIEWS` in `src/tabs.js`). Only Mobs, Structures and Trades have deep links (the user's pick, step 5):
`#mobs/<mob>`, `#structures/<structure>[/<kind>]`, `#trading/<job or trader>`. A tab registers `deepLink(view, { open(parts), path() })`
at the end of its file, after its first draw (`tabs.js` loads before the tabs, so its first `showView` can't pick). Its save calls
`deepWrite(view)`, which rewrites the address by `replaceState` only while that tab is the one shown. `open` must do nothing for what's
already picked, since a hashchange can arrive after the pick. Old addresses keep working: `#brewing` (the Potions tab's Brewing),
`#trading`, `#anvil`, and `#armorstands` in Java (it switches to Bedrock).

Share links (`src/share.js`, review item 8, 2026-12-12; the Share row, component 33): `#<view>/1/<the design>` for `equipment`,
`banners`, `fireworks`, `pots` and `beacon`, in the game's own ids, `.` inside a group and `/` between groups; `1` is the version (a
new form gets a new number, and read() keeps reading 1). They register with `deepLink` like the deep links (`path` is empty), so
opening one puts the design in, saved, and leaves `#<view>`; a version or a word the page doesn't know leaves the tab as it was. The
edition isn't in the link. Each tab's words:

- Banners: `<color>/<pattern>.<dye>/…` (bottom layer first, Java's pattern ids, dyes as ids: `light_blue`), or `ominous`:
  `#banners/1/light_blue/bricks.orange/creeper.black/border.yellow`. The Banner or Shield view isn't shared.
- Fireworks: `<flight>/<star>/…`, a star `<shape>[.<dye>…][.fade.<dye>…][.trail][.twinkle]`:
  `#fireworks/1/2/large_ball.red.blue.fade.white.trail/star.yellow.twinkle`. The star picked isn't shared (the first is).
- Decorated Pots: `<back>.<left>.<right>.<front>`, brick or a sherd: `#pots/1/flow.brick.skull.skull`.
- Beacons: `<layers, top first>/<primary or none>[.regeneration or .two][/<glass, bottom first>]`; how many layers is the tier:
  `#beacon/1/netherite.diamond.emerald.gold/haste.regeneration/red.blue`.
- Equipment: `<skin>/<thing>/…[/banner/<the banner's words>]`, in the order they were put on; a thing
  `<material>_<item>` (or the item alone: `shield`, `elytra`, `turtle_shell`…)`[.<trim>.<trim material>][.<dye>][.glint][.banner]`;
  the shield's banner comes along (and becomes the Banners tab's): `#equipment/1/alex/diamond_helmet.wild.gold/iron_chestplate.glint/shield.banner/banner/red`.
  The 3D tools and the item picked aren't shared (the last put on is picked).

A new designer: an entry in `SHARE` (`noun`, `blank`, `now`, `write`, `read`, `put`), its view in `DEEP_TABS`, and the row in its
`.html`. Opening works from file:// and the service worker's cache alike (the hash never reaches a server).

## Checking a change

- `python3 build.py`, then `node tools/design/lint.mjs` (no raw values in the shared CSS, every contrast pair passing).
- `node tools/design/shoot.mjs <dir>` before (on the committed page: `--page`, a copy of `index.html` with its `data/` beside it:
  `git archive HEAD index.html data | tar -x -C <dir>`) and after: every tab at 1400 and 390, both editions;
  `--widths` for others (600 and 1024 are the edges); `--kit` for the kit.
- `python3 tools/update/update.py check`: no console errors, no "undefined"/"NaN"/"null", no sideways scroll, no book stand-ins.
- The keyboard: the sidebar or sheet, a picker, an option row, the sub-tabs, with the focus outline visible.
