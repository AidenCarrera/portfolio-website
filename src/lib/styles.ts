// Class strings and motion settings shared by several components. Focus rings
// are not here: the `:focus-visible` rule in globals.css draws them everywhere.

/** Page-width column every section aligns to. */
export const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

const BUTTON =
  "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[0.9375rem] font-semibold transition-[background-color,border-color,box-shadow,color,transform] duration-300 ease-out-expo active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

export const BUTTON_PRIMARY = `${BUTTON} bg-brand text-ink-950 shadow-[0_0_0_1px_rgb(0_255_204/0.35),0_12px_40px_-12px_rgb(0_255_204/0.4)] hover:bg-[#6affdf] hover:shadow-[0_0_0_1px_rgb(0_255_204/0.6),0_16px_48px_-10px_rgb(0_255_204/0.5)]`;

export const BUTTON_SECONDARY = `${BUTTON} border border-line-strong bg-white/3 text-white backdrop-blur-sm hover:border-brand/50 hover:bg-brand/7`;

/** Round icon control, e.g. a repository or live-site link on a card. */
export const ICON_BUTTON =
  "relative inline-flex size-9 items-center justify-center rounded-full border border-line bg-ink-900/60 text-slate-400 backdrop-blur-sm transition-colors duration-200 hover:border-brand/50 hover:text-brand";

const CHIP_SHAPE = "inline-flex items-center rounded-md border px-2 py-1";

/** Neutral technology or topic pill. */
export const CHIP = `${CHIP_SHAPE} gap-1.5 border-line bg-white/2.5 text-xs font-medium text-slate-300`;

/** `CHIP` picked out in the brand, for highlighted items in a list. */
export const CHIP_ACCENT = `${CHIP_SHAPE} gap-1.5 border-brand/25 bg-brand/8 text-xs font-medium text-brand-pale`;

const CHIP_LABEL = `${CHIP_SHAPE} font-mono text-[0.625rem] font-medium tracking-[0.14em] uppercase`;

export const CHIP_FEATURED = `${CHIP_LABEL} border-brand/25 bg-brand/8 text-brand`;
export const CHIP_COLLAB = `${CHIP_LABEL} border-sky-400/25 bg-sky-400/8 text-sky-300`;
export const CHIP_STATUS = `${CHIP_LABEL} gap-2 border-line text-slate-300`;

/** `--ease-out-expo` from globals.css, in the form Motion takes. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
