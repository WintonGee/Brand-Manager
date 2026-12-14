import { CopyButton } from "./CopyButton";
import "./Hero.css";

export function Hero() {
  return (
    <header className="hero">
      <div className="hero-inner container">
        <img className="hero-mark" src="/logo-mark-oat.png" width={128} height={128} alt="" />
        <p className="eyebrow">Brand kit · v4</p>
        <h1 className="wordmark">Winton Gee</h1>
        <p className="tagline">Precise tools for daily life.</p>
        <p className="essence">
          Calm, precise software for daily life, built with engineering rigor and the steady warmth
          of pine and oat. This page is the source of truth for color, type, spacing, and voice
          across every project.
        </p>

        <div className="audience-strip">
          <a className="chip" href="#colors">
            <strong>For humans</strong> browse the kit below
          </a>
          <a className="chip" href="/llms.txt">
            <strong>For agents</strong> /llms.txt
          </a>
          <a className="chip" href="/brand.json">
            <strong>Full spec</strong> /brand.json
          </a>
          <a
            className="chip"
            href="https://github.com/WintonGee/Brand-Manager/blob/main/CHANGELOG.md"
          >
            <strong>v4.1.0</strong> changelog
          </a>
        </div>

        <div className="curl-box">
          <span>
            <span className="prompt">$</span> curl https://brand.wintongee.com/llms.txt
          </span>
          <CopyButton text="curl https://brand.wintongee.com/llms.txt">Copy</CopyButton>
        </div>
      </div>
    </header>
  );
}
