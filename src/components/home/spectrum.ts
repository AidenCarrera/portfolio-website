/*
 * Draws the hero's dot-matrix spectrum analyzer: a wall of dim dots, each
 * column lit from the bottom like a level meter with a slowly falling peak,
 * standing on a fully lit base (the tail) that runs on below the hero.
 */

const CELL_X = 20;
const CELL_Y = 14;
const DOT_SIZE = 2.5;
const MAX_DPR = 2;
const TAIL_ROWS = 8;
export const TAIL_HEIGHT = TAIL_ROWS * CELL_Y;

const GRID_COLOR = "rgba(148, 163, 184, 0.18)";
const BAR_COLOR = "#00ffcc";
const PEAK_COLOR = "#c6fff2";
const BAR_ALPHA = 0.9;
const PEAK_ROWS_PER_SECOND = 3;

const NOISE_FLOOR = 0.05;
const POINTER_LIFT_WIDTH = 0.05;
const POINTER_GLOW_WIDTH = 0.085;
const POINTER_GLOW = 0.65;

/** Humps in the simulated signal. Positions and widths are fractions of the
 *  wall's width, heights of its height, and rates are radians per second. */
// prettier-ignore
const HUMPS = [
  { center: 0.05, width: 0.075, height: 0.66, drift: 0.02, driftRate: 0.21, pulseRate: 1.7, phase: 0 },
  { center: 0.21, width: 0.06, height: 0.5, drift: 0.05, driftRate: 0.17, pulseRate: 1.1, phase: 1.4 },
  { center: 0.42, width: 0.085, height: 0.42, drift: 0.06, driftRate: 0.13, pulseRate: 0.8, phase: 2.6 },
  { center: 0.64, width: 0.07, height: 0.33, drift: 0.05, driftRate: 0.23, pulseRate: 1.4, phase: 0.7 },
  { center: 0.84, width: 0.09, height: 0.26, drift: 0.04, driftRate: 0.19, pulseRate: 2.1, phase: 3.3 },
];

/** Bell curve: 1 at a distance of zero, falling off over `width`. */
function falloff(distance: number, width: number): number {
  return Math.exp(-(distance * distance) / (2 * width * width));
}

/** Level of the signal at a position across the wall, both from 0 to 1. */
function signalAt(position: number, seconds: number): number {
  let level = NOISE_FLOOR;
  for (const hump of HUMPS) {
    const center =
      hump.center +
      hump.drift * Math.sin(seconds * hump.driftRate + hump.phase);
    const pulse = 0.62 + 0.38 * Math.sin(seconds * hump.pulseRate + hump.phase);
    level += hump.height * pulse * falloff(position - center, hump.width);
  }
  return level;
}

interface Spectrum {
  /** Fits the drawing to the canvas's current size and redraws it. */
  resize(): void;
  draw(seconds: number, elapsed: number): void;
  /** Lifts and brightens the columns around a position, or none for null. */
  pointAt(position: number | null): void;
}

export function createSpectrum(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
): Spectrum {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const pointer = { position: 0.5, strength: 0, target: 0 };
  let width = 0;
  let height = 0;
  let wallHeight = 0;
  let columns = 0;
  let rows = 0;
  let peaks = new Float32Array(0);
  // The unlit wall and the tail never change, so they are drawn once here and
  // copied in on every frame.
  const backdrop = document.createElement("canvas");

  /** Rows count up from the foot of the wall; the tail's are negative. */
  const drawDot = (
    target: CanvasRenderingContext2D,
    column: number,
    row: number,
  ) => {
    target.fillRect(
      column * CELL_X,
      wallHeight - (row + 1) * CELL_Y,
      DOT_SIZE,
      DOT_SIZE,
    );
  };

  const drawBackdrop = () => {
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const target = backdrop.getContext("2d");
    if (!target) {
      return;
    }

    target.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let column = 0; column < columns; column++) {
      target.globalAlpha = 1;
      target.fillStyle = GRID_COLOR;
      for (let row = 0; row < rows; row++) {
        drawDot(target, column, row);
      }
      target.globalAlpha = BAR_ALPHA;
      target.fillStyle = BAR_COLOR;
      for (let row = -TAIL_ROWS; row < 0; row++) {
        drawDot(target, column, row);
      }
    }
  };

  const draw = (seconds: number, elapsed: number) => {
    context.clearRect(0, 0, width, height);
    context.drawImage(backdrop, 0, 0, width, height);
    pointer.strength += (pointer.target - pointer.strength) * 0.08;

    context.fillStyle = BAR_COLOR;
    for (let column = 0; column < columns; column++) {
      const position = columns > 1 ? column / (columns - 1) : 0;
      const distance = position - pointer.position;
      const level =
        signalAt(position, seconds) +
        0.5 * pointer.strength * falloff(distance, POINTER_LIFT_WIDTH);
      const glow =
        POINTER_GLOW * pointer.strength * falloff(distance, POINTER_GLOW_WIDTH);
      const lit = Math.round(Math.min(level, 0.95) * rows);

      for (let row = 0; row < lit; row++) {
        const fade = 0.55 * (row / Math.max(lit - 1, 1));
        context.globalAlpha = Math.min(1, (BAR_ALPHA - fade) * (1 + glow));
        drawDot(context, column, row);
      }
      peaks[column] = Math.max(
        peaks[column] - PEAK_ROWS_PER_SECOND * elapsed,
        lit,
      );
    }

    context.globalAlpha = 0.8;
    context.fillStyle = PEAK_COLOR;
    peaks.forEach((peak, column) => {
      const row = Math.floor(peak);
      if (row > 0 && row < rows) {
        drawDot(context, column, row);
      }
    });
    context.globalAlpha = 1;
  };

  return {
    draw,
    resize() {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      wallHeight = Math.max(0, height - TAIL_HEIGHT);
      columns = Math.ceil(width / CELL_X) + 1;
      rows = Math.ceil(wallHeight / CELL_Y) + 1;
      peaks = new Float32Array(columns);
      drawBackdrop();
      draw(0, 0);
    },
    pointAt(position) {
      pointer.target = position === null ? 0 : 1;
      pointer.position = position ?? pointer.position;
    },
  };
}
