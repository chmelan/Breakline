import { describe, expect, it } from "vitest";
import { CURRENT_SCHEMA_VERSION, emptyLayout } from "./layout.js";
import { parseLayout } from "./parse.js";

const dorito = { id: "a", ref: "std/dorito@1", x: 3, y: 6, rot: 45, mirrorOf: null };

describe("parseLayout", () => {
  it("Export downloads valid JSON: an exported layout parses back to the same layout", () => {
    const layout = { ...emptyLayout(), bunkers: [dorito] };
    const result = parseLayout(JSON.parse(JSON.stringify(layout)));
    expect(result).toEqual({ ok: true, layout });
  });

  it("Invalid file is rejected with reasons", () => {
    const layout = { ...emptyLayout(), bunkers: [{ ...dorito, id: "c", x: 100 }] };
    const result = parseLayout(layout);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors).toContain("bunker c is off the field");
  });

  it("Invalid file is rejected with reasons: not a layout at all", () => {
    const result = parseLayout("hello");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.length).toBeGreaterThan(0);
  });

  it("File from a newer version is rejected", () => {
    const result = parseLayout({ ...emptyLayout(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 });
    expect(result).toEqual({
      ok: false,
      reason: "newer-version",
      errors: [expect.stringMatching(/newer version/)],
    });
  });

  it("First visit starts empty: new layouts mirror across the 50", () => {
    expect(emptyLayout().symmetry).toBe("mirror-y");
  });
});
