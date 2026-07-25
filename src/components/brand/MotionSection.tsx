import type { CSSProperties } from "react";
import { DURATIONS, EASINGS } from "@/data/motion";
import "./MotionSection.css";

export function MotionSection() {
  return (
    <section id="motion" className="section container">
      <div className="section-head">
        <h2>Motion</h2>
        <p>
          Three durations and three easings, consumed by every primitive.
          Hover a demo to feel its token pair. Under prefers-reduced-motion
          all transitions collapse to near-instant via the global reset.
        </p>
      </div>

      <div className="motion-group">
        <h3>Durations</h3>
        <div className="motion-grid">
          {DURATIONS.map((d) => (
            <div
              key={d.name}
              className="motion-demo"
              style={
                {
                  "--dur": `var(${d.token})`,
                  "--ease": "var(--ease-standard)",
                } as CSSProperties
              }
            >
              <div className="motion-track">
                <span className="motion-pill" />
              </div>
              <p className="motion-label">
                {d.token} · {d.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="motion-group">
        <h3>Easings</h3>
        <div className="motion-grid">
          {EASINGS.map((e) => (
            <div
              key={e.name}
              className="motion-demo"
              style={
                {
                  "--dur": "var(--duration-base)",
                  "--ease": `var(${e.token})`,
                } as CSSProperties
              }
            >
              <div className="motion-track">
                <span className="motion-pill" />
              </div>
              <p className="motion-label">
                {e.token} · {e.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
