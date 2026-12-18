import React, { useRef } from 'react';

interface LongPressHandlers {
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerCancel: () => void;
}

/**
 * Clean, scroll-safe long-press helper for iPad / mobile / desktop.
 * Cancels automatically if the finger moves more than 10px (scrolling).
 */
export function useLongPress(onLongPress: () => void, delayMs = 480): LongPressHandlers {
  const timerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startPosRef.current = null;
  };

  return {
    onPointerDown: (e: React.PointerEvent) => {
      // Only primary touch/mouse button, ignore clicks on nested buttons/inputs
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea')) return;

      startPosRef.current = { x: e.clientX, y: e.clientY };
      timerRef.current = window.setTimeout(() => {
        onLongPress();
        timerRef.current = null;
      }, delayMs);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!startPosRef.current) return;
      const dx = Math.abs(e.clientX - startPosRef.current.x);
      const dy = Math.abs(e.clientY - startPosRef.current.y);
      if (dx > 10 || dy > 10) {
        clear();
      }
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
  };
}
