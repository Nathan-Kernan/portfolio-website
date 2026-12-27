// Apply before first paint, even when the browser denies access to storage.
(() => {
  const key = "portfolio-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  let choice;
  function readChoice() {
    try {
      choice = localStorage.getItem(key);
    } catch {}
  }
  function apply() {
    const theme = ["dark", "light"].includes(choice)
      ? choice
      : system.matches
        ? "dark"
        : "light";
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll("[data-mode]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.mode === theme),
      );
    });
  }
  readChoice();
  apply();
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        choice = button.dataset.mode;
        try {
          localStorage.setItem(key, choice);
        } catch {}
        apply();
      });
    });
  });
  system.addEventListener("change", apply);
  function refresh() {
    readChoice();
    apply();
  }
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", refresh);
})();
