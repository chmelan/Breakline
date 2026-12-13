import { emptyLayout, feetToMetres as ft, type Layout } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { type EditorAction, type EditorState, editorReducer, initialEditorState } from "./state";

const run = (state: EditorState, ...actions: EditorAction[]) =>
  actions.reduce(editorReducer, state);

const deepCan = (): Layout => ({
  ...emptyLayout(),
  symmetry: "none",
  bunkers: [{ id: "deep", ref: "std/can@1", x: 0, y: ft(70), rot: 0, mirrorOf: null }],
});

describe("A person can set the field size", () => {
  it("Resize an empty field", () => {
    const state = run(initialEditorState(emptyLayout()), {
      type: "resizeField",
      size: { length_m: ft(180), width_m: ft(120), grid_m: ft(10) },
    });
    expect(state.layout.field.length_m).toBeCloseTo(ft(180));
    expect(state.fieldProblem).toBeNull();
    expect(run(state, { type: "undo" }).layout.field.length_m).toBeCloseTo(ft(150));
  });

  it("Resize that would strand a bunker", () => {
    const start = initialEditorState(deepCan());
    const state = run(start, {
      type: "resizeField",
      size: { length_m: ft(120), width_m: ft(120), grid_m: ft(10) },
    });
    expect(state.layout).toBe(start.layout);
    expect(state.fieldProblem).toEqual({ reason: "blocked", blocking: ["deep"] });
  });

  it("Applying an unchanged size changes nothing", () => {
    const start = initialEditorState(emptyLayout());
    const { length_m, width_m, grid_m } = start.layout.field;
    const state = run(start, { type: "resizeField", size: { length_m, width_m, grid_m } });
    expect(state.past).toHaveLength(0);
  });

  it("Out of range values", () => {
    const start = initialEditorState(emptyLayout());
    const state = run(start, {
      type: "resizeField",
      size: { length_m: 0, width_m: ft(120), grid_m: ft(10) },
    });
    expect(state.layout).toBe(start.layout);
    expect(state.fieldProblem?.reason).toBe("invalid");
  });
});

describe("A person can start a new layout", () => {
  it("New layout after confirming", () => {
    let state = run(initialEditorState(deepCan()), {
      type: "replaceLayout",
      layout: emptyLayout(),
    });
    expect(state.layout).toEqual(emptyLayout());
    expect(state.selectedId).toBeNull();
    state = run(state, { type: "undo" });
    expect(state.layout.bunkers).toHaveLength(1);
  });
});

describe("Layouts import from a file", () => {
  it("Valid file replaces the layout, and undo returns to the previous one", () => {
    let state = run(initialEditorState(emptyLayout()), {
      type: "replaceLayout",
      layout: deepCan(),
    });
    expect(state.layout).toEqual(deepCan());
    state = run(state, { type: "undo" });
    expect(state.layout).toEqual(emptyLayout());
  });
});
