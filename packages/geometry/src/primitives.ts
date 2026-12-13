import type { BunkerInstance, Symmetry } from "@breakline/schema";

export interface Point {
  x: number;
  y: number;
}

/** Snap a point to the nearest grid intersection. The field centre is a grid point. */
export const snapToGrid = (p: Point, grid_m: number): Point => ({
  x: Math.round(p.x / grid_m) * grid_m,
  y: Math.round(p.y / grid_m) * grid_m,
});

export const normaliseDegrees = (deg: number): number => ((deg % 360) + 360) % 360;

/**
 * Where a bunker's twin goes under the layout's symmetry.
 * Rotations assume footprints are left-right symmetric about their own y axis (every standard
 * bunker is), so a reflected bunker is the same bunker turned: across the 50 the twin turns to
 * 180 - rot, side to side it turns to -rot.
 */
export const mirrorPlacement = (
  b: Pick<BunkerInstance, "x" | "y" | "rot">,
  symmetry: Symmetry,
): Pick<BunkerInstance, "x" | "y" | "rot"> | null => {
  switch (symmetry) {
    case "none":
      return null;
    case "rotate-180":
      return { x: -b.x, y: -b.y, rot: normaliseDegrees(b.rot + 180) };
    case "mirror-x": // mirror side to side
      return { x: -b.x, y: b.y, rot: normaliseDegrees(-b.rot) };
    case "mirror-y": // mirror across the 50 (the speedball default)
      return { x: b.x, y: -b.y, rot: normaliseDegrees(180 - b.rot) };
  }
};
