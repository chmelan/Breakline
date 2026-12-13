import { DEFAULT_FIELD, emptyLayout, feetToMetres } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { describeFieldProblem, formValues, sizeFromForm } from "./field-form";

const layout = {
  ...emptyLayout(),
  bunkers: [{ id: "deep", ref: "std/can@1", x: 0, y: feetToMetres(70), rot: 0, mirrorOf: null }],
};

describe("Out of range values", () => {
  it("names the field and the limit in the display unit", () => {
    const problem = {
      reason: "invalid" as const,
      errors: ["length_m: Too small", "width_m: Too big", "grid_m: Too small"],
    };
    const size = { length_m: 0, width_m: 250, grid_m: 0 };
    expect(describeFieldProblem(problem, size, layout, "ft")).toEqual([
      "Length must be more than 0.",
      "Width can be at most 656.17 ft.",
      "Grid must be more than 0.",
    ]);
    expect(describeFieldProblem(problem, size, layout, "m")[1]).toBe("Width can be at most 200 m.");
  });
});

describe("Resize that would strand a bunker", () => {
  it("names the bunkers and where they are", () => {
    const problem = { reason: "blocked" as const, blocking: ["deep"] };
    expect(describeFieldProblem(problem, DEFAULT_FIELD, layout, "ft")).toEqual([
      "That size would leave Can (x 0 ft, y 70 ft) off the field. Move or delete it first.",
    ]);
  });
});

describe("Applying an unchanged size changes nothing", () => {
  it("keeps the exact stored value for a box the person didn't change", () => {
    const shown = formValues(DEFAULT_FIELD, "m");
    expect(shown.width_m).toBe("36.58");
    expect(sizeFromForm(shown, DEFAULT_FIELD, "m")).toEqual({
      length_m: DEFAULT_FIELD.length_m,
      width_m: DEFAULT_FIELD.width_m,
      grid_m: DEFAULT_FIELD.grid_m,
    });
  });

  it("converts a changed box from the display unit to metres", () => {
    const values = { ...formValues(DEFAULT_FIELD, "ft"), length_m: "180" };
    expect(sizeFromForm(values, DEFAULT_FIELD, "ft").length_m).toBeCloseTo(feetToMetres(180));
  });

  it("turns an empty box into 0, which the schema refuses", () => {
    const values = { ...formValues(DEFAULT_FIELD, "ft"), grid_m: "" };
    expect(sizeFromForm(values, DEFAULT_FIELD, "ft").grid_m).toBe(0);
  });
});
