import { describe, expect, it } from "vitest";
import { actionForKey } from "./keyboard";

const key = (
  k: string,
  mods: Partial<{ shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }> = {},
) =>
  actionForKey({ key: k, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...mods });

describe("keyboard shortcuts", () => {
  it("Rotate in steps: R and Shift+R", () => {
    expect(key("r")).toEqual({ type: "rotateBy", degrees: 15 });
    expect(key("R", { shiftKey: true })).toEqual({ type: "rotateBy", degrees: -15 });
  });

  it("Nudge with arrow keys follows the screen", () => {
    expect(key("ArrowRight")).toEqual({ type: "nudge", dx: 0, dy: 1 });
    expect(key("ArrowDown")).toEqual({ type: "nudge", dx: 1, dy: 0 });
  });

  it("Delete: Delete or Backspace", () => {
    expect(key("Delete")).toEqual({ type: "deleteSelected" });
    expect(key("Backspace")).toEqual({ type: "deleteSelected" });
  });

  it("Undo and redo: Ctrl+Z / Ctrl+Shift+Z, Cmd on macOS", () => {
    expect(key("z", { ctrlKey: true })).toEqual({ type: "undo" });
    expect(key("Z", { metaKey: true, shiftKey: true })).toEqual({ type: "redo" });
    expect(key("z")).toBeNull();
  });
});
