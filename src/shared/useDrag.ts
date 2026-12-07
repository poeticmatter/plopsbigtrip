import { useRef, type PointerEvent } from 'react';
import type { Point } from './motion';

/** Converts a pointer position to the 1600 x 1000 scene canvas, whatever the screen size. */
export function scenePointFromPointer(event: PointerEvent<SVGElement>): Point {
  const element = event.currentTarget;
  const svg = element instanceof SVGSVGElement ? element : element.ownerSVGElement;
  const matrix = svg?.getScreenCTM();
  if (svg === null || svg === undefined || matrix === null || matrix === undefined) {
    throw new Error('Drag target must be drawn inside the scene SVG.');
  }
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

export interface DragCallbacks {
  onDragStart?: (point: Point) => void;
  onDragMove: (point: Point) => void;
  onDragEnd?: (point: Point) => void;
}

export interface DragProps {
  onPointerDown: (event: PointerEvent<SVGElement>) => void;
  onPointerMove: (event: PointerEvent<SVGElement>) => void;
  onPointerUp: (event: PointerEvent<SVGElement>) => void;
  onPointerCancel: (event: PointerEvent<SVGElement>) => void;
}

/**
 * Pointer handlers for dragging inside the scene. Spread the result on an SVG element.
 * The element captures the pointer, so a drag keeps going even when the finger slips off it.
 */
export function useDrag(callbacks: DragCallbacks): DragProps {
  const isDragging = useRef(false);

  const end = (event: PointerEvent<SVGElement>) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    callbacks.onDragEnd?.(scenePointFromPointer(event));
  };

  return {
    onPointerDown: (event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      isDragging.current = true;
      callbacks.onDragStart?.(scenePointFromPointer(event));
    },
    onPointerMove: (event) => {
      if (isDragging.current) callbacks.onDragMove(scenePointFromPointer(event));
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}

export function distanceBetween(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}
