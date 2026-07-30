export interface ColorStep {
  step: string;
  hex: string;
}

export const COLOR_SCALES: Record<string, ColorStep[]> = {
  cerulean: [
    { step: "50", hex: "#F0FAFF" },
    { step: "100", hex: "#DCF2FE" },
    { step: "200", hex: "#BCE2F8" },
    { step: "300", hex: "#94CDEC" },
    { step: "400", hex: "#67B3DA" },
    { step: "500", hex: "#3C98C4" },
    { step: "600", hex: "#007BA7" },
    { step: "700", hex: "#005E81" },
    { step: "800", hex: "#00425C" },
    { step: "900", hex: "#002A3C" },
    { step: "950", hex: "#00121D" },
  ],
  sky: [
    { step: "50", hex: "#F1F9FF" },
    { step: "100", hex: "#DEF1FF" },
    { step: "200", hex: "#BAE2FE" },
    { step: "300", hex: "#92CCF4" },
    { step: "400", hex: "#5FACDF" },
    { step: "500", hex: "#3896D0" },
    { step: "600", hex: "#0079B2" },
    { step: "700", hex: "#005C89" },
    { step: "800", hex: "#004162" },
    { step: "900", hex: "#002940" },
    { step: "950", hex: "#001220" },
  ],
  mint: [
    { step: "50", hex: "#EFFCF3" },
    { step: "100", hex: "#DDF5E3" },
    { step: "200", hex: "#BCE9C9" },
    { step: "300", hex: "#95D6A9" },
    { step: "400", hex: "#6BC289" },
    { step: "500", hex: "#3BA566" },
    { step: "600", hex: "#008849" },
    { step: "700", hex: "#006837" },
    { step: "800", hex: "#004925" },
    { step: "900", hex: "#002F15" },
    { step: "950", hex: "#001507" },
  ],
  slate: [
    { step: "50", hex: "#F3F9FF" },
    { step: "100", hex: "#E3EFFD" },
    { step: "200", hex: "#CCDEF1" },
    { step: "300", hex: "#B2C7DD" },
    { step: "400", hex: "#93ABC5" },
    { step: "500", hex: "#7890AA" },
    { step: "600", hex: "#5A7490" },
    { step: "700", hex: "#43586F" },
    { step: "800", hex: "#2F4154" },
    { step: "900", hex: "#1A2734" },
    { step: "950", hex: "#08111A" },
  ],
};

export interface SemanticAlert {
  key: "success" | "warning" | "error" | "info";
  label: string;
  message: string;
  hex: string;
  bgHex: string;
}

export const SEMANTIC_ALERTS: SemanticAlert[] = [
  { key: "success", label: "Success", message: "Entry saved.", hex: "#008849", bgHex: "#DDF5E3" },
  {
    key: "warning",
    label: "Warning",
    message: "Check the date before saving.",
    hex: "#A15700",
    bgHex: "#F5EDE4",
  },
  {
    key: "error",
    label: "Error",
    message: "The entry could not be saved.",
    hex: "#C74D38",
    bgHex: "#F9EBE8",
  },
  {
    key: "info",
    label: "Info",
    message: "Exports run nightly at 2am.",
    hex: "#0079B2",
    bgHex: "#DEF1FF",
  },
];

export interface FunctionalColor {
  token: string;
  name: string;
  value: string;
  ring?: boolean;
}

export const FUNCTIONAL_COLORS: FunctionalColor[] = [
  { token: "--color-scrim", name: "Scrim", value: "slate-950 at 40%, black at 60% in dark" },
  { token: "--color-selection-bg", name: "Selection", value: "cerulean-500 at 30%, 40% in dark" },
  {
    token: "--focus-ring-color",
    name: "Focus ring",
    value: "2px solid primary, 2px offset",
    ring: true,
  },
];
