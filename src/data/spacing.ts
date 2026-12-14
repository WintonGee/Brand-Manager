export interface SpaceRow {
  token: number;
  px: number;
}

export const SPACE_SCALE: SpaceRow[] = [
  { token: 1, px: 4 },
  { token: 2, px: 8 },
  { token: 3, px: 12 },
  { token: 4, px: 16 },
  { token: 5, px: 20 },
  { token: 6, px: 24 },
  { token: 8, px: 32 },
  { token: 10, px: 40 },
  { token: 12, px: 48 },
  { token: 16, px: 64 },
  { token: 20, px: 80 },
  { token: 24, px: 96 },
];

export interface RadiusSample {
  key: string;
  label: string;
  radius: string;
}

export const RADIUS_SAMPLES: RadiusSample[] = [
  { key: "sm", label: "sm · 6px", radius: "6px" },
  { key: "md", label: "md · 8px", radius: "8px" },
  { key: "lg", label: "lg · 12px", radius: "12px" },
  { key: "xl", label: "xl · 20px", radius: "20px" },
  { key: "full", label: "full", radius: "9999px" },
];
