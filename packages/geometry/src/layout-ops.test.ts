import { emptyLayout, feetToMetres as ft, type Layout } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import {
  addBunker,
  clampToField,
  deleteBunker,
  isOnAxis,
  isOnField,
  moveBunker,
  resizeField,
  rotateBunker,
  setSymmetry,
  snapPoint,
  snapStep,
} from "./index.js";

const ids = () => {
  let n = 0;
  return () => `b${++n}`;
};

const find = (layout: Layout, id: string) => layout.bunkers.find((b) => b.id === id);

const withPair = (symmetry: Layout["symmetry"] = "mirror-y") => {
  const placed = addBunker(
    { ...emptyLayout(), symmetry },
    { ref: "std/snake@1", x: ft(15), y: ft(20) },
    ids(),
  );
  if (!placed) throw new Error("expected a bunker to be placed");
  return placed.layout;
};

describe("isOnField and isOnAxis", () => {
  const field = emptyLayout().field;
  it("isOnField includes the edges and excludes points past them", () => {
    expect(isOnField({ x: field.width_m / 2, y: 0 }, field)).toBe(true);
    expect(isOnField({ x: 0, y: field.length_m / 2 + 0.01 }, field)).toBe(false);
  });
  it("isOnAxis is true within half a snap step, for each symmetry", () => {
    const g = ft(10);
    expect(isOnAxis({ x: 9, y: ft(2.4) }, "mirror-y", g)).toBe(true);
    expect(isOnAxis({ x: 9, y: ft(2.6) }, "mirror-y", g)).toBe(false);
    expect(isOnAxis({ x: ft(2), y: 9 }, "mirror-x", g)).toBe(true);
    expect(isOnAxis({ x: ft(2), y: 9 }, "rotate-180", g)).toBe(false);
    expect(isOnAxis({ x: 0, y: 0 }, "none", g)).toBe(false);
  });
  it("snapStep is half the grid", () => {
    expect(snapStep(ft(10))).toBeCloseTo(ft(5));
  });
});

describe("Placement snaps to a step", () => {
  it("Snap to half grid", () => {
    const p = snapPoint({ x: ft(7), y: ft(12) }, ft(10));
    expect(p.x).toBeCloseTo(ft(5));
    expect(p.y).toBeCloseTo(ft(10));
  });
});

describe("Bunkers stay on the field", () => {
  const field = emptyLayout().field;

  it("Drag past the edge", () => {
    const p = clampToField({ x: 100, y: -100 }, field);
    expect(p).toEqual({ x: field.width_m / 2, y: -field.length_m / 2 });
  });

  it("Drag past the edge: moveBunker stops at the edge", () => {
    const layout = withPair();
    const next = moveBunker(layout, "b1", { x: 100, y: ft(20) });
    expect(find(next, "b1")?.x).toBeCloseTo(field.width_m / 2);
  });
});

describe("A person can place a bunker from the library", () => {
  it("Drop a bunker on the field", () => {
    const placed = addBunker(
      { ...emptyLayout(), symmetry: "none" },
      { ref: "std/dorito@1", x: 1, y: 2 },
      ids(),
    );
    expect(placed?.id).toBe("b1");
    expect(placed?.layout.bunkers).toEqual([
      { id: "b1", ref: "std/dorito@1", x: 1, y: 2, rot: 0, mirrorOf: null },
    ]);
  });

  it("Drop outside the field", () => {
    expect(addBunker(emptyLayout(), { ref: "std/dorito@1", x: 0, y: 100 }, ids())).toBeNull();
  });
});

