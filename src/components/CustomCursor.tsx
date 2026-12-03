import { useEffect, useRef, useState } from 'react';

type CursorListener = (label: string | null) => void;
let currentCursorLabel: string | null = null;
const listeners = new Set<CursorListener>();

export function setFloatingCursorLabel(label: string | null) {
  if (currentCursorLabel === label) return;
  currentCursorLabel = label;
  listeners.forEach((fn) => fn(label));
}

export function CustomCursor() {
  const [label, setLabel] = useState<string | null>(currentCursorLabel);
  const [enabled, setEnabled] = useState(false);
  const elRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -300, y: -300, visible: false });

  useEffect(() => {
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);

    const listener: CursorListener = (nextLabel) => setLabel(nextLabel);
    listeners.add(listener);

    const applyPos = () => {
      const node = elRef.current;
      if (!node) return;
      if (!posRef.current.visible) {
        node.style.opacity = '0';
      } else {
        node.style.opacity = '1';
        node.style.transform = `translate3d(${posRef.current.x + 16}px, ${posRef.current.y + 16}px, 0)`;
      }
    };

    const onMove = (e: PointerEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      posRef.current.visible = true;
      applyPos();
    };
    const onLeave = () => {
      posRef.current.visible = false;
      applyPos();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled || !label) {
    return null;
  }

  return (
    <div
      ref={elRef}
      className="custom-case-cursor will-change-transform"
      style={{
        opacity: posRef.current.visible ? 1 : 0,
        transform: `translate3d(${posRef.current.x + 16}px, ${posRef.current.y + 16}px, 0)`,
      }}
      aria-hidden="true"
    >
      {label}
    </div>
  );
}
