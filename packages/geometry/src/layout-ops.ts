import { type BunkerInstance, Field, type Layout } from "@breakline/schema";
import { mirrorPlacement, normaliseDegrees, type Point, snapToGrid } from "./primitives.js";

type FieldSize = Pick<Layout["field"], "width_m" | "length_m" | "grid_m">;
type Symmetry = Layout["symmetry"];

/** Distance positions round to while placing: half the grid. */
export const snapStep = (grid_m: number): number => grid_m / 2;

/** Snap a point to the snap step (half the grid), measured from the field centre. */
export const snapPoint = (p: Point, grid_m: number): Point => snapToGrid(p, snapStep(grid_m));

export const isOnField = (p: Point, field: FieldSize): boolean =>
  Math.abs(p.x) <= field.width_m / 2 && Math.abs(p.y) <= field.length_m / 2;

/** Pull a point back inside the field's edges. */
export const clampToField = (p: Point, field: FieldSize): Point => {
  const halfW = field.width_m / 2;
  const halfL = field.length_m / 2;
  return {
    x: Math.min(halfW, Math.max(-halfW, p.x)),
    y: Math.min(halfL, Math.max(-halfL, p.y)),
  };
};

/**
 * Whether a point sits on the symmetry's own axis (or centre), where a twin would land on top of it.
 * "On" means within half a snap step.
 */
export const isOnAxis = (p: Point, symmetry: Symmetry, grid_m: number): boolean => {
  const tol = snapStep(grid_m) / 2;
  switch (symmetry) {
    case "none":
      return false;
    case "mirror-y":
      return Math.abs(p.y) < tol;
    case "mirror-x":
      return Math.abs(p.x) < tol;
    case "rotate-180":
      return Math.abs(p.x) < tol && Math.abs(p.y) < tol;
  }
};

/** Move a point that sits on the axis one snap step off it, towards the side it came from. */
const keepOffAxis = (p: Point, from: Point, symmetry: Symmetry, grid_m: number): Point => {
  if (!isOnAxis(p, symmetry, grid_m)) return p;
  const step = snapStep(grid_m);
  const side = (v: number) => (v < 0 ? -1 : 1);
  if (symmetry === "mirror-x") return { x: side(from.x) * step, y: p.y };
  return { x: p.x, y: side(from.y) * step };
};

/** The id of the bunker linked to `b` as its twin, if any. */
const twinIdOf = (bunkers: readonly BunkerInstance[], b: BunkerInstance): string | undefined =>
  b.mirrorOf ?? bunkers.find((o) => o.mirrorOf === b.id)?.id;

/** Re-place `twinId` from `source` under the layout's symmetry. */
const syncTwin = (
  bunkers: BunkerInstance[],
  source: BunkerInstance,
  twinId: string | undefined,
  symmetry: Symmetry,
): BunkerInstance[] => {
  if (!twinId) return bunkers;
  const placement = mirrorPlacement(source, symmetry);
  if (!placement) return bunkers;
  return bunkers.map((b) => (b.id === twinId ? { ...b, ...placement } : b));
};

export interface NewBunker {
  ref: string;
  x: number;
  y: number;
  rot?: number;
}

/**
 * Place a bunker, plus its twin when the layout is symmetric and the bunker is off the axis.
 * Returns null when the point is outside the field. `newId` makes ids (injected so tests are repeatable).
 */
export const addBunker = (
  layout: Layout,
  bunker: NewBunker,
  newId: () => string,
): { layout: Layout; id: string } | null => {
  if (!isOnField(bunker, layout.field)) return null;
  const id = newId();
  const placed: BunkerInstance = {
    id,
    ref: bunker.ref,
    x: bunker.x,
    y: bunker.y,
    rot: normaliseDegrees(bunker.rot ?? 0),
    mirrorOf: null,
  };
  const bunkers = [...layout.bunkers, placed];
  const placement = isOnAxis(placed, layout.symmetry, layout.field.grid_m)
    ? null
    : mirrorPlacement(placed, layout.symmetry);
  if (placement) bunkers.push({ ...placed, ...placement, id: newId(), mirrorOf: id });
  return { layout: { ...layout, bunkers }, id };
};

/**
 * Move a bunker and keep its twin in step. The bunker stays on the field, and a twinned bunker
 * stops one snap step short of the axis so the pair never overlaps. Returns a new layout.
 */
export const moveBunker = (layout: Layout, id: string, to: Point): Layout => {
  const current = layout.bunkers.find((b) => b.id === id);
  if (!current) return layout;
  const twinId = twinIdOf(layout.bunkers, current);
  let target = clampToField(to, layout.field);
  if (twinId) target = keepOffAxis(target, current, layout.symmetry, layout.field.grid_m);
  const moved = { ...current, ...target };
  const bunkers = layout.bunkers.map((b) => (b.id === id ? moved : b));
  return { ...layout, bunkers: syncTwin(bunkers, moved, twinId, layout.symmetry) };
};

/** Set a bunker's rotation in degrees (normalised to [0, 360)) and turn its twin to match. */
export const rotateBunker = (layout: Layout, id: string, rot: number): Layout => {
  const current = layout.bunkers.find((b) => b.id === id);
  if (!current) return layout;
  const rotated = { ...current, rot: normaliseDegrees(rot) };
  const bunkers = layout.bunkers.map((b) => (b.id === id ? rotated : b));
  const twinId = twinIdOf(layout.bunkers, current);
  return { ...layout, bunkers: syncTwin(bunkers, rotated, twinId, layout.symmetry) };
};

/** Remove a bunker and its twin. */
export const deleteBunker = (layout: Layout, id: string): Layout => {
  const current = layout.bunkers.find((b) => b.id === id);
  if (!current) return layout;
  const twinId = twinIdOf(layout.bunkers, current);
  return { ...layout, bunkers: layout.bunkers.filter((b) => b.id !== id && b.id !== twinId) };
};

/**
 * Change the layout's symmetry. `none` unlinks every twin and moves nothing. Another symmetric
 * mode re-places each linked twin from its source; unlinked bunkers stay where they are.
 */
export const setSymmetry = (layout: Layout, symmetry: Symmetry): Layout => {
  if (symmetry === "none") {
    return { ...layout, symmetry, bunkers: layout.bunkers.map((b) => ({ ...b, mirrorOf: null })) };
  }
  const sources = new Map(layout.bunkers.map((b) => [b.id, b]));
  const bunkers = layout.bunkers.map((b) => {
    const source = b.mirrorOf ? sources.get(b.mirrorOf) : undefined;
    const placement = source ? mirrorPlacement(source, symmetry) : null;
    return placement ? { ...b, ...placement } : b;
  });
  return { ...layout, symmetry, bunkers };
};

export type ResizeResult =
  | { ok: true; layout: Layout }
  | { ok: false; reason: "invalid"; errors: string[] }
  | { ok: false; reason: "blocked"; blocking: string[] };

/**
 * Change the field's length, width and grid. Refuses sizes the schema rejects, and sizes that
 * would leave a bunker off the field (naming those bunkers). Never moves or deletes bunkers.
 */
export const resizeField = (layout: Layout, size: FieldSize): ResizeResult => {
  const parsed = Field.safeParse({ ...layout.field, ...size });
  if (!parsed.success) {
    return {
      ok: false,
      reason: "invalid",
      errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    };
  }
  const blocking = layout.bunkers.filter((b) => !isOnField(b, parsed.data)).map((b) => b.id);
  if (blocking.length > 0) return { ok: false, reason: "blocked", blocking };
  return { ok: true, layout: { ...layout, field: parsed.data } };
};
