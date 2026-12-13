"use client";

import { type BunkerInstance, findBunker, type Layout } from "@breakline/schema";
import type Konva from "konva";
import type { ReactNode } from "react";
import { Circle, Group, Layer, Line, Rect, Stage, Text } from "react-konva";
import {
  fieldToScreen,
  footprintToScreen,
  gridLines,
  screenToField,
  stageSize,
  type Viewport,
} from "./viewport";

const PLACEHOLDER_RADIUS_M = 0.5;

interface FieldCanvasProps {
  layout: Layout;
  viewport: Viewport;
  selectedId: string | null;
  isFree: () => boolean;
  onSelect: (id: string | null) => void;
  onDragMove: (id: string, to: { x: number; y: number }, free: boolean) => void;
  onDragEnd: () => void;
  resolveDrag: (
    id: string,
    to: { x: number; y: number },
    free: boolean,
  ) => { x: number; y: number };
}

/** The field and every placed bunker, drawn to scale on a Konva canvas. */
export function FieldCanvas({
  layout,
  viewport,
  selectedId,
  isFree,
  onSelect,
  onDragMove,
  onDragEnd,
  resolveDrag,
}: FieldCanvasProps) {
  const { width, height } = stageSize(viewport);
  const { field } = layout;
  const topLeft = fieldToScreen({ x: -field.width_m / 2, y: -field.length_m / 2 }, viewport);
  const grid = gridLines(field);
  const fiftyX = fieldToScreen({ x: 0, y: 0 }, viewport).x;
  const fieldW = field.length_m * viewport.scale;
  const fieldH = field.width_m * viewport.scale;

  const deselectOnEmpty = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage() || e.target.name() === "turf") onSelect(null);
  };

  return (
    <Stage
      width={width}
      height={height}
      onMouseDown={deselectOnEmpty}
      onTouchStart={deselectOnEmpty}
    >
      <Layer listening={false}>
        <Rect name="turf" {...topLeft} width={fieldW} height={fieldH} fill="#2f6b3a" />
        {grid.along.map((y) => {
          const x = fieldToScreen({ x: 0, y }, viewport).x;
          return (
            <Line key={`a${y}`} points={[x, topLeft.y, x, topLeft.y + fieldH]} stroke="#ffffff33" />
          );
        })}
        {grid.across.map((x) => {
          const y = fieldToScreen({ x, y: 0 }, viewport).y;
          return (
            <Line key={`c${x}`} points={[topLeft.x, y, topLeft.x + fieldW, y]} stroke="#ffffff33" />
          );
        })}
        <Line
          points={[fiftyX, topLeft.y, fiftyX, topLeft.y + fieldH]}
          stroke="#ffffffcc"
          strokeWidth={2}
        />
        <Rect x={topLeft.x - 6} y={topLeft.y} width={6} height={fieldH} fill="#2563eb" />
        <Rect x={topLeft.x + fieldW} y={topLeft.y} width={6} height={fieldH} fill="#dc2626" />
        <Text x={topLeft.x + 4} y={topLeft.y + 4} text="Home end" fill="#ffffffcc" fontSize={12} />
        <Text
          x={topLeft.x + fieldW - 64}
          y={topLeft.y + 4}
          width={60}
          align="right"
          text="Far end"
          fill="#ffffffcc"
          fontSize={12}
        />
        <Text x={fiftyX + 4} y={topLeft.y + 4} text="50" fill="#ffffffcc" fontSize={12} />
      </Layer>
      <Layer>
        {layout.bunkers.map((b) => (
          <BunkerShape
            key={b.id}
            bunker={b}
            viewport={viewport}
            selected={b.id === selectedId}
            resolveDrag={(to) => resolveDrag(b.id, to, isFree())}
            onSelect={() => onSelect(b.id)}
            onDragMove={(to) => onDragMove(b.id, to, isFree())}
            onDragEnd={onDragEnd}
          />
        ))}
      </Layer>
    </Stage>
  );
}

interface BunkerShapeProps {
  bunker: BunkerInstance;
  viewport: Viewport;
  selected: boolean;
  resolveDrag: (to: { x: number; y: number }) => { x: number; y: number };
  onSelect: () => void;
  onDragMove: (to: { x: number; y: number }) => void;
  onDragEnd: () => void;
}

/**
 * One bunker: a draggable group placed at the bunker's centre, with its outline drawn relative to
 * that centre. `resolveDrag` applies the layout rules (snap, stay on the field, keep off the axis)
 * so the shape never shows anywhere the reducer would not put it.
 */
function BunkerShape({
  bunker,
  viewport,
  selected,
  resolveDrag,
  onSelect,
  onDragMove,
  onDragEnd,
}: BunkerShapeProps) {
  const def = findBunker(bunker.ref);
  const centre = fieldToScreen(bunker, viewport);
  const style = {
    fill: selected ? "#facc15" : "#f97316",
    stroke: selected ? "#ffffff" : "#7c2d12",
    strokeWidth: selected ? 2 : 1,
  };

  let shape: ReactNode;
  if (!def) {
    shape = (
      <>
        <Circle radius={PLACEHOLDER_RADIUS_M * viewport.scale} {...style} dash={[4, 3]} />
        <Text x={-4} y={-6} text="?" fontSize={12} fill="#000" />
        <Text
          y={PLACEHOLDER_RADIUS_M * viewport.scale + 2}
          text={bunker.ref}
          fontSize={10}
          fill="#fff"
        />
      </>
    );
  } else {
    const s = footprintToScreen(def.footprint, bunker, viewport);
    shape =
      s.kind === "circle" ? (
        <Circle radius={s.radius} {...style} />
      ) : (
        <Line
          points={s.points.map((v, i) => v - (i % 2 === 0 ? centre.x : centre.y))}
          closed
          {...style}
        />
      );
  }

  return (
    <Group
      x={centre.x}
      y={centre.y}
      draggable
      dragBoundFunc={(pos) => fieldToScreen(resolveDrag(screenToField(pos, viewport)), viewport)}
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDragMove={(e) => onDragMove(screenToField(e.target.position(), viewport))}
      onDragEnd={onDragEnd}
    >
      {shape}
    </Group>
  );
}
