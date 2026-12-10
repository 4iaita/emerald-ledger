# Emerald Ledger: UI/UX redesign and design system — plan

Status: agreed with the user (2026-12-03), nothing built yet. Each step below is its own session, lands on its own and
is checked before the next starts. The mockups the user picked from are in `docs/redesign-mockups/` (`directions.png`, `nav.png`,
`layout.png`, `order.png`); the chosen one in each is named under "Decisions".

## Decisions

1. **Look: C · Hybrid.** The Minecraft inventory panel (light gray, bevelled, slots, the game's buttons) stays for the
   play area: the stage, its option rows and the picker. Reading content (the result, its sections, facts, rules, plans)
   goes on dark, flat cards on the deepslate. Pixel font for headings, buttons and big numbers; Karla for everything you
   read. Green stays the "on" color.
2. **Navigation: 2 · Sidebar.** Desktop: a dark column on the left, always there, holding the brand, the edition switch
   and the tools in three groups:
   - Gear: Equipment, Anvil, Enchanting
   - Make: Potions, Banners, Fireworks, Decorated Pots, Beacon, Armor Stands
   - World: Trades, Mobs, Structures

   Armor Stands is shown only in Bedrock (its props are the Actions & Stuff pack's, Bedrock only; 2026-12-03, the user's
   wish): in Java its link is hidden in the sidebar and the phone sheet, switching to Java while on it goes to Equipment,
   and opening `#armorstands` in Java switches to Bedrock (the user's pick).

   Phone: one bar (logo, "Mobs ▾", the edition switch) that opens every tool as a two-column grid, grouped the same way.
3. **Tab layout: A · Play area on top, reading below.** One inventory panel holds the stage with its option rows and,
   beside it, the search over the picker. The result (a dark card: head, sub-tabs, section) goes full width under it.
   The search panel beside the result goes. Phone: the stage and its options, then the search over the picker cut to two
   rows with "Show all", then the result.
4. **Order: Shell before tabs.** Tokens, then the sidebar and page frame, then the shared parts (which moves every tab at
   once), then tab by tab. Navigation comes before the tabs because the sidebar narrows every tab by about 200px: fixing
   tabs first would mean checking each twice.
5. **Friendlier text** (2026-12-03, the user's ask). The long text blocks are reviewed and made easier to read: shorter
   where possible, with item icons in the text and links to the tab that explains more. Every fact is kept: shorter
   means easier to scan, not less true. Example: `docs/redesign-mockups/copy.png` (the Igloo's description and the
   Enchanting table's Bookshelves row, before and after). How it's done is in section 2 ("Writing") and step 4.

6. **Tab intros removed** (2026-12-03, the user's pick of three: remove, a title and one line, a title with the text
   behind "About"). The `.view-intro` paragraph above each tab goes; the play panel starts at the top, and the sidebar
   says which tool is on. Where an intro held instructions (Armor Stands: name the stand §§ or Prop, then hold the item),
   they move into that tab's Good to know.
   *Done 2026-12-03, not committed:* the paragraphs, the Mobs tab's `renderEditionText` (its text only restated the tab; the
   pack's name tags are in How name tags work) and their CSS and tokens are gone; Armor Stands' naming is in How props work.

## 1. What the page is like now

Looked at: every tab at 1400 and 390 wide, in Java and Bedrock (48 full-page screenshots; no console errors, no sideways
scroll), `src/*.css`, `src/ui.js`, `src/tabs.js`, the tabs' `*.html` and `*-ui.js`, `build.py`.

### Structure (the same on every tab)

Every tab is the same skeleton, copied tab by tab with the Villager/Mobs/Trades tabs' class names:

- `.view-intro`: a 2–3 line paragraph saying what the tab does.
- `.panel.villager-panel.mob-panel` (10 of 12 tabs): the stage (`.stage`, often `.prop-stage`) with its option rows under
  it (`.try-bar` > `.cat-label` + `.try-tags`), and the picker on the right (`.villager-pick` > `.panel-head`, `.cats`).
- `.trade-grid` (12 of 12): the result (`.panel.result.mob-result`: title, sub-tabs, section) and on the right
  `.trade-side`, a sticky panel holding only the search (`.search-box`, `.search-results`).

So the layout is already shared, but by accident: its parts are named after the tab they were first made for, and live
in that tab's CSS (the stage and grid in `trade.css`, the sections in `mob.css`). The CSS is concatenated by `build.py`
in this order: style, gear, potion, banner, firework, pot, beacon, trade, mob, structure, prop.

### What's weak

**Navigation**
- 12 tab buttons of equal weight, no grouping. They wrap: 2 rows on desktop (100px), 6 rows at 390 (316px), so on a phone
  the first screen is the header and the nav, and the tool starts below the fold.
- The nav, the edition switch, the sub-tabs, every option row and the material row are all `.mc-btn` with the same green
  "on". Where you are, what mode the page is in, which section you read and what you picked look the same.
- The header's lede (5 lines listing every tab) and each tab's intro repeat the nav in prose.

**Hierarchy and surfaces**
- Everything is the same light gray bevelled panel, nested: the Structures list is bevelled rows in a bevelled list in a
  bevelled panel; fact cells are bevelled boxes in a panel. Nothing stands forward.
- The result's head repeats itself: the name and edition, the sub-tabs, then a heading with the sub-tab's own name again
  ("Overview" under the Overview tab).
- The game's tooltip look (dark purple) is used for content (the anvil's result, the banner's "How the game shows it").
  Right where it imitates a tooltip; it should stay only there.

**Layout**
- The search is a panel of its own beside the result, far from the picker it filters; under it the right column is empty
  for most of the page (the anvil plan: about 1,300px of empty column at 1400).
- At 390 the picker (the Mobs tab: 100 icons, 1,000px) comes before the result: the mob's facts start at about 2,050px.
- The page is 1200px at most and the stage about 300px wide.

**Type** — two fonts, but 10 `font-size` values and 31 `font` shorthands, with fractional sizes (11.5, 12.5, 13.5,
14.5px). Labels in the pixel font at 12–14px are hard to read.

**Values** — 130 distinct hex colors (169 uses) and 22 rgba() in the CSS against 42 custom properties; 29 box-shadows,
50 paddings, 30 gaps; 6 width breakpoints (460, 520, 560, 640, 880, 881). Colors set from JS (`style=`, canvas fills) aren't
counted.

**States**
- Empty: Equipment with nothing on shows an empty panel and a one-line note. (Armor Stands in Java was one sentence; the
  tab is now hidden in Java.)
- Focus: a 3px yellow outline everywhere (good, keep it). The picker grids are long tab orders (every icon a stop).
- Contrast: body #3f3f3f on #c6c6c6 about 7:1 (fine); #555 small labels on #b3b3b3 about 4:1 (too low for small text);
  white pixel text on #727272 buttons about 4.7:1.

**Text** — many facts are written as one long sentence. A first count on each tab's opening view and sub-tabs (Bedrock,
default picks; deeper views such as a mob's Good to know or a structure's Where it is weren't counted): blocks of 25
words or more number 18 on Structures (756 words; the longest 66), 12 on Enchanting (505; 66), 11 on Anvil (374; 50),
and 1 to 3 on the other tabs, most of those the tab's intro (36 to 57 words). Items are named in plain text (no icon),
and where another tab explains something the text says it again instead of linking there.

## 2. The design system

### Where it lives

- `src/tokens.css` (new, first in `build.py`'s CSS list): every token, nothing else.
- `src/components.css` (new, second): the shared components below, by component, using only tokens.
- `src/ui.js`: the shared markup helpers (some exist: `howItWorks`, `subTabs`, `hearSubTabs`, `howLink`, `plainSlot`,
  `glintSlot`); new ones added beside them.
- A tab's own CSS file keeps only what that tab alone draws (the anvil's steps, the firework table, the gear slots), and
  uses tokens for every value.
- `docs/design-system.md` (new, in step 3): the reference, one entry a component (what it's for, its markup or helper,
  its variants and states). CLAUDE.md gets the short guide in section 4.
- A component page, `tools/design/kit.html`, built by `build.py` from the same CSS (not shipped): every component in every
  state, to screenshot and compare after each step.

### Tokens

Names are by role, not by color. Values below are the starting point; step 1 maps today's values onto them so nothing
moves, and later steps change the values.

**Color**
- Page: `--c-page` (#1d1d21), `--c-page-tile` (the deepslate, `--stone` now).
- Chrome (sidebar, phone bar): `--c-chrome` (#101114 at 90%), `--c-chrome-edge` (#000), `--c-chrome-ink` (#ddd),
  `--c-chrome-mute` (#8a8d93).
- Card (reading): `--c-card` (#1b1c20 at 95%), `--c-card-raise` (#26282d, fact cells), `--c-card-line` (#2e3036),
  `--c-card-ink` (#ececec), `--c-card-ink-2` (#d6d6d6), `--c-card-mute` (#8e9299, at least 4.5:1 on the card).
- Inventory (play): today's GUI palette kept under these names: `--c-inv` (#c6c6c6), `--c-inv-hi`, `--c-inv-lo`,
  `--c-inv-ink` (#3f3f3f), `--c-inv-mute` (#555 only on #c6c6c6, never on #b3b3b3), `--c-slot`, `--c-slot-hi`, `--c-slot-lo`.
- Buttons: `--c-btn`, `--c-btn-hi`, `--c-btn-lo` and `--c-on`, `--c-on-hi`, `--c-on-lo` (today's green).
- Accent: `--c-accent` (#6cc644, underlines and marks on dark), `--c-picked` / `--c-picked-edge` (the purple picked slot).
- Game text: `--c-tip-bg`, `--c-tip-edge`, `--c-tip-name`, `--c-tip-text`, `--c-xp`, `--c-yellow`, `--c-bad` (kept where
  the page imitates the game: tooltips, XP, "Too Expensive!").
- Focus: `--c-focus` (the yellow).

**Type** — two families (`--font-pixel`, `--font-body`), seven sizes, whole pixels only:

| token | size / line | font | for |
|---|---|---|---|
| `--t-display` | 26/1.05 | pixel 600 | the brand |
| `--t-h1` | 22/1.1 | pixel 600 | the result's title |
| `--t-h2` | 17/1.2 | pixel 600 | a section's heading, big numbers in fact cells (20) |
| `--t-btn` | 14/1 | pixel 400 | buttons, segmented controls |
| `--t-body` | 15/1.5 | body 400 | everything you read |
| `--t-small` | 13/1.45 | body 500 | notes, sub-lines, nav links |
| `--t-label` | 11/1.2 | body 700, caps, 0.08em | group labels, fact cell labels |

No pixel font under 14px. Numbers stay in the body font (CLAUDE.md: the pixel 2/8 and 5/S look alike), except the big
fact numbers, which are words or whole numbers.

**Spacing** — a 4px scale: `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 20, `--s-6` 24, `--s-8` 32. Every
padding, gap and margin uses one. The pixel art's own sizes (slots 44/40, icons 32/24/20/16, bevels 2/3) are tokens of
their own (`--slot`, `--icon-*`, `--bevel`), not spacing.

**Edges and elevation** — no rounded corners (the one `border-radius` in use goes). Three levels:
- flat: the card's 1px line (`--c-card-line`) or nothing.
- raised: the inventory bevel (`--bevel-raised`: inset 3px hi/lo, 3px black edge), panels and buttons.
- sunk: the slot bevel (`--bevel-sunk`), slots, the search field.
- floating: `--shadow-float` (0 8px 24px #000), only for the phone tool sheet, the search results and tooltips.

**Motion** — `--m-fast` 120ms (hover, press), `--m-med` 200ms (the tool sheet, "Show all"), one easing
(`--ease`: ease-out). Everything inside `prefers-reduced-motion: no-preference`, as now.

**Layout** — `--w-page` 1400px (the sidebar plus a main column of about 1150), `--w-side` 200px, `--w-read` 72ch (text
lines in a card). Two breakpoints only: `--bp-wide` 1024px (sidebar on/off) and `--bp-phone` 600px (single column,
picker cut). CSS can't use variables in media queries: they're written as numbers with a comment naming the token, and a
check (section 5) fails on any other width.

### Components

Each is listed as: what it's for · its markup (or helper) · variants and states.

1. **App shell** · `body > .app` with `.app-side` and `.app-main` · desktop: the sidebar column; phone: the bar and the
   sheet. Replaces `header.top` and `nav.tabs` in `src/body.html`; `showView` in `src/tabs.js` keeps setting
   `aria-current` and also sets the phone bar's label.
2. **Nav link** · `a.nav-link` in `.nav-group` with a `.nav-label` · states: hover, current (the green bevel), focus.
   Icon 20px. The phone sheet uses the same links as tiles (`.nav-link.tile`).
3. **Edition switch** · `.seg.seg-edition` · the one segmented control in the chrome; Java/Bedrock with icons on desktop,
   text only in the phone bar.
4. **Inventory panel** · `.inv` (today's `.panel`) · the play area only. One level: nothing inside it is a raised panel
   again (sections inside use a 2px sunk line or nothing).
5. **Play area** · `.play` with `.play-stage` and `.play-pick` · one inventory panel, stage left and picker right on wide
   screens, stacked on phones. Replaces `.villager-panel`, `.villager-scene`, `.villager-pick`.
6. **Stage frame** · `.stage` (kept) · the canvas, its hint and overlays; variants by what's behind (`.prop-stage`
   plain sky, backdrop canvases). Its size is set here, not per tab.
7. **Option row** · `optionRow(id, label, options, on)` helper · `.opt-row` > `.opt-label` + `.seg` · a label and a
   segmented control (radio group: one on, arrow keys move). Replaces `.try-bar`/`.cat-label`/`.try-tags`. Variants:
   text, icon+text, swatches (dyes), and a dropdown when there are more than about 8 options (name tags).
8. **Segmented control** · `.seg` > `button[aria-pressed]` · the game's button look, smaller (`--t-btn`). Used for
   choices, never for navigation.
9. **Search** · `.search` (field) and `.search-results` (floating list under it) · lives in the picker's head; on
   phones it stays at the top of the picker. The results float over the picker (`--shadow-float`) instead of pushing
   the page.
10. **Picker grid** · `.picker` > `.picker-group` (label + `.picker-cells`) > `button.cell` · slots, picked state
    (purple), focus; one tab stop for the grid with arrow keys inside (roving tabindex). Phone: cut to two rows with a
    "Show all N" button (`.picker.cut`). Groups (Equipment's Armor/Weapons/Tools, the banner patterns) are the same
    component with labels. Also the list form (`.picker.list`: icon, name, a line; the Structures tab's dimensions).
11. **Result card** · `.card.result` · the dark reading card, full width under the play area.
12. **Result head** · `resultHead(icon, title, sub)` helper · the icon, title (`--t-h1`) and one sub-line ("Passive ·
    Overworld", "Weapons · Java"). No second heading repeating the sub-tab's name.
13. **Sub-tabs** · `subTabs` (exists) restyled · underline tabs on the card (accent underline), not buttons; they wrap
    on phones, and scroll sideways if still too wide.
14. **Fact cells** · `.facts` > `.fact` (label, big value, note) · the four-across stats; 2 across on phones. Flat
    raised color with an accent edge, no bevel.
15. **Fact rows** · `.fact-list` (exists, `howItWorks` draws it) · label/text rows divided by a line; the label column
    120px, stacked on phones.
16. **Section heading** · `.card h2` and `.how-label` · `--t-h2` and `--t-label`; one per block, never a box.
17. **Step card** · `.step` · the anvil plan's and loom plan's numbered steps, brewing plans: a flat raised block with
    its number, its slots and its cost tag.
18. **Game tooltip** · `.mc-tip` · the dark purple box, only where the page shows what the game shows (item names,
    "How the game shows it").
19. **Tag / chip** · `.chip` · small labels (an enchantment on a step, "Comes up 3 times in 4"); variants: plain, game
    (purple), cost (green), bad (red).
20. **Empty state** · `emptyState(icon, title, text, action)` helper · an icon, one line, and a button when there's
    something to do (Equipment: "Put on a full diamond set").
21. **Link button** · `.link-btn` (exists) · a button that reads as a link (the `howLink` lines).
22. **Slot** · `.slot` (exists), `plainSlot`, `glintSlot` · kept as they are; the shimmer too.
23. **Item in text** · `itemRef(key, text?)` helper · `.it`: the item's icon (16px) and its name inline in a sentence or
    point, as the game names it. The icon comes from the same lookup the loot and trades use (`lootIcon`), so it never
    falls back to the book; an item with no picture is plain text. Mobs the same way (`mobRef`), opening the Mobs tab on
    that mob when clicked.
24. **Link to another tab** · `tabLink(tab, text, attrs)` helper · `.tl`: the tab's icon, a short label and "›"; opens that
    tab on the thing named (as `howLink` does now, which becomes one use of it). Used where another tab explains more,
    instead of explaining it again.
25. **Key numbers** · the fact cells (14) used inside a text block: two to four numbers a fact turns on (15
    bookshelves, 2 blocks away, 32 spots), each with a few words under it.

### How a new tab uses it

1. Add `src/<tab>.html` with the skeleton (one copy kept in `docs/design-system.md`):
   `section#view-<tab>` > `.play` (`.play-stage` with `.stage` and option rows; `.play-pick` with `.search` and
   `.picker`) and `article.card.result`.
2. Add the tab to the sidebar group it belongs to in `src/body.html` and to `VIEWS` in `src/tabs.js`.
3. Draw options with `optionRow`, the head with `resultHead`, sections with `subTabs` and `howItWorks`, facts with
   `.facts` and `.fact-list`.
4. A new CSS file only for what nothing else draws; every value a token.

### Writing

How the page's text is written, for new text and for the review in step 4 (example: `docs/redesign-mockups/copy.png`):

- **Every fact stays.** Shorter means easier to scan, never less true. A review lists the facts in a block before and
  after, and they match.
- **Lead, then points.** One short sentence says what it is; the rest goes in short points (a `ul` or `fact-list` rows),
  one fact each. Under about 25 words a block stays a sentence.
- **Numbers first.** When a fact turns on numbers, they go in key numbers (component 25), not inside a sentence.
- **Items with icons.** An item, block or mob named in text is `itemRef`/`mobRef`, the first time it appears in a
  block (not every time).
- **Link, don't repeat.** When another tab explains it (curing a zombie villager: Mobs; enchanting: the Enchanting tab;
  brewing: Potions), one `tabLink` instead of the explanation.
- **Plain words.** Short sentences, everyday words; game terms as the game spells them. The page's own voice stays (the
  user's wording choices recorded in CLAUDE.md, e.g. no "isn't documented" notes, no command rows).
- **Tab intros.** None: removed (decision 6). What a tool does is shown by its picker and sections, not described above them.

## 3. Steps

Every step: its own session; nothing committed until the user has seen it; the same checks (section 5). The risk line
says what could break.

### Step 1 — Tokens (no visible change)

- **Do:** add `src/tokens.css`; replace every color, font, size, spacing, shadow and breakpoint in `src/*.css` with a
  token whose value is today's (several of today's near-equal values may share one token only if the pixels don't
  change). Fractional font sizes keep their values for now under temporary names (`--t-12-5`), removed in step 3. Add
  `tools/design/lint.mjs`: lists raw values left in `src/*.css` (hex, rgb, px font sizes, paddings off the scale) so
  later steps can drive them to zero.
- **Files:** `src/tokens.css` (new), every `src/*.css`, `build.py` (CSS order), `tools/design/lint.mjs` (new).
- **Risk:** low; a mistyped token silently falls back. Caught by the pixel comparison.
- **Check:** every tab, both editions, 1400 and 390, compared pixel for pixel with the committed page: identical.
  `check.mjs` passes.

### Step 2 — The shell: sidebar, phone bar, page frame

- **Do:** `src/body.html`'s header and nav become the app shell (sidebar with brand, edition switch, three groups; phone
  bar with "<tool> ▾" and the sheet). The lede and the splash go into the sidebar's brand (the splash kept, smaller; later removed, the user's choice, 2026-12-03).
  `tabs.js` sets the phone bar's label and closes the sheet on a pick; Escape closes it; focus goes back to the button.
  The page width goes to `--w-page`. The tabs' insides are untouched (they're narrower: about 1150 instead of 1200).
- **Files:** `src/body.html`, `src/tabs.js`, `src/style.css` (header and nav rules out), `src/components.css` (new:
  shell, nav link, edition switch), `build.py`.
- **Risk:** medium. Hash links and `showView` (every `location.hash` and `refocus` across tabs: `howLink`, the banner's
  "Hold it on the Equipment tab", the Enchanting tab's "Plan it on the anvil"); `capture.mjs` and `check.mjs` click
  `#edition button[data-ed=...]` and must still find it (keep that id and those attributes). Tabs that size their stage
  from the page width.
- **Check:** screenshots of every tab before and after, both widths and editions; every tab's insides are the same
  pictures, only narrower. Keyboard: tab through the sidebar, open and close the sheet. The backdrops' capture still
  runs (`capture.mjs` one biome). `check.mjs` passes.

### Step 3 — Shared components (every tab moves at once)

Split in three sessions so each is small enough to look at:

- **3a — Play area, option rows, segmented controls, search in the picker.** The `villager-*`/`try-*` markup becomes
  `.play`/`.opt-row`/`.seg` (old class names kept as aliases on the same elements until step 4 removes them). The
  search moves from `.trade-side` into `.play-pick`'s head; `.trade-grid` becomes a single column. Phone: picker cut to
  two rows with "Show all".
  *Done 2026-12-03, not committed:* every tab; option labels beside their buttons from 600px up, above on phones; the picker's
  name heading kept for screen readers only; `#firework-picker`, `#banner-picker`, `#beacon-picker` and the Structures list aren't cut.
- **3b — Result card, head, sub-tabs, fact cells, fact rows, section headings, chips, tooltips, item in text, link
  to another tab, key numbers.** The dark card; the head without the repeated heading; underline sub-tabs; `itemRef`,
  `mobRef` and `tabLink` in `src/ui.js` (`howLink` rewritten on `tabLink`), ready for step 4's text review.
  *Done 2026-12-03, not committed:* every tab's result is `.card` (the inventory tokens re-pointed to the card's inside it); heads,
  sub-tabs, section heads and fact cells drawn by the helpers; the repeated heading kept for screen readers only; chips; contrast
  4.5:1 on every text in the card. `keyNumbers` exists but isn't used yet (each fit is a text rewrite: step 4).
- **3c — Type and spacing values.** The seven type sizes and the spacing scale replace the temporary tokens; contrast
  fixes; `docs/design-system.md` and `tools/design/kit.html` written; the lint at zero for shared CSS.
  *Done 2026-12-03:* the seven sizes and the 4px scale (`--n-1`..`--n-3` for 1–3px nudges inside controls; ties round up, but in a
  control's padding down, and gaps between buttons are 4px); breakpoints 1024 and 600 only (the play area stacks under 1024, the
  560/520/460 rules from 599 down); contrast fixed and checked by the lint (`PAIRS`); `build.py` writes `tools/design/kit.html` from
  `tools/design/kit.src.html`; `shoot.mjs` takes `--widths` and `--kit`; CLAUDE.md has the "Design system" section.

- **Files:** `src/components.css`, `src/style.css`, `src/trade.css`, `src/mob.css` (the shared rules move out of them),
  `src/ui.js` (helpers), every `src/*.html` (class names), the `*-ui.js` files only where they write those classes.
- **Risk:** medium–high: many files, and JS that finds elements by class (`closest(".try-tags")`, `.mob-tab`) breaks if a
  class goes. Keeping the old names as aliases until step 4 avoids that; a grep of every class used in `src/*.js` lists
  what each tab reads.
- **Check:** before/after screenshots of every tab (the change is meant to be visible: the user reviews them side by
  side); `check.mjs` (every picker button, section, kind and variant, both editions); the kit page's screenshot; phone
  width for every tab; keyboard through a picker and the sub-tabs.

### Step 4 — Tab by tab

One session a tab, in this order (most-used and most-shared first, so later tabs reuse what they settle):
Mobs, Equipment, Anvil, Enchanting, Potions, Trades, Structures, Banners, Fireworks, Decorated Pots, Beacon, Armor
Stands.

- **Do for each:** move its own parts to tokens and components (the anvil's steps and result → step cards and the game
  tooltip; the Structures list → `.picker.list`; the loot tables; the firework and pot tables; the gear slots on the
  stage); its empty state; drop its old class aliases; the lint at zero for its CSS file.
- **Then its text** (section 2, "Writing"): every block of 25 words or more on the tab, in every section, kind and
  edition, rewritten as lead and points, with item icons and links to other tabs. The text lives mostly in the tab's
  data file (`structure-data.js`, `table-data.js`, `gear-data.js`, `mob-info.js`, `potion-data.js`, `banner-data.js`,
  `firework-data.js`, `pot-data.js`, `beacon-data.js`, `prop-data*.js`, `trade-data.js`, `tag-data*.js`), as plain
  strings: they may become small structures (`{ lead, points, keys }`) that the shared helpers draw. The user sees
  the longest blocks before and after, side by side, before the rest of the tab is done, and decides on anything
  that changes meaning.
- *Mobs done 2026-12-03:* its parts on components (a dropdown in an option row, the picker sort, swatches, name plates, the job
  buttons a `.seg`, empty states by `emptyState`; the shared rules `src/mob.css` held moved to `src/components.css`); its 198 blocks of
  25+ words (167 of them name tag looks, the user's choice) rewritten as lead and points by `prose()`; checked with
  `tools/design/mob-text.mjs` (every block, before and after, words compared: `tools/design/out/4-mobs/`).
- *Equipment done 2026-12-03:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, collar-row, panel-head play-name,
  mob-result in `gear.html`); its stat cells the shared fact cells (no bigger numbers of its own); its empty state `emptyState` with "Put on a
  full diamond set"; the 18px chip icon one rule in `components.css` for every tab (the Anvil and Enchanting tabs' material and Item/Book
  chips went from 32px to it); its 60 blocks of 25+ words as lead and points (`gearFact`, `gearRow`'s sub lines), checked with
  `tools/design/gear-text.mjs` and `gear-text-diff.mjs` (`tools/design/out/4-equipment/`). The Anvil plan's and Enchanting table's insides
  (their rules in `gear.css`, their text) are left to those tabs' sessions.
- *Anvil done 2026-12-04:* its rules out of `style.css` and `gear.css` into `src/anvil.css` (both tabs' plan); its aliases gone
  (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper, mob-result in `anvil.html`); the cost as key numbers,
  the options as option rows (Creative a segmented control), the books' levels the game's small buttons in a `.seg`, the tooltip's foot a
  note under it, its warning and Good to know as lead and points (`ANVIL_OVER`, `ANVIL_RULES`, `prose()`), linking the Enchanting and
  Trades tabs. Plans checked with `tools/design/anvil-plans.mjs` (7,968, the same choices), text with `anvil-text.mjs` (`tools/design/out/4-anvil/`).
- *Enchanting done 2026-12-04:* the table's rules out of `gear.css` into `src/table.css` (both tabs' section), `.opts`/`.opt` gone from
  `style.css`; its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper, mob-result in
  `enchanting.html`; `mob-stats`, `stat-label`, `try-tags` in the section); the choices and the wanted enchantment as option rows on
  the card, the slots fact cells you press, a slot's level the game's small buttons, how many come key numbers, an always-empty slot
  the empty state; Good to know (`TABLE_FACTS`) and "How do I get"'s rows as lead and points with item chips (the chiseled bookshelf's
  icon added from the pack) and a link to the Anvil tab. Sections checked with `tools/design/table-sections.mjs` (24,568, the same
  numbers), text with `table-text.mjs` (`tools/design/out/4-enchanting/`).
- *Potions done 2026-12-04:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper,
  mob-result in `potion.html`; try-tags in the Brewing section); the Brewing section's strength, bottle and how many as option rows on
  the card, its numbers as key numbers (brewing time, blaze powder, batches for the bottles, steps a batch; `.stats`, `.stat`, `.mini` gone
  from `style.css`), "not found ready-made" as empty states; the plan's parts other tabs share (`.brew-row`, `.need`, `.need-item`,
  `.slot .count`, `.arrow-craft`, `.craft-grid`, `.stepper`, `.choice-hint`, `.tname.plain`, `.sec-label`/`.sec-note` with the old
  `.potion-label`/`.potion-note`) moved from `potion.css` to `components.css`; its 12 blocks of 25+ words as lead and points with item
  chips (`POTION_INFO`, `FORM_FACTS.lingering`, `BREW_RULES`; cobbled deepslate's icon added from the pack). Sections checked with
  `tools/design/potion-sections.mjs` (3,824, the same numbers), text with `potion-text.mjs` (`tools/design/out/4-potions/`).
- *Trades done 2026-12-04:* its aliases gone (villager-panel/-scene/-pick, the panel-head play-name wrapper, mob-result in `trade.html`);
  the trade rows' shared parts (levels' badges and heads, group notes, the kinds button and list, the village variants) moved from
  `trade.css` to `components.css`, as the Mobs tab draws them too; the variants a `.seg` of name chips (was `try-tags`), Buy and Sell
  `.chip.tag` (was `.pill`), the label over a barter's or gift's list `.sec-label` (was `.trade-label`, the Mobs tab's too), Bedrock's
  no gifts the empty state; the dead biome hotbar and `.kind.here` gone. Its 13 blocks of 25+ words as lead and points (`TRADE_HOW`
  through `prose()`, the book and gear kinds notes), the job tips with item chips, links to the Mobs and Enchanting tabs. Every trade
  checked with `tools/design/trade-sections.mjs` (912 keys: the same rows and numbers), text with `trade-text.mjs`
  (`tools/design/out/4-trades/`).
- *Structures done 2026-12-05:* a structure's kinds a `select.mc-select` in an option row under its line (the `.st-drop` list gone),
  a Loot box's choice a `.seg`, empty boxes, mobs and lists the empty state, `.sec-label`/`.sec-note` (was `.potion-label`, `.st-note`);
  `src/structure.css` at zero raw values. Its 499 blocks of 25+ words as lead and points with item and mob chips (every `where`, `say`,
  loot and mob fact, a box's where and note, a mob row's how, the shared helpers above `STRUCTURES`; `prose()`, and `proseIn` inside
  buttons), the list's lines and the search showing only each say's lead. Every view checked with `tools/design/structure-sections.mjs`
  (477 keys: the same rows and numbers but the lists and the buried treasure's one "X"), text with `structure-text.mjs` and
  `structure-chips.mjs` (`tools/design/out/4-structures/`).
- *Banners done 2026-12-05:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper,
  mob-result in `banner.html`; try-tags, `mob-stats`, `.potion-label`/`.potion-note` in `banner-ui.js`); the Overview's cells
  `factCells`; the tooltip's foot a note under it (the game doesn't show it); a Bedrock loom step's crafting grid beside the loom's
  way (under it on phones, `.bn-ways.two`); the ominous banner's Loom plan the empty state; its Good to know and loom rules as lead
  and points with item and mob chips (`BANNER_FACTS`, `SHIELD_FACTS` made from Equipment's `SHIELD_ON` and `SHIELD_LOOK`; the
  banner, loom, crafting table, bricks and grindstone chips' pictures added to `LOOT_ART`, `LOOT_CUBES` and `LOOT_MODELS`). Every
  view checked with `tools/design/banner-sections.mjs` (212 keys: the same numbers), text with `banner-text.mjs`
  (`tools/design/out/4-banners/`).
- *Fireworks done 2026-12-05:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper,
  mob-result in `firework.html`; try-tags, `mob-stats`, `.potion-label`/`.potion-note` in `firework-ui.js`; dead `.choices` and
  `.item-list` rules in `firework.css`); the Overview's cells `factCells`; the rocket tooltip's foot ("4 stars") a note under it; a star
  with no dye an empty state where its tooltip was (the game can't make one), the picker with no stars the empty state with "Add a
  star"; Good to know and How the crafting works as lead, key numbers and points with item and mob chips (`FW_FACTS`). Every view
  checked with `tools/design/firework-sections.mjs` (180 keys: the same numbers but the two new empty states), text with
  `firework-text.mjs` (`tools/design/out/4-fireworks/`).
- *Decorated Pots done 2026-12-05:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper,
  mob-result in `pot.html`; `mob-stats`, `.potion-label`/`.potion-note` in `pot-ui.js`); the picker's sides the shared slot grid
  (`.pt-tile` gone); the Overview's cells `factCells`; the tooltip's foot a note under it; the plan's grid an `.arrow-craft`;
  `.item-list.wide` shared (`components.css`, from `gear.css` and `pot.css`). Its 20 blocks of 25+ words as lead, key numbers and points
  with item chips (`POT_FACTS`, the sites' `where` and `POT_SITE_OTHERS`, the Sherds and trial pots' leads). Every view checked with
  `tools/design/pot-sections.mjs` (1,998 keys: the same numbers but "Twenty" and "three" as key numbers), text with `pot-text.mjs`
  (`tools/design/out/4-pots/`).
- *Beacon done 2026-12-05:* its aliases gone (villager-panel/-scene/-pick, try-bar, try-tags, the panel-head play-name wrapper,
  mob-result in `beacon.html`; `mob-stats`, `.potion-label`/`.potion-note` in `beacon-ui.js`, and the last `.potion-*` aliases from
  `components.css`); the powers as option rows under the stage (Primary, Secondary, beside Pyramid and Glass), out of the picker; the
  Overview's cells `factCells`, its "nothing yet" and the Beam's "no glass" the empty state; the recipe an `.arrow-craft` (its
  `.pt-craft` had gone with the Pots step); its tables and picked row its own (`.bc-table`, `.bc-used`, no longer pot.css'). Its 11
  blocks of 25+ words as lead, key numbers and points with item and mob chips (`BEACON_FACTS`, How long). Every view checked with
  `tools/design/beacon-sections.mjs` (8,738 keys: the same numbers and colors but the powers out of the picker and the new key
  numbers), text with `beacon-text.mjs` (`tools/design/out/4-beacon/`).
- *Armor Stands done 2026-12-10 (the last tab: step 4 is complete):* its aliases gone (try-bar, try-tags, mob-result in `prop.html`);
  the line under the stage `§§ holding` and the item as an item chip (its prop's own icon, `held:<k>`; the campfire's two items two
  chips), its description under it as a text block; Good to know's rows (`PROP_RULES`, `STAND_RULES`) blocks for `prose()` with item
  chips (§§ and Prop the name plates, `⟦name⟧` in the data); `src/prop.css` already at zero. Its 5 blocks of 25+ words (three prop
  descriptions, Naming, Wearing) as lead and points. Every view checked with `tools/design/prop-sections.mjs` (328 prop, variant and
  row views, the picker, Good to know and 15 searches: the same names, icons, choices, resets and hits but the glow frame's reworded
  label), text with `prop-text.mjs` (`tools/design/out/4-armorstands/`).
- **Risk:** low–medium, one tab at a time; tabs that share sections (Equipment's Anvil plan and Enchanting table with
  the Anvil and Enchanting tabs; Trades' rows on the Mobs and Equipment tabs) are checked together.
- **Check:** that tab's before/after screenshots at both widths and editions; `check.mjs` for every tab (shared parts);
  the tab's own checks from CLAUDE.md (the anvil's 996 plans and 15,936 table sections identical; the beacon's renders;
  the backdrops unchanged). For the text: a list of every block's words before and after, and of the facts in each,
  checked to match; no `itemRef` drawn as the book (the check already fails on book stand-ins).

### Step 5 — Navigation and information architecture, second pass

With every tab on the system: the
order and names inside the groups, deep links (`#mobs/rabbit`) if the user wants them, and anything the user noticed
while using the sidebar. Decided with the user one question at a time, like the steps above.

*Done 2026-12-10:* asked one question at a time. **Order:** kept as it is (offered: as now; a use order, with Enchanting before
Anvil, Beacon by Potions and World as Mobs, Structures, Trades; that order with World first). **Deep links:** for Mobs, Structures
and Trades only (offered: those three; also Potions, Anvil, Enchanting and Armor Stands; none): `#mobs/<mob>`,
`#structures/<structure>[/<kind>]` (the kind once one is picked), `#trading/<job or trader>`. The address follows every pick
by `history.replaceState`, so it can be copied and Back still goes between tabs; an unknown name keeps the saved pick; any
other tab's address drops what's after its name. `deepLink`, `deepOpen`, `deepWrite` in `src/tabs.js`; each of the three
tabs registers at its end and its save calls `deepWrite`. **Noticed:** nothing. Every old address (`#brewing`, `#trading`,
`#anvil`, `#armorstands` in Java...) still opens its tab; `localStorage` keys unchanged.

### Step 6 — Naming (if the user wants it)

The page grew from an anvil planner into twelve tools, and its names grew with it. A look at what everything is
called, decided with the user one question at a time, each with a few options shown as they'd appear in the sidebar:

- **The tool's own name** ("Survival Toolkit"): kept or renamed, with its title, logo text, `<title>`, favicon and
  app icons (`build.py` writes them), README and the repo's description.
- **The tabs' names and groups** (Gear / Make / World; "Trades", "Decorated Pots", "Armor Stands"...).
- **Section and sub-tab names** that say the same thing differently from tab to tab ("Good to know", "Overview",
  "Where to find", "Where it is").

- **Files:** `src/body.html`, `build.py`, `README.md`, the tabs' `*-ui.js` where they write names, CLAUDE.md.
- **Risk:** low for text; links. A tab's address (`#trading`, `#armorstands`) stays as it is, or the old one keeps
  working, so saved links and bookmarks don't break; saved choices in `localStorage` keep their keys.
- **Check:** `check.mjs`; every old address still opens its tab; search still finds every tab's things.

*Done 2026-12-10:* asked one question at a time. **The tool's name:** Emerald Ledger (offered first: keep, Survival Almanac,
Survival Handbook, Survival Guide; the user wanted names without "Survival" and picked it from a list of 50), in the sidebar, `<title>`,
README, the docs and the design kit; the logo and site icons (favicon, `icon.svg`, `apple-touch-icon.png`) are the pack's book and
quill instead of the chest (the user's ask; picked from book, book and quill, written book, enchanted book). The GitHub repo and the
folder become `emerald-ledger` (the user's ask), after this step's commit. **Tabs:** "Enchanting" became "Enchanting Table", "Beacon"
became "Beacons" (offered: keep; Trading and Pots; Stand Props). **Groups:** Gear / Craft / World (offered: keep; Gear / Build /
Explore; Equip / Craft / Explore). **Sections:** Structures' "Where it is" became "Where to find"; the Anvil, Enchanting Table and
Trades tabs' "Good to know" (their rules) became "How it works", and the other tabs keep "Good to know" for facts; Fireworks' and
Decorated Pots' "Crafting plan" became "Crafting". Addresses and `localStorage` keys are unchanged; every old address still opens its
tab.

### Step 7 — Cleanup

After the redesign, take out everything it left behind and anything else unused, changing nothing on the page:

- **CSS:** the old class aliases (`villager-*`, `mob-*`, `trade-*`, `try-*`) and any rule no element matches (a list of
  every class in `src/*.css` checked against the markup and the classes the scripts write); the temporary type tokens;
  tokens nothing uses. `tools/design/lint.mjs` at zero.
- **JS:** unused names, by TypeScript's `noUnusedLocals` over the scripts in `build.py`'s order (as CLAUDE.md's "Finding
  what's unused" says); doubled top-level names (a later one silently wins); helpers the components replaced.
- **Textures and icons:** unused files in `art/` and unused `ICONS` keys, found with the Proxy method in CLAUDE.md (names
  built at run time count as used), taken out of `import_textures.py`'s `FILES` too.
- **Tools and docs:** scripts in `tools/` nothing uses any more; CLAUDE.md's sections that describe the old layout
  (class names, "the panel under the stage", the search beside the result) rewritten for the new one, and
  `docs/design-system.md` made the one place for the system.
- **Risk:** medium: names built at run time look unused when they aren't (CLAUDE.md's `new_bee_qween_pollen`). Remove
  only what the Proxy and the renders show unread.
- **Check:** every tab's 48 screenshots, every backdrop and every icon identical to before the cleanup; every view's
  text identical (as the cleanup of 2026-12-01 checked); `check.mjs`; the page's size before and after reported.

*Done 2026-12-10:* nothing on the page changed: the 46 screenshots (every tab at 1400 and 390, both editions; Armor Stands is
Bedrock only), all 50 backdrops and every `ICONS` picture are the committed page's to the pixel, and every tab's
`tools/design/*-sections.mjs` and `*-text.mjs` dump is the same. **CSS:** the aliases left on shared parts (`try-bar`, `try-tags`,
`collar-row`, `res-top`, `mob-stat(s)`, `stat-label`, `stat-value`, `mob-tab(s)`, `mob-section-head`; the Structures tab's
`villager-panel/-scene/-pick`, `mob-result` and `panel-head play-name` wrapper) and the rules nothing matches (`.villager-pick h2`,
`.site-line`, `li.fw-sub2`, `.panel > h2`, `.how-list code`, `.play-pick > .panel-head.play-name`); the tokens nothing used
(`--c-yellow`, `--c-stat-lo/-hi/-label`, `--bevel-stat`, `--shadow-text-3`, `--shadow-xp-3`; the temporary type tokens had gone in
3c). Kept: the parts whose only name is an old one (`.mob-panel`, `.mob-section`, `.mob-lead`, `.trade-grid`, `.trade-slots`,
`.trade-text`, `.cat-label`), now the system's names. **JS:** `villagerScene` and the job site block models only it drew
(`SITE_MODELS`, `blockBoxes` and their helpers), `FW_MAX_FLIGHT`, two dead locals; no doubled top-level names. **Icons and
textures** (the Proxy, driven by every tool): 10 `ICONS` keys never read (`ui:command`, `ui:orb`, `ui:lapis`, `ui:shelf`, `bn:map`,
`fw:crossbow`, `fw:dispenser`, `pot:clay`, `pot:sand`, `pot:gravel`) and the `cmdblock` template; 5 textures (`packed_mud`,
`command_block_front/side`, `brewing_stand_base/block`) and 12 villager skins (every village's but the plains': the busts are always
plains), out of `import_textures.py` too. **Docs:** `docs/design-system.md` is the one place for the system (its addresses moved
there). The page went from 13,496,966 bytes to 13,449,691 (47,275 less).

## 4. The guide for CLAUDE.md (added in step 3c)

> **Design system.** Every value is a token from `src/tokens.css`; every shared part is in `src/components.css` and
> described in `docs/design-system.md`. A tab's own CSS file only holds what that tab alone draws, and uses tokens for
> every value. `node tools/design/lint.mjs` lists raw values: keep it at zero.
>
> - Two surfaces: the inventory panel (`.play`) for the stage, its options and the picker; the dark card (`.card`) for
>   everything you read. Never a panel inside a panel.
> - Choices are segmented controls (`optionRow`), never nav-looking buttons; navigation is the sidebar and the sub-tabs.
> - Type: seven sizes (`--t-*`), whole pixels; the pixel font only at 14px and up; numbers in the body font.
> - Spacing: the 4px scale (`--s-*`); two breakpoints (1024, 600).
> - The game's tooltip look only where the page shows what the game shows.
> - Text: a short lead, then points; key numbers on their own; items as `itemRef`; a `tabLink` where another tab
>   explains it; every fact kept ("Writing" in `docs/design-system.md`).
> - A new tab: copy the skeleton in `docs/design-system.md`, add it to its sidebar group and `VIEWS`.
> - After a change to a component: screenshot `tools/design/kit.html` and every tab at 1400 and 390, both editions, and
>   compare; run `tools/update/check.mjs`.

## 5. How every step is checked

1. Before: `python3 build.py` on the committed page; screenshot every tab at 1400 and 390 in Java and Bedrock (a
   `tools/design/shoot.mjs`, made in step 1 from the planning session's script: a fresh profile, full-page PNGs, the
   page's height and scroll width written to `metrics.json`).
2. After: the same, into a second folder; a side-by-side page of the pairs for the user (as the backdrop gallery is).
3. Step 1 only: pixel comparison, must be identical.
4. `tools/update/check.mjs`: no console errors, no "undefined"/"NaN"/"null", no sideways scroll, no book stand-ins.
5. `tools/design/lint.mjs`: raw values left (must go down, and to zero for what the step covers); any media query width
   other than 1024 and 600 fails from step 3c on.
6. Keyboard: the sidebar or sheet, a picker, an option row, the sub-tabs, with focus visible.
7. Contrast: every text token pair checked at 4.5:1 (3:1 for 18px and up) by the lint.
