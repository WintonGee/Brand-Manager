(function themeToggle() {
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;
  const label = toggle.querySelector(".theme-label");
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const order = ["auto", "light", "dark"];

  function current() {
    const explicit = document.documentElement.getAttribute("data-theme");
    return explicit === "light" || explicit === "dark" ? explicit : "auto";
  }

  function resolved(mode) {
    return mode === "auto" ? (media.matches ? "dark" : "light") : mode;
  }

  function render() {
    const mode = current();
    label.textContent = mode === "auto" ? "Auto" : mode === "light" ? "Light" : "Dark";
    toggle.setAttribute("data-resolved", resolved(mode));
    toggle.setAttribute("aria-label", `Color theme: ${mode}. Click to change.`);
  }

  toggle.addEventListener("click", () => {
    const next = order[(order.indexOf(current()) + 1) % order.length];
    if (next === "auto") {
      document.documentElement.removeAttribute("data-theme");
      try { localStorage.removeItem("brand-theme"); } catch (e) {}
    } else {
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("brand-theme", next); } catch (e) {}
    }
    render();
  });

  media.addEventListener("change", () => {
    if (current() === "auto") render();
  });

  render();
})();

function flashCopied(el, label) {
  const original = el.dataset.label || label;
  el.classList.add("is-copied");
  setTimeout(() => el.classList.remove("is-copied"), 900);
}

document.querySelectorAll(".swatch").forEach((swatch) => {
  swatch.addEventListener("click", async () => {
    const hex = swatch.dataset.hex;
    try {
      await navigator.clipboard.writeText(hex);
    } catch (err) {
      // clipboard unavailable, still show feedback
    }
    flashCopied(swatch);
  });
});

document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      // clipboard unavailable
    }
    const original = btn.textContent;
    btn.textContent = "Copied";
    setTimeout(() => (btn.textContent = original), 900);
  });
});
