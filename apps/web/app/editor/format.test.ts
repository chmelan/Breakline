import { feetToMetres as ft } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { describeBunker, distance, fromDisplay, toDisplay } from "./format";

describe("Placed bunkers are listed as text", () => {
  it("List shows positions in feet", () => {
    const dorito = { ref: "std/dorito@1", x: ft(10), y: ft(30), rot: 45 };
    expect(describeBunker(dorito, "ft")).toBe("Dorito, x 10 ft, y 30 ft, 45°");
  });

  it("an unknown reference is listed by its reference", () => {
    expect(describeBunker({ ref: "std/nope@1", x: 0, y: 0, rot: 0 }, "ft")).toBe(
      "std/nope@1, x 0 ft, y 0 ft, 0°",
    );
  });
});

describe("Distances are shown in feet or metres", () => {
  it("Switch to metres", () => {
    const dorito = { ref: "std/dorito@1", x: ft(10), y: ft(30), rot: 0 };
    expect(describeBunker(dorito, "m")).toBe("Dorito, x 3.05 m, y 9.14 m, 0°");
    expect(distance(ft(150), "m")).toBe("45.72 m");
    expect(distance(ft(150), "ft")).toBe("150 ft");
  });

  it("form values convert between the display unit and metres", () => {
    expect(toDisplay(ft(150), "ft")).toBe(150);
    expect(fromDisplay(150, "ft")).toBeCloseTo(ft(150));
    expect(fromDisplay(45.72, "m")).toBe(45.72);
  });
});
