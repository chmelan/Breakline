import { describe, expect, it } from "vitest";
import { BunkerDefinition } from "./bunker.js";
import { findBunker, STANDARD_BUNKERS } from "./library.js";

describe("Standard bunkers are available without an account", () => {
  it("Every standard bunker is valid", () => {
    for (const def of STANDARD_BUNKERS) {
      expect(BunkerDefinition.safeParse(def).success, def.ref).toBe(true);
      expect(def.ref.startsWith("std/")).toBe(true);
    }
  });

  it("Every standard footprint is left-right symmetric, so twins can be made by turning", () => {
    for (const { footprint, ref } of STANDARD_BUNKERS) {
      if (footprint.shape !== "polygon") continue;
      const key = ([x, y]: readonly [number, number]) => `${x.toFixed(6)},${y.toFixed(6)}`;
      const points = new Set(footprint.points.map(key));
      for (const [x, y] of footprint.points) expect(points.has(key([-x || 0, y])), ref).toBe(true);
    }
  });

  it("Standard references are unique", () => {
    const refs = STANDARD_BUNKERS.map((d) => d.ref);
    expect(new Set(refs).size).toBe(refs.length);
  });

  it("The common speedball shapes are present", () => {
    const names = STANDARD_BUNKERS.map((d) => d.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "Dorito",
        "Snake",
        "Can",
        "Cake",
        "Temple",
        "Brick",
        "Giant brick",
        "Maya",
        "Mini A",
        "Wing",
        "Tree",
      ]),
    );
  });
});

describe("A placed bunker refers to a library entry by reference", () => {
  it("Known reference resolves", () => {
    expect(findBunker("std/dorito@1")?.name).toBe("Dorito");
  });

  it("Unknown reference is reported", () => {
    expect(findBunker("std/nope@1")).toBeUndefined();
  });
});
