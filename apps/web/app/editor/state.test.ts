import { emptyLayout, feetToMetres as ft } from "@breakline/schema";
import { describe, expect, it } from "vitest";
import {
  type EditorState,
  editorReducer,
  initialEditorState,
  resolveDrag,
  viewLayout,
} from "./state";

/** The bunker at `i`, failing the test if it is missing. */
const at = (state: EditorState, i: number) => {
  const b = state.layout.bunkers[i];
  if (!b) throw new Error(`no bunker at ${i}`);
  return b;
};

const placeDorito = (state: EditorState, x = ft(10), y = ft(30)) =>
  editorReducer(state, {
    type: "place",
    ref: "std/dorito@1",
    at: { x, y },
    free: false,
    ids: ["id1", "id2"],
  });

describe("A person can place a bunker from the library", () => {
  it("Drop a bunker on the field: snapped, rotation 0, selected", () => {
    const state = placeDorito(initialEditorState(emptyLayout()), ft(12), ft(28));
    const placed = state.layout.bunkers[0];
    expect(placed).toMatchObject({ ref: "std/dorito@1", rot: 0 });
    expect(placed?.x).toBeCloseTo(ft(10));
    expect(placed?.y).toBeCloseTo(ft(30));
    expect(state.selectedId).toBe(placed?.id);
  });

  it("Drop outside the field", () => {
    const before = initialEditorState(emptyLayout());
    expect(placeDorito(before, 0, 1000)).toBe(before);
  });

  it("Drop outside the field: just past the edge, where snapping would pull it back on", () => {
    const before = initialEditorState(emptyLayout());
    expect(placeDorito(before, 0, ft(76))).toBe(before);
  });
});

describe("Twins follow the layout's symmetry", () => {
  it("Placing adds a twin across the 50", () => {
    const state = placeDorito(initialEditorState(emptyLayout()));
    expect(state.layout.bunkers).toHaveLength(2);
    expect(at(state, 1)).toMatchObject({ mirrorOf: "id1", rot: 180 });
    expect(at(state, 1).x).toBeCloseTo(ft(10));
    expect(at(state, 1).y).toBeCloseTo(-ft(30));
  });

  it("Moving a twin moves its partner: dragging the twin moves the source", () => {
    let state = placeDorito(initialEditorState(emptyLayout()));
    state = editorReducer(state, {
      type: "dragMove",
      id: "id2",
      to: { x: ft(20), y: -ft(40) },
      free: false,
    });
    state = editorReducer(state, { type: "dragEnd" });
    expect(at(state, 0).x).toBeCloseTo(ft(20));
    expect(at(state, 0).y).toBeCloseTo(ft(40));
  });

  it("resolveDrag shows where a drag would land: snapped and kept off the 50", () => {
    const state = placeDorito(initialEditorState(emptyLayout()));
    const p = resolveDrag(state, "id1", { x: ft(11), y: ft(1) }, false);
    expect(p.x).toBeCloseTo(ft(10));
    expect(p.y).toBeCloseTo(ft(5));
  });

  it("Moving a twin moves its partner, live while dragging and once on drop", () => {
    let state = placeDorito(initialEditorState(emptyLayout()));
    const a = at(state, 0);
    const b = at(state, 1);
    state = editorReducer(state, {
      type: "dragMove",
      id: a.id,
      to: { x: ft(21), y: ft(19) },
      free: false,
    });
    expect(state.layout.bunkers).toEqual([a, b]); // nothing committed mid-drag
    const live = viewLayout(state).bunkers.find((x) => x.id === b.id);
    expect(live?.x).toBeCloseTo(ft(20));
    expect(live?.y).toBeCloseTo(-ft(20));
    state = editorReducer(state, { type: "dragEnd" });
    expect(state.draft).toBeNull();
    expect(state.layout.bunkers.find((x) => x.id === b.id)?.y).toBeCloseTo(-ft(20));
  });

  it("Free placement while dragging with the override key", () => {
    let state = placeDorito(initialEditorState(emptyLayout()));
    const id = at(state, 0).id;
    state = editorReducer(state, { type: "dragMove", id, to: { x: 1.234, y: 5.678 }, free: true });
    expect(viewLayout(state).bunkers[0]).toMatchObject({ x: 1.234, y: 5.678 });
  });
});

describe("Placed bunkers are listed as text", () => {
  it("Choosing in the list selects on the field", () => {
    let state = placeDorito(initialEditorState(emptyLayout()));
    const twin = at(state, 1).id;
    state = editorReducer(state, { type: "select", id: twin });
    expect(state.selectedId).toBe(twin);
    state = editorReducer(state, { type: "select", id: null });
    expect(state.selectedId).toBeNull();
  });
});
