// Derives a DTCG-conformant token file from brand.json.
// Spec: Design Tokens Format Module 2025.10.
//   - $value + $type required ($type may be inherited from a group)
//   - color  -> { colorSpace, components: [r,g,b] in 0..1, alpha, hex }
//   - dimension -> { value: number, unit: "px" | "rem" }
//   - duration  -> { value: number, unit: "ms" | "s" }
//   - cubicBezier -> [x1, y1, x2, y2]
//   - aliases use {group.token}; names may not contain $ { } .
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAlias, RAMP_KEYS } from "./theme-aliases.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = JSON.parse(readFileSync(resolve(root, "public/brand.json"), "utf8"));

function hexToDtcgColor(hex) {
  const h = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`unsupported hex: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
  return { colorSpace: "srgb", components: [r, g, b], alpha: 1, hex: `#${h.toLowerCase()}` };
}

function remOrPxToDimension(str) {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(String(str).trim());
  if (!m) throw new Error(`unsupported dimension: ${str}`);
  return { value: Number.parseFloat(m[1]), unit: m[2] };
}

function msToDuration(str) {
  const m = /^([\d.]+)(ms|s)$/.exec(String(str).trim());
  if (!m) throw new Error(`unsupported duration: ${str}`);
  return { value: Number.parseFloat(m[1]), unit: m[2] };
}

function bezierToArray(str) {
  const m = /cubic-bezier\(([^)]+)\)/.exec(str);
  if (!m) throw new Error(`unsupported easing: ${str}`);
  const nums = m[1].split(",").map((n) => Number.parseFloat(n.trim()));
  if (nums.length !== 4 || nums.some(Number.isNaN)) throw new Error(`bad bezier: ${str}`);
  return nums;
}

const tokens = {};

// --- Primitive color ramps: pine, leaf, oat, brass ---
for (const key of RAMP_KEYS) {
  const group = brand.color[key];
  tokens[group.name] = { $type: "color" };
  for (const [step, hex] of Object.entries(group.scale)) {
    tokens[group.name][step] = { $value: hexToDtcgColor(hex) };
  }
}

// --- Semantic colors, aliased to primitives (light theme, from brand.json) ---
/** "oat-700" -> "{oat.700}"; a literal hex stays a color value. */
function aliasToken(value) {
  const parsed = parseAlias(brand, value);
  return "hex" in parsed ? hexToDtcgColor(parsed.hex) : `{${parsed.ramp}.${parsed.step}}`;
}
const light = brand.color.themeAliases.light;
tokens.color = {
  $type: "color",
  bg: { $value: aliasToken(light.bg) },
  surface: { $value: aliasToken(light.surface) },
  primary: { $value: aliasToken(light.primary), $description: brand.color.primary.role },
  "primary-hover": { $value: aliasToken(light.primaryHover) },
  "primary-text": { $value: aliasToken(light.primaryText) },
  accent: { $value: aliasToken(light.accent) },
  "accent-hover": { $value: aliasToken(light.accentHover) },
  text: { $value: aliasToken(light.text) },
  "text-muted": { $value: aliasToken(light.textMuted) },
  border: { $value: aliasToken(light.border) },
  "border-strong": { $value: aliasToken(light.borderStrong) },
  band: { $value: aliasToken(light.band), $description: brand.color.band.role },
  "band-text": { $value: aliasToken(light.bandText) },
  success: { $value: aliasToken(`${brand.color.secondary.name}-600`) },
  info: { $value: hexToDtcgColor(brand.color.semantic.info["600"]) },
};

// --- Spacing ---
tokens.space = { $type: "dimension" };
for (const [step, value] of Object.entries(brand.spacing.scale)) {
  tokens.space[step] = { $value: remOrPxToDimension(value) };
}

// --- Radius (skip `default`, an alias-by-name, `full`, a sentinel, and `note`) ---
tokens.radius = { $type: "dimension" };
for (const [name, value] of Object.entries(brand.radius)) {
  if (name === "default" || name === "full" || name === "note") continue;
  tokens.radius[name] = { $value: remOrPxToDimension(value) };
}
tokens.radius.full = { $value: { value: 9999, unit: "px" } };

// --- Type scale ---
tokens.fontSize = { $type: "dimension" };
for (const [name, value] of Object.entries(brand.typography.scale)) {
  tokens.fontSize[name] = { $value: remOrPxToDimension(value) };
}

// --- Font families ---
tokens.font = { $type: "fontFamily" };
for (const [role, def] of Object.entries(brand.typography.fonts)) {
  tokens.font[role] = { $value: def.family, $description: def.role };
}

// --- Font weights ---
tokens.fontWeight = { $type: "fontWeight" };
for (const [name, value] of Object.entries(brand.typography.weight)) {
  tokens.fontWeight[name] = { $value: value };
}

// --- Line heights (unitless numbers) ---
tokens.lineHeight = { $type: "number" };
for (const [name, value] of Object.entries(brand.typography.lineHeight)) {
  tokens.lineHeight[name] = { $value: value };
}

// --- Motion ---
tokens.duration = { $type: "duration" };
for (const [name, value] of Object.entries(brand.motion.duration)) {
  tokens.duration[name] = { $value: msToDuration(value) };
}
tokens.ease = { $type: "cubicBezier" };
for (const [name, value] of Object.entries(brand.motion.easing)) {
  // brand.json uses inOut; DTCG names may not contain "." but hyphens are fine.
  tokens.ease[name === "inOut" ? "in-out" : name] = { $value: bezierToArray(value) };
}

// --- WCAG 2.2 hit areas ---
tokens.target = {
  $type: "dimension",
  min: {
    $value: remOrPxToDimension(brand.a11y.targetMin),
    $description: "WCAG 2.2 SC 2.5.8 floor for dense UI.",
  },
  "min-comfortable": {
    $value: remOrPxToDimension(brand.a11y.targetMinComfortable),
    $description: "Default hit area for standalone controls.",
  },
};

writeFileSync(resolve(root, "public/tokens.json"), `${JSON.stringify(tokens, null, 2)}\n`);
console.log(`wrote public/tokens.json (${Object.keys(tokens).length} groups)`);
