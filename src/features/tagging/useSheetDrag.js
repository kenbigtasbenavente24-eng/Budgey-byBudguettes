// src/features/tagging/useSheetDrag.js
import { useRef, useState } from "react";

// How much of the sheet stays on screen when it is dragged all the way down:
// the drag handle plus the "TAG THIS PHOTO" row.
const COLLAPSED_PEEK = 66;

// Lets the handle drag, tap or key-toggle the tag sheet out of the way.
// Returns: the sheet's position and the handlers for the handle.
export function useSheetDrag() {
  // Drag handle: pull the sheet down to see more of the photo
  const sheetRef = useRef(null);
  const dragRef = useRef(null);
  const [offset, setOffset] = useState(0); // px the sheet is pushed down
  const [dragging, setDragging] = useState(false);
  const collapsed = offset > 0;

  // Returns: how far down the sheet can go, in pixels.
  const maxOffset = () =>
    Math.max(0, (sheetRef.current?.offsetHeight ?? 0) - COLLAPSED_PEEK);

  // Side effects: remembers where the drag began.
  const onDragStart = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startY: e.clientY,
      startOffset: offset,
      max: maxOffset(),
      offset,
      moved: false,
    };
    setDragging(true);
  };

  // Side effects: moves the sheet with your finger.
  const onDragMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    if (Math.abs(dy) > 4) d.moved = true;
    d.offset = Math.min(d.max, Math.max(0, d.startOffset + dy));
    setOffset(d.offset);
  };

  // Side effects: snaps the sheet up or down.
  const onDragEnd = () => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    setDragging(false);
    if (d.moved) {
      // snap to whichever end is closer
      setOffset(d.offset > d.max / 2 ? d.max : 0);
    } else {
      // a plain tap on the handle toggles it
      setOffset(d.startOffset > 0 ? 0 : d.max);
    }
  };

  // Keyboard: Enter / Space on the handle toggles it too (it is a button)
  // Keyboard version of tapping the handle.
  const onHandleKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOffset((o) => (o > 0 ? 0 : maxOffset()));
    }
  };

  const handleProps = {
    onPointerDown: onDragStart,
    onPointerMove: onDragMove,
    onPointerUp: onDragEnd,
    onPointerCancel: onDragEnd,
    onKeyDown: onHandleKey,
  };

  return { sheetRef, offset, dragging, collapsed, handleProps };
}
