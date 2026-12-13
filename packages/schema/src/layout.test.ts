import { describe, expect, it } from "vitest";
import { DEFAULT_FIELD, emptyLayout, Layout, layoutJsonSchema } from "./index.js";

const dorito = (id: string, x: number, y: number, mirrorOf: string | null = null) => ({
  id,
  ref: "std/dorito@1",
  x,
  y,
  rot: 0,
  mirrorOf,
});

describe("Layout", () => {
  it("defaults to a 150 x 120 ft field on a 10 ft grid", () => {
    expect(DEFAULT_FIELD.length_m).toBeCloseTo(45.72);
    expect(DEFAULT_FIELD.width_m).toBeCloseTo(36.576);
    expect(DEFAULT_FIELD.grid_m).toBeCloseTo(3.048);
    expect(Layout.parse(emptyLayout()).bunkers).toEqual([]);
  });

  it("New layouts mirror across the 50", () => {
    expect(emptyLayout().symmetry).toBe("mirror-y");
    expect(Layout.parse({ ...emptyLayout(), symmetry: undefined }).symmetry).toBe("mirror-y");
  });

  it("accepts mirrored bunkers", () => {
    const layout = { ...emptyLayout(), bunkers: [dorito("a", -6, 9), dorito("b", 6, -9, "a")] };
    expect(Layout.safeParse(layout).success).toBe(true);
  });

  it("rejects duplicate ids, off-field bunkers and dangling mirrors", () => {
    const layout = {
      ...emptyLayout(),
      bunkers: [
        dorito("a", 0, 0),
        dorito("a", 0, 1),
        dorito("c", 100, 0),
        dorito("d", 0, 0, "zzz"),
      ],
    };
    const result = Layout.safeParse(layout);
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((i) => i.message) ?? [];
    expect(messages).toContain("duplicate id a");
    expect(messages).toContain("bunker c is off the field");
    expect(messages).toContain("mirrorOf points at unknown bunker zzz");
  });

  it("rejects malformed bunker refs", () => {
    const layout = { ...emptyLayout(), bunkers: [{ ...dorito("a", 0, 0), ref: "Dorito" }] };
    expect(Layout.safeParse(layout).success).toBe(false);
  });

  it("exports a JSON Schema", () => {
    const schema = layoutJsonSchema() as { type?: string; properties?: Record<string, unknown> };
    expect(schema.type).toBe("object");
    expect(Object.keys(schema.properties ?? {})).toContain("bunkers");
  });
});
