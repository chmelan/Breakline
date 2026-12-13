"use client";

import { emptyLayout } from "@breakline/schema";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { BunkerList } from "./bunker-list";
import { FieldCanvas } from "./field-canvas";
import { feet } from "./format";
import { actionForKey, keyBelongsToControl } from "./keyboard";
import { BUNKER_DRAG_TYPE, Palette } from "./palette";
import { SelectedPanel } from "./selected-panel";
import {
  canRedo,
  canUndo,
  type EditorAction,
  editorReducer,
  initialEditorState,
  resolveDrag,
  viewLayout,
} from "./state";
import { Toolbar } from "./toolbar";
import { fitViewport, screenToField } from "./viewport";

const PADDING = 16;
const MIN_WIDTH = 320;

/** Tracks the Alt key, which turns snapping off while it is held. */
const useAltKey = () => {
  const alt = useRef(false);
  useEffect(() => {
    const set = (e: KeyboardEvent) => {
      alt.current = e.altKey;
    };
    const clear = () => {
      alt.current = false;
    };
    window.addEventListener("keydown", set);
    window.addEventListener("keyup", set);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", set);
      window.removeEventListener("keyup", set);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return useCallback(() => alt.current, []);
};

/** Width of an element, kept up to date as the window resizes. */
const useWidth = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
};

export default function Editor() {
  const [state, dispatch] = useReducer(editorReducer, emptyLayout(), initialEditorState);
  const isFree = useAltKey();
  const [containerRef, containerWidth] = useWidth<HTMLDivElement>();
  const layout = viewLayout(state);
  const selected = layout.bunkers.find((b) => b.id === state.selectedId);
  const newIds = () => [crypto.randomUUID(), crypto.randomUUID()] as const;

  const hasSelection = useRef(false);
  useEffect(() => {
    hasSelection.current = selected !== undefined;
  }, [selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const action: EditorAction | null = actionForKey(e);
      if (!action || keyBelongsToControl(e.target, action)) return;
      // Without a selection, leave arrows, Backspace and the rest to the browser (e.g. scrolling).
      const needsSelection = action.type !== "undo" && action.type !== "redo";
      if (needsSelection && !hasSelection.current) return;
      e.preventDefault();
      dispatch(action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { field } = layout;
  const viewport = fitViewport(field, Math.max(MIN_WIDTH, containerWidth), PADDING);

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const ref = e.dataTransfer.getData(BUNKER_DRAG_TYPE);
    if (!ref) return;
    e.preventDefault();
    const box = e.currentTarget.getBoundingClientRect();
    const at = screenToField({ x: e.clientX - box.left, y: e.clientY - box.top }, viewport);
    dispatch({ type: "place", ref, at, free: e.altKey, ids: newIds() });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[10rem_1fr_16rem]">
      <Palette onAdd={(ref) => dispatch({ type: "placeNearCentre", ref, ids: newIds() })} />
      <div ref={containerRef} className="min-w-0 space-y-2 overflow-x-auto">
        <Toolbar
          symmetry={layout.symmetry}
          canUndo={canUndo(state)}
          canRedo={canRedo(state)}
          onUndo={() => dispatch({ type: "undo" })}
          onRedo={() => dispatch({ type: "redo" })}
          onSymmetry={(symmetry) => dispatch({ type: "setSymmetry", symmetry })}
        />
        {containerWidth > 0 && (
          <div
            data-testid="field"
            role="img"
            aria-label={`${feet(field.length_m)} by ${feet(field.width_m)} ft field, ${feet(field.grid_m)} ft grid`}
            data-px-per-m={viewport.scale}
            data-padding={viewport.padding}
            data-width-m={field.width_m}
            data-length-m={field.length_m}
            data-selected-id={state.selectedId ?? ""}
            className="inline-block rounded-lg bg-slate-800 shadow"
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes(BUNKER_DRAG_TYPE)) e.preventDefault();
            }}
            onDrop={onDrop}
          >
            <FieldCanvas
              layout={layout}
              viewport={viewport}
              selectedId={state.selectedId}
              isFree={isFree}
              onSelect={(id) => dispatch({ type: "select", id })}
              resolveDrag={(id, to, free) => resolveDrag(state, id, to, free)}
              onDragMove={(id, to, free) => dispatch({ type: "dragMove", id, to, free })}
              onDragEnd={() => dispatch({ type: "dragEnd" })}
            />
          </div>
        )}
        <p className="mt-2 text-xs text-slate-500">
          Drag bunkers onto the field. Positions snap to {feet(field.grid_m / 2)} ft; hold Alt to
          place freely.
        </p>
      </div>
      <div className="space-y-4">
        {selected && (
          <SelectedPanel
            bunker={selected}
            onRotateBy={(degrees) => dispatch({ type: "rotateBy", degrees })}
            onRotateTo={(degrees) => dispatch({ type: "rotateTo", degrees })}
            onNudge={(dx, dy) => dispatch({ type: "nudge", dx, dy })}
            onDelete={() => dispatch({ type: "deleteSelected" })}
          />
        )}
        <BunkerList
          layout={layout}
          selectedId={state.selectedId}
          onSelect={(id) => dispatch({ type: "select", id })}
        />
      </div>
    </div>
  );
}
