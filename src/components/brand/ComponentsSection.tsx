import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import "./ComponentsSection.css";

export function ComponentsSection() {
  return (
    <section id="components" className="section container">
      <div className="section-head">
        <h2>Components</h2>
        <p>Primitives shipped in global.css — buttons, badges, cards. Rendered live, not screenshots.</p>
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
            This box is a shadcn <code>Card</code> — surface color, border,
            radius-lg, shadow-sm, styled from the same brand tokens as
            global.css's <code>.card</code>.
          </p>
        </Card>
      </div>
    </section>
  );
}
