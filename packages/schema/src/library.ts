import type { BunkerDefinition, BunkerRef, Footprint } from "./bunker.js";
import { feetToMetres as ft } from "./units.js";

/** A rectangle centred on the bunker's origin, `w` across and `d` deep, in feet. */
const rect = (w: number, d: number, h: number): Footprint => ({
  shape: "polygon",
  points: [
    [-ft(w / 2), -ft(d / 2)],
    [ft(w / 2), -ft(d / 2)],
    [ft(w / 2), ft(d / 2)],
    [-ft(w / 2), ft(d / 2)],
  ],
  height_m: ft(h),
});

/** A triangle with its base on -y and its point on +y, centred on the origin, in feet. */
const triangle = (base: number, d: number, h: number): Footprint => ({
  shape: "polygon",
  points: [
    [-ft(base / 2), -ft(d / 2)],
    [ft(base / 2), -ft(d / 2)],
    [0, ft(d / 2)],
  ],
  height_m: ft(h),
});

const circle = (diameter: number, h: number): Footprint => ({
  shape: "circle",
  radius_m: ft(diameter / 2),
  height_m: ft(h),
});

/**
 * Bunker types that ship with Breakline. Names are the generic ones players use.
 * Sizes are first guesses (see openspec change add-field-editor, design.md).
 */
export const STANDARD_BUNKERS: readonly BunkerDefinition[] = [
  { ref: "std/dorito@1", name: "Dorito", category: "inflatable", footprint: triangle(5, 4, 3) },
  { ref: "std/snake@1", name: "Snake", category: "inflatable", footprint: rect(10, 2.5, 2.5) },
  { ref: "std/can@1", name: "Can", category: "inflatable", footprint: circle(4, 5) },
  { ref: "std/cake@1", name: "Cake", category: "inflatable", footprint: circle(7, 3.5) },
  { ref: "std/temple@1", name: "Temple", category: "inflatable", footprint: rect(5, 5, 4) },
  { ref: "std/brick@1", name: "Brick", category: "inflatable", footprint: rect(4, 2.5, 3) },
  {
    ref: "std/giant-brick@1",
    name: "Giant brick",
    category: "inflatable",
    footprint: rect(8, 3, 5),
  },
  { ref: "std/maya@1", name: "Maya", category: "inflatable", footprint: rect(8, 4, 5) },
  { ref: "std/mini-a@1", name: "Mini A", category: "inflatable", footprint: triangle(5, 3, 3) },
  { ref: "std/wing@1", name: "Wing", category: "inflatable", footprint: rect(6, 2, 6.5) },
  { ref: "std/tree@1", name: "Tree", category: "inflatable", footprint: circle(2.5, 8) },
];

const byRef = new Map(STANDARD_BUNKERS.map((d) => [d.ref, d]));

/** Look up a bunker type by its reference. Returns undefined for unknown references. */
export const findBunker = (ref: BunkerRef | string): BunkerDefinition | undefined => byRef.get(ref);
