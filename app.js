function setCursorMode(mode) {
  document.querySelectorAll(".mode-button").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  if (mode === "rainbow") {
    window.WhiteSpiderCursor?.deactivate();
    window.RainbowCatCursor?.activate();
    return;
  }

  if (mode === "spider") {
    window.RainbowCatCursor?.deactivate();
    window.WhiteSpiderCursor?.activate();
    return;
  }

  window.RainbowCatCursor?.deactivate();
  window.WhiteSpiderCursor?.deactivate();
}

window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".mode-button").forEach(button => {
    button.addEventListener("click", () => {
      setCursorMode(button.dataset.mode);
    });
  });

  setCursorMode("star");
});
