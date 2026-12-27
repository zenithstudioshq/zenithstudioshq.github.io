// One picture pair of Bloomvale, playable on the page. Positions and radii are percent of the picture's
// width and height and come from the game's own level data.
(() => {
  const game = document.querySelector(".spot");
  if (!game) return;
  const list = JSON.parse(game.querySelector("script").textContent);
  const pics = [...game.querySelectorAll(".spot-pic")];
  const dots = [...game.querySelectorAll(".spot-dots i")];
  const say = game.querySelector(".spot-say");
  const again = game.querySelector(".spot-again");
  const hint = game.querySelector(".spot-hint");
  const start = say.textContent;
  const RATIO = 6 / 5;
  let found = new Set();

  const mark = (d) => {
    if (found.has(d.id)) return;
    found.add(d.id);
    pics.forEach((pic) => {
      const ring = document.createElement("span");
      ring.className = "spot-ring";
      const r = Math.max(d.r * 1.15, 6);
      ring.style.cssText = `left:${d.x}%;top:${d.y}%;width:${r * 2}%;height:${r * 2 * RATIO}%`;
      pic.append(ring);
    });
    dots[found.size - 1].classList.add("on");
    const left = list.length - found.size;
    say.textContent = left ? `${d.title}. ${left} to go.` : "All seven. You would have earned a Star.";
    if (!left) { hint.hidden = true; again.hidden = false; }
  };
  const miss = (pic, x, y) => {
    const m = document.createElement("span");
    m.className = "spot-miss";
    m.style.cssText = `left:${x}%;top:${y}%`;
    m.innerHTML = '<svg class="icon" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
    pic.append(m);
    setTimeout(() => m.remove(), 700);
  };

  pics.forEach((pic) => pic.addEventListener("click", (e) => {
    const r = pic.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    // at least 24 pixels around every difference, so that small things can be hit with a finger
    const near = Math.max(0, (24 / r.width) * 100);
    const hit = list.find((d) => Math.hypot(x - d.x, (y - d.y) / RATIO) < Math.max(d.r * 1.15, near));
    if (hit) mark(hit); else miss(pic, x, y);
  }));
  hint.addEventListener("click", () => { const d = list.find((q) => !found.has(q.id)); if (d) mark(d); });
  again.addEventListener("click", () => {
    found = new Set();
    game.querySelectorAll(".spot-ring").forEach((el) => el.remove());
    dots.forEach((el) => el.classList.remove("on"));
    say.textContent = start;
    hint.hidden = false;
    again.hidden = true;
    hint.focus({ preventScroll: true });
  });
})();
