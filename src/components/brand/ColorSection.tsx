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
          Generated in OKLCH for perceptual uniformity, anchored on five
          fixed hex values from the source guideline document. Click any
          swatch to copy its hex.
        </p>
      </div>

      <div className="scale-block">
        <h3>Cerulean — primary</h3>
        <p className="role">
          Use cerulean-600 (<code>#007BA7</code>, the exact brand anchor) for
          solid buttons and links. Use cerulean-700 for accessible body text
          on white (7.2:1 contrast).
        </p>
        <SwatchRow scale="cerulean" steps={COLOR_SCALES.cerulean} />
      </div>

      <div className="scale-block">
        <h3>Sky — secondary</h3>
        <p className="role">
          Hover states, secondary buttons, info messages. Sky-400 (<code>#5FACDF</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="sky" steps={COLOR_SCALES.sky} />
      </div>

      <div className="scale-block">
        <h3>Mint — success</h3>
        <p className="role">
          Status messages, icons, tags. Mint-400 (<code>#6BC289</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="mint" steps={COLOR_SCALES.mint} />
      </div>

      <div className="scale-block">
        <h3>Slate — neutral</h3>
        <p className="role">
          Cool-tinted neutral for text, borders, and surfaces. Slate-800 (<code>#2F4154</code>) is the exact brand anchor.
        </p>
        <SwatchRow scale="slate" steps={COLOR_SCALES.slate} />
      </div>

      <div className="scale-block">
        <h3>Semantic</h3>
        <p className="role">
          Success reuses mint and info reuses sky, per the source
          guideline's own usage table. Warning and error are brand-agnostic
          and unchanged from the prior kit.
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
          Overlay, selection, and focus treatments. Derived from the core
          scales with color-mix() and themed with light-dark(), so they
          follow both system and data-theme dark mode.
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