describe("Twins follow the layout's symmetry", () => {
  it("Placing adds a twin across the 50", () => {
    const layout = withPair("mirror-y");
    expect(layout.bunkers).toHaveLength(2);
    const twin = layout.bunkers.find((b) => b.mirrorOf === "b1");
    expect(twin?.x).toBeCloseTo(ft(15));
    expect(twin?.y).toBeCloseTo(-ft(20));
    expect(twin?.ref).toBe("std/snake@1");
  });

  it("Moving a twin moves its partner", () => {
    const layout = withPair();
    const next = moveBunker(layout, "b2", { x: ft(5), y: -ft(30) });
    expect(find(next, "b1")).toMatchObject({ x: ft(5), y: ft(30) });
  });

  it("Rotating a twin rotates its partner", () => {
    const next = rotateBunker(withPair(), "b1", 30);
    expect(find(next, "b1")?.rot).toBe(30);
    expect(find(next, "b2")?.rot).toBe(150);
  });

  it("Rotating a twin across the 50 keeps it facing its own end", () => {
    // rot 180 turns a dorito (pointing +y at rot 0) towards the 50 from the +y side
    const next = rotateBunker(withPair(), "b1", 180);
    expect(find(next, "b2")?.rot).toBe(0);
  });

  it("Rotating normalises to [0, 360)", () => {
    const next = rotateBunker(withPair("none"), "b1", -15);
    expect(find(next, "b1")?.rot).toBe(345);
  });

  it("Deleting a twin deletes its partner", () => {
    expect(deleteBunker(withPair(), "b2").bunkers).toEqual([]);
    expect(deleteBunker(withPair(), "b1").bunkers).toEqual([]);
  });

  it("Bunker on the 50 has no twin", () => {
    const placed = addBunker(emptyLayout(), { ref: "std/can@1", x: ft(10), y: 0 }, ids());
    expect(placed?.layout.bunkers).toHaveLength(1);
  });

  it("Bunker on the centre has no twin under rotate-180", () => {
    const layout = { ...emptyLayout(), symmetry: "rotate-180" as const };
    const placed = addBunker(layout, { ref: "std/can@1", x: 0, y: 0 }, ids());
    expect(placed?.layout.bunkers).toHaveLength(1);
  });

  it("Unpaired bunkers stay unpaired", () => {
    const placed = addBunker(emptyLayout(), { ref: "std/can@1", x: 0, y: 0 }, ids());
    if (!placed) throw new Error("expected a bunker");
    const next = moveBunker(placed.layout, placed.id, { x: 0, y: ft(20) });
    expect(next.bunkers).toHaveLength(1);
  });

  it("Moving a twin onto the axis", () => {
    const next = moveBunker(withPair(), "b1", { x: ft(15), y: 0 });
    expect(find(next, "b1")?.y).toBeCloseTo(ft(5));
    expect(find(next, "b2")?.y).toBeCloseTo(-ft(5));
  });

  it("Moving a twin onto the axis: from the other side", () => {
    const next = moveBunker(withPair(), "b2", { x: ft(15), y: -ft(1) });
    expect(find(next, "b2")?.y).toBeCloseTo(-ft(5));
    expect(find(next, "b1")?.y).toBeCloseTo(ft(5));
  });

  it("Moving a twin onto the axis: a free drop near the 50 still stops one step short", () => {
    const next = moveBunker(withPair(), "b1", { x: ft(15), y: ft(2) });
    expect(find(next, "b1")?.y).toBeCloseTo(ft(5));
  });

  it("Moving a twin onto the axis: dragging across the 50 stops at it", () => {
    const next = moveBunker(withPair(), "b1", { x: ft(15), y: -ft(20) });
    expect(find(next, "b1")?.y).toBeCloseTo(ft(5));
    expect(find(next, "b2")?.y).toBeCloseTo(-ft(5));
  });

  it("Moving a twin onto the axis: side to side", () => {
    const next = moveBunker(withPair("mirror-x"), "b1", { x: 0, y: ft(20) });
    expect(find(next, "b1")?.x).toBeCloseTo(ft(5));
    expect(find(next, "b2")?.x).toBeCloseTo(-ft(5));
  });

  it("Moving a twin onto the axis: around the centre", () => {
    const next = moveBunker(withPair("rotate-180"), "b1", { x: 0, y: ft(1) });
    expect(find(next, "b1")).toMatchObject({ x: 0, y: ft(5) });
    expect(find(next, "b2")?.y).toBeCloseTo(-ft(5));
  });

  it("Free placement", () => {
    const next = moveBunker(withPair(), "b1", { x: 1.234, y: 5.678 });
    expect(find(next, "b1")).toMatchObject({ x: 1.234, y: 5.678 });
  });

  it("A twinned bunker dropped just off the 50 is pushed out one snap step", () => {
    const placed = addBunker(emptyLayout(), { ref: "std/can@1", x: 0, y: ft(4) }, ids());
    expect(placed?.layout.bunkers.map((b) => b.y)).toEqual([ft(5), -ft(5)]);
  });
});

describe("A person can change the layout's symmetry", () => {
  it("Switching to none unlinks twins", () => {
    const layout = withPair();
    const next = setSymmetry(layout, "none");
    expect(next.symmetry).toBe("none");
    expect(next.bunkers.map((b) => b.mirrorOf)).toEqual([null, null]);
    expect(next.bunkers.map((b) => [b.x, b.y])).toEqual(layout.bunkers.map((b) => [b.x, b.y]));
  });

  it("Switching between symmetric modes repositions twins", () => {
    const paired = withPair("mirror-y");
    const loner = { id: "solo", ref: "std/can@1", x: 1, y: 3, rot: 0, mirrorOf: null };
    const layout = { ...paired, bunkers: [...paired.bunkers, loner] };
    const next = setSymmetry(layout, "rotate-180");
    expect(find(next, "b2")?.x).toBeCloseTo(-ft(15));
    expect(find(next, "b2")?.y).toBeCloseTo(-ft(20));
    expect(find(next, "solo")).toEqual(loner);
  });

  it("Switching between symmetric modes repositions twins: a source on the new axis is unlinked", () => {
    const placed = addBunker(emptyLayout(), { ref: "std/can@1", x: 0, y: ft(20) }, ids());
    if (!placed) throw new Error("expected a bunker");
    const next = setSymmetry(placed.layout, "mirror-x");
    expect(find(next, "b2")).toMatchObject({ y: -ft(20), mirrorOf: null });
  });
});

describe("A person can set the field size", () => {
  it("Resize an empty field", () => {
    const result = resizeField(emptyLayout(), {
      length_m: ft(180),
      width_m: ft(120),
      grid_m: ft(10),
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.layout.field.length_m).toBeCloseTo(ft(180));
  });

  it("Resize that would strand a bunker", () => {
    const layout = {
      ...emptyLayout(),
      bunkers: [{ id: "deep", ref: "std/can@1", x: 0, y: ft(70), rot: 0, mirrorOf: null }],
    };
    const result = resizeField(layout, { length_m: ft(120), width_m: ft(120), grid_m: ft(10) });
    expect(result).toEqual({ ok: false, reason: "blocked", blocking: ["deep"] });
  });

  it("Out of range values", () => {
    for (const size of [
      { length_m: 0, width_m: ft(120), grid_m: ft(10) },
      { length_m: 500, width_m: ft(120), grid_m: ft(10) },
      { length_m: ft(150), width_m: ft(120), grid_m: 0 },
    ]) {
      const result = resizeField(emptyLayout(), size);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.reason).toBe("invalid");
    }
  });
});
