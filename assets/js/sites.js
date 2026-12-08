/* Bober.agency websites landing — header, reveal, website self-check. No dependencies. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hdr = document.querySelector(".hdr");
  const onScroll = () => hdr.classList.toggle("is-solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    els.forEach((el) => {
      const sib = [...el.parentElement.children].filter((n) => n.hasAttribute("data-reveal"));
      const i = sib.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i * 0.08, 0.4) + "s");
      io.observe(el);
    });
  } else els.forEach((el) => el.classList.add("is-in"));

  /* Self-check: yes/no best practices + timing → score, gaps, prefilled email */
  const form = document.getElementById("quiz");
  if (!form) return;
  const t = JSON.parse(form.dataset.i18n);
  const out = document.getElementById("result");
  const email = form.dataset.email;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const qs = [...form.querySelectorAll("[data-q]")];
    const unanswered = qs.filter((q) => !q.querySelector("input:checked"));
    if (unanswered.length) {
      out.hidden = false;
      out.innerHTML = `<p>${t.answerAll}</p>`;
      unanswered[0].querySelector("input").focus();
      return;
    }
    const yes = qs.filter((q) => q.querySelector("input:checked").value === "yes").length;
    const gaps = qs.filter((q) => q.querySelector("input:checked").value === "no").map((q) => q.dataset.fix);
    const when = form.querySelector("input[name=when]:checked");
    const score = Math.round((yes / qs.length) * 100);
    const verdict = score >= 80 ? t.good : score >= 50 ? t.mid : t.low;
    const lines = [
      t.mailIntro, "",
      `${t.scoreLabel}: ${score}/100`,
      ...gaps.map((g) => `- ${g}`), "",
      `${t.whenLabel}: ${when ? when.dataset.label : "—"}`, "",
      t.mailFields,
    ];
    const href = `mailto:${email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    out.hidden = false;
    out.innerHTML = `
      <p class="result__score">${score}<span class="thin">/100</span></p>
      <p><strong>${verdict}</strong></p>
      ${gaps.length ? `<p>${t.gapsTitle}</p><ul>${gaps.map((g) => `<li>${g}</li>`).join("")}</ul>` : ""}
      <a class="btn btn--ink btn--lg" href="${href}">${t.cta} <span aria-hidden="true">→</span></a>`;
    out.setAttribute("tabindex", "-1");
    out.focus({ preventScroll: true });
    out.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  });
})();
