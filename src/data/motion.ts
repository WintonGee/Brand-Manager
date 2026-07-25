export interface DurationToken {
  name: string;
  token: string;
  value: string;
}

export const DURATIONS: DurationToken[] = [
  { name: "fast", token: "--duration-fast", value: "120ms" },
  { name: "base", token: "--duration-base", value: "200ms" },
  { name: "slow", token: "--duration-slow", value: "320ms" },
];

export interface EasingToken {
  name: string;
  token: string;
  value: string;
}

export const EASINGS: EasingToken[] = [
  { name: "standard", token: "--ease-standard", value: "cubic-bezier(0.2, 0, 0, 1)" },
  { name: "out", token: "--ease-out", value: "cubic-bezier(0.16, 1, 0.3, 1)" },
  { name: "in-out", token: "--ease-in-out", value: "cubic-bezier(0.65, 0, 0.35, 1)" },
];
