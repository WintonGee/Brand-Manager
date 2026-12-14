// Builds the shadcn registry from registry/blocks/* into public/r/*.json.
//
// Source of truth:
//   registry/blocks/<name>/meta.json  — item metadata
//   registry/blocks/<name>/*.tsx      — component source, inlined into the item
//
// Everything under public/r/ and the root registry.json are GENERATED. Never
// hand-edit them. The brand-tokens item derives its cssVars from brand.json so
// no colour value is ever typed twice — the failure mode this script exists to
// prevent.
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveHex } from "./theme-aliases.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const blocksDir = join(root, "registry/blocks");
const outDir = join(root, "public/r");

const brand = JSON.parse(readFileSync(join(root, "public/brand.json"), "utf8"));
const major = brand.version.split(".")[0];
const BASE = "https://brand.wintongee.com";
const TOKENS_URL = `${BASE}/r/brand-tokens.json`;

/** brand.json themeAliases for one scheme, resolved to the cssVars the item ships. */
function schemeVars(aliases) {
  const hex = (key) => resolveHex(brand, aliases[key]);
  return {
    "brand-bg": hex("bg"),
    "brand-surface": hex("surface"),
    "brand-text": hex("text"),
    "brand-text-muted": hex("textMuted"),
    "brand-border": hex("border"),
    "brand-primary": hex("primary"),
    "brand-primary-hover": hex("primaryHover"),
    "brand-primary-text": hex("primaryText"),
    "brand-accent": hex("accent"),
    "brand-band": hex("band"),
    "brand-band-text": hex("bandText"),
  };
}

/**
 * cssVars for the theme item, derived from brand.json's own themeAliases so the
 * light/dark mapping cannot drift from the published spec.
 */
function brandCssVars() {
  const { fonts } = brand.typography;
  return {
    theme: {
      "font-sans": fonts.primary.family,
      "font-display": fonts.primary.family,
      "font-accent": fonts.accent.family,
      "font-label": fonts.label.family,
      "font-mono": fonts.mono.family,
      radius: brand.radius[brand.radius.default],
      "target-min": brand.a11y.targetMin,
      "target-min-comfortable": brand.a11y.targetMinComfortable,
    },
    light: schemeVars(brand.color.themeAliases.light),
    dark: schemeVars(brand.color.themeAliases.dark),
  };
}

function readBlocks() {
  if (!safeStat(blocksDir)) return [];
  return readdirSync(blocksDir)
    .filter((name) => safeStat(join(blocksDir, name))?.isDirectory())
    .sort()
    .map((name) => {
      const dir = join(blocksDir, name);
      const meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"));
      return { name, dir, meta };
    });
}

function safeStat(path) {
  try {
    return statSync(path);
  } catch {
    return null;
  }
}

/** Build one registry item from a block directory. */
function buildItem({ name, dir, meta }) {
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: meta.type,
    title: meta.title,
    description: meta.description,
    dependencies: meta.dependencies ?? [],
  };

  if (meta.type === "registry:block") {
    // Every block needs the tokens it styles against. Injected rather than
    // repeated in each meta.json so it cannot be forgotten.
    const extra = (meta.registryDependencies ?? []).filter((u) => u !== TOKENS_URL);
    item.registryDependencies = [TOKENS_URL, ...extra];
  } else if (meta.registryDependencies?.length) {
    item.registryDependencies = meta.registryDependencies;
  }

  if (meta.generateCssVarsFromBrand) {
    item.cssVars = brandCssVars();
  } else if (meta.cssVars) {
    item.cssVars = meta.cssVars;
  }

  if (meta.files?.length) {
    item.files = meta.files.map((f) => {
      const content = readFileSync(join(dir, f.path), "utf8");
      if (/#[0-9a-fA-F]{6}\b/.test(content)) {
        throw new Error(
          `${name}/${f.path} contains a hex literal. Blocks must use brand tokens, never colour values.`,
        );
      }
      if (content.includes(`${BASE}/global.css`)) {
        throw new Error(
          `${name}/${f.path} links the unpinned global.css. Blocks are copied into consumer repos and must pin /v${major}/.`,
        );
      }
      return { path: f.target, type: "registry:component", target: f.target, content };
    });
  }

  if (meta.docs) item.docs = meta.docs;
  return item;
}

const blocks = readBlocks();
if (blocks.length === 0) throw new Error("no blocks found under registry/blocks/");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const manifest = [];
for (const block of blocks) {
  const item = buildItem(block);
  writeFileSync(join(outDir, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`);
  manifest.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    files: (item.files ?? []).map((f) => ({ path: f.path, type: f.type, target: f.target })),
  });
}

// Root manifest, for the shadcn CLI and for humans reading the repo.
writeFileSync(
  join(root, "registry.json"),
  `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "wintongee",
      homepage: BASE,
      items: manifest,
    },
    null,
    2,
  )}\n`,
);

// Served index, so a consumer can discover what exists without guessing names.
writeFileSync(
  join(outDir, "index.json"),
  `${JSON.stringify(
    {
      registry: "wintongee",
      homepage: BASE,
      install: "npx shadcn add https://brand.wintongee.com/r/<name>.json",
      items: manifest.map(({ name, type, title, description }) => ({
        name,
        type,
        title,
        description,
        url: `${BASE}/r/${name}.json`,
      })),
    },
    null,
    2,
  )}\n`,
);

console.log(
  `wrote ${blocks.length} registry items to public/r/ (${manifest.map((m) => m.name).join(", ")})`,
);
