import { emptyLayout, type Layout } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { mirrorPlacement, moveBunker, snapToGrid } from "./index.js";

describe("snapToGrid", () => {
  it("snaps to the nearest intersection", () => {
    expect(snapToGrid({ x: 4.4, y: -1.6 }, 3)).toEqual({ x: 3, y: -3 });
  });
});

describe("mirrorPlacement", () => {
  it("rotates 180 degrees about the centre", () => {
    expect(mirrorPlacement({ x: 2, y: 5, rot: 90 }, "rotate-180")).toEqual({
      x: -2,
      y: -5,
      rot: 270,
    });
  });
  it("mirrors across the long axis", () => {
    expect(mirrorPlacement({ x: 2, y: 5, rot: 30 }, "mirror-x")).toEqual({ x: -2, y: 5, rot: 150 });
  });
  it("returns null without symmetry", () => {
    expect(mirrorPlacement({ x: 2, y: 5, rot: 0 }, "none")).toBeNull();
  });
});

describe("moveBunker", () => {
  const base: Layout = {
    ...emptyLayout(),
    symmetry: "rotate-180",
    bunkers: [
      { id: "a", ref: "std/dorito@1", x: 1, y: 1, rot: 0, mirrorOf: null },
      { id: "b", ref: "std/dorito@1", x: -1, y: -1, rot: 180, mirrorOf: "a" },
    ],
  };

  it("moves the twin when the source moves", () => {
    const next = moveBunker(base, "a", { x: 3, y: 6 });
    expect(next.bunkers.find((b) => b.id === "b")).toMatchObject({ x: -3, y: -6 });
  });

  it("moves the source when the twin moves", () => {
    const next = moveBunker(base, "b", { x: -4, y: -2 });
    expect(next.bunkers.find((b) => b.id === "a")).toMatchObject({ x: 4, y: 2 });
  });

  it("leaves the layout alone for an unknown id", () => {
    expect(moveBunker(base, "zzz", { x: 0, y: 0 })).toBe(base);
  });
});
