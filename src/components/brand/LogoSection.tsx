import { Card } from "@/components/ui/card";
import { DoDont } from "./DoDont";
import "./LogoSection.css";

const COLORWAYS = [
  { src: "/logo-mark-pine.png", name: "Pine", note: "Primary, on light", tile: "light" },
  { src: "/logo-mark-oat.png", name: "Oat", note: "On the pine band and dark", tile: "band" },
  { src: "/logo-mark-leaf.png", name: "Leaf", note: "Accent, on light", tile: "light" },
  { src: "/logo-mark-brass.png", name: "Brass", note: "Decorative, on the band", tile: "band" },
  { src: "/logo-mark-ink.png", name: "Ink", note: "Single-color print, on light", tile: "light" },
] as const;

export function LogoSection() {
  return (
    <section id="logo" className="section container">
      <div className="section-head">
        <h2>Logo</h2>
        <p>
          An icon-only mark: a fingerprint/swirl built from rounded line segments, with no wordmark
          baked in. Pair it live with the "Winton Gee" wordmark set in Figtree rather than a
          combined lockup file.
        </p>
      </div>

      <div className="logo-showcase">
        {COLORWAYS.map((c) => (
          <div key={c.src} className={`logo-tile logo-tile-${c.tile}`}>
            <img
              src={c.src}
              width={64}
              height={64}
              alt={`Winton Gee mark, ${c.name.toLowerCase()}`}
            />
            <span className="logo-tile-label">
              <strong>{c.name}</strong> {c.note}
            </span>
          </div>
        ))}
      </div>

      <div className="logo-rules">
        <Card>
          <h4>Clearspace</h4>
          <p>
            Keep clear space equal to the mark's height on every side. No text, edge, or other mark
            enters that space.
          </p>
        </Card>
        <Card>
          <h4>Minimum size</h4>
          <p>
            40px. The linework is fine and detailed, so below that it degrades into an illegible
            blur, higher than a typical monogram's minimum.
          </p>
        </Card>
      </div>

      <DoDont
        doItems={[
          "Use the pine mark on white or oat backgrounds.",
          "Use the oat mark on the pine band, oat-950, or photographic dark backgrounds.",
          "Keep the mark at its native 1:1 square aspect ratio.",
        ]}
        dontItems={[
          "Recolor the mark outside the five provided colorways.",
          "Stretch, skew, rotate, or add drop shadows and outlines.",
          "Place the brass mark on a light background, where it falls under 3:1.",
        ]}
      />

      <div className="logo-downloads">
        {COLORWAYS.map((c) => (
          <a key={c.src} className="chip" href={c.src} download>
            Mark, {c.name.toLowerCase()} (PNG)
          </a>
        ))}
      </div>
    </section>
  );
}
