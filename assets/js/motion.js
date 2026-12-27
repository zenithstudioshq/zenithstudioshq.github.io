// The scroll scenes, driven by GSAP and ScrollTrigger. Everything can be read and used without them.
//
// Three ideas come from React Bits (https://reactbits.dev, MIT + Commons Clause, see vendor/react-bits-LICENSE.md)
// and are written anew here without React: ScrollExpand (the picture that opens), ScrollReveal (the words of
// "About") and CountUp (the number of rigs).
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const low = matchMedia("(max-height: 30rem)").matches;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const smooth = (t) => t * t * (3 - 2 * t);

  // 1. The picture in the middle opens into the town of Bloomvale
  const stage = $(".stage");
  if (stage && !low) {
    let nudged = false;
    const nudge = () => {
      if (nudged || calm) return;
      nudged = true;
      const v = { v: 50 };
      const swing = gsap.timeline({ delay: .15, onUpdate: () => stage.restoreTo(v.v) })
        .to(v, { v: 66, duration: .55, ease: "power2.out" })
        .to(v, { v: 50, duration: .7, ease: "power2.inOut" });
      stage.addEventListener("restore:grab", () => swing.kill(), { once: true });
    };
    const open = (p) => {
      const o = calm ? (p > .5 ? 1 : 0) : smooth(p);
      stage.style.setProperty("--o", o.toFixed(4));
      stage.classList.toggle("open", o > .985);
      if (o > .985) nudge();
    };
    ScrollTrigger.create({
      trigger: ".hero", start: "top top", end: () => "+=" + stage.offsetHeight * .7,
      onUpdate: (self) => open(self.progress), onRefresh: (self) => open(self.progress),
    });
  }

  // 2. Pawville: say hello to an animal
  const row = $(".friends-row");
  if (row) row.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    $$("button", row).forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    $(".greet output").textContent = button.getAttribute("aria-label");
  });

  // 3. Zenith Tycoon: from the bedroom up to the power plant
  const lift = $(".lift-stage");
  if (lift) {
    const names = $$(".view img", lift).map((img) => img.dataset.name);
    const rigs = [5, 10, 20, 30, 40];
    const count = $(".floor-count", lift), name = $(".floor-text b", lift), ticks = $$(".ticks i", lift);
    let shown = -1;
    const go = (progress) => {
      // every place rests for a moment before the next one comes
      const raw = Math.min(progress * 4.35, 4), step = Math.min(Math.floor(raw), 3), f = raw - step;
      const p = raw >= 4 ? 4 : step + (calm ? (f > .5 ? 1 : 0) : smooth(gsap.utils.clamp(0, 1, (f - .22) / .7)));
      lift.style.setProperty("--p", p.toFixed(4));
      const a = Math.min(Math.floor(p), 3), n = Math.round(p);
      count.textContent = Math.round(gsap.utils.interpolate(rigs[a], rigs[a + 1], p - a));
      if (n === shown) return;
      shown = n;
      name.textContent = names[n];
      ticks.forEach((t, i) => t.classList.toggle("on", i >= 4 - n));
    };
    ScrollTrigger.create({ trigger: ".lift-track", start: "top top", end: "bottom bottom", onUpdate: (s) => go(s.progress), onRefresh: (s) => go(s.progress) });
  }

  if (!calm) {
    // 4. About: the words light up as they are read
    $$(".say").forEach((el) => {
      const wrap = (t) => t.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(" ");
      $$(".ln", el).forEach((line) => { line.innerHTML = wrap(line.textContent) + " "; });
      gsap.fromTo($$(".word", el), { opacity: .44 }, { opacity: 1, ease: "none", stagger: .1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true } });
    });

    // 5. Text and pictures rise once when they come into view
    ScrollTrigger.batch(".rise", {
      start: "top 90%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: .8, ease: "power3.out", stagger: .09, overwrite: true, clearProps: "transform,opacity" }),
    });
    $$(".rise").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight * .9) gsap.set(el, { opacity: 0, y: 34 }); });

    // 6. Large pictures move a little slower than the page
    $$(".drift").forEach((img) => gsap.fromTo(img, { yPercent: -4, scale: 1.09 }, { yPercent: 4, scale: 1.09, ease: "none", scrollTrigger: { trigger: img.closest(".pic, .art, .bv-hero") || img, start: "top bottom", end: "bottom top", scrub: true } }));

    // 7. A mouse wheel moves in steps, Lenis evens them out. Phones and tablets scroll natively.
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const s = document.createElement("script");
      s.src = "/assets/js/vendor/lenis.min.js";
      s.onload = () => {
        const lenis = new Lenis({ anchors: { offset: 0 }, lerp: .14 });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      };
      document.head.append(s);
    }
  }
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
