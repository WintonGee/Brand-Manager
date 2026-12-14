import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEMANTIC_ALERTS } from "@/data/colors";
import "./ComponentsSection.css";

export function ComponentsSection() {
  return (
    <section id="components" className="section container">
      <div className="section-head">
        <h2>Components</h2>
        <p>
          Primitives shipped in global.css: pill buttons that press to 97% (not under reduced
          motion), pill badges, soft cards, inputs, alerts, and keyboard keys. Rendered live, not
          screenshots.
        </p>
      </div>

      <div className="component-grid">
        <Card>
          <h4>Buttons</h4>
          <div className="stack">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
        </Card>
        <Card>
          <h4>Badges</h4>
          <div className="stack">
            <Badge>Neutral</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>
        </Card>
        <Card>
          <h4>Card</h4>
          <p className="card-note">
            This box is a shadcn <code>Card</code>: surface color, border, radius-lg (12px), and the
            two-layer shadow-md, styled from the same brand tokens as global.css's{" "}
            <code>.card</code>.
          </p>
        </Card>
        <Card>
          <h4>Input</h4>
          <div className="stack-col">
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              aria-label="Email"
            />
            <input
              className="input"
              type="text"
              placeholder="Disabled"
              aria-label="Disabled input"
              disabled
            />
          </div>
        </Card>
        <Card>
          <h4>Alerts</h4>
          <div className="stack-col">
            {SEMANTIC_ALERTS.map((alert) => (
              <div key={alert.key} className={`alert alert-${alert.key}`}>
                <strong>{alert.label}.</strong> {alert.message}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h4>Keyboard key</h4>
          <p className="card-note">
            Press <kbd className="kbd">⌘</kbd> <kbd className="kbd">K</kbd> to search, or{" "}
            <kbd className="kbd">Esc</kbd> to close.
          </p>
        </Card>
      </div>
    </section>
  );
}
