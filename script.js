document.documentElement.classList.add("js");

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll(".reveal");
// Stagger siblings (project cards, showcase cards, photo frames) so a grid
// builds up in sequence instead of popping in as one block. Delay is set
// inline per element; CSS consumes it via --reveal-delay.
revealItems.forEach((item) => {
  const siblings = [...item.parentElement.children].filter((el) => el.classList.contains("reveal"));
  const index = Math.min(siblings.indexOf(item), 4);
  item.style.setProperty("--reveal-delay", `${index * 160}ms`);
});
let revealObserver = null;
if ("IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
// Replay the build-up when a page is restored from the back/forward cache
// or activated from a prerender — otherwise returning visitors never see it.
const resetReveals = () => {
  revealItems.forEach((item) => {
    item.classList.remove("is-visible");
    if (revealObserver) revealObserver.observe(item);
  });
};
window.addEventListener("pageshow", (event) => { if (event.persisted) resetReveals(); });
document.addEventListener("prerenderactivation", resetReveals);

// Fade images in once decoded instead of popping when the bytes arrive.
document.querySelectorAll("picture img").forEach((img) => {
  const done = () => img.classList.add("img-loaded");
  if (img.complete) done();
  else {
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
});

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

// Prefetch internal pages before the tap/click lands, so navigation feels
// instant. Chrome also gets speculation-rules prerendering (inline in the
// head); this fetch fallback covers Safari/Firefox. Skipped on data-saver
// and slow connections.
const prefetched = new Set();
const prefetchPage = (link) => {
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || prefetched.has(url.href)) return;
  if (url.pathname === location.pathname && url.search === location.search) return;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) return;
  prefetched.add(url.href);
  fetch(url.href, { credentials: "same-origin" })
    .then((res) => res.text())
    .then((html) => {
      // Warm the target page's first images too, so they are decoded (or
      // nearly) by the time the staggered reveal reaches them.
      const seen = new Set();
      for (const match of html.matchAll(/(?:src|srcset)="([^"]+)"/gi)) {
        for (const part of match[1].split(",")) {
          const raw = part.trim().split(/\s+/)[0];
          if (!raw || !raw.includes("/assets/") || !/\.(webp|jpe?g|png)(\?|$)/i.test(raw)) continue;
          const imgUrl = new URL(raw, url).href;
          if (seen.has(imgUrl)) continue;
          seen.add(imgUrl);
          if (seen.size > 6) return;
          const warm = new Image();
          warm.decoding = "async";
          if ("fetchPriority" in warm) warm.fetchPriority = "low";
          warm.src = imgUrl;
        }
      }
    })
    .catch(() => prefetched.delete(url.href));
};
for (const type of ["pointerover", "focusin", "touchstart", "pointerdown"]) {
  document.addEventListener(type, (event) => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (link) prefetchPage(link);
  }, { passive: true });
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
    // Navigate after 140ms: long enough to read as a fade, short enough to
    // never feel like waiting. The new page's enter fade carries the rest.
    setTimeout(() => { location.href = url.href; }, 140);
  });
}
