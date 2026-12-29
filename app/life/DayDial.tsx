import { memo, useEffect, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, useReducedMotion } from "framer-motion";
import { IconButton } from "@/components/ui";
import { END, START, addDays, inYear, toKey } from "./model";

const VISIBLE = 7;
const SIDE = (VISIBLE - 1) / 2;
/** Holding an arrow: when it starts running, then its speed in days a second. */
const HOLD_DELAY = 350;
const HOLD_SPEED = 6;
const HOLD_MAX_SPEED = 28;
const HOLD_ACCELERATION = 9;

// A few days either side of the year, so the first and last can sit in the middle.
const DAYS: Date[] = [];
for (let d = addDays(START, -SIDE); d <= addDays(END, SIDE); d = addDays(d, 1)) DAYS.push(d);
const LAST = DAYS.length - VISIBLE;
const INDEX = new Map(DAYS.slice(SIDE, SIDE + LAST + 1).map((d, i) => [toKey(d), i]));
const clamp = (n: number) => Math.max(0, Math.min(LAST, n));

interface DayDialProps {
  date: Date;
  /** Dot colour classes for each day of the year, separated by "|". */
  dots: string;
  /** The day passing the middle while the dial is still moving. */
  onPass: (date: Date) => void;
  /** The day the dial came to rest on. */
  onChange: (date: Date) => void;
}

/**
 * The whole year in one row, with the chosen day in the middle. It's a native
 * scroller, so touch gets real momentum and snapping.
 */
