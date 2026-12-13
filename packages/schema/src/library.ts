import type { BunkerDefinition, Footprint } from "./bunker.js";
import { feetToMetres as ft } from "./units.js";

/** A rectangle centred on the bunker's origin, `w` across and `d` along, in feet. */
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

/**
 * A triangle pointing along +y, in feet: base corners at (±halfBase, baseY), point at (0, tipY).
 * The origin is where the model's origin is (near the centroid), not the middle of the bounding box.
 */
const triangle = (halfBase: number, baseY: number, tipY: number, h: number): Footprint => ({
  shape: "polygon",
  points: [
    [-ft(halfBase), ft(baseY)],
    [ft(halfBase), ft(baseY)],
    [0, ft(tipY)],
  ],
  height_m: ft(h),
});

const circle = (diameter: number, h: number): Footprint => ({
  shape: "circle",
  radius_m: ft(diameter / 2),
  height_m: ft(h),
});

/** A plus sign `size` feet across with arms `arm` feet wide, in feet. */
const plus = (size: number, arm: number, h: number): Footprint => {
  const s = ft(size / 2);
  const a = ft(arm / 2);
  return {
    shape: "polygon",
    points: [
      [-a, -s],
      [a, -s],
      [a, -a],
      [s, -a],
      [s, a],
      [a, a],
      [a, s],
      [-a, s],
      [-a, a],
      [-s, a],
      [-s, -a],
      [-a, -a],
    ],
    height_m: ft(h),
  };
};

/**
 * Bunker types that ship with Breakline. Names are the generic ones players use.
 * Sizes are measured from the maintainer's Fusion 360 models (1 mm in the model = 1 ft),
 * with rounded corners squared off. Height is the tallest point; sloped bunkers (wings,
 * temples) are shorter at their edges.
 */
export const STANDARD_BUNKERS: readonly BunkerDefinition[] = [
  {
    ref: "std/dorito@1",
    name: "Dorito",
    category: "inflatable",
    footprint: triangle(2.76, -1.8, 3.11, 4.59),
  },
  {
    ref: "std/dorito-small@1",
    name: "Small dorito",
    category: "inflatable",
    footprint: triangle(1.76, -1.23, 1.95, 3),
  },
  {
    ref: "std/cake@1",
    name: "Cake",
    category: "inflatable",
    footprint: triangle(1.63, -1.15, 1.81, 10 / 3),
  },
  {
    ref: "std/cake-tall@1",
    name: "Tall cake",
    category: "inflatable",
    footprint: triangle(1.63, -1.15, 1.81, 5),
  },
  {
    ref: "std/snake@1",
    name: "Snake",
    category: "inflatable",
    footprint: rect(20 / 12, 10, 28 / 12),
  },
  { ref: "std/can@1", name: "Can", category: "inflatable", footprint: circle(4, 6.5) },
  { ref: "std/pillar@1", name: "Pillar", category: "inflatable", footprint: circle(3, 5) },
  { ref: "std/temple@1", name: "Temple", category: "inflatable", footprint: rect(4.72, 4.72, 5) },
  {
    ref: "std/mayan-temple@1",
    name: "Mayan temple",
    category: "inflatable",
    footprint: rect(4.8, 4.8, 7),
  },
  {
    ref: "std/giant-brick@1",
    name: "Giant brick",
    category: "inflatable",
    footprint: rect(5, 10, 5),
  },
  { ref: "std/mini-brick@1", name: "Mini brick", category: "inflatable", footprint: rect(3, 5, 4) },
  { ref: "std/giant-wing@1", name: "Giant wing", category: "inflatable", footprint: rect(5, 5, 8) },
  {
    ref: "std/mini-wing@1",
    name: "Mini wing",
    category: "inflatable",
    footprint: rect(3, 4, 6.34),
  },
  { ref: "std/mini-w@1", name: "Mini W", category: "inflatable", footprint: rect(20 / 12, 8, 5) },
  { ref: "std/plus@1", name: "Plus", category: "inflatable", footprint: plus(12, 2.5, 5) },
];

const byRef = new Map(STANDARD_BUNKERS.map((d) => [d.ref, d]));

/** Look up a bunker type by its reference. Returns undefined for unknown references. */
export const findBunker = (ref: string): BunkerDefinition | undefined => byRef.get(ref);
