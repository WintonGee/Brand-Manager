import { SPACE_SCALE, RADIUS_SAMPLES } from "@/data/spacing";
import "./SpacingSection.css";

export function SpacingSection() {
  return (
    <section id="spacing" className="section container">
      <div className="section-head">
        <h2>Spacing &amp; radius</h2>
        <p>4px base grid. Default corner radius is 10px — soft, not sharp, not a pill.</p>
      </div>

      <div className="space-list">
        {SPACE_SCALE.map((row) => (
          <div key={row.token} className="space-row">
            <span className="name">--space-{row.token}</span>
            <span className="bar" style={{ width: `${row.px}px` }} />
            <span className="val">{row.px}px</span>
          </div>
        ))}
      </div>

      <div className="radius-row">
        {RADIUS_SAMPLES.map((sample) => (
          <div key={sample.key} className="radius-sample">
            <div className="box" style={{ borderRadius: sample.radius }} />
            <div className="label">{sample.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
