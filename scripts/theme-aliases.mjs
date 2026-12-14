// Shared by the token and registry generators: resolves brand.json themeAliases
// values ("oat-700" or a literal "#FFFFFF") so neither script hardcodes ramp steps.

/** brand.color keys that hold an 11-step ramp. */
export const RAMP_KEYS = ["primary", "secondary", "neutral", "highlight"];

/** @returns {{ ramp: string, step: string } | { hex: string }} */
export function parseAlias(brand, value) {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return { hex: value };
  const m = /^([a-z]+)-(\d+)$/.exec(value);
  const known = RAMP_KEYS.map((key) => brand.color[key].name);
  if (!m || !known.includes(m[1])) throw new Error(`unresolvable theme alias: ${value}`);
  return { ramp: m[1], step: m[2] };
}

/** Lowercase hex for a theme alias value. */
export function resolveHex(brand, value) {
  const parsed = parseAlias(brand, value);
  if ("hex" in parsed) return parsed.hex.toLowerCase();
  const key = RAMP_KEYS.find((k) => brand.color[k].name === parsed.ramp);
  const hex = brand.color[key].scale[parsed.step];
  if (!hex) throw new Error(`no step ${parsed.step} in ${parsed.ramp}`);
  return hex.toLowerCase();
}
