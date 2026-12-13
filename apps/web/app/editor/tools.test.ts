import { emptyLayout, feetToMetres as ft, type Layout } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import { type EditorAction, type EditorState, editorReducer, initialEditorState } from "./state";

const run = (state: EditorState, ...actions: EditorAction[]) =>
  actions.reduce(editorReducer, state);

const bunker = (state: EditorState, id: string) => {
  const b = state.layout.bunkers.find((x) => x.id === id);
  if (!b) throw new Error(`no bunker ${id}`);
  return b;
};

/** A dorito at (10 ft, 30 ft) with its twin "b" across the 50; "a" is selected. */
const withPair = (layout: Layout = emptyLayout()) =>
  run(initialEditorState(layout), {
    type: "place",
    ref: "std/dorito@1",
    at: { x: ft(10), y: ft(30) },
    free: false,
    ids: ["a", "b"],
  });

describe("A person can select, rotate, nudge and delete bunkers", () => {
  it("Rotate in steps", () => {
    const state = run(withPair(), { type: "rotateBy", degrees: 15 });
    expect(bunker(state, "a").rot).toBe(15);
    expect(bunker(state, "b").rot).toBe(165);
  });

  it("Rotate in steps: wraps from 345 to 0, and turns the other way", () => {
    let state = run(withPair(), { type: "rotateBy", degrees: -15 });
    expect(bunker(state, "a").rot).toBe(345);
    state = run(state, { type: "rotateBy", degrees: 15 });
    expect(bunker(state, "a").rot).toBe(0);
  });

  it("Set an exact rotation", () => {
    const state = run(withPair(), { type: "rotateTo", degrees: 45 });
    expect(bunker(state, "a").rot).toBe(45);
  });

  it("Nudge with arrow keys: one snap step, staying on the field", () => {
    let state = run(withPair(), { type: "nudge", dx: 0, dy: 1 });
    expect(bunker(state, "a").y).toBeCloseTo(ft(35));
    expect(bunker(state, "b").y).toBeCloseTo(-ft(35));
    state = run(
      state,
      ...Array.from({ length: 20 }, () => ({ type: "nudge", dx: 1, dy: 0 }) as const),
    );
    expect(bunker(state, "a").x).toBeCloseTo(state.layout.field.width_m / 2);
  });

  it("Delete", () => {
    const state = run(withPair(), { type: "deleteSelected" });
    expect(state.layout.bunkers).toEqual([]);
    expect(state.selectedId).toBeNull();
  });

  it("tools do nothing when nothing is selected", () => {
    const start = run(withPair(), { type: "select", id: null });
    for (const action of [
      { type: "rotateBy", degrees: 15 },
      { type: "nudge", dx: 1, dy: 0 },
      { type: "deleteSelected" },
    ] as const) {
      expect(run(start, action)).toBe(start);
    }
  });
});

