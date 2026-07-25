import { ThemeToggle } from "./components/brand/ThemeToggle";
import { Hero } from "./components/brand/Hero";
import { LogoSection } from "./components/brand/LogoSection";
import { ColorSection } from "./components/brand/ColorSection";
import { TypeSection } from "./components/brand/TypeSection";
import { SpacingSection } from "./components/brand/SpacingSection";
import { MotionSection } from "./components/brand/MotionSection";
import { VoiceSection } from "./components/brand/VoiceSection";
import { ComponentsSection } from "./components/brand/ComponentsSection";
import { UsageSection } from "./components/brand/UsageSection";
import { Footer } from "./components/brand/Footer";
import "./App.css";

function App() {
  return (
    <>
      <a className="skip-link" href="#logo">
        Skip to content
      </a>
      <ThemeToggle />
      <Hero />
      <main>
        <LogoSection />
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <MotionSection />
        <VoiceSection />
        <ComponentsSection />
        <UsageSection />
      </main>
      <Footer />
    </>
  );
}

export default App;