export const DayDial = memo(function DayDial({ date, dots, onPass, onChange }: DayDialProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const index = INDEX.get(toKey(date)) ?? 0;
  const colors = dots.split("|");

  const dial = useRef({
    target: index,
    middle: index,
    spin: null as { stop: () => void } | null,
    settle: undefined as ReturnType<typeof setTimeout>,
    drag: null as { x: number; left: number; lastX: number; lastTime: number; speed: number } | null,
    dragged: false,
    hold: undefined as ReturnType<typeof setTimeout>,
    running: 0,
  }).current;

  const dayWidth = () => scroller.current.clientWidth / VISIBLE;

  /** Fades and shrinks days away from the middle, and notes which day is there. */
  const draw = () => {
    const width = dayWidth();
    if (!width) return; // not laid out yet
    const position = scroller.current.scrollLeft / width;
    const from = Math.max(0, Math.floor(position) - 1);
    for (let i = from; i < Math.min(DAYS.length, from + VISIBLE + 3); i++) {
      const face = scroller.current.children[i].firstElementChild as HTMLElement;
      const distance = Math.min(4, Math.abs(i - SIDE - position));
      face.style.opacity = String(1 - distance * 0.13);
      face.style.transform = `scale(${1 - distance * 0.04})`;
    }
    const middle = clamp(Math.round(position));
    if (middle !== dial.middle) {
      dial.middle = middle;
      onPass(DAYS[middle + SIDE]);
      // A light tick per day, on phones that support it.
      if (!dial.spin) navigator.vibrate?.(4);
    }
  };

  const stopSpin = () => {
    dial.spin?.stop();
    dial.spin = null;
    if (scroller.current) scroller.current.style.scrollSnapType = "";
  };

  const finish = () => {
    dial.target = dial.middle;
    onChange(DAYS[dial.middle + SIDE]);
  };
  const settleSoon = () => {
    clearTimeout(dial.settle);
    dial.settle = setTimeout(() => !dial.spin && !dial.drag && finish(), 140);
  };

  const spinTo = (to: number) => {
    stopSpin();
    dial.target = clamp(to);
    const el = scroller.current;
    const left = dial.target * dayWidth();
    if (reduceMotion) {
      el.scrollLeft = left;
      settleSoon();
      return;
    }
    // Snapping would fight the animation, so it's off until the dial stops.
    el.style.scrollSnapType = "none";
    dial.spin = animate(el.scrollLeft, left, {
      type: "spring",
      stiffness: 260,
      damping: 26,
      restDelta: 0.5,
      onUpdate: (value) => { el.scrollLeft = value; },
      onComplete: () => {
        el.scrollLeft = left;
        stopSpin();
        draw();
        finish();
      },
    });
  };

  // One press is one day. Keep holding and the days run by, faster and faster.
  const press = (direction: number) => {
    spinTo(dial.target + direction);
    clearTimeout(dial.hold);
    dial.hold = setTimeout(() => {
      stopSpin();
      const el = scroller.current;
      el.style.scrollSnapType = "none";
      dial.running = direction;
      let position = el.scrollLeft / dayWidth();
      let speed = HOLD_SPEED;
      let last = performance.now();
      let frame = 0;
      const run = (now: number) => {
        const seconds = Math.min(0.05, (now - last) / 1000);
        last = now;
        speed = Math.min(HOLD_MAX_SPEED, speed + HOLD_ACCELERATION * seconds);
        position = clamp(position + direction * speed * seconds);
        el.scrollLeft = position * dayWidth();
        frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
      dial.spin = { stop: () => cancelAnimationFrame(frame) };
    }, HOLD_DELAY);
  };
  const release = () => {
    clearTimeout(dial.hold);
    if (!dial.running) return;
    const position = scroller.current.scrollLeft / dayWidth();
    const next = dial.running > 0 ? Math.ceil(position) : Math.floor(position);
    dial.running = 0;
    spinTo(next);
  };

  const onScroll = () => {
    draw();
    settleSoon();
  };

  // Start on the chosen day, and stay on it when the screen changes size.
  useLayoutEffect(() => {
    const el = scroller.current;
    const place = () => {
      if (!el.clientWidth) return;
      stopSpin();
      el.scrollLeft = dial.target * dayWidth();
      draw();
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(dial.settle);
      clearTimeout(dial.hold);
      dial.spin?.stop();
    };
  }, []);

  // The date can also be changed from outside the dial.
  useEffect(() => {
    if (index !== dial.target && !dial.spin) spinTo(index);
  }, [index]);

  // Touch scrolls natively; a mouse needs its own dragging.
  const onPointerDown = (e: PointerEvent) => {
    if (dial.spin) {
      stopSpin();
      settleSoon();
    }
    dial.dragged = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    dial.drag = { x: e.clientX, left: scroller.current.scrollLeft, lastX: e.clientX, lastTime: e.timeStamp, speed: 0 };
  };
  const onPointerMove = (e: PointerEvent) => {
    const drag = dial.drag;
    if (!drag || (!dial.dragged && Math.abs(e.clientX - drag.x) < 5)) return;
    if (!dial.dragged) {
      dial.dragged = true;
      scroller.current.setPointerCapture(e.pointerId);
      scroller.current.style.scrollSnapType = "none";
    }
    const elapsed = Math.max(1, e.timeStamp - drag.lastTime);
    drag.speed = 0.6 * drag.speed + (0.4 * (drag.lastX - e.clientX)) / elapsed;
    drag.lastX = e.clientX;
    drag.lastTime = e.timeStamp;
    scroller.current.scrollLeft = drag.left + drag.x - e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    const drag = dial.drag;
    dial.drag = null;
    if (!drag) return;
    if (!dial.dragged) return settleSoon();
    // Holding still before letting go means stop here, not flick.
    const speed = e.timeStamp - drag.lastTime > 80 ? 0 : drag.speed;
    spinTo(Math.round((scroller.current.scrollLeft + speed * 300) / dayWidth()));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -VISIBLE, PageDown: VISIBLE }[e.key];
    if (!step) return;
    e.preventDefault();
    spinTo(dial.target + step);
  };

  const arrow = (direction: number) => ({
    className: "touch-none select-none",
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      press(direction);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    // Keyboard and screen reader presses arrive as a click with no pointer.
    onClick: (e: { detail: number }) => { if (e.detail === 0) spinTo(dial.target + direction); },
  });

  return (
    <div className="mx-auto mb-6 flex max-w-[26rem] items-center gap-1">
      <IconButton label="Previous day" disabled={index === 0} {...arrow(-1)}><ChevronLeft size={18} /></IconButton>
      <div className="relative min-w-0 flex-1">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[14.2857%] -translate-x-1/2 rounded-[8px] border border-black/40 dark:border-white/40" />
        <div
          ref={scroller}
          role="group"
          aria-label="Days. Use the left and right arrow keys to change the day."
          tabIndex={0}
          onScroll={onScroll}
          onWheel={() => dial.spin && stopSpin()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="no-scrollbar flex cursor-grab snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-[8px] outline-none select-none focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing dark:focus-visible:ring-[#8fe0b6]"
        >
          {DAYS.map((day, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              disabled={!inYear(day)}
              aria-current={i - SIDE === index ? "date" : undefined}
              aria-label={day.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              onClick={() => !dial.dragged && spinTo(i - SIDE)}
              className={`w-[14.2857%] shrink-0 cursor-[inherit] snap-center ${inYear(day) ? "" : "text-gray-300 dark:text-zinc-700"}`}
            >
              <span className="flex flex-col items-center gap-1 py-2 text-xs">
                <span className={inYear(day) ? "text-gray-500 dark:text-zinc-400" : ""}>{day.toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
                <span className="text-sm font-medium tabular-nums">{day.getDate()}</span>
                <span className={`mt-0.5 size-1.5 rounded-full ${colors[i - SIDE] ?? ""}`} />
              </span>
            </button>
          ))}
        </div>
      </div>
      <IconButton label="Next day" disabled={index === LAST} {...arrow(1)}><ChevronRight size={18} /></IconButton>
    </div>
  );
});
