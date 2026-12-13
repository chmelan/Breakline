# Glossary

Shared words for Breakline. Use these in code, issues, specs and PRs.

- **Field**: the playing area, a rectangle measured in metres with its origin at the centre. Has a length (along, between the start boxes), a width (across) and a grid size.
- **The 50**: the centre line across the field, halfway between the start boxes. Players call it "the 50" whatever the field's length.
- **Start box ends**: the two short edges of the field where each team starts a point. The **home end** is the negative-y end, drawn on the left; the **far end** is the positive-y end.
- **Top-down view**: the editor draws the field from above without mirroring: the length runs left to right, +x (across) points down, and a positive rotation turns a bunker clockwise.
- **Layout**: one arrangement of bunkers on a field, stored as a versioned JSON document (`Layout` in `@breakline/schema`).
- **Bunker type** (code: `BunkerDefinition`): a kind of obstacle in the library, such as a dorito, identified by a versioned reference like `std/dorito@1`.
- **Bunker** (code: `BunkerInstance`): one bunker placed in a layout, with an id, a reference to its bunker type, a position and a rotation.
- **Footprint**: a bunker type's outline seen from above, plus its height.
- **Standard library**: the bunker types that ship with Breakline, owned by `std`.
- **Symmetry**: how one half of a layout relates to the other. `mirror-y` is "mirror across the 50" (the speedball norm), `mirror-x` is "mirror side to side", `rotate-180` is "rotate around the centre", `none` has no twins.
- **Twin**: the bunker that mirrors another under the layout's symmetry. The copy points at its source with `mirrorOf`. Moving, rotating or deleting one does the same to the other.
- **Grid**: the lines drawn on the field, every 10 ft by default.
- **Snap step**: the distance positions round to while placing, half the grid (5 ft by default).
- **Display unit**: feet or metres, chosen by the person. Storage is always metres.
