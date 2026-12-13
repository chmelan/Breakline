import type { Footprint, Layout } from "@breakline/schema";

type FieldSize = Pick<Layout["field"], "width_m" | "length_m" | "grid_m">;

/**
 * How the field maps onto the screen: a top-down view, not mirrored. The field's length runs
 * left to right with the home end on the left (+y to the right), and +x (across) points down,
 * so turning from +x towards +y is anticlockwise as it is when you look down on the field.
 * `scale` is pixels per metre.
 */
export interface Viewport {
  field: FieldSize;
  scale: number;
  padding: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

/** Choose a scale so the field's length fills `widthPx`, leaving `padding` on each side. */
export const fitViewport = (field: FieldSize, widthPx: number, padding: number): Viewport => ({
  field,
  padding,
  scale: Math.max(1, (widthPx - 2 * padding) / field.length_m),
});

export const stageSize = (vp: Viewport) => ({
  width: vp.field.length_m * vp.scale + 2 * vp.padding,
  height: vp.field.width_m * vp.scale + 2 * vp.padding,
});

export const fieldToScreen = (p: { x: number; y: number }, vp: Viewport): ScreenPoint => ({
  x: vp.padding + (p.y + vp.field.length_m / 2) * vp.scale,
  y: vp.padding + (p.x + vp.field.width_m / 2) * vp.scale,
});

export const screenToField = (q: ScreenPoint, vp: Viewport): { x: number; y: number } => ({
  x: (q.y - vp.padding) / vp.scale - vp.field.width_m / 2,
  y: (q.x - vp.padding) / vp.scale - vp.field.length_m / 2,
});

/**
 * Grid line positions in metres from the centre, counted from one edge so the field divides into
 * whole squares (15 x 12 on the default field). The 50 is drawn separately at y = 0.
 * `along` lines cross the field at these y values; `across` lines run its length at these x values.
 */
export const gridLines = (field: FieldSize) => {
  const fromEdge = (size: number) => {
    const out: number[] = [];
    for (let v = 0; v < size - 1e-9; v += field.grid_m) out.push(v - size / 2);
    out.push(size / 2);
    return out;
  };
  return { along: fromEdge(field.length_m), across: fromEdge(field.width_m), fifty: 0 };
};

export type ScreenShape =
  | { kind: "polygon"; points: number[] }
  | { kind: "circle"; x: number; y: number; radius: number };

/**
 * A bunker's outline in screen pixels. A positive rotation turns it clockwise, seen from above.
 * Polygon points come back flat ([x0, y0, x1, y1, ...]), the form Konva's Line takes.
 */
export const footprintToScreen = (
  footprint: Footprint,
  at: { x: number; y: number; rot: number },
  vp: Viewport,
): ScreenShape => {
  if (footprint.shape === "circle") {
    return { kind: "circle", ...fieldToScreen(at, vp), radius: footprint.radius_m * vp.scale };
  }
  const rad = (at.rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    kind: "polygon",
    points: footprint.points.flatMap(([bx, by]) => {
      const q = fieldToScreen({ x: at.x + bx * cos + by * sin, y: at.y - bx * sin + by * cos }, vp);
      return [q.x, q.y];
    }),
  };
};
