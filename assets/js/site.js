/* Bober.agency — interactions. No dependencies. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* Hero entrance */
  const ready = () => root.classList.add("is-ready");
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(() => requestAnimationFrame(ready));
  else ready();

  /* Reveal on scroll */
  const els = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((el) => {
      const sib = el.parentElement ? [...el.parentElement.children].filter(n => n.hasAttribute("data-reveal")) : [];
      const i = sib.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i * 0.06, 0.36) + "s");
      io.observe(el);
    });
  } else els.forEach((el) => el.classList.add("is-in"));

  /* Header: solid after hero, hide on scroll down */
  const hdr = document.querySelector(".hdr");
  const hero = document.querySelector(".hero");
  let lastY = scrollY, ticking = false;
  const beaver = document.querySelector(".hero__beaver");
  const phones = [...document.querySelectorAll("[data-par]")];
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle("is-solid", y > 40);
    const menuOpen = burger.getAttribute("aria-expanded") === "true";
    hdr.classList.toggle("is-hidden", !menuOpen && y > hero.offsetHeight * 0.8 && y > lastY + 2);
    if (y < lastY - 2) hdr.classList.remove("is-hidden");
    lastY = y;
    if (!reduce) {
      if (y < innerHeight * 1.2 && beaver) beaver.style.setProperty("--py", `${y * 0.18}px`);
      phones.forEach((p) => {
        const r = p.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        p.style.transform = `translate3d(0, ${k * -60}px, 0)`;
      });
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* Mobile menu */
  const burger = document.querySelector(".burger");
  const mnav = document.getElementById("mnav");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    mnav.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) hdr.classList.remove("is-hidden");
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  mnav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !mnav.hidden) { setMenu(false); burger.focus(); } });
  onScroll();

  /* The screaming beaver */
  const scream = document.querySelector(".scream");
  const yell = () => {
    if (reduce) return;
    scream.classList.remove("is-yell");
    void scream.offsetWidth;
    scream.classList.add("is-yell");
  };
  scream.addEventListener("click", yell);
  if (!reduce) setTimeout(yell, 1500);
  setTimeout(() => beaver && beaver.classList.add("is-settled"), 1600);

  /* Magnetic buttons (desktop only) */
  if (fine && !reduce) {
    document.querySelectorAll(".btn--lg").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px, ${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* Brief configurator */
  const form = document.querySelector(".build__form");
  if (form) {
    const TYPES = {
      1: ["Лендінг", "Швидкий старт: одна сторінка, одна дія, максимум заявок."],
      2: ["Сайт-візитка / портфоліо", "Роботи, історія й запис — сайт, що передає характер бренду."],
      3: ["Корпоративний сайт", "Багатосторінкова структура, CMS і SEO-основа для зростання."],
      4: ["Інтернет-магазин", "Каталог, кошик, оплата й доставка — продажі онлайн 24/7."],
      5: ["Промо-сайт з 3D", "Імерсивний досвід: 3D, відео, звук і анімація преміум-рівня."],
      6: ["Веб-сервіс", "Кабінети, бронювання, конфігуратори та інтеграції з вашими системами."],
    };
    const BASE = { 1: ["Структура і продаючий текст", "Дизайн desktop + mobile", "Форма заявки й аналітика"],
      2: ["Структура і дизайн", "Галерея робіт", "Контакти й соцмережі"],
      3: ["Прототип усіх сторінок", "CMS для вашої команди", "SEO-структура"],
      4: ["Каталог і фільтри", "Кошик і оформлення замовлення", "Картки товарів"],
      5: ["Артдирекція і сторіборд", "Scroll-сторітелінг", "Оптимізація під телефони"],
      6: ["Проєктування сценаріїв", "Інтерфейс і логіка", "Тестування сценаріїв"] };
    const out = { type: document.getElementById("outType"), level: document.getElementById("outLevel"), note: document.getElementById("outNote"),
      list: document.getElementById("outList"), meter: document.querySelectorAll("#outMeter i"), send: document.getElementById("outSend") };
    const update = () => {
      const t = +form.querySelector('input[name="type"]:checked').value;
      const feats = [...form.querySelectorAll('input[name="f"]:checked')];
      const extras = [...form.querySelectorAll('input[name="x"]:checked')].map((i) => i.value);
      const add = feats.reduce((s, i) => s + +i.dataset.w, 0);
      const lvl = Math.max(1, Math.min(6, Math.round(t + add * 0.5)));
      out.type.textContent = TYPES[t][0];
      out.note.textContent = TYPES[t][1];
      out.level.textContent = `Рівень складності ${lvl} з 6`;
      out.meter.forEach((m, i) => m.classList.toggle("on", i < lvl));
      const items = [...BASE[t], ...feats.map((i) => i.value), ...extras];
      out.list.replaceChildren(...items.map((s) => Object.assign(document.createElement("li"), { textContent: s })));
      const body = `Привіт, Bober.agency!\n\nХочу обговорити сайт.\nТип: ${TYPES[t][0]}\nФункції: ${feats.map((i) => i.value).join(", ") || "—"}\nДодатково: ${extras.join(", ") || "—"}\nОрієнтовний рівень складності: ${lvl} з 6\n\nПро мій бізнес:\n`;
      out.send.href = `mailto:bober.agency.eu@gmail.com?subject=${encodeURIComponent("Бриф: " + TYPES[t][0])}&body=${encodeURIComponent(body)}`;
    };
    form.addEventListener("change", update);
    update();
  }
})();
