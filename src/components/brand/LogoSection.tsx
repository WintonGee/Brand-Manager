import { Card } from "@/components/ui/card";
import { DoDont } from "./DoDont";
import "./LogoSection.css";

const DOWNLOADS = [
  { href: "/logo-mark.png", label: "Mark, cerulean — PNG" },
  { href: "/logo-mark-dark.png", label: "Mark, whisper — PNG" },
  { href: "/logo-mark-mint.png", label: "Mark, mint — PNG" },
  { href: "/logo-mark-skyblue.png", label: "Mark, sky — PNG" },
  { href: "/logo-mark-slate.png", label: "Mark, slate — PNG" },
];

export function LogoSection() {
  return (
    <section id="logo" className="section container">
      <div className="section-head">
        <h2>Logo</h2>
        <p>
          An icon-only mark — a fingerprint/swirl built from rounded line segments, no wordmark
          baked in. Pair it live with the "Winton Gee" wordmark set in Baloo 2 rather than a
          combined lockup file.
        </p>
      </div>

      <div className="logo-showcase">
        <div className="logo-tile logo-tile-light">
          <img
            src="/logo-mark.png"
            width={64}
            height={64}
            alt="Winton Gee mark, cerulean, on light"
          />
          <span className="logo-tile-label">On light</span>
        </div>
        <div className="logo-tile logo-tile-dark">
          <img
            src="/logo-mark-dark.png"
            width={64}
            height={64}
            alt="Winton Gee mark, whisper, on dark"
          />
          <span className="logo-tile-label">On dark</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img
            src="/logo-mark-mint.png"
            width={64}
            height={64}
            alt="Winton Gee mark, mint accent colorway"
          />
          <span className="logo-tile-label">Mint accent</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img
            src="/logo-mark-skyblue.png"
            width={64}
            height={64}
            alt="Winton Gee mark, sky accent colorway"
          />
          <span className="logo-tile-label">Sky accent</span>
        </div>
        <div className="logo-tile logo-tile-light">
          <img
            src="/logo-mark-slate.png"
            width={64}
            height={64}
            alt="Winton Gee mark, slate accent colorway"
          />
          <span className="logo-tile-label">Slate accent</span>
        </div>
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
            40px. The linework is fine and detailed — below that it degrades into an illegible blur,
            higher than a typical monogram's minimum.
          </p>
        </Card>
      </div>

      <DoDont
        doItems={[
          "Use the cerulean mark on white or light (whisper-gray) backgrounds.",
          "Use the whisper mark on cerulean, slate, or photographic dark backgrounds.",
          "Keep the mark at its native 1:1 square aspect ratio.",
        ]}
        dontItems={[
          "Recolor the mark outside the five provided colorways.",
          "Stretch, skew, rotate, or add drop shadows and outlines.",
          "Place the cerulean mark on a background under 4.5:1 contrast.",
        ]}
      />

      <div className="logo-downloads">
        {DOWNLOADS.map((d) => (
          <a key={d.href} className="chip" href={d.href} download>
            {d.label}
          </a>
        ))}
      </div>
    </section>
  );
}
