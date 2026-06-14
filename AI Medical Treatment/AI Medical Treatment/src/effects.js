/** Ambient scene effects: snowflakes on the top layer, particles, and scan line. */

const SNOW_GLYPHS = ["❄", "✦", "•", "✚", "❅"];
const PARTICLE_GLYPHS = ["+", "✚", "◆", "○"];

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function createSnowLayer(root) {
  const layer = document.createElement("div");
  layer.className = "fx-snow-top";
  layer.setAttribute("aria-hidden", "true");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = reduced ? 18 : 72;
  for (let i = 0; i < count; i += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = SNOW_GLYPHS[i % SNOW_GLYPHS.length];
    flake.style.left = `${rand(0, 100)}%`;
    flake.style.fontSize = `${rand(9, 24)}px`;
    flake.style.opacity = `${rand(0.35, 0.95)}`;
    flake.style.animationDuration = `${rand(7, 24)}s`;
    flake.style.animationDelay = `${rand(0, 14)}s`;
    flake.style.setProperty("--drift", `${rand(-120, 120)}px`);
    layer.appendChild(flake);
  }
  root.appendChild(layer);
}

function createParticleLayer(root) {
  const layer = document.createElement("div");
  layer.className = "fx-particles";
  layer.setAttribute("aria-hidden", "true");

  const count = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 8 : 18;
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement("span");
    dot.className = "particle";
    dot.textContent = PARTICLE_GLYPHS[i % PARTICLE_GLYPHS.length];
    dot.style.left = `${rand(2, 98)}%`;
    dot.style.top = `${rand(4, 96)}%`;
    dot.style.fontSize = `${rand(10, 18)}px`;
    dot.style.animationDuration = `${rand(12, 26)}s`;
    dot.style.animationDelay = `${rand(0, 12)}s`;
    layer.appendChild(dot);
  }
  root.appendChild(layer);
}

function createScanLine(root) {
  const line = document.createElement("div");
  line.className = "fx-ecg-scan";
  line.setAttribute("aria-hidden", "true");
  root.appendChild(line);
}

export function initSceneEffects() {
  const root = document.querySelector(".app-shell");
  if (!root || root.dataset.effectsReady === "1") return;
  root.dataset.effectsReady = "1";

  createParticleLayer(root);
  createScanLine(root);
  createSnowLayer(root);
}
