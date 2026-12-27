// The line between the ruined and the restored town. It can be dragged with a finger,
// a mouse or the arrow keys. Moving up and down still scrolls the page (touch-action: pan-y).
(() => {
  const setup = (box) => {
    const input = box.querySelector(".grip input");
    let down = null;

    // the value is how much of the town is restored, in percent
    const show = (value) => {
      const v = Math.min(96, Math.max(4, value));
      box.style.setProperty("--x", 100 - v + "%");
      input.value = Math.round(v);
      input.setAttribute("aria-valuetext", Math.round(v) + " % restored");
    };
    const ready = () => !box.classList.contains("stage") || box.classList.contains("open");
    const at = (e) => {
      const r = box.getBoundingClientRect();
      show(100 - ((e.clientX - r.left) / r.width) * 100);
    };

    box.addEventListener("pointerdown", (e) => {
      if (!ready() || e.button || e.target.closest("a")) return;
      down = e.pointerId;
      box.classList.add("used");
      box.dispatchEvent(new CustomEvent("restore:grab"));
      if (e.pointerType === "mouse") { at(e); e.preventDefault(); }
      box.setPointerCapture(down);
    });
    box.addEventListener("pointermove", (e) => { if (e.pointerId === down) at(e); });
    for (const end of ["pointerup", "pointercancel"]) box.addEventListener(end, () => { down = null; });
    box.addEventListener("dragstart", (e) => e.preventDefault());
    input.addEventListener("input", () => { box.classList.add("used"); show(+input.value); });
    box.restoreTo = show;
    show(+input.value);
  };
  document.querySelectorAll("[data-restore]").forEach(setup);

  // Bloomvale's page: choose the district to restore
  const pick = document.querySelector(".pick");
  if (!pick) return;
  const box = document.querySelector(".bv-town [data-restore]");
  const layers = [["before", box.querySelector("picture.before")], ["after", box.querySelector("picture.after")]];
  const url = (id, state, w, type) => `/assets/img/bloomvale/districts/${id}-${state}-${w}.${type}`;
  pick.addEventListener("click", async (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    const id = button.dataset.id;
    pick.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    pick.dataset.want = id;
    // both pictures change together, once they are loaded
    const next = layers.map(([state, picture]) => {
      const copy = picture.cloneNode(true);
      copy.querySelector("source").srcset = [800, 1200].map((w) => `${url(id, state, w, "avif")} ${w}w`).join(", ");
      const img = copy.querySelector("img");
      img.loading = "eager";
      img.srcset = [800, 1200].map((w) => `${url(id, state, w, "webp")} ${w}w`).join(", ");
      img.src = url(id, state, 800, "webp");
      img.alt = state === "before" ? `${button.textContent}, ruined and overgrown` : `${button.textContent}, restored`;
      return [picture, copy, img];
    });
    await Promise.allSettled(next.map(([, , img]) => img.decode()));
    if (pick.dataset.want !== id) return;
    next.forEach(([old, copy], i) => { old.replaceWith(copy); layers[i][1] = copy; });
  });
})();
