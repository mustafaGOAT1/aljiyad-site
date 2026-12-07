// Al-Jiyad site script. Progressive enhancement only: every page works without it
// (nojs.css shows the full menu when scripts are off).

function initMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const label = toggle.querySelector(".menu-toggle-label");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    if (label) label.textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  // Reset when the window grows to the desktop layout so the state never gets stuck.
  matchMedia("(min-width: 980px)").addEventListener("change", (e) => e.matches && setOpen(false));
}

initMenu();
