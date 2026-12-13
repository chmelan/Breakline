# Proposal

## Why

Breakline's home page shows a static picture of an empty field. Phase 1 of the roadmap is the editor MVP: someone who knows nothing about the project can open the site, lay out a real speedball field with standard bunkers, and keep their work. Every later phase (accounts, gallery, 3D, line-of-sight analysis, photo to layout) builds on a layout made in this editor, so it comes next.

## What Changes

- A library of 15 standard bunkers (dorito, small dorito, snake, can, pillar, cake, tall cake, temple, Mayan temple, giant brick, mini brick, giant wing, mini wing, mini W, plus) with generic names and footprints measured from the maintainer's 3D models, shipped as data in `@breakline/schema`.
- Pure layout operations in `@breakline/geometry`: add, move, rotate and delete a bunker, keep its twin in step, change symmetry, and resize the field.
- New layouts default to mirroring across the 50 (`mirror-y`), the way speedball fields are built, instead of `rotate-180`. The schema shape does not change, so no `schemaVersion` bump.
- An interactive 2D editor at `/` (replacing the static preview): a top-down field with a grid, a bunker palette, drag to place and move with snapping, rotate, delete, automatic twins, undo and redo, keyboard controls, and a list of placed bunkers.
- Field settings: length, width and grid size, shown in feet or metres.
- Saving without an account: the current layout is kept in the browser between visits, and can be exported to and imported from a `.json` file. Imports are validated against the layout schema.
- A browser end-to-end test (Playwright) in CI that drives the real editor.

## Capabilities

### New Capabilities

- `bunker-library`: the catalogue of bunker types a layout can place, and how a placed bunker refers to one.
- `field-editor`: how a person places, moves, rotates and removes bunkers on a field, including snapping, twins, field size, units and undo.
- `layout-storage`: how a layout is kept between visits and moved in and out of the app as a file.

### Modified Capabilities

None. No main specs exist yet for layouts.

## Impact

- `packages/schema`: standard bunker data, a `parseLayout` entry point that later migrations hang off, default symmetry.
- `packages/geometry`: new layout operations and tests.
- `apps/web`: new client-side editor; adds `konva` and `react-konva` (canvas drawing with drag and hit testing, chosen in the architecture doc) and `@playwright/test` (dev only).
- `.github/workflows/ci.yml`: an `e2e` job.
- No API or database changes. Saving to the server arrives with accounts in Phase 2.
