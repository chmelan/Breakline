import type { BunkerInstance, Layout } from "@breakline/schema";

export interface Point {
  x: number;
  y: number;
}

/** Snap a point to the nearest grid intersection. The field centre is a grid point. */
export const snapToGrid = (p: Point, grid_m: number): Point => ({
  x: Math.round(p.x / grid_m) * grid_m,
  y: Math.round(p.y / grid_m) * grid_m,
});

const normaliseDegrees = (deg: number): number => ((deg % 360) + 360) % 360;

/**
 * Where a bunker's twin goes under the layout's symmetry.
 * rotate-180 is the usual competitive layout: each side is the other turned around the centre.
 */
export const mirrorPlacement = (
  b: Pick<BunkerInstance, "x" | "y" | "rot">,
  symmetry: Layout["symmetry"],
): Pick<BunkerInstance, "x" | "y" | "rot"> | null => {
  switch (symmetry) {
    case "none":
      return null;
    case "rotate-180":
      return { x: -b.x, y: -b.y, rot: normaliseDegrees(b.rot + 180) };
    case "mirror-x":
      return { x: -b.x, y: b.y, rot: normaliseDegrees(180 - b.rot) };
    case "mirror-y":
      return { x: b.x, y: -b.y, rot: normaliseDegrees(-b.rot) };
  }
};

/** Move a bunker and keep its mirrored twin (if any) in step. Returns a new layout. */
export const moveBunker = (layout: Layout, id: string, to: Point): Layout => {
  const bunkers = layout.bunkers.map((b) => (b.id === id ? { ...b, ...to } : b));
  const moved = bunkers.find((b) => b.id === id);
  if (!moved) return layout;
  const twinId = moved.mirrorOf ?? bunkers.find((b) => b.mirrorOf === id)?.id;
  if (!twinId) return { ...layout, bunkers };
  const placement = mirrorPlacement(moved, layout.symmetry);
  if (!placement) return { ...layout, bunkers };
  return {
    ...layout,
    bunkers: bunkers.map((b) => (b.id === twinId ? { ...b, ...placement } : b)),
  };
};
