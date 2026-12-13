import { CURRENT_SCHEMA_VERSION, emptyLayout } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { LAYOUT_KEY, loadLayout, loadUnit, saveLayout, saveUnit } from "./storage";

/** A stand-in for window.localStorage. */
const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
};

const withCan = () => ({
  ...emptyLayout(),
  bunkers: [{ id: "a", ref: "std/can@1", x: 1, y: 2, rot: 0, mirrorOf: null }],
});

describe("The current layout survives a reload", () => {
  it("Reload keeps the layout", () => {
    const storage = memoryStorage();
    saveLayout(storage, withCan());
    expect(loadLayout(storage)).toEqual({ layout: withCan(), problem: null });
  });

  it("First visit starts empty", () => {
    expect(loadLayout(memoryStorage())).toEqual({ layout: emptyLayout(), problem: null });
  });

  it("Corrupt saved data does not break the editor", () => {
    for (const bad of ["{not json", JSON.stringify({ hello: 1 })]) {
      const result = loadLayout(memoryStorage({ [LAYOUT_KEY]: bad }));
      expect(result.layout).toEqual(emptyLayout());
      expect(result.problem).toMatch(/could not be loaded/);
    }
  });

  it("Corrupt saved data does not break the editor: a layout from a newer version", () => {
    const newer = JSON.stringify({ ...emptyLayout(), schemaVersion: CURRENT_SCHEMA_VERSION + 1 });
    const result = loadLayout(memoryStorage({ [LAYOUT_KEY]: newer }));
    expect(result.layout).toEqual(emptyLayout());
    expect(result.problem).toMatch(/newer version/);
  });

  it("storage that throws (private mode, quota) is treated as empty", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(loadLayout(broken).layout).toEqual(emptyLayout());
    expect(() => saveLayout(broken, emptyLayout())).not.toThrow();
  });
});

describe("Distances are shown in feet or metres", () => {
  it("the display unit is remembered, feet by default", () => {
    const storage = memoryStorage();
    expect(loadUnit(storage)).toBe("ft");
    saveUnit(storage, "m");
    expect(loadUnit(storage)).toBe("m");
    expect(loadUnit(memoryStorage({ "breakline:unit": "furlongs" }))).toBe("ft");
  });
});
