"use strict";

const root = document.documentElement;
const themeButton = document.querySelector("[data-theme-toggle]");
const colorScheme = matchMedia("(prefers-color-scheme: dark)");
let savedTheme = null;
try {
  savedTheme = localStorage.getItem("portfolio-theme");
} catch {
  savedTheme = null;
}

function setTheme(theme, save = false) {
  root.dataset.theme = theme;
  if (!themeButton) return;
  themeButton.textContent = theme === "dark" ? "Light" : "Dark";
  themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  if (save) {
    try {
      localStorage.setItem("portfolio-theme", theme);
      savedTheme = theme;
    } catch {
      savedTheme = theme;
    }
  }
}

setTheme(savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : colorScheme.matches ? "dark" : "light");
themeButton?.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark", true));
colorScheme.addEventListener("change", (event) => {
  if (savedTheme !== "light" && savedTheme !== "dark") {
    setTheme(event.matches ? "dark" : "light");
  }
});

const copyButton = document.querySelector("[data-copy-email]");
const copyState = document.querySelector("[data-copy-state]");
copyButton?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("subhasissahu96@gmail.com");
    copyState.textContent = "Copied";
  } catch {
    copyState.textContent = "Use the email link above.";
  }
});

document.querySelector("[data-print]")?.addEventListener("click", () => window.print());

const filters = [...document.querySelectorAll("[data-filter]")];
const projects = [...document.querySelectorAll("[data-category]")];
filters.forEach((button) => {
  button.disabled = false;
  button.addEventListener("click", () => {
    filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    projects.forEach((project) => {
      project.hidden = button.dataset.filter !== "all" && project.dataset.category !== button.dataset.filter;
    });
  });
});
