// Apply the saved choice before first paint, including on history restores.
(() => {
  const root = document.documentElement;
  function apply(theme) {
    const light = theme === "light";
    root.dataset.theme = light ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]').content = light ? "#fbfbf5" : "#111a19";
    for (const button of document.querySelectorAll(".toggle")) {
      button.title = `Switch to ${light ? "dark" : "light"} mode`;
      button.setAttribute("aria-label", button.title);
    }
  }
  function restore() {
    let saved;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    apply(saved || root.dataset.theme);
  }
  restore();
  addEventListener("pageshow", restore);
  addEventListener("storage", (event) => {
    if (event.key === "theme") restore();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".toggle")) return;
    apply(root.dataset.theme === "light" ? "dark" : "light");
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {}
  });
})();
