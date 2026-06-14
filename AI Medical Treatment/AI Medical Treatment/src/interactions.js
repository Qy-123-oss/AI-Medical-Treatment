/** Pointer-driven bounce / tilt effects for cards and panels. */

function bounceElement(el) {
  if (!el || el.classList.contains("is-bouncing")) return;
  el.classList.add("is-bouncing");
  window.setTimeout(() => el.classList.remove("is-bouncing"), 520);
}

function bindPointerTilt(el) {
  el.addEventListener("pointermove", (event) => {
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--tilt-x", `${(y * -6).toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${(x * 6).toFixed(2)}deg`);
  });
  el.addEventListener("pointerleave", () => {
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  });
}

export function initCardInteractions(root = document) {
  const shell = root.querySelector(".app-shell") || root;
  if (!shell || shell.dataset.interactionsReady === "1") return;
  shell.dataset.interactionsReady = "1";

  const selector = [
    ".panel",
    ".center-info",
    ".hex-card",
    ".summary-card",
    ".triage-cards div",
    ".predict-panel",
    ".consult-panel",
    ".ai-result-panel",
    ".queue-panel",
    ".table-card",
    ".history-item",
    ".queue-row",
    ".nav-tabs button",
    ".tag-row button",
    ".doctor-list button",
    ".form-actions button",
    ".import-btn"
  ].join(",");

  shell.querySelectorAll(selector).forEach((el) => {
    el.classList.add("bounce-card");
    bindPointerTilt(el);
    el.addEventListener("pointerenter", () => bounceElement(el));
    el.addEventListener("click", () => bounceElement(el));
  });
}

export function refreshCardInteractions(root = document) {
  const shell = root.querySelector(".app-shell");
  if (!shell) return;
  shell.dataset.interactionsReady = "0";
  initCardInteractions(root);
}
