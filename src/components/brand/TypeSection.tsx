import { Card } from "@/components/ui/card";
import { TYPE_SCALE, TRACKING_SCALE, FLUID_SIZES } from "@/data/type-scale";
import "./TypeSection.css";

export function TypeSection() {
  return (
    <section id="type" className="section container">
      <div className="section-head">
        <h2>Typography</h2>
        <p>
          Figtree carries display and body: logo, headings, paragraphs, buttons. Lora is the accent
          serif for pull quotes and taglines. Barlow Condensed sets uppercase labels and eyebrows.
          JetBrains Mono handles anything code- or number-shaped. Body text tracks at -0.01em.
        </p>
      </div>

      <div id="type-scale">
        {TYPE_SCALE.map((row) => (
          <div key={row.name} className="type-row">
            <span className="sample" style={{ fontSize: `var(--text-${row.name})` }}>
              {row.sample}
            </span>
            <span className="label">
              --text-{row.name} · {row.px}
            </span>
          </div>
        ))}
      </div>

      <div className="type-block">
        <h3>Fluid display sizes</h3>
        <p className="role">
          Viewport-interpolated clamp() sizes for hero and section headings. Body sizes above stay
          static.
        </p>
        {FLUID_SIZES.map((row) => (
          <div key={row.name} className="type-row">
            <span className="sample" style={{ fontSize: `var(${row.token})` }}>
              {row.sample}
            </span>
            <span className="label label-fluid">
              {row.token} · {row.clampValue}
            </span>
          </div>
        ))}
      </div>

      <div className="type-block">
        <h3>Tracking</h3>
        <p className="role">
          Letter-spacing scale. Caps pairs with uppercase text for labels and eyebrows.
        </p>
        {TRACKING_SCALE.map((row) => (
          <div key={row.name} className="type-row">
            <span
              className="sample sample-body"
              style={{
                letterSpacing: `var(${row.token})`,
                textTransform: row.uppercase ? "uppercase" : "none",
              }}
            >
              {row.sample}
            </span>
            <span className="label">
              {row.token} · {row.value}
            </span>
          </div>
        ))}
      </div>

      <div className="font-cards">
        <Card>
          <p className="name">Display and body · Figtree</p>
          <p className="sample-sans" style={{ fontFamily: "var(--font-display)" }}>
            Aa Bb Cc 123
          </p>
          <p className="weights">300 light to 900 black, variable</p>
        </Card>
        <Card>
          <p className="name">Accent serif · Lora</p>
          <p className="sample-accent">Precise tools for daily life.</p>
          <p className="weights">400 to 700, roman and italic. Pull quotes and taglines only.</p>
        </Card>
        <Card>
          <p className="name">Labels · Barlow Condensed</p>
          <p className="sample-label">Section label</p>
          <p className="weights">500 · 600 · 700, uppercase with --tracking-caps</p>
        </Card>
        <Card>
          <p className="name">Mono · JetBrains Mono</p>
          <p className="sample-mono">Aa Bb Cc 123 #0B5C40</p>
          <p className="weights">400 regular · 500 medium · 600 semibold</p>
        </Card>
      </div>
    </section>
  );
}
