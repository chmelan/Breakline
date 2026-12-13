# Tasks

## 1. Bunker library and layout parsing (`@breakline/schema`)

- [ ] 1.1 Write failing tests named after the `bunker-library` scenarios and the `parseLayout` parts of the `layout-storage` scenarios (newer version, invalid shape, round trip); run them and confirm they fail because the exports do not exist
- [ ] 1.2 Add `STANDARD_BUNKERS` and `findBunker` with the footprints from design.md; verify the library tests pass
- [ ] 1.3 Add `parseLayout` with an empty migration table and change the default symmetry to `mirror-y`; verify the parse tests and the existing layout tests pass

## 2. Layout operations (`@breakline/geometry`)

- [ ] 2.1 Write failing tests named after the snapping, stay-on-field, twin, symmetry and field-size scenarios in `specs/field-editor/spec.md`, calling the functions listed under Test seams; confirm they fail
- [ ] 2.2 Add `snapPoint` and `clampToField`; verify the snapping and edge tests pass
- [ ] 2.3 Add `addBunker`, `rotateBunker` and `deleteBunker`, and extend `moveBunker` with the axis rule; verify the twin tests pass
- [ ] 2.4 Add `setSymmetry` and `resizeField`; verify the symmetry and resize tests pass, and `pnpm --filter @breakline/geometry test` is green

## 3. Editor canvas (`apps/web`)

- [ ] 3.1 Add `konva`, `react-konva` and `@playwright/test`; write failing `viewport.ts` unit tests and a failing Playwright spec for "Default field", "Drop a bunker on the field", "Drop outside the field", "Moving a twin moves its partner", "Placing adds a twin across the 50" and "Choosing in the list selects on the field"
- [ ] 3.2 Add `fieldToScreen` and `screenToField`; verify the viewport tests pass
- [ ] 3.3 Build the Konva field (grid, the 50, start box ends) and bunker shapes as a client-only component replacing the static preview; verify "Default field" and "Placed bunkers are drawn to scale" pass
- [ ] 3.4 Add the palette, drop to place, drag with snap and Alt override, selection and the bunker list, wired through a first version of `editorReducer`; verify the Playwright scenarios from 3.1 pass
- [ ] 3.5 Add an `e2e` job to `.github/workflows/ci.yml` that builds the web app and runs Playwright with Chromium; verify it passes on the PR

## 4. Editing tools

- [ ] 4.1 Write failing `editorReducer` tests named after the rotate, nudge, delete and undo/redo scenarios, plus Playwright steps for the keyboard paths; confirm they fail
- [ ] 4.2 Add rotate (keys, buttons, exact value), nudge and delete; verify their tests pass
- [ ] 4.3 Add undo and redo with a 100-entry limit, buttons and shortcuts, with a drag committing one entry; verify the undo tests pass
- [ ] 4.4 Add "Add a bunker without a mouse" and the symmetry picker; verify the symmetry switch scenarios pass in the reducer and in the browser

## 5. Field settings and units

- [ ] 5.1 Write failing tests for the field size and display unit scenarios (reducer and Playwright); confirm they fail
- [ ] 5.2 Add the field settings form with validation messages and the blocking-bunker message; verify the resize tests pass
- [ ] 5.3 Add the feet/metres switch, stored as a preference; verify "Switch to metres" and "List shows positions in feet" pass

## 6. Saving

- [ ] 6.1 Write failing `storage.ts` tests with an in-memory `Storage`, and Playwright steps for reload, new layout, export and import, all named after the `layout-storage` scenarios; confirm they fail
- [ ] 6.2 Add `loadLayout` and `saveLayout` and wire autosave on every committed change; verify the reload and corrupt-data tests pass
- [ ] 6.3 Add New layout with confirmation, Export and Import with the error list; verify every `layout-storage` scenario passes
- [ ] 6.4 Update `README.md` with how to run the editor and the e2e tests locally on Linux or WSL; verify by following it from a clean clone

## Workflow follow-up

- Archive this change with `/openspec-archive-change` after the last PR merges.
