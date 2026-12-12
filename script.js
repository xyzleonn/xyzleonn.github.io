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

const discordButton = document.querySelector("[data-copy-discord]");
const copyStatus = document.querySelector(".copy-status");
discordButton?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("sovair");
    if (copyStatus) copyStatus.textContent = "Copied — see you on Discord.";
  } catch {
    if (copyStatus) copyStatus.textContent = "Discord: sovair";
  }
  window.setTimeout(() => {
    if (copyStatus) copyStatus.textContent = "";
  }, 2600);
});
