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

// Scroll reveal: content below the fold rises into place once, as it scrolls in.
// "up" moves the block as one; "stagger" moves its children in turn, with gaps that shrink
// (0, 70, 118, 160 ms...) so the group reads as one wave rather than a queue.
const REVEAL = [
  [".section-head, .feature > .mat, .feature-copy, .prose-grid > *, .name-grid > *, .pair, .ruled, .profile, .checklist, .landmarks, .center-note, .cta-row", "up"],
  [".clients, .why, .card-grid, .photo-grid, .steps, .contact-cards", "stagger"],
];

function initReveal() {
  if (!("IntersectionObserver" in window)) return;
  const show = (el) => {
    el.dataset.state = "shown";
    io.unobserve(el);
  };
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && show(e.target)),
    { rootMargin: "0px 0px -10% 0px" },
  );
  const fold = window.innerHeight;
  for (const [selector, type] of REVEAL) {
    for (const el of document.querySelectorAll(selector)) {
      if (el.closest("[data-reveal]")) continue; // one entrance per container
      el.dataset.reveal = type;
      // Never hide what the reader can already see (also covers a restored scroll position).
      if (el.getBoundingClientRect().top < fold) continue;
      if (type === "stagger") {
        [...el.children].forEach((child, i) => child.style.setProperty("--d", `${Math.min(Math.round(70 * i ** 0.75), 320)}ms`));
      }
      el.dataset.state = "hidden";
      io.observe(el);
    }
  }
  // Keyboard users tabbing into a section that has not arrived yet see it at once.
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest?.('[data-state="hidden"]');
    if (el) show(el);
  });
}

initMenu();
initReveal();
