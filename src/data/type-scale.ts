export interface TypeScaleRow {
  name: string;
  px: string;
  sample: string;
}

export const TYPE_SCALE: TypeScaleRow[] = [
  { name: "5xl", px: "4rem / 64px", sample: "Aa" },
  { name: "4xl", px: "3rem / 48px", sample: "Aa" },
  { name: "3xl", px: "2.5rem / 40px", sample: "Aa" },
  { name: "2xl", px: "2rem / 32px", sample: "Aa Bb" },
  { name: "xl", px: "1.5rem / 24px", sample: "Aa Bb Cc" },
  { name: "lg", px: "1.25rem / 20px", sample: "Aa Bb Cc Dd" },
  { name: "base", px: "1rem / 16px", sample: "Aa Bb Cc Dd Ee" },
  { name: "sm", px: "0.875rem / 14px", sample: "Aa Bb Cc Dd Ee" },
  { name: "xs", px: "0.8125rem / 13px", sample: "Aa Bb Cc Dd Ee" },
];

export interface TrackingRow {
  name: string;
  token: string;
  value: string;
  sample: string;
  uppercase: boolean;
}

export const TRACKING_SCALE: TrackingRow[] = [
  {
    name: "tight",
    token: "--tracking-tight",
    value: "-0.02em",
    sample: "Precise tools for daily life",
    uppercase: false,
  },
  {
    name: "snug",
    token: "--tracking-snug",
    value: "-0.01em",
    sample: "Precise tools for daily life",
    uppercase: false,
  },
  {
    name: "normal",
    token: "--tracking-normal",
    value: "0",
    sample: "Precise tools for daily life",
    uppercase: false,
  },
  {
    name: "wide",
    token: "--tracking-wide",
    value: "0.02em",
    sample: "Precise tools for daily life",
    uppercase: false,
  },
  {
    name: "caps",
    token: "--tracking-caps",
    value: "0.08em",
    sample: "Caption in caps",
    uppercase: true,
  },
];

export interface FluidSizeRow {
  name: string;
  token: string;
  clampValue: string;
  sample: string;
}

export const FLUID_SIZES: FluidSizeRow[] = [
  {
    name: "fluid-5xl",
    token: "--text-fluid-5xl",
    clampValue: "clamp(2.5rem, 1.75rem + 3.75vw, 4rem)",
    sample: "Aa",
  },
  {
    name: "fluid-4xl",
    token: "--text-fluid-4xl",
    clampValue: "clamp(2rem, 1.5rem + 2.5vw, 3rem)",
    sample: "Aa",
  },
  {
    name: "fluid-3xl",
    token: "--text-fluid-3xl",
    clampValue: "clamp(1.75rem, 1.35rem + 2vw, 2.5rem)",
    sample: "Aa Bb",
  },
  {
    name: "fluid-2xl",
    token: "--text-fluid-2xl",
    clampValue: "clamp(1.5rem, 1.25rem + 1.25vw, 2rem)",
    sample: "Aa Bb Cc",
  },
];
