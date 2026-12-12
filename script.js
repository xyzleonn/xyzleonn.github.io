document.documentElement.classList.add("js");

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Mobile dropdown menu (button/panel only rendered below 640px via CSS).
const menuButton = document.querySelector(".menu-button");
const primaryNav = document.querySelector(".navigation");
if (menuButton && primaryNav) {
  const setOpen = (open) => {
    menuButton.classList.toggle("is-open", open);
    primaryNav.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";

  menuButton.addEventListener("click", () => setOpen(!isOpen()));
  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (isOpen() && !event.target.closest(".site-header")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      menuButton.focus();
    }
  });
  // Above the breakpoint the inline nav takes over again.
  window.matchMedia("(max-width: 640px)").addEventListener("change", (event) => {
    if (!event.matches) setOpen(false);
  });
}

// Page transitions for internal navigation (main page <-> subpages).
// Runs in every browser on purpose: cross-document View Transitions are
// missing or unreliable in Firefox/Safari, and detecting them via
// "startViewTransition" in document gives false positives there.
// Same-page anchors, external links and modified clicks (new tab etc.)
// always behave normally.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reduceMotion.matches) {
  const root = document.documentElement;
  let navigating = false;

  // Back/forward cache restores the page with the leaving class still on;
  // removing it transitions the body back to full opacity.
  window.addEventListener("pageshow", () => root.classList.remove("page-leaving"));

  document.addEventListener("click", (event) => {
    if (navigating || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    navigating = true;
    event.preventDefault();
    // Drop the enter animation first (its fill-mode would override the
    // leaving opacity), flush styles, then start the fade-out transition.
    root.classList.remove("page-enter");
    void root.offsetWidth;
    root.classList.add("page-leaving");
    setTimeout(() => { location.href = url.href; }, 240);
  });
}
