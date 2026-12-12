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

// Page-transition fallback for browsers without cross-document View
// Transitions: fade to the page colour, then navigate. Same-page anchors,
// external links and modified clicks (new tab etc.) always behave normally.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!("startViewTransition" in document) && !reduceMotion.matches) {
  const overlay = document.createElement("div");
  overlay.className = "page-transition-overlay";
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);

  const root = document.documentElement;
  root.classList.add("page-entering");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("page-entering")));

  // Back/forward cache restores the page with the leaving class still on.
  window.addEventListener("pageshow", () => root.classList.remove("page-leaving", "page-entering"));

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    root.classList.add("page-leaving");
    setTimeout(() => { location.href = url.href; }, 220);
  });
}
