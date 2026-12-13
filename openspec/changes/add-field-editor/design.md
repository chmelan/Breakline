# Design

## Context

- `@breakline/schema` already defines `Layout`, `BunkerInstance`, `BunkerDefinition` and `Footprint` (Zod 4), with `schemaVersion: 1`, metres from the field centre, x across and y along the field, and `mirrorOf` linking a twin to its source.
- `@breakline/geometry` has `snapToGrid`, `mirrorPlacement` and `moveBunker`, all pure and tested.
- `apps/web` is Next.js 16 (App Router, React 19, Tailwind v4) and renders a static SVG field. It has Vitest but no tests yet.
- There are no accounts, no database tables and no bunker data yet. Accounts and server-side saving are Phase 2.

## Goals / Non-Goals

**Goals:**
- All layout rules (snapping, twins, symmetry, resize limits, undo) live in pure functions that Vitest can test in milliseconds, so the canvas code stays thin.
- One browser test proves the pieces work together in a real page.
- Delivered as small PRs to `main`, each reviewable in one sitting.

**Non-Goals:**
- Server-side saving, accounts, sharing links, the gallery (Phase 2 and 3).
- Custom bunkers and bunker editing (Phase 2 library work).
- Bunker-to-bunker collision checks, multi-select, copy and paste, touch gestures beyond what Konva gives by default, printing.
- Accurate bunker dimensions. The first footprints are reasonable guesses to be corrected (see Open Questions).

## Decisions

- **Default symmetry becomes `mirror-y` (mirror across the 50).** Speedball fields are folded across the centre line, so the snake side is the same side for both teams. `rotate-180` would put the snakes on opposite sides. Only the default changes; `rotate-180` stays available. The schema shape is unchanged, so no `schemaVersion` bump is needed. Alternative: keep `rotate-180`; wrong for the main use case.
- **Standard bunkers are data in `@breakline/schema` (`STANDARD_BUNKERS`, `findBunker`).** The schema package is already the single source of truth for bunker data, and every app imports it. Alternative: a new `packages/library`; one more package for a single array. When custom bunkers arrive in Phase 2, the standard list seeds the database and stays as the offline fallback.
- **Layout operations are pure functions in `@breakline/geometry`.** `addBunker`, `rotateBunker`, `deleteBunker`, `setSymmetry`, `resizeField`, `clampToField` and `snapPoint` join the existing `moveBunker`. Each takes a `Layout` and returns a new one (or a refusal with a reason), never mutating its input. New ids come from an injected `newId()` so tests are deterministic. Alternative: put the logic in React components; impossible to test without a browser.
- **Editor state is a reducer in `apps/web/app/editor/state.ts`.** `editorReducer(state, action)` holds `{ past, present, future, selectedId, draft }`. Undo history stores whole layouts (they are small JSON, and 100 copies is well under a megabyte). A drag updates `draft` while it moves and commits one history entry on drop, which makes "a whole drag is one change" true by construction. Alternative: Zustand or Redux Toolkit; React's built-in `useReducer` is enough and adds no dependency.
- **react-konva draws the field.** Chosen in the architecture doc for drag, rotate and hit testing on a canvas. Konva touches `window`, so the editor is a client component loaded with `next/dynamic` and `ssr: false`. The field is drawn with its length running left to right, which suits wide screens. `fieldToScreen` and `screenToField` in `app/editor/viewport.ts` do the unit and axis conversion in one tested place.
- **Snap step is half the grid.** Layouts are usually set on 5 ft marks while the grid is drawn every 10 ft. Holding Alt places freely. The existing `snapToGrid(p, grid_m)` is reused with `grid_m / 2`.
- **Twin rotation:** every footprint is left-right symmetric about its own y axis, so a reflected bunker equals the same bunker turned. Across the 50 the twin's rotation is `180 - rot`; side to side it is `-rot`; around the centre it is `rot + 180`. A library test checks the symmetry so a lopsided footprint can't slip in unnoticed.
- **Twins:** a bunker placed within half a snap step of the symmetry's axis or centre gets no twin. A twinned bunker is never closer than one snap step to the axis and never crosses it, so the pair never overlaps. Switching to `none` clears every `mirrorOf`. Switching between symmetric modes re-places each linked twin from its source; unlinked bunkers are left alone, and a pair whose source sits on the new axis is unlinked.
- **Field resize refuses, never deletes.** `resizeField` returns `{ ok: false, blocking: ids }` when any bunker centre would land off the field, and the UI names those bunkers. Deleting them silently would lose work.
- **A text list of bunkers beside the canvas.** It shows name, position and rotation in the display unit, and choosing an entry selects the bunker. It makes the editor usable with a keyboard and screen reader, and gives the browser test something to read, since a canvas has no DOM to query.
- **Saving without accounts: `localStorage` plus JSON files.** The layout is written to `localStorage` (key `breakline:layout`) after each committed change and read on load. Export downloads `breakline-layout-YYYY-MM-DD.json`; import reads a file with the File API. Both go through a new `parseLayout(unknown)` in `@breakline/schema`, which rejects a `schemaVersion` above `CURRENT_SCHEMA_VERSION`, runs migrations for older versions (none yet), then applies `Layout.safeParse`. This is the hook every future migration uses. Alternative: save to Postgres through the API now; it needs either accounts or anonymous edit links, both of which belong with Phase 2 auth.
- **Display unit is a UI preference, not layout data.** It is kept in `localStorage` (`breakline:unit`) beside the layout. Inputs are converted to metres before they reach any layout function, so feet are never stored.
- **Playwright for one end-to-end suite.** It runs against `next build && next start` in a new CI job with Chromium only. Drag steps are computed from the stage's on-screen box and the scale the page exposes as `data-px-per-m` on the canvas wrapper. Alternative: Testing Library in jsdom; jsdom has no canvas, so Konva would need mocking and the test would prove little.

