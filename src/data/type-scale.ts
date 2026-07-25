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
