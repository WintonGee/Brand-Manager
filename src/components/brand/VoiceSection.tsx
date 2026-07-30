import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DoDont } from "./DoDont";
import "./VoiceSection.css";

const TRAITS = [
  {
    name: "Grounded",
    description:
      "The voice stays steady and calm, matching the cerulean palette rather than chasing attention.",
  },
  {
    name: "Precise",
    description:
      "Words state exactly what the software does, with the same rigor as the code behind it.",
  },
  {
    name: "Plain",
    description:
      "Short sentences and common words let any reader, human or LLM agent, apply the voice without interpretation.",
  },
  {
    name: "Quietly warm",
    description:
      "The tone is friendly in a restrained way, like a well-made tool handed over without a sales pitch.",
  },
];

export function VoiceSection() {
  return (
    <section id="voice" className="section container">
      <div className="section-head">
        <h2>Voice &amp; tone</h2>
        <p>
          Written with moonshotai/kimi-k3 via OpenRouter, grounded in what's actually true about the
          projects — not invented marketing.
        </p>
      </div>

      <p className="essence-quote">
        "Calm, precise software for daily life, built with engineering rigor and the cool confidence
        of cerulean and slate."
      </p>

      <div className="trait-grid">
        {TRAITS.map((trait) => (
          <Card key={trait.name}>
            <h4>{trait.name}</h4>
            <p>{trait.description}</p>
          </Card>
        ))}
      </div>

      <DoDont
        doItems={[
          "Say what happened and what to do next.",
          "Use concrete nouns and active verbs.",
          "Keep sentences short and in sentence case.",
          "Let facts and numbers carry the message.",
        ]}
        dontItems={[
          "Use exclamation points, emoji, or words like powerful or seamless.",
          "Blame the user; describe the problem and the fix.",
          "Open with filler like simply, just, or effortlessly.",
          "Use em dashes, corporate jargon, or startup slogans.",
        ]}
      />

      <div className="mock-ui">
        <div className="row">
          <div className="empty-state">No entries yet. Add your first entry to start tracking.</div>
        </div>
        <div className="row">
          <span className="toast">Entry saved.</span>
        </div>
        <div className="row">
          <div className="error-msg">
            The entry could not be saved. Nothing was lost. Try again.
          </div>
        </div>
        <div className="row btn-row">
          <Button variant="primary">Add entry</Button>
          <Button variant="secondary">Save invoice</Button>
          <Button variant="ghost">Export CSV</Button>
        </div>
      </div>
    </section>
  );
}
