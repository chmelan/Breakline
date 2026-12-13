import { describe, expect, it } from "vitest";
import { BunkerDefinition } from "./bunker.js";
import { findBunker, STANDARD_BUNKERS } from "./library.js";
import { metresToFeet } from "./units.js";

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
        "Small dorito",
        "Snake",
        "Can",
        "Cake",
        "Tall cake",
        "Temple",
        "Mayan temple",
        "Giant brick",
        "Mini brick",
        "Giant wing",
        "Mini wing",
        "Mini W",
        "Pillar",
        "Plus",
      ]),
    );
  });

  it("Sizes match the maintainer's models", () => {
    const size = (ref: string) => {
      const fp = findBunker(ref)?.footprint;
      if (!fp) throw new Error(`missing ${ref}`);
      const toFt = (m: number) => Math.round(metresToFeet(m) * 100) / 100;
      if (fp.shape === "circle")
        return { diameter: toFt(fp.radius_m * 2), height: toFt(fp.height_m) };
      const xs = fp.points.map(([x]) => x);
      const ys = fp.points.map(([, y]) => y);
      return {
        across: toFt(Math.max(...xs) - Math.min(...xs)),
        along: toFt(Math.max(...ys) - Math.min(...ys)),
        height: toFt(fp.height_m),
      };
    };
    expect(size("std/giant-brick@1")).toEqual({ across: 5, along: 10, height: 5 });
    expect(size("std/snake@1")).toEqual({ across: 1.67, along: 10, height: 2.33 });
    expect(size("std/can@1")).toEqual({ diameter: 4, height: 6.5 });
    expect(size("std/plus@1")).toEqual({ across: 12, along: 12, height: 5 });
    expect(size("std/dorito@1")).toEqual({ across: 5.52, along: 4.91, height: 4.59 });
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
