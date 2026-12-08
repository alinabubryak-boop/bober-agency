/* Bober.agency — brief builder. Builds a plain-text brief and opens it as an e-mail (no server, no data stored). */
(() => {
  const form = document.getElementById("briefForm");
  if (!form) return;
  const EMAIL = "bober.agency.eu@gmail.com";
  const $ = (s) => form.querySelector(s);
  const all = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
  const one = (name) => (form.querySelector(`input[name="${name}"]:checked`) || {}).value || "";
  const val = (name) => (form.elements[name].value || "").trim();
  const out = { title: document.getElementById("bTitle"), list: document.getElementById("bList"), send: document.getElementById("bSend"), copy: document.getElementById("bCopy"), hint: document.getElementById("bHint") };
  const groups = [...form.querySelectorAll("[data-group]")];

  const build = () => {
    const dirs = all("dir");
    // show only relevant steps, renumber visible ones
    groups.forEach((g) => { g.hidden = !dirs.includes(g.dataset.group); });
    let n = 0;
    form.querySelectorAll(".step").forEach((s) => { if (!s.hidden) s.querySelector(".step__n").textContent = String(++n).padStart(2, "0"); });

    const rows = [];
    rows.push(["Напрям", dirs.join(", ") || "ще не обрано"]);
    if (dirs.includes("SMM")) {
      rows.push(["SMM", all("smm").join(", ") || "порадьте, що потрібно"]);
      rows.push(["Платформи", all("plat").join(", ") || "—"]);
    }
    if (dirs.includes("Сайт")) {
      rows.push(["Сайт", one("site")]);
      const f = all("feat"); if (f.length) rows.push(["Функції", f.join(", ")]);
    }
    rows.push(["Мета", one("goal")]);
    rows.push(["Старт", one("when")]);
    [["Ім’я", "name"], ["Бізнес", "biz"], ["Акаунт / сайт", "link"], ["Контакт", "contact"], ["Коментар", "note"]].forEach(([k, n]) => { const v = val(n); if (v) rows.push([k, v]); });

    out.title.textContent = dirs.length ? dirs.join(" + ") : "Оберіть напрям";
    out.list.replaceChildren(...rows.map(([k, v]) => {
      const li = document.createElement("li"); const b = document.createElement("b");
      b.textContent = k + ": "; li.append(b, document.createTextNode(v)); return li;
    }));

    const text = "Привіт, Bober.agency!\n\n" + rows.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n";
    const subject = "Бриф: " + (dirs.join(" + ") || "новий проєкт") + (val("biz") ? " — " + val("biz") : "");
    out.send.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    out.copy.dataset.text = text;
  };

  form.addEventListener("input", build);
  form.addEventListener("change", build);
  form.addEventListener("submit", (e) => e.preventDefault());
  out.copy.addEventListener("click", async () => {
    const t = out.copy.dataset.text || "";
    try { await navigator.clipboard.writeText(t); out.copy.textContent = "Скопійовано ✓"; }
    catch { out.copy.textContent = "Не вдалося — виділіть текст вручну"; }
    setTimeout(() => { out.copy.textContent = "Скопіювати текст брифу"; }, 2200);
  });
  build();
})();
