import { useTheme } from "@/hooks/use-theme";
import "./ThemeToggle.css";

const LABELS = { auto: "Auto", light: "Light", dark: "Dark" } as const;

export function ThemeToggle() {
  const { mode, resolved, cycle } = useTheme();

  return (
    <button
      type="button"
      className="theme-toggle"
      data-resolved={resolved}
      aria-label={`Color theme: ${mode}. Click to change.`}
      onClick={cycle}
    >
      {/* Decorative: the button's aria-label and .theme-label carry the name. */}
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        className="icon-moon"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
      </svg>
      <span className="theme-label">{LABELS[mode]}</span>
    </button>
  );
}
