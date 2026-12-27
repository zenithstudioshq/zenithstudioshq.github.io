// Every page: the menu on phones and the header that hides while reading down.
document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const button = document.querySelector(".menu");
  const nav = document.querySelector(".nav");
  const rest = document.querySelectorAll("main, .site-footer, .skip, .brand");
  const phone = matchMedia("(max-width: 46rem)");

  const set = (open) => {
    nav.classList.toggle("open", open);
    root.classList.toggle("locked", open);
    button.setAttribute("aria-expanded", String(open));
    button.querySelector("span").textContent = open ? "Close" : "Menu";
    rest.forEach((el) => { el.inert = open; });
  };
  button.addEventListener("click", () => set(!nav.classList.contains("open")));
  // a link to a place on the same page has to close the menu first
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  phone.addEventListener("change", () => set(false));
  addEventListener("pageshow", (e) => { if (e.persisted) set(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      set(false);
      button.focus();
    }
  });

  let last = scrollY;
  addEventListener("scroll", () => {
    const y = Math.max(0, scrollY);
    if (Math.abs(y - last) < 8) return;
    header.classList.toggle("away", y > last && y > 120 && !nav.classList.contains("open"));
    last = y;
  }, { passive: true });
});