describe("Changes can be undone and redone", () => {
  it("Undo a drag", () => {
    let state = withPair();
    state = run(
      state,
      { type: "dragMove", id: "a", to: { x: ft(20), y: ft(20) }, free: false },
      { type: "dragMove", id: "a", to: { x: ft(25), y: ft(40) }, free: false },
      { type: "dragEnd" },
      { type: "undo" },
    );
    expect(bunker(state, "a").x).toBeCloseTo(ft(10));
    expect(bunker(state, "b").y).toBeCloseTo(-ft(30));
  });

  it("Redo after undo", () => {
    const placed = withPair();
    const state = run(
      placed,
      { type: "rotateBy", degrees: 15 },
      { type: "undo" },
      { type: "redo" },
    );
    expect(bunker(state, "a").rot).toBe(15);
  });

  it("A new change clears redo", () => {
    const state = run(
      withPair(),
      { type: "rotateBy", degrees: 15 },
      { type: "undo" },
      { type: "nudge", dx: 0, dy: 1 },
    );
    expect(state.future).toEqual([]);
    expect(run(state, { type: "redo" })).toBe(state);
  });

  it("Undo keeps at least the last 100 changes", () => {
    let state = withPair();
    for (let i = 0; i < 120; i++) state = run(state, { type: "rotateBy", degrees: 1 });
    expect(state.past).toHaveLength(100);
    for (let i = 0; i < 100; i++) state = run(state, { type: "undo" });
    expect(bunker(state, "a").rot).toBe(20);
  });

  it("a change that changes nothing is not recorded", () => {
    const placed = withPair();
    const pastBefore = placed.past.length;
    let state = run(placed, { type: "rotateTo", degrees: 0 });
    state = run(state, { type: "dragMove", id: "a", to: { x: ft(10), y: ft(30) }, free: false });
    state = run(state, { type: "dragEnd" });
    for (let i = 0; i < 30; i++) state = run(state, { type: "nudge", dx: 1, dy: 0 });
    const atEdge = state.past.length;
    state = run(state, { type: "nudge", dx: 1, dy: 0 });
    expect(state.past.length).toBe(atEdge);
    expect(atEdge).toBeLessThan(pastBefore + 30);
  });

  it("undo waits until a drag in progress is finished", () => {
    const dragging = run(withPair(), {
      type: "dragMove",
      id: "a",
      to: { x: ft(20), y: ft(20) },
      free: false,
    });
    expect(run(dragging, { type: "undo" })).toBe(dragging);
  });

  it("undoing a placement clears a selection that no longer exists", () => {
    const state = run(withPair(), { type: "undo" });
    expect(state.layout.bunkers).toEqual([]);
    expect(state.selectedId).toBeNull();
  });
});

describe("A person can place a bunker from the library: without a mouse", () => {
  it("Add a bunker without a mouse", () => {
    const state = run(initialEditorState(emptyLayout()), {
      type: "placeNearCentre",
      ref: "std/can@1",
      ids: ["a", "b"],
    });
    expect(bunker(state, "a").x).toBeCloseTo(0);
    expect(bunker(state, "a").y).toBeCloseTo(-ft(10));
    expect(state.layout.bunkers).toHaveLength(2);
    expect(state.selectedId).toBe("a");
  });

  it("Add a bunker without a mouse: the next one goes to the nearest free point", () => {
    const state = run(
      initialEditorState(emptyLayout()),
      { type: "placeNearCentre", ref: "std/can@1", ids: ["a", "b"] },
      { type: "placeNearCentre", ref: "std/can@1", ids: ["c", "d"] },
    );
    const c = bunker(state, "c");
    expect(Math.hypot(c.x, c.y + ft(10))).toBeCloseTo(ft(5));
    expect(c.y).toBeLessThan(0);
  });
});

describe("A person can change the layout's symmetry", () => {
  it("Switching to none unlinks twins", () => {
    const state = run(withPair(), { type: "setSymmetry", symmetry: "none" });
    expect(state.layout.symmetry).toBe("none");
    expect(state.layout.bunkers.every((b) => b.mirrorOf === null)).toBe(true);
  });

  it("Switching symmetry when a bunker sits on the new axis", () => {
    const onAxis = run(initialEditorState(emptyLayout()), {
      type: "place",
      ref: "std/can@1",
      at: { x: 0, y: ft(20) },
      free: false,
      ids: ["a", "b"],
    });
    const state = run(onAxis, { type: "setSymmetry", symmetry: "mirror-x" });
    expect(bunker(state, "b")).toMatchObject({ mirrorOf: null });
    expect(bunker(state, "b").y).toBeCloseTo(-ft(20));
  });

  it("Switching between symmetric modes repositions twins, and can be undone", () => {
    let state = run(withPair(), { type: "setSymmetry", symmetry: "rotate-180" });
    expect(bunker(state, "b").x).toBeCloseTo(-ft(10));
    state = run(state, { type: "undo" });
    expect(state.layout.symmetry).toBe("mirror-y");
    expect(bunker(state, "b").x).toBeCloseTo(ft(10));
  });
});
