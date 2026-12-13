import { feetToMetres as ft } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { describeBunker } from "./format";

describe("Placed bunkers are listed as text", () => {
  it("List shows positions in feet", () => {
    const dorito = { ref: "std/dorito@1", x: ft(10), y: ft(30), rot: 45 };
    expect(describeBunker(dorito)).toBe("Dorito, x 10 ft, y 30 ft, 45°");
  });

  it("an unknown reference is listed by its reference", () => {
    expect(describeBunker({ ref: "std/nope@1", x: 0, y: 0, rot: 0 })).toBe(
      "std/nope@1, x 0 ft, y 0 ft, 0°",
    );
  });
});
