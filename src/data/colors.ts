export interface ColorStep {
  step: string;
  hex: string;
}

export const COLOR_SCALES: Record<string, ColorStep[]> = {
  pine: [
    { step: "50", hex: "#EFFAF4" },
    { step: "100", hex: "#E0F2E8" },
    { step: "200", hex: "#C9E4D6" },
    { step: "300", hex: "#ABCEBC" },
    { step: "400", hex: "#86B09B" },
    { step: "500", hex: "#5F927A" },
    { step: "600", hex: "#3A765C" },
    { step: "700", hex: "#0B5C40" },
    { step: "800", hex: "#134A38" },
    { step: "900", hex: "#183A2F" },
    { step: "950", hex: "#0F2018" },
  ],
  leaf: [
    { step: "50", hex: "#ECF8F2" },
    { step: "100", hex: "#D6ECE1" },
    { step: "200", hex: "#BCE0CE" },
    { step: "300", hex: "#9BCBB4" },
    { step: "400", hex: "#74B295" },
    { step: "500", hex: "#4A9876" },
    { step: "600", hex: "#12805A" },
    { step: "700", hex: "#006646" },
    { step: "800", hex: "#004B32" },
    { step: "900", hex: "#003221" },
    { step: "950", hex: "#001C10" },
  ],
  brass: [
    { step: "50", hex: "#FFF6E5" },
    { step: "100", hex: "#FAEACD" },
    { step: "200", hex: "#EED8AF" },
    { step: "300", hex: "#DABE88" },
    { step: "400", hex: "#C2A05C" },
    { step: "500", hex: "#A28447" },
    { step: "600", hex: "#856B34" },
    { step: "700", hex: "#6B5424" },
    { step: "800", hex: "#503C12" },
    { step: "900", hex: "#372703" },
    { step: "950", hex: "#1F1400" },
  ],
  oat: [
    { step: "50", hex: "#FCFAF5" },
    { step: "100", hex: "#F3F1EC" },
    { step: "200", hex: "#EAE6DF" },
    { step: "300", hex: "#CFCCC5" },
    { step: "400", hex: "#AFAFA7" },
    { step: "500", hex: "#8F9088" },
    { step: "600", hex: "#71746D" },
    { step: "700", hex: "#565B54" },
    { step: "800", hex: "#3B413B" },
    { step: "900", hex: "#242A26" },
    { step: "950", hex: "#0E1512" },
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
  { key: "success", label: "Success", message: "Entry saved.", hex: "#12805A", bgHex: "#D6ECE1" },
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
  { token: "--color-band", name: "Band", value: "pine-900 #183A2F in both themes" },
  { token: "--color-scrim", name: "Scrim", value: "oat-950 at 40%, black at 60% in dark" },
  { token: "--color-selection-bg", name: "Selection", value: "leaf-500 at 30%, 40% in dark" },
  {
    token: "--focus-ring-color",
    name: "Focus ring",
    value: "2px solid primary, 2px offset",
    ring: true,
  },
];
