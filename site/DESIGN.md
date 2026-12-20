# Skills Design System

Read this before changing the Skills website. It describes **Night Edition**, the design for `prathamdby/skills`. The page has two jobs: give someone the right installation command and help them decide which skill to use. The installer and the explorer are the product. Everything around them should make those jobs easier.

For a small change, start with the [house rules](#house-rules), find the [component](#components), then check the [file map](#file-map). Paths here are relative to `site/`. The values below describe the implementation, not a second stylesheet to paste into a component. Change the source and this reference together when a design decision changes.

## Contents

1. [Reference and mood](#reference-and-mood)
2. [House rules](#house-rules)
3. [Typography](#typography)
4. [Colour](#colour)
5. [Themes](#themes)
6. [Radii](#radii)
7. [Depth](#depth)
8. [Motion](#motion)
9. [Spacing](#spacing)
10. [Layout](#layout)
11. [Components](#components)
12. [Icons and artwork](#icons-and-artwork)
13. [Content and voice](#content-and-voice)
14. [Extending the system](#extending-the-system)
15. [Verification](#verification)
16. [File map](#file-map)

## Reference and mood

The page looks like a dark engineering reference with a working command browser set into it. Thin vertical rails bound a charcoal sheet. A blue double slash opens the page. Opposite the two-line headline, a solid cobalt `SKILL.md` sheet floats above a circuit board. The installer sits directly below the introduction, within reach before the first scroll.

The brightest area is behind the explorer. A pixel field surrounds one opaque, rounded window. Inside, the commands form a quiet left column and the selected command has room to read on the right. Below the blue field, the page returns to flat charcoal, dated changes and a directory of links. A cropped, dotted “Skills” closes the page.

On a phone the illustration disappears. The installer stays. Each result gains a short description, and opening it replaces the list with the full example and a way back. Both widths use the same records and components.

### Design sources

- [Skills · Night Edition](https://doop.design/c/NqV5XIHprj) contains the Website and Components pages. The visual references are [Desktop · 1360 × 2346](https://doop.design/c/NqV5XIHprj?frame=F519jD0YPz) and [Mobile · 390 × 2277](https://doop.design/c/NqV5XIHprj?frame=JJHCmyIp13). These are comparison sizes, not fixed page heights.
- [Design system · 1200 × 2753](https://doop.design/c/NqV5XIHprj?frame=axJucMaaz2) shows colour roles, type, spacing, nested surfaces, control states and responsive rules. The [component library](https://doop.design/c/NqV5XIHprj?page=page-mxue1aqj) holds ten editable components. The measurements of the frames around those examples include presentation space.
- The canvas guide is `night-edition`. Its final section applies [Jakub Krehel’s interface checklist](https://interfaces.dev/issues-md/cheat-sheet) to this site. The [Doop CSS export](https://doop.design/api/canvases/NqV5XIHprj/tokens?format=css) contains 60 shared tokens. All 60 retain their names and values in [tokens.css](src/styles/tokens.css).

To refresh the reference through Executor, read Doop’s guide, then use `get_canvas` on `NqV5XIHprj`, `get_guidelines` with `name: "night-edition"`, `get_tokens` with `format: "css"` and `list_components`. Use `get_component` for a main and `get_frame` for its use on a page. Request expanded components for a standalone frame comparison. Reading the canvas does not require editing it.

### From frames to website

The frames establish the composition and states. They contain a snapshot of the collection. The site replaces that snapshot with a catalog built from the repository. A change in skill count, order or category is not a reason to force the site back to the screenshot.

Vite renders the directory and individual skill references to HTML at build time. The React 19 client replaces the initial directory once the route loads. The references stay script-free. The interactive page uses the React Compiler, TanStack Router and Query. The default build uses TanStack Redact. The `dom` build uses React DOM with the same components and CSS. The Vite plugin makes that choice, so the `react-dom/client` import in `main.tsx` does not identify the active build.

StyleX extracts the page grid, hero and changes layout from `Directory.tsx` at build time. Plain CSS handles shared defaults, component selectors, media queries, pseudo-elements and animation. The illustrations are inline SVG. Fonts and icons ship locally. Do not introduce another styling system to change a component.

Two details come from the implementation rather than the Doop token export: the motion variables in `motion.css` and the page indicator styled after [PR Agent](https://pr-agent-site.vercel.app/). That indicator has its own ink. It did not replace the explorer’s native scrollbars.

## House rules

- **Put the command first.** The hero contains the actual installation control. A second primary button would send the reader to the same place. Keep GitHub visible, but quieter.
- **Design for an unknown collection.** A new skill may have a long name, a new category and no example. A deleted skill must not leave an empty selection, a dead source link or a stale count.
- **Give blue a job.** Cobalt identifies the project and draws the eye to the explorer. Pale blue identifies actions and focus. One blue wash identifies the selected desktop command. The selected category stays neutral.
- **Use space and rules for structure.** The page edges, section boundaries, split pane and change rows use hairlines. Give depth to the installer, actionable surfaces and explorer window. Leave headings and ordinary rows flat.
- **Keep the page still while someone works.** Switching methods must not move the copy button or the next section. Filtering must not move the footer. Only the content that changed should need attention.
- **Remove work at narrow widths.** Remove the decorative diagram before shrinking a command. Replace the list with detail before squeezing two panes together. Preserve the selected record and the way back.
- **Make the state readable without motion.** A press, check, focus ring or selected fill must make sense in a still frame. Never make someone wait for an animation to type, copy or read.

## Typography

### Families and tokens

[index.css](src/styles/index.css) declares local Latin WOFF2 faces with `font-display: block`. DM Sans is variable from 100 to 1000. IBM Plex Mono ships at 400 and 500. `index.html` preloads DM Sans and both IBM Plex Mono faces. Keep the font licences in `public/`.

- `--atlas-sans`: `"DM Sans", sans-serif`. Use for explanations, headings, navigation, labels and feedback.
- `--atlas-mono`: `"IBM Plex Mono", monospace`. Use for literal commands, code, the slash key and the filename on the drawing.
- `--atlas-weight-medium`: `500` for headings, method choices and the selected desktop command.
- `--atlas-weight-strong`: `600` for the footer identity, group titles, selected method and active filter. Regular prose is `400`.
- `--atlas-text-caption`: `13px` for small labels, compact code and dates.
- `--atlas-text-label`: `14px` for desktop rows, example code, hints and metadata.
- `--atlas-text-ui`: `15px` for navigation, wide search, compact rows and compact detail.
- `--atlas-text-body`: `16px` for detail, changes and the compact search input.
- `--atlas-text-lead`: `17px` for the body default, introduction minimum and detail subheadings.
- `--atlas-text-title`: `24px` for the compact slash heading.
- `--atlas-text-display`: `62px` for the wide headline ceiling.
- `--atlas-leading-tight`: `1.07` for display headings. `--atlas-leading-reading`: `1.55` for reading.
- `--atlas-track-headline`: `-0.043em` for the hero. `--atlas-track-heading`: `-0.036em` for section titles. `--atlas-track-command`: `-0.055em` for the large slash command.

### Type recipes

The headline breaks after “Agent skills for”. Use DM Sans 500, tight leading and headline tracking. Above 1100px the size is `clamp(39px, 4.45vw, 62px)`. From 761px through 1100px it is `4.8vw`. At 760px and below it is `clamp(29px, 8.95vw, 56px)`. Keep the explicit break. Allow extra wrapping when the screen or text size demands it.

The introduction uses `clamp(17px, 1.37vw, 19px)`, `1.46` leading, `-0.012em` tracking and `40ch` maximum. Compact uses `17px` and `47ch`. “What’s new” uses `clamp(32px, 3vw, 44px)` at every width.

The selected command uses IBM Plex Mono 500 at `clamp(26px, 2.6vw, 36px)` with `1.25` leading, or `24px` compact. Detail text is `16px` wide and `15px` compact, capped at `68ch`. Aim for 60 to 75 characters per line where space allows. Detail subheads use DM Sans 500 at `17px` with `-0.02em` tracking.

The installer uses `clamp(12px, 1.08vw, 14px)` with `1.6` leading. Prompt code is `14px` with `1.65` leading. Both use `13px` on compact screens. Keep `white-space: pre-wrap`, allow long strings to break and preserve the original characters on the clipboard.

### Reading and wrapping

Use `text-wrap: balance` for headings and `pretty` for short descriptions. Summaries longer than 180 characters use ordinary wrapping in detail. Keep `min-width: 0` on flex and grid children. Otherwise one long command can widen the page. Never ellipsize a command.

Set tabular numerals on the skill count, page range and dates. Keep root font smoothing, `text-underline-position: from-font` and `text-decoration-skip-ink: auto`. The compact summary can stop at two lines because the reading pane exposes the rest. A clipped filter label has a title and wraps in full when selected.

## Colour

Use the semantic custom properties directly, for example `var(--atlas-action)`. There is no numbered shade scale. Hex values with eight digits include alpha in the last two digits. They describe overlays, not opaque substitutes sampled from a screenshot.

### Surfaces and structure

- `--atlas-ground`: `#101011`. Page, body, installer well and the fade over the explorer artwork.
- `--atlas-inset`: `#101012`. Recessed search and example prompt. The one-step difference from ground is intentional.
- `--atlas-rail`: `#151517`. List side of the explorer.
- `--atlas-panel`: `#18181a`. Window and reading surface.
- `--atlas-raised`: `#212124`. Installer shell, repository action, active filter and enabled pager hover.
- `--atlas-rule`: `#2c2c30`. One-pixel structural dividers and the prompt’s inset edge. Never use for text.
- `--atlas-field-line`: `#353539`. Resting search edge.
- `--atlas-key-line`: `#39393c`. Shortcut key outline.
- `--atlas-shell-line`: `#343438`. Installer shell edge.
- `--atlas-active`: `#37373c`. Pressed installation method surface.
- `--atlas-active-line`: `#47474d`. Inset edge of that surface.

### Text and interaction

- `--atlas-ink`: `#f6f6f8`. Headings, primary copy, commands, active controls and the copy feedback surface.
- `--atlas-muted`: `#adadb7`. Explanations, dates, hints, placeholders, inactive choices and secondary icons.
- `--atlas-item`: `#dddde3`. Resting desktop command names.
- `--atlas-hover`: `#ffffff09`. Temporary overlay for rows, copy buttons and filters.
- `--atlas-accent`: `#4169ff`. Double slash, pulse and decorative light. Keep it off small text.
- `--atlas-action`: `#91adff`. Focus, link emphasis, selected icons, prompt prefix and copy success.
- `--atlas-wash`: `#1e294b`. Selected row, search halo and footer atmosphere.
- `--atlas-selected`: `#c2d2ff`. Selected command on the wash.
- `--atlas-scroll-thumb`: `#61616a`. Native list and reading scrollbars on transparent tracks.
- `--atlas-scroll-ink`: `#e9eef6`. Site-only page indicator. Its opacity changes by interaction state.

### Light and depth

- `--atlas-field`: `#11162a`. Base behind the explorer.
- `--atlas-beam`: `#325cff`. Lower-left blue light.
- `--atlas-falloff`: `#1c39a6`. Right-hand blue light.
- `--atlas-depth`: `#00000033`. Near contact shadow.
- `--atlas-ambient`: `#04081850`. Deeper blue-black shadow.
- `--atlas-rim`: `#ffffff14`. Approximately 8% white edge light.

Check text against the surface directly beneath it. Test selected on wash, action on panel, muted on raised and feedback text on ink. Require at least `4.5:1` for normal text and `3:1` for large text. Sample the actual gradient under text, not just its endpoints. Keep the explorer’s reading surface opaque.

## Themes

Night Edition is dark only. `html` sets `color-scheme: dark`. The browser theme colour in `index.html` matches ground. There is no theme picker, saved preference or automatic light variant. A system high-contrast setting is an accessibility mode, not a second brand theme.

If a light theme is requested, choose and test each role independently. Give one root selector authority over the theme and map it to Doop. Do not invert the artwork or let a second media rule override a user choice. Suppress component transitions during a theme change and restore them after paint.

## Radii

The visible inner curve and its inset determine the outer curve. Changing one radius often changes its neighbour. The right side of the prompt is a useful check: a `6px` copy button inside `3px` of padding needs a `9px` prompt.

- `--atlas-r-row`: `6px`. Rows, filters, copy buttons and feedback.
- `--atlas-r-control`: `7px`. Search, GitHub action and pager controls.
- `--atlas-r-tab`: `8px`. Installation method and its raised selection.
- `--atlas-r-prompt`: `9px`. Prompt, from `6 + 3`.
- `--atlas-r-well`: `10px`. Installer command well, from `6 + 4` at the copy edge.
- `--atlas-r-shell`: `16px`. Installer exterior, from `10 + 6`.
- `--atlas-r-compact`: `19px`. Compact window, from `7 + 12` at search.
- `--atlas-r-window`: `23px`. Wide window, from `7 + 16` at search.

The shortcut key uses a local `4px` radius. The scrollbar ends are fully round. Page rails, section edges and compact result rows stay square.

## Depth

Use an edge, a contact shadow and a wider ambient layer for a raised object. An edge drawn with `box-shadow` does not change the box dimensions. Use real `1px` rules where structure divides the page. The following recipes list layers from front to back, with lengths in pixels and colour names from [Colour](#colour).

- `.repo`: `0 0 0 1 rim`, `0 1 2 depth`, `0 4 10 ambient`. Remove the surface and shadows for the compact icon.
- `.installer`: `0 0 0 1 shell-line`, `0 2 4 depth`, `0 8 20 ambient`.
- Pressed method `::before`: `inset 0 0 0 1 active-line`, `0 1 2 depth`, `0 2 5 ambient`. The coloured surface sits `5px` inside the button vertically. The full hit target remains.
- `.snippet`: `inset 0 0 0 1 rule`, `0 1 2 depth`. The installer changes the fill and padding, not this underlying edge.
- `.window`: `0 0 0 1 rim`, `0 2 6 depth`, `0 14 36 ambient`. This is the largest raised surface.
- `.search`: `inset 0 0 0 1 field-line`. Keyboard focus replaces it with an inset action line and an outer `3px` wash. Do not add another outline inside it.

If a screenshot or photo is introduced, keep its edge visible with a `1px` rim outline offset `-1px`. Do not frame the illustration or individual SVG strokes.

## Motion

The six motion variables live in [motion.css](src/styles/motion.css), outside the Doop palette. The interaction should already work on the first frame.

- `--duration-quick`: `80ms`. Link, control and row colour changes.
- `--duration-fast`: `150ms`. Arrows, row icons and scrollbar width and colour.
- `--duration-slow`: `400ms`. Separation and return of the three diagram layers.
- `--duration-very-slow`: `500ms`. Circuit signal pulse.
- `--ease-smooth-out`: `cubic-bezier(0.22, 1, 0.36, 1)`. Layers, arrows and the field sweep.
- `--ease-in-out`: `ease-in-out`. Transmission along the traces.

Enabled buttons and the repository link press to `0.97` over `200ms ease-out`. Disabled controls do not depress. With a fine hover pointer, external arrows move `2px` right and `2px` up. The first row glyph moves `2px` right and the trailing arrow moves `3px` right. Keep these transforms independent of optical offsets.

Copy and check share one grid cell. Over `160ms ease-out` the incoming icon goes from opacity `0`, scale `0.25` and `blur(4px)` to opacity `1`, scale `1` and no blur. The outgoing icon reverses that change. The result message and status update immediately. The animation belongs to the glyphs, not the text.

Mouse entry or a press separates the diagram. Move `.sheet` up `21px`, `.data` up `8px` and `.socket` down `6px`. The first signal starts immediately. The vertical trace starts at `240ms` and runs for `720ms`. The next signal starts at `720ms`. Leave, cancellation or non-mouse release restores the drawing. Keep the perspective fixed.

The explorer observes the pixel field at `8%` visibility. Disconnect on the first qualifying entry. Sweep once over `1.1s` from `-75%` to `80%`, peaking at `0.7` opacity at 40% of the animation. The sweep sits behind the panel. Scrolling back does not replay it.

Put motion under `prefers-reduced-motion: no-preference`. Reduced motion leaves the drawing still, skips the sweep and changes state without easing. Never use `transition: all`. Use named transitions for reversible actions and keyframes for one-off pulses. No text entrance, cursor tilt, spotlight, looping shimmer or animated result reordering.

## Spacing

- `--atlas-space-xs`: `4px`. Tight inset and heading adjustments.
- `--atlas-space-sm`: `8px`. Icon to label, label to field and small related gaps.
- `--atlas-space-md`: `12px`. Search padding, filter rhythm and compact rail inset.
- `--atlas-space-lg`: `16px`. Wide rail inset, change-row gap and page scrollbar lane.
- `--atlas-space-xl`: `24px`. Related groups, wide installer offset and anchor breathing room.
- `--atlas-space-xxl`: `32px`. Wide navigation gap and compact hero bottom.
- `--atlas-space-target`: `44px`. Standard action height and touch target.
- `--atlas-space-section`: `48px`. Minimum wide changes padding and footer spacing.
- `--atlas-max-page`: `1224px`. Maximum page width including rails.
- `--atlas-max-install`: `515px`. Maximum installer width before the compact switch.

Start with twice the internal gap between distinct groups. An `8px` label gap pairs with `16px` around the group. A `12px` content cluster needs about `24px` before the next cluster. Use percentage gutters for the page and fixed insets for controls. Local optical corrections are not new spacing steps.

## Layout

`Directory` is a centred flex column with `min-height: 100dvh`. Main grows and the changes section absorbs spare height. The footer stays in flow even on a tall monitor. Doop also describes a `100vh` fallback. The current StyleX rule uses `100dvh` directly.

The reading order is navigation, hero with `#install`, `#explore`, `#changes`, footer. `#top` is the body. Headings and section targets have `24px` scroll margins. Navigation is not sticky. Keep the viewport safe-area insets, `viewport-fit=cover` and `interactive-widget=resizes-content` so a phone keyboard does not require another scrolling page.

Section links use native smooth scrolling unless the reader prefers reduced motion. Thumb dragging and the page indicator’s own animation use instant position updates so the browser never adds a second animation.

### Breakpoints

- **Above 1100px.** Page `min(88%, 1224px)` with `1px` side rails. Navigation `74px`. Gutters `4.6%`. Hero columns `58% 42%`, explorer `35% 65%`, changes `39% 61%`. The footer is `2fr 1fr 1fr` with a `5%` gap.
- **761px through 1100px.** Page `94%`. Keep the split hero. Tighten the introduction’s left inset to `6.5%`, navigation gap to `19px` and explorer and changes gutters to `4%`. Both lower grids use `36% 64%`. Detail padding changes from `25px 7%` to `22px 6%`.
- **At 900px.** The footer alone narrows to `1.55fr 1fr 1.15fr` with a `3%` gap until the compact switch.
- **At 760px.** Full width, no rails. Navigation `65px`. Hero becomes one column with `42px 5% 32px` padding and no illustration. Explorer uses one pane, changes stack, and the footer identity spans both link columns.
- **At 365px.** Reduce installation choice padding to `6px` per side. **At 360px** remove the brand suffix, tighten the navigation gap to `6px`, use a `13px` Explore link and `7px` filter padding. Preserve the GitHub target.

These are inclusive `max-width` rules. If the compact threshold changes, update StyleX, the component media queries, `matchMedia` in `Explorer.tsx` and the breakpoint tests together. A one-pixel disagreement can hide the selected command or show nine rows in a five-row space.

### Section geometry

Wide hero copy is vertically centred. Its top inset is `clamp(46px, 4.8vw, 72px)`, bottom `clamp(42px, 4.4vw, 68px)`, left `8%` and right `4%` of the copy column. A vertical hairline separates the diagram. The installer starts `24px` below the introduction, `15px` compact.

The explorer field uses `clamp(35px, 4.1vw, 58px)` vertical padding, `28px` compact with `4%` side gutters. Its workspace is `632px` tall wide and `680px` compact. These are window heights, not limits on the page or on the length of a skill. Keep overflow reachable inside the relevant pane.

Changes use `clamp(48px, 5vw, 76px)` vertical padding. Compact uses `42px 6%` and a `22px` gap. The footer starts with the same wide top rhythm, then `48px` below its grid. Compact uses `36px 6% 26px`.

## Components

Doop names below refer to editable mains. They need not each become a React component. The enclosing screen owns records, keyboard behaviour and state. Edit the shared control once and pass data to it.

### SiteNav and RepositoryLink

`Navigation` in [Directory.tsx](src/Directory.tsx) pairs the mark and `prathamdby / skills` with “Explore skills”, “What’s new” and “GitHub”. The brand returns to `#top`. The GitHub action has a `19px` glyph, `11px` leading and `9px` trailing padding, and a `40px` desktop minimum height.

Compact keeps “Explore skills”, hides the changes shortcut and shows a `22px` GitHub icon in a `44px` target. Keep “View on GitHub” as its accessible name. There is no hamburger menu. The footer still exposes the other destinations.

### Installer and CopyAction

[methods.ts](src/methods.ts) supplies the ordered method records: **Skills** initially, **Claude Code**, **Codex**. In [Installer.tsx](src/Installer.tsx) the buttons form a labelled group with one `aria-pressed="true"`. They look like tabs but use ordinary button keyboard behaviour. Keep one hint under the shell explaining where to run the command. The script-free version uses native radio buttons and reserves the copy target’s space to keep wrapping consistent.

The shell has `6px` padding. Method buttons have `14px` side padding and a `5px` gap, changing to `10px` and `2px` on compact screens before the smallest breakpoint. The command well uses `8px 4px 8px 17px` padding and an `8px` gap. Compact reduces the left inset to `10px` and gap to `2px`.

All three code blocks occupy the same grid cell. Inactive blocks use `visibility: hidden` and `aria-hidden`, not `display: none`. The tallest wrapped command sets the height even when the single-line command is active. Keep the visible code in an atomic status region.

`CopyAction` copies `textContent` from the visible code in its own snippet. Never copy a hidden method, a shell prompt decoration or a rewritten line break. Success shows a check and “Copied”. Failure selects the text and shows “Select and copy”. Announce either result and reset after `1600ms`. A late write must not confirm a different command. Preserve the request check, mounted-button check and component keys.

The example prompt reuses the same action. Its code starts with the slash name in action blue. The button is top aligned for a multiline prompt and centred in the installer. Both have a `44px` target.

### SearchField and CategoryFilter

[Explorer.tsx](src/Explorer.tsx) keeps a visible “Search skills” label tied to `skill-query`. The field has a `19px` search icon, “Try /commit” placeholder and a `/` key hint. Typing replaces the hint with a named clear button. Compact hides the hint and uses a `46px` field with `16px` input text. Retain search type, input mode and enter hint. Allow paste.

Trim and lowercase the query, then strip one leading slash. Search the name, category and summary by substring within the selected category. Examples and outcomes are not search fields. “All” precedes the sorted distinct categories. A category change keeps the query, resets selection and starts at the first match. Clearing the field keeps the category.

`CategoryFilter` takes `label` and `state` (`rest` or `selected`). One choice is pressed. Use raised fill and weight 600, never the blue command wash. Choices wrap as units. The group can scroll past `114px` of height. Keep the active label readable even when it needs more than one line.

### SkillRow, ResultPager and reading pane

`SkillRow` takes `label`, `state` and an `icon` slot. Wide rows are at least `44px` high with `11px` leading and `14px` trailing padding, a `19px` glyph, a `13px` gap and a `14px` mono command. Selection adds wash, medium selected text and an action icon. Do not add a left stripe. Compact rows are at least `89px`, with a `15px` command, two lines of `14px` summary and a trailing chevron. Thin rules replace the desktop selection surface.

Wide starts with `/peer-review` only if it appears among the first nine records. Otherwise the first result supplies the detail. Compact starts with the list. The selected name determines the current page, not the other way around. Changing widths preserves that record, recalculates the page and closes compact detail.

`ResultPager` shows nine records wide or five compact. Hide it when all matches fit. Keep the range on the left and two `44px` controls on the right. Disable unavailable directions at `0.32` opacity. Turning a page selects its first record. If the pressed button becomes disabled, focus moves to the other direction.

The reading pane shows category and “View SKILL.md”, slash heading, summary, “Example prompt” and “What you get”, in that order. Both the slash heading and “View SKILL.md” open the selected file on GitHub at `main`. If there is no example, label the snippet “Command” and show just the slash name. Omit the outcome section when absent. A new selection resets the reading pane’s scroll position.

### Keyboard, focus and empty states

- `/` outside the query opens the list if needed, focuses the input and selects the query. Ignore modified shortcuts with Ctrl, Alt or Meta and ignore text composition. Inside the field, `/` is ordinary input.
- Enter in search opens the first visible match. In compact detail, Escape or “Return to skills” restores focus to the selected row. Escape in search clears the query. Focus with `preventScroll`, then reveal the target with `block: "nearest"`.
- Use anchors for destinations and buttons for state. Keep native tab order and disabled behaviour. Give icon buttons names. Announce count, current desktop skill, range, active command and copy feedback with `role="status"`. Reserve alerts for urgent failures.
- Default keyboard focus is a `2px` action outline with `2px` offset. Rows and filters move the outline inside by `2px`, clear by `4px`. Search replaces the input ring only where `:has()` can draw the wrapper halo. Never hide focus without a replacement.
- No matches: “No matching skills”, searchable fields and “Clear search and filters”. Reset both inputs and focus search. Empty repository: “No skills yet”, a short explanation and “Read the authoring guide”. Do not invent a result.
- A failed request is a different state: “Couldn’t load skills” and “Try again” reload the page. Unknown static paths return 404. Without JavaScript the directory lists every command with a short summary and a link to its `/skills/<name>/` reference. References use the same rails, command wells, tokens and source links. The footer’s “For agents” link opens `/llms.txt`.

### ChangeRow

`Changes` reads [changes.json](src/changes.json). The Doop fields `date`, `timestamp`, `message` and `url` correspond to `date`, `iso`, `message` and `url` in the file. All four must refer to the same skill change. “View history” links to the collection’s history rather than a particular change.

The full row is a link. Use `114px 1fr 18px` columns, `16px` gaps and at least `68px` height. Separate adjacent rows with a rule. On compact screens the muted date spans both columns above the message and arrow.

### FooterDirectory

`Footer` groups identity, Explore and Repository, then separates the copyright, MIT License and Back to top with a fine rule. Compact stacks identity over `1fr 1.15fr` link columns. Keep the identity copy within `27ch` wide and `32ch` compact. Links remain reachable without passing through the decorative word.

The footer establishes an inline-size container. The “Skills” word is DM Sans 510 at `43cqi` inside `28cqi` height, or `45cqi` inside `30cqi` compact. Use `0.87` leading, `-0.045em` tracking and a `0.045em` right correction. `cqi` follows the actual footer, not the browser width. The crop is deliberate. Keep the word `aria-hidden`, unselectable and transparent to pointers.

### Page scrollbar

[ScrollArea.tsx](src/ScrollArea.tsx) keeps the document as the scrolling element. The fixed indicator is an `aria-hidden`, non-focusable sibling. Never translate page content or add a second viewport. Wheel, keyboard, touch momentum, find-in-page and anchors stay native.

- Reserve a clear `16px` hit lane at the right edge without subtracting layout width. The thumb is `4px` wide, `3px` from the right and both ends. The track and expanded thumb are `8px` wide. The invisible hit area extends to both corners.
- A hidden native overflow probe distinguishes a reserved gutter from an overlay. Recheck on resize and focus. Classic bars stay visible while there is overflow. Overlay bars appear for scrolling, hover or drag and fade after `800ms` of inactivity over `200ms`. Touch leaves the edge free at rest and allows dragging once visible.
- Local properties `--thumb-width`, `--thumb-alpha` and `--track-alpha` describe state. Classic ink is 40%, overlay ink 30%, hover 50% and track 6% when active. Drag uses 60% without hover. A hovering mouse stays at 50% during capture, matching PR Agent.
- Thumb length is the visible fraction times usable track length, capped at 40%, floored at `32px` and bounded by the track. A shorter document has a longer thumb. Compare like page heights before changing the formula.
- Position follows the native scroll range. Ease length changes with `1 - exp(-14 × dt)` for `dt` in seconds. Capture the pointer at its original grip. A track click moves 90% of a viewport over `260ms` with cubic ease-out. New pointer, wheel or keyboard input interrupts paging.
- Resize observers and a single scheduled animation frame update the bar. Stop when stable. Reduced motion skips easing. CSS restores the native bar and hides the custom one together in forced colours. Without `color-mix` support the native bar remains.

The explorer’s `.items` and `.reading` keep `overflow: auto`, `scrollbar-width: thin` and the native scroll-thumb colour. Do not apply the page indicator to these panes or the filters.

## Icons and artwork

### Marks and glyphs

[Icon.tsx](src/Icon.tsx) draws Hugeicons Stroke Rounded paths from [icons.json](src/icons.json). Use a 24-unit viewBox, no fill, `currentColor`, rounded ends and joins, `18px` default size and `1.6` stroke. Small footer arrows use `14px` and `1.9` stroke. The installer check uses `20px` and `1.8`. Unknown skill names fall back to `SourceCode`. Keep the [icon licence](public/hugeicons-license.txt).

Align visible weight, not just the viewBox. External arrows sit `1px` higher and leading row glyphs `0.5px` higher. The double slash is two filled paths on a 32-unit grid, normally rendered at `30px`. Keep its angle and spacing in sync with [mark.svg](public/mark.svg). Do not substitute typed slashes.

### Diagram, field and footer

[Diagram.tsx](src/Diagram.tsx) uses a `550 × 414` viewBox. The socket, data plate and folded sheet share a fixed projection. Preserve the chip, vias, pins, construction lines, 6-unit dot weave, 16-unit board and 5-unit hatch. The sheet gradient runs from `#112b87` through `#244cee` to `#668fff`. The face runs from `#363943` through `#1c1c20` to `#111114`. These are illustration pigments, not button colours. The filename is live IBM Plex Mono 500 text at 32 SVG units.

[Pixels.tsx](src/Pixels.tsx) repeats a deterministic `160 × 160` tile of `16px` squares in `#060812` at 12%, 25%, 44% and 64%. Avoid random noise, which would change each render. The field layer is at `0.64` opacity. In Oklab, beam starts at `8% 87%` and fades by 44%, falloff at `100% 36%` fades by 50%. A ground mask softens the edges.

The footer uses sRGB for the subdued field: a 64% accent ellipse centred at `50% 112%` over a wash that reaches 62%. A `7px` muted dot grid fades by 52% at `0.13` opacity. The word uses an Oklab ink-to-action gradient through a radial dot mask. Its local `--pitch` is `clamp(3px, 0.58cqi, 7px)`. Keep these effects behind the links.

## Content and voice

Write to someone who wants to run a command. Use sentence case, direct verbs and concrete outcomes. Keep product names, file names, slash commands and flags literal. Use typographic punctuation in prose and an en dash for ranges. Never transform punctuation in a clipboard payload.

The headline is “Agent skills for everyday engineering.” The introduction derives its count from the catalog. One record reads “One Markdown skill”. Zero omits the number. Do not hard-code the count, list of categories or first page into marketing copy.

Each editorial entry in [copy.json](src/copy.json) answers three different questions. For `/peer-review`:

- **Summary:** “Find gaps in a plan or diff before you build.” State the purpose in one short sentence that works in the compact list.
- **Example:** “Review the search plan. What happens if I clear the field while a request is running?” Write as the person giving the instruction. The UI adds `/peer-review` once.
- **Outcome:** “A ship, fix or rework verdict, with findings ranked by impact. No files change.” Name the result and any important boundary.

Use “Copy prompt”, “Return to skills” and “Go to next page” for actions. Name destinations, such as “View SKILL.md” and “Authoring guide”. Keep the visible method or filter name short and let the accessible label describe the action. Change notes use one concrete past-tense action per commit.

## Extending the system

### Where a change belongs

- **New skill:** the catalog plugin reads `../skills/*/*/SKILL.md`. It validates the folder name against frontmatter, requires a nonempty description, rejects duplicate names and sorts by name using English collation. A new record needs no website edit. Add a short editorial entry or a named icon only when it improves the result.
- **New category:** the folder supplies the value. Check the sorted controls, wrapping, long labels and source URL. Do not add a parallel category registry.
- **New installation method:** update `methods` in `src/methods.ts`, the exact clipboard expectations and the corresponding Doop main if the design is being changed. Check the longest command at `320px` with and without JavaScript and confirm the surrounding layout stays still.
- **New shared value:** name the role, identify its visible use and check existing roles first. Use the shared token for repeated decisions. Keep a one-off mask, optical offset or SVG pigment with its owner. Do not overwrite site-only tokens when refreshing the Doop export.
- **New component state:** extend the shared control, its pressed or disabled semantics and its tests. In Doop, change the main for shared structure and use props or slots for content. Do not fork a complete desktop or compact frame to vary one label.
- **New section:** decide which task it serves. Reuse the existing rails, whitespace and heading rhythm. Keep the installer first, the explorer easy to reach and the footer in flow. Avoid a second hero, a decorative card grid or another palette.

### If a new pattern is requested

These are extension rules from Doop, not a list of missing features. A frequent menu should open immediately and close in about `150ms` from its actual trigger. Use a shorter exit with a fade and at most `4px` blur. Keep any intentional entrance grouped by meaning, never by individual word. Apply compositor hints only to the moving element when needed.

Give meaningful images useful alt text and decorative images empty alt text. Keep decorative SVG, masks and glows out of the focus and pointer paths. Aim for `40 × 40px` desktop and `44 × 44px` touch targets. Never go below `24 × 24px` or overlap adjacent hit areas. Use natural tab order with only `0` or `-1` if an explicit tab index is necessary.

For a future form, allow paste, validate on submit, disable submit only during the request and focus the first invalid field. Connect errors with `aria-invalid` and `aria-describedby`. An empty search is not an error. Use positive labels for switches, consistent forward actions and explicit confirmation verbs paired with “Cancel”.

## Verification

### Visual comparison

1. Record the affected state before editing. Compare the same catalog, selection, browser, zoom, device scale, font files, motion setting and scrollbar mode. Wait for the route, catalog and `document.fonts.ready`. Move the pointer away from the artwork and controls.
2. Compare the desktop and mobile frames at their exact viewport dimensions. Check the headline break, rails, command wrapping, window edges, first and last visible rows, changes and footer crop. A full-page capture from a short viewport is not equivalent to a tall frame because the page uses `100dvh` and flexible space.
3. For a pixel diff, render the expanded Doop frame and implementation in the same browser. Hosted images can differ in font rasterisation. Separate actual layout changes from text rendering, changed records and the site-only scrollbar. Compare that indicator at equal viewport and document heights over the same ground.
4. Check `320`, `360`, `365`, `390`, `760`, `761`, `900`, `1100`, `1360` and `2560px`. Try short and tall viewports. No horizontal page scroll, covered controls or clipped commands. Only the decorative footer word should be cropped.

### Interaction checks

- Switch every method. Compare the exact clipboard text including newlines. Deny clipboard access and resolve an old copy after switching. Neither case may show a false success.
- Search with and without `/`. Paste, change categories, clear, page both ways and resize with a selection. Exercise zero, one, a full page and one extra record at both page sizes. Try a long name and a skill without editorial copy.
- Use keyboard and touch. Check focus on return, Escape, disabled paging, the source destination, direct section links and refresh. Test empty results separately from an empty catalog and a failed load.
- Check reduced motion, forced colours and both scrollbar modes. Swipe, drag, page and scroll by keyboard. Verify the last `16px` never cover a control. Switch high contrast on and off without leaving a second bar or gutter.

### Repository checks

Run from `site/` with Node 24 and the Bun version pinned in [README.md](README.md). On a fresh checkout run `bun ci` and `bun run playwright install chromium` first. Use `bun dev` for live work.

```sh
bun lint
bun fmt --check
bun check
bun test
bun run compare
bun run e2e
```

`compare` builds `dist/` and `dist-dom/`, then measures five cold Chromium contexts per renderer. It checks performance, not visual similarity. Run `bun run e2e` again with `RENDERER=dom` for the fallback. In PowerShell use `$env:RENDERER = 'dom'` before the second run and `Remove-Item Env:RENDERER` afterwards. Run `bun run doctor --base origin/main` for new React findings.

Keep Brotli sizes within `150,000` bytes of cold JavaScript, `50,000` bytes of route JavaScript and `20,000` bytes of CSS. Route bytes are included in cold bytes. Watch the usable search field, anchor navigation and input-to-paint timings. Field targets at p75 are LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 and cached navigation ≤ 200ms.

## File map

- [index.html](index.html) and [main.tsx](src/main.tsx): viewport, colour, preloads, inline scrollbar boot, no-script fallback, app root, router, error state and optional Web Vitals.
- [vite.config.ts](vite.config.ts), [root route](src/routes/__root.tsx) and [home route](src/routes/index.tsx): renderer selection, extraction, code splitting, catalog loading and page scrollbar boundary. Do not hand-edit `src/routeTree.gen.ts`.
- [tools/catalog.ts](tools/catalog.ts) reads the skill sources. [tools/publish.ts](tools/publish.ts) serves and builds the directory, [reference pages](tools/pages.tsx), [reference styles](src/styles/reference.css) and [discovery files](tools/discovery.ts). [src/catalog.ts](src/catalog.ts) fetches `/catalog.json` with a 60-second stale time and owns matching and page calculations. Do not edit generated files.
- [tools/share.ts](tools/share.ts) renders the 1200 × 630 [social preview](public/og-image.png) from the built hero. Keep the count out of the image so catalog changes do not date it. See [release instructions](README.md#release) for canonical origins and crawl settings.
- [Directory.tsx](src/Directory.tsx), [directory.css](src/styles/directory.css) and [links.ts](src/links.ts): page shell, navigation, hero, change rows, footer and destinations.
- [methods.ts](src/methods.ts), [Installer.tsx](src/Installer.tsx) and [installer.css](src/styles/installer.css): method data, command well, shared copy control and feedback.
- [Explorer.tsx](src/Explorer.tsx) and [explorer.css](src/styles/explorer.css): query, filters, rows, pager, detail, empty states, keyboard handling and field composition.
- [Diagram.tsx](src/Diagram.tsx), [Pixels.tsx](src/Pixels.tsx), [Icon.tsx](src/Icon.tsx) and [icons.json](src/icons.json): decorative layers, repeating pattern, mark, glyph renderer and paths.
- [ScrollArea.tsx](src/ScrollArea.tsx) owns the document indicator, and [index.html](index.html) boots the same custom bar before first paint. The route owns one document indicator.
- [index.css](src/styles/index.css) loads [tokens](src/styles/tokens.css), [base](src/styles/base.css), directory, installer, explorer, [motion](src/styles/motion.css) and [scroll-area](src/styles/scroll-area.css) in that order, then declares the fonts. Check the cascade before adding overrides.
- [copy.json](src/copy.json) and [changes.json](src/changes.json): optional skill wording and curated skill change highlights. Neither determines catalog membership.
- [Catalog unit tests](tests/catalog.test.ts), [browser flows](e2e/catalog.spec.ts), [scrollbar tests](e2e/scroll-area.spec.ts), [budget](tools/budget.ts) and [measurements](tools/measure.ts): executable checks for the contracts above.
