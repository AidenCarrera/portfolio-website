import { useRef, type Dispatch, type SetStateAction } from "react";

// Vertical travel needed to sweep the knob across its full range.
const DRAG_RANGE_PX = 480;
const WHEEL_STEP = 0.02;
// Applied while Shift is held, for fine adjustment.
const FINE_FACTOR = 0.2;
const TICK_COUNT = 11;
// The knob turns from -135 to 135 degrees.
const SWEEP_DEGREES = 270;

const toDegrees = (fraction: number) => (fraction - 0.5) * SWEEP_DEGREES;

interface VolumeKnobProps {
  /** From 0 to 1. */
  volume: number;
  setVolume: Dispatch<SetStateAction<number>>;
}

/** Dragged vertically or scrolled, over a hidden slider for the keyboard. */
export default function VolumeKnob({ volume, setVolume }: VolumeKnobProps) {
  const lastY = useRef(0);

  const turn = (amount: number, isFine: boolean) => {
    const step = isFine ? amount * FINE_FACTOR : amount;
    setVolume((current) => Math.min(1, Math.max(0, current + step)));
  };

  const startDrag = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    lastY.current = event.clientY;
  };

  const drag = (event: React.PointerEvent) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }
    // Measured from the last move rather than the start of the drag, so Shift
    // can be pressed or released midway without the knob jumping.
    turn((lastY.current - event.clientY) / DRAG_RANGE_PX, event.shiftKey);
    lastY.current = event.clientY;
  };

  const scroll = (event: React.WheelEvent) => {
    // Holding Shift makes browsers report the scroll on deltaX instead.
    const delta = event.deltaY || event.deltaX;
    turn(-Math.sign(delta) * WHEEL_STEP, event.shiftKey);
  };

  return (
    <div
      onPointerDown={startDrag}
      onPointerMove={drag}
      onWheel={scroll}
      className="group relative flex size-14 cursor-ns-resize touch-none items-center justify-center rounded-full select-none focus-within:ring-2 focus-within:ring-brand"
    >
      {Array.from({ length: TICK_COUNT }, (_, index) => {
        const position = index / (TICK_COUNT - 1);

        return (
          <div
            key={index}
            aria-hidden="true"
            className={`absolute h-1.5 w-0.5 origin-bottom rounded-full ${
              position <= volume
                ? "bg-brand shadow-[0_0_6px_var(--color-brand)]"
                : "bg-slate-600"
            }`}
            style={{
              transform: `rotate(${toDegrees(position)}deg) translateY(-22px)`,
            }}
          />
        );
      })}
      <div
        aria-hidden="true"
        className="pointer-events-none relative size-10 rounded-full border border-black/60 bg-[conic-gradient(from_0deg,#cfd6df,#8a95a5,#e3e8ee,#7d8898,#cfd6df,#8a95a5,#e3e8ee,#7d8898,#cfd6df)] shadow-[0_6px_14px_rgb(0_0_0/0.6),inset_0_1px_0_rgb(255_255_255/0.6)] transition-[filter] duration-75 group-hover:brightness-110"
        style={{ transform: `rotate(${toDegrees(volume)}deg)` }}
      >
        <div className="absolute top-1 left-1/2 h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-ink-900" />
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(event) => setVolume(Number(event.target.value))}
        aria-label="Volume"
        aria-valuetext={`${Math.round(volume * 100)}%`}
        className="pointer-events-none absolute inset-0 z-10 size-full opacity-0 focus:outline-none"
      />
    </div>
  );
}
