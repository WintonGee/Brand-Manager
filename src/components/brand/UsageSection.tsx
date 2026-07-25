import "./UsageSection.css";

export function UsageSection() {
  return (
    <section id="usage" className="section container">
      <div className="section-head">
        <h2>Usage</h2>
        <p>Drop this into any new project. No build step, no package to install.</p>
      </div>

      <pre className="code-block">
        <code>
          <span className="cmt">{"<!-- fonts -->"}</span>
          {"\n"}
          {'<link rel="preconnect" href="https://fonts.googleapis.com">'}
          {"\n"}
          {'<link href="'}
          <span className="str">
            https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap
          </span>
          {'" rel="stylesheet">'}
          {"\n\n"}
          <span className="cmt">{"<!-- tokens + reset + primitives -->"}</span>
          {"\n"}
          {'<link rel="stylesheet" href="'}
          <span className="str">https://brand.wintongee.com/global.css</span>
          {'">'}
        </code>
      </pre>

      <p className="usage-note">
        Building with an LLM agent? Point it at <a href="/llms.txt">/llms.txt</a> first — it links to{" "}
        <a href="/brand.json">/brand.json</a> for every token value and the full voice/tone spec.
      </p>
    </section>
  );
}
