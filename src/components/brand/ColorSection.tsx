import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { COLOR_SCALES, SEMANTIC_ALERTS, FUNCTIONAL_COLORS, type ColorStep } from "@/data/colors";
import "./ColorSection.css";

function Swatch({ scale, step, hex }: { scale: string; step: string; hex: string }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button
      className={`swatch${copied ? " is-copied" : ""}`}
      type="button"
      onClick={() => copy(hex)}
      aria-label={`Copy ${scale}-${step}, ${hex}`}
    >
      <span className="block" style={{ background: hex }} />
      <span className="meta">
        <span className="step">{step}</span>
        <span className="hex">{hex}</span>
      </span>
      <span className="copied-tag">Copied</span>
    </button>
  );
}

function SwatchRow({ scale, steps }: { scale: string; steps: ColorStep[] }) {
  return (
    <div className="swatch-row">
      {steps.map(({ step, hex }) => (
        <Swatch key={step} scale={scale} step={step} hex={hex} />
      ))}
    </div>
  );
}

export function ColorSection() {
  return (
    <section id="colors" className="section container">
      <div className="section-head">
        <h2>Color</h2>
        <p>
          Generated in OKLCH for perceptual uniformity: four 11-step ramps, each pinned to its brand
          anchors and interpolated between them. Click any swatch to copy its hex.
        </p>
      </div>

      <div className="scale-block">
        <h3>Pine, primary</h3>
        <p className="role">
          Pine-700 (<code>#0B5C40</code>) is the solid fill for primary buttons, with white text at
          8.0:1, and the link color. Pine-900 (<code>#183A2F</code>) is the deep band behind hero
          and footer surfaces.
        </p>
        <SwatchRow scale="pine" steps={COLOR_SCALES.pine} />
      </div>

      <div className="scale-block">
        <h3>Leaf, secondary and success</h3>
        <p className="role">
          Leaf-600 (<code>#12805A</code>) is the anchor and the success fill. Accent text uses
          leaf-700 in light, since leaf-600 is only 4.4:1 on oat. Leaf-400 is the dark-mode primary.
        </p>
        <SwatchRow scale="leaf" steps={COLOR_SCALES.leaf} />
      </div>

      <div className="scale-block">
        <h3>Brass, highlight</h3>
        <p className="role">
          Brass-400 (<code>#C2A05C</code>) is a warm highlight for rules, icons, and accents on the
          band. Decorative only: never body text, never the only carrier of meaning.
        </p>
        <SwatchRow scale="brass" steps={COLOR_SCALES.brass} />
      </div>

      <div className="scale-block">
        <h3>Oat, neutral</h3>
        <p className="role">
          Warm off-white at the light end, green-cast near-black at the dark end. Oat-100 (
          <code>#F3F1EC</code>) is the page background; oat-950 (<code>#0E1512</code>) is text in
          light and the page in dark.
        </p>
        <SwatchRow scale="oat" steps={COLOR_SCALES.oat} />
      </div>

      <div className="scale-block">
        <h3>Semantic</h3>
        <p className="role">
          Success reuses leaf. Warning, error, and info are brand-agnostic and unchanged from v3;
          info stays blue so it never reads as success in an all-green palette.
        </p>
        <div className="semantic-row">
          {SEMANTIC_ALERTS.map((alert) => (
            <div key={alert.key} className={`alert alert-${alert.key}`}>
              <strong>{alert.label}</strong>
              {alert.message} <code>{alert.hex}</code> on <code>{alert.bgHex}</code>
            </div>
          ))}
        </div>
      </div>

      <div className="scale-block">
        <h3>Functional</h3>
        <p className="role">
          Overlay, selection, and focus treatments. Derived from the core scales with color-mix()
          and themed with light-dark(), so they follow both system and data-theme dark mode.
        </p>
        <div className="functional-row">
          {FUNCTIONAL_COLORS.map((color) => (
            <div key={color.token} className="functional-swatch">
              <span
                className={`block${color.ring ? " ring-demo" : ""}`}
                style={color.ring ? undefined : { background: `var(${color.token})` }}
              />
              <span className="meta">
                <span className="step">{color.name}</span>
                <span className="token">{color.token}</span>
                <span className="hex">{color.value}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
