import { DEFAULT_FIELD, findBunker, feetToMetres as ft } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import {
  fieldToScreen,
  fitViewport,
  footprintToScreen,
  gridLines,
  screenToField,
  type Viewport,
} from "./viewport";

const vp: Viewport = { field: DEFAULT_FIELD, scale: 10, padding: 20 };

describe("The editor shows the field to scale", () => {
  it("Default field: 15 x 12 grid squares with the 50 marked", () => {
    const lines = gridLines(DEFAULT_FIELD);
    expect(lines.along).toHaveLength(16); // lines across the field, every 10 ft along it
    expect(lines.across).toHaveLength(13);
    expect(lines.fifty).toBe(0);
  });

  it("the field's length runs left to right, home end on the left, +x down (not mirrored)", () => {
    const L = DEFAULT_FIELD.length_m;
    const W = DEFAULT_FIELD.width_m;
    expect(fieldToScreen({ x: 0, y: -L / 2 }, vp)).toEqual({ x: 20, y: 20 + (W / 2) * 10 });
    expect(fieldToScreen({ x: -W / 2, y: L / 2 }, vp)).toEqual({ x: 20 + L * 10, y: 20 });
  });

  it("screenToField undoes fieldToScreen", () => {
    const p = { x: 3.2, y: -7.5 };
    const back = screenToField(fieldToScreen(p, vp), vp);
    expect(back.x).toBeCloseTo(p.x);
    expect(back.y).toBeCloseTo(p.y);
  });

  it("fitViewport scales the field's length to the available width", () => {
    const fitted = fitViewport(DEFAULT_FIELD, 1000, 20);
    expect(fitted.scale * DEFAULT_FIELD.length_m).toBeCloseTo(960);
  });

  it("Placed bunkers are drawn to scale: a snake rotated 90 degrees", () => {
    const snake = findBunker("std/snake@1");
    if (!snake) throw new Error("no snake");
    const shape = footprintToScreen(snake.footprint, { x: 0, y: 0, rot: 90 }, vp);
    if (shape.kind !== "polygon") throw new Error("expected a polygon");
    const xs = shape.points.filter((_, i) => i % 2 === 0);
    const ys = shape.points.filter((_, i) => i % 2 === 1);
    // Unrotated, a snake runs along the field (screen x). Turned 90 degrees it runs across (screen y).
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(ft(10) * 10);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(ft(20 / 12) * 10);
  });

  it("a positive rotation turns a bunker clockwise, seen from above", () => {
    const dorito = findBunker("std/dorito@1");
    if (!dorito) throw new Error("no dorito");
    const shape = footprintToScreen(dorito.footprint, { x: 0, y: 0, rot: 90 }, vp);
    if (shape.kind !== "polygon") throw new Error("expected a polygon");
    const centre = fieldToScreen({ x: 0, y: 0 }, vp);
    // The tip is the third point. At rot 0 it points right (towards +y); at 90 it points down.
    expect(shape.points[4]).toBeCloseTo(centre.x);
    expect(shape.points[5]).toBeGreaterThan(centre.y);
  });

  it("circles keep their radius", () => {
    const can = findBunker("std/can@1");
    if (!can) throw new Error("no can");
    const shape = footprintToScreen(can.footprint, { x: 1, y: 2, rot: 45 }, vp);
    expect(shape).toEqual({
      kind: "circle",
      ...fieldToScreen({ x: 1, y: 2 }, vp),
      radius: ft(2) * 10,
    });
  });
});
