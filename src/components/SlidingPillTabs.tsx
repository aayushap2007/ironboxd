import React, { useEffect, useRef, useState } from 'react';

export interface SlidingPillTabItem {
  id: string;
  label: React.ReactNode;
  ariaLabel?: string;
  dot?: boolean;
  dimmed?: boolean;
}

interface SlidingPillTabsProps {
  items: SlidingPillTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  /** If true, dragging smoothly switches items live as the pill crosses each tab */
  liveSwitch?: boolean;
  /** Container layout class (e.g. width, margin, display visibility) */
  className?: string;
  /** Extra classes for each tab button */
  itemClassName?: string;
}

const THUMB_SPRING =
  'transform 380ms cubic-bezier(0.32, 0.72, 0, 1), box-shadow 260ms ease, filter 200ms ease';

export const SlidingPillTabs: React.FC<SlidingPillTabsProps> = ({
  items,
  activeId,
  onChange,
  ariaLabel,
  liveSwitch = false,
  className = '',
  itemClassName = 'py-2 text-[11px] font-semibold',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const count = Math.max(1, items.length);
  const activeIndex = Math.max(
    0,
    items.findIndex((i) => i.id === activeId)
  );

  // Float position in tab index units [0..count-1] during interactive dragging
  const [dragPos, setDragPos] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    hasDragged: boolean;
    lastCommittedIdx: number;
    trackWidth: number;
    trackLeft: number;
  }>({
    pointerId: null,
    startX: 0,
    hasDragged: false,
    lastCommittedIdx: activeIndex,
    trackWidth: 1,
    trackLeft: 0,
  });

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Horizontal wheel / trackpad swipe over the pill bar (isolated from outer deck wheel!)
  const wheelLockRef = useRef(0);
  const wheelAccumRef = useRef(0);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const primaryDelta =
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(primaryDelta) < 1) return;

      e.preventDefault();
      e.stopPropagation();

      const now = Date.now();
      if (now - wheelLockRef.current < 220) return;

      wheelAccumRef.current += primaryDelta;
      if (Math.abs(wheelAccumRef.current) >= 22) {
        const dir = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        wheelLockRef.current = now;
        const nextIdx = Math.max(
          0,
          Math.min(itemsRef.current.length - 1, activeIndexRef.current + dir)
        );
        if (nextIdx !== activeIndexRef.current) {
          onChangeRef.current(itemsRef.current[nextIdx].id);
        }
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const calcPosFromClientX = (clientX: number, rectLeft: number, rectWidth: number) => {
    const pad = 4; // matches p-1 (4px)
    const innerWidth = Math.max(1, rectWidth - pad * 2);
    const segW = innerWidth / count;
    const raw = (clientX - rectLeft - pad - segW / 2) / segW;
    // Soft rubber-band resistance past ends
    if (raw < 0) return raw * 0.14;
    if (raw > count - 1) return count - 1 + (raw - (count - 1)) * 0.14;
    return raw;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      hasDragged: false,
      lastCommittedIdx: activeIndex,
      trackWidth: rect.width,
      trackLeft: rect.left,
    };

    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event lacks active pointer
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (st.pointerId !== e.pointerId) return;

    if (!st.hasDragged && Math.abs(e.clientX - st.startX) > 4) {
      st.hasDragged = true;
      setIsDragging(true);
    }

    if (st.hasDragged) {
      const pos = calcPosFromClientX(e.clientX, st.trackLeft, st.trackWidth);
      setDragPos(pos);

      if (liveSwitch) {
        const snapped = Math.max(0, Math.min(count - 1, Math.round(pos)));
        if (snapped !== st.lastCommittedIdx) {
          st.lastCommittedIdx = snapped;
          onChange(items[snapped].id);
        }
      }
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    const st = dragStateRef.current;
    if (st.pointerId !== e.pointerId) return;

    const el = trackRef.current;
    try {
      if (el && el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (commit) {
      if (st.hasDragged) {
        const pos = calcPosFromClientX(e.clientX, st.trackLeft, st.trackWidth);
        const snapped = Math.max(0, Math.min(count - 1, Math.round(pos)));
        if (snapped !== activeIndex || !liveSwitch) {
          onChange(items[snapped].id);
        }
      } else {
        // Direct tap / click on segment
        const pos = calcPosFromClientX(e.clientX, st.trackLeft, st.trackWidth);
        const tapped = Math.max(0, Math.min(count - 1, Math.round(pos)));
        onChange(items[tapped].id);
      }
    }

    dragStateRef.current.pointerId = null;
    dragStateRef.current.hasDragged = false;
    setDragPos(null);
    setIsDragging(false);
  };

  const visualPos = dragPos !== null ? dragPos : activeIndex;

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, true)}
      onPointerCancel={(e) => finishPointer(e, false)}
      className={`relative grid select-none touch-none rounded-full p-1 cursor-grab active:cursor-grabbing ${className}`}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {/* Single Persistent Liquid-Glass Sliding Active Pill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full btn-3d-orange"
        style={{
          width: `calc((100% - 8px) / ${count})`,
          transform: `translate3d(${visualPos * 100}%, 0, 0) ${
            isDragging ? 'scale(1.045, 1.09)' : 'scale(1, 1)'
          }`,
          transition: isDragging ? 'box-shadow 180ms ease, filter 180ms ease' : THUMB_SPRING,
          boxShadow: isDragging
            ? 'inset 0 1px 0 rgba(255,244,232,0.75), 0 12px 30px -6px rgba(255,108,18,0.78), 0 0 0 1px rgba(255,214,178,0.55)'
            : undefined,
          filter: isDragging ? 'brightness(1.08)' : undefined,
          willChange: 'transform',
        }}
      />

      {items.map((item, idx) => {
        const isVisuallyActive = Math.abs(idx - visualPos) < 0.45;
        const isSelected = idx === activeIndex;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={item.ariaLabel}
            onClick={(e) => {
              // Click handled cleanly by pointerUp; allow keyboard Enter/Space activation
              if (e.detail === 0) onChange(item.id);
            }}
            className={`relative z-10 flex items-center justify-center rounded-full whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${itemClassName} ${
              isVisuallyActive
                ? 'text-white'
                : item.dimmed
                ? 'text-dim hover:text-muted'
                : 'text-muted hover:text-white'
            }`}
          >
            {item.label}
            {item.dot && !isVisuallyActive && (
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-emerald-400" />
            )}
          </button>
        );
      })}
    </div>
  );
};
