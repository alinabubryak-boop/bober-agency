/* Bober.agency — interactions. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* Hero entrance after fonts (max 900 ms wait) */
  const ready = () => root.classList.add("is-ready");
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(() => requestAnimationFrame(ready));
  else ready();

  /* Reveal on scroll, staggered among siblings */
  const els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    els.forEach((el) => {
      const sib = [...el.parentElement.children].filter((n) => n.hasAttribute("data-reveal"));
      const i = sib.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i * 0.07, 0.42) + "s");
      io.observe(el);
    });
  } else els.forEach((el) => el.classList.add("is-in"));

  /* Header + subtle parallax */
  const hdr = document.querySelector(".hdr");
  const hero = document.querySelector(".hero, .bhero");
  const stage = document.querySelector(".hero__stage");
  const burger = document.querySelector(".burger");
  const mnav = document.getElementById("mnav");
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle("is-solid", y > 40);
    const open = burger.getAttribute("aria-expanded") === "true";
    if (!open && y > (hero ? hero.offsetHeight * 0.8 : 400) && y > lastY + 2) hdr.classList.add("is-hidden");
    else if (y < lastY - 2 || y < 80) hdr.classList.remove("is-hidden");
    lastY = y;
    if (!reduce && fine && stage && innerWidth > 960 && y < innerHeight * 1.2) stage.style.transform = `translate3d(0, ${y * -0.06}px, 0)`;
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Mobile menu */
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    mnav.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) hdr.classList.remove("is-hidden");
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  mnav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !mnav.hidden) { setMenu(false); burger.focus(); } });

  /* The screaming beaver */
  const scream = document.querySelector(".scream");
  const yell = () => {
    if (reduce || !scream) return;
    scream.classList.remove("is-yell");
    void scream.offsetWidth;
    scream.classList.add("is-yell");
  };
  if (scream) scream.addEventListener("click", yell);
  if (!reduce) setTimeout(yell, 1700);

  /* Magnetic large buttons (mouse only) */
  if (fine && !reduce) {
    document.querySelectorAll(".btn--lg").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }
})();