### Test seams

| Seam | Catches |
| --- | --- |
| `STANDARD_BUNKERS`, `findBunker(ref)` in `@breakline/schema` | Invalid or duplicate library entries, missing shapes, unknown references |
| `parseLayout(input)` in `@breakline/schema` | Bad JSON shape, newer `schemaVersion`, round trip of exported layouts |
| `addBunker`, `moveBunker`, `rotateBunker`, `deleteBunker`, `setSymmetry`, `resizeField`, `clampToField`, `snapPoint` in `@breakline/geometry` | Snapping, staying on the field, twin creation and sync, axis rules, symmetry switches, resize refusal |
| `editorReducer(state, action)` in `apps/web/app/editor/state.ts` | Selection, rotate steps and wrap, nudge, delete, drag as one change, undo/redo limits, new layout |
| `fieldToScreen`, `screenToField` in `apps/web/app/editor/viewport.ts` | Scale, axis orientation, round trip between screen and field |
| `loadLayout(storage)`, `saveLayout(storage, layout)` in `apps/web/app/editor/storage.ts`, with an in-memory `Storage` | First visit, reload, corrupt saved data |
| Playwright `apps/web/e2e/editor.spec.ts` against the built app | Drop from palette, twin follows a drag, keyboard controls, reload keeps the layout, export then import, unit switch, the text list |

### Starting bunker footprints (guesses, metres in code)

| Bunker | Shape | Size (ft) | Height (ft) |
| --- | --- | --- | --- |
| Dorito | triangle | 5 base x 4 deep | 3 |
| Snake | rectangle | 10 x 2.5 | 2.5 |
| Can | circle | 4 diameter | 5 |
| Cake | circle | 7 diameter | 3.5 |
| Temple | rectangle | 5 x 5 | 4 |
| Brick | rectangle | 4 x 2.5 | 3 |
| Giant brick | rectangle | 8 x 3 | 5 |
| Maya | rectangle | 8 x 4 | 5 |
| Mini A | triangle | 5 base x 3 deep | 3 |
| Wing | rectangle | 6 x 2 | 6.5 |
| Tree | circle | 2.5 diameter | 8 |

### Delivery as pull requests

Each PR targets `main` and is opened after the previous one merges, so none are stacked.

1. **Proposal** (this change and `GLOSSARY.md`). No code.
2. **Library and layout operations:** task groups 1 and 2. Pure packages only.
3. **Editor canvas:** task group 3. Draw, place, drag with snap, twins, select, text list, Playwright set-up and CI job.
4. **Editing tools:** task group 4. Rotate, nudge, delete, undo and redo, keyboard.
5. **Field settings and saving:** task groups 5 and 6. Field size, units, `localStorage`, export and import.

## Risks / Trade-offs

- [Canvas is opaque to tests and screen readers] → The bunker list and on-screen controls cover every action; Playwright asserts on the list.
- [`localStorage` is per browser and can be cleared] → Export gives a real file; the page says that saving is local until accounts arrive.
- [Footprint guesses are wrong] → They are data in one file; fixing them is a `size:s` issue. Layouts store references, not sizes, so corrections apply to existing layouts. Because references are versioned (`@1`), a later change can publish `@2` if a correction should not alter old layouts.
- [Playwright adds about a minute to CI] → Separate job running in parallel with the existing checks, Chromium only.
- [Changing the default symmetry] → No layouts have been saved anywhere yet, so nothing existing changes.

## Migration Plan

No stored data exists yet. Each PR is reverted on its own if needed. The static preview at `/` is replaced in PR 3.

## Open Questions

- Real dimensions for the standard bunkers. Nick (a player) can correct the table above during review of PR 2, or later as issues.
