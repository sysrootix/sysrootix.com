(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const lang = html.lang === "en" ? "en" : "ru";
  const track = (...a) => window.sxTrack?.(...a);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  // ---------- уведомление и копирование ----------
  const toast = $(".toast");
  let toastTimer;
  function notify(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); } catch {
      const tmp = document.createElement("textarea");
      tmp.value = value;
      document.body.append(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    notify(lang === "ru" ? "Скопировано" : "Copied");
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));

  // ---------- меню ----------
  const burger = $("#burger"), bar = $("#bar");
  function menu(open) {
    html.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? burger.dataset.close : burger.dataset.open);
  }
  burger.addEventListener("click", () => menu(!html.classList.contains("menu-open")));
  $("#nav").addEventListener("click", (e) => e.target.closest("a") && menu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && html.classList.contains("menu-open")) { menu(false); burger.focus(); } });
  matchMedia("(min-width: 1001px)").addEventListener?.("change", () => menu(false));

  // Шапка прозрачная над первым кадром, дальше прячется при прокрутке вниз и возвращается при прокрутке вверх.
  const first = $("main > section");
  let lastY = scrollY, queued = false;
  function onScroll() {
    queued = false;
    const y = scrollY, over = y < (first.matches(".flight") ? first.offsetTop + first.offsetHeight - 80 : 40);
    bar.classList.toggle("solid", !over);
    if (over || y < lastY - 4) bar.classList.remove("away");
    else if (y > lastY + 4 && !bar.contains(document.activeElement)) bar.classList.add("away");
    lastY = y;
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---------- появление блоков ----------
  const rv = $$(".rv");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((list) => {
      let i = 0;
      list.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--d", `${Math.min(i++, 5) * 0.07}s`);
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -7% 0px" });
    rv.forEach((el) => io.observe(el));
  }

  // ---------- кино: пролёт по скроллу и смена работ ----------
  const mob = innerWidth / innerHeight < 0.8;
  const pair = (s) => s.split(",").map(Number);
  const shotOf = (el) => {
    const d = el.dataset, n = d.film, x = mob ? "-m" : "";
    return { el, name: n, img: `/assets/film/${n}${x}.webp?v=${d.v}`, dep: `/assets/film/${n}${x}-d.webp?v=${d.v}`, at: pair(mob ? d.atM || ".5,.5" : d.at || ".5,.5"), to: pair(mob ? d.toM || ".5,.35" : d.to || ".5,.5") };
  };
  const look = [0, 0], aim = [0, 0];
  if (fine) addEventListener("pointermove", (e) => { aim[0] = (e.clientX / innerWidth - 0.5) * 0.03; aim[1] = (e.clientY / innerHeight - 0.5) * 0.02; }, { passive: true });
  // Крутит кадры, только пока блок на экране и есть чему двигаться.
  function runner(el, frame) {
    let on = false, raf = 0;
    const loop = (t) => { raf = 0; if (!on) return; if (frame(t)) raf = requestAnimationFrame(loop); };
    const wake = () => { if (on && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }, { rootMargin: "20% 0px" }).observe(el);
    addEventListener("resize", wake);
    if (fine) addEventListener("pointermove", wake, { passive: true });
    return wake;
  }
  function ease2() { let move = 0; for (const i of [0, 1]) { const d = aim[i] - look[i]; look[i] += d * 0.06; move = Math.max(move, Math.abs(d)); } return move > 0.0004; }

  const flight = $("[data-flight]");
  // Запасной вид: четыре кадра подряд. Блок становится ниже, поэтому тот, кто уже под ним, остаётся на своём месте.
  const still = () => {
    const next = flight.nextElementSibling, was = next.getBoundingClientRect().top;
    html.style.overflowAnchor = "none";
    flight.classList.remove("is-live", "has-film");
    const jump = next.getBoundingClientRect().top - was;
    if (was < innerHeight && jump) scrollBy({ top: jump, behavior: "instant" });
    requestAnimationFrame(() => { html.style.overflowAnchor = ""; });
  };
  async function startFlight() {
    const canvas = $("canvas", flight), film = window.Film?.(canvas);
    if (!film) return still();
    const shots = $$("[data-film]", flight).map(shotOf), N = shots.length, lit = shots[N - 1];
    film.size();
    await film.load(shots[0].name, shots[0].img, shots[0].dep, shots[0].at);
    const off = { ...lit, name: "phone-off", img: lit.img.replace("/phone", "/phone-off") };
    let cur = -1, seen = -1;
    const target = () => clamp(-flight.getBoundingClientRect().top / (flight.offsetHeight - innerHeight)) * (N - 0.45);
    // Камера внутри кадра: медленный дрейф, затем рывок в дверь.
    const cam = (s, u, last) => { const go = last ? 0 : ramp(u, 0.6, 1.02), slow = clamp(u + 0.3, 0, 1.3); return [s.to[0], s.to[1], go * 0.56, slow * 0.07 + go * 0.3]; };
    const wake = runner(flight, () => {
      if (!film.ok) return false;
      const t = target();
      if (cur < 0) cur = t;
      cur += (t - cur) * 0.14;
      if (Math.abs(t - cur) < 0.0006) cur = t;
      const moving = ease2();
      film.size();
      const i = Math.min(N - 1, Math.floor(cur)), u = cur - i, s = shots[i], nx = shots[i + 1];
      if (i < N - 1) film.draw({ name: s.name, f: cam(s, u) }, { name: nx === lit ? off.name : nx.name, f: cam(nx, u - 1, nx === lit) }, ramp(u, 0.78, 1), look);
      else { const f = cam(s, u, true); film.draw({ name: film.has(off.name) ? off.name : s.name, f }, { name: s.name, f }, ramp(u, 0.02, 0.2), look); }
      shots.forEach((x, k) => {
        const v = cur - k, a = (k ? ramp(v, -0.06, 0.12) : 1) * (k < N - 1 ? 1 - ramp(v, 0.56, 0.74) : 1);
        const c = x.copy || (x.copy = $(".copy", x.el));
        c.style.opacity = a.toFixed(3);
        c.style.transform = `translate3d(0,${((0.3 - clamp(v, -0.06, 0.74)) * (k || v > 0.3 ? 46 : 0)).toFixed(1)}px,0)`;
        c.style.visibility = a < 0.01 ? "hidden" : "visible";
      });
      if (i !== seen) { seen = i; if (i) track("flight", { shot: s.name }); }
      return cur !== t || moving;
    });
    flight.classList.add("has-film");
    canvas.addEventListener("film-lost", () => { still(); shots.forEach((x) => x.copy?.removeAttribute("style")); });
    addEventListener("scroll", wake, { passive: true });
    wake();
    for (const s of [...shots.slice(1, -1), off, lit]) await film.load(s.name, s.img, s.dep, s.at).then(wake).catch(() => {});
  }

  const reel = $("[data-reel]");
  function startReel() {
    const slides = $$("[data-film]", reel).map(shotOf), tabs = $$("[data-go]", reel), stage = $(".reel-stage", reel);
    const canvas = $("canvas", reel);
    let film = null, wake = null, now = 0, from = 0, t0 = -1e9, want = 0;
    const run = () => runner(reel, (t) => {
      if (!film.ok) return false;
      film.size();
      const k = clamp((t - t0) / 1100), m = k * k * (3 - 2 * k), moving = ease2(), a = slides[from], b = slides[now];
      if (k >= 1 || from === now) film.draw({ name: b.name, f: [...b.to, 0, 0.1] }, null, 0, look);
      else film.draw({ name: a.name, f: [...a.to, m * 0.4, 0.1 + m * 0.25] }, { name: b.name, f: [...b.to, 0, 0.1 * m] }, m, look);
      if (film.has(b.name)) reel.classList.add("has-film");
      return k < 1 || moving;
    });
    const load = (s) => film?.load(s.name, s.img, s.dep, s.at);
    async function go(i, user) {
      i = (i + slides.length) % slides.length;
      if (user && i === want) return;
      want = i;
      if (user && film?.ok) await Promise.race([load(slides[i]).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
      if (want !== i || (user && now === i)) return; // пока кадр грузился, выбрали другой
      from = now; now = i; t0 = performance.now();
      slides.forEach((s, k) => { s.el.classList.toggle("on", k === i); s.el.inert = k !== i; });
      tabs.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      if (film?.ok && !film.has(slides[i].name)) reel.classList.remove("has-film");
      wake?.();
      if (user) track("work-open", { work: slides[i].el.id });
    }
    reel.classList.add("is-live");
    canvas.addEventListener("film-lost", () => reel.classList.remove("has-film"));
    tabs.forEach((b, i) => b.addEventListener("click", () => go(i, true)));
    $$("[data-step]", reel).forEach((b) => b.addEventListener("click", () => go(want + Number(b.dataset.step), true)));
    let x0 = null, y0 = 0;
    stage.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) go(want + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    // Ссылка вида /#medusa открывает нужную работу.
    const byHash = () => { const i = slides.findIndex((s) => `#${s.el.id}` === location.hash); if (i >= 0) { go(i); reel.scrollIntoView(); } };
    addEventListener("hashchange", byHash);
    const start = slides.findIndex((s) => `#${s.el.id}` === location.hash);
    go(Math.max(0, start)); if (start >= 0) reel.scrollIntoView({ behavior: "instant" });
    if (!reduce && "IntersectionObserver" in window && !navigator.connection?.saveData) new IntersectionObserver(async ([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      film = window.Film?.(canvas);
      if (!film) return;
      wake = run();
      for (const s of slides) await load(s).then(wake).catch(() => {});
    }, { rootMargin: "120% 0px" }).observe(reel);
  }

  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1200 }) : (f) => setTimeout(f, 200);
  if (reel) startReel();
  // Плавная прокрутка только после загрузки: ссылка сразу на раздел должна попасть точно.
  addEventListener("load", () => setTimeout(() => html.classList.add("smooth"), 1500));
  if (flight && !reduce && "IntersectionObserver" in window && !navigator.connection?.saveData && window.Film && window.WebGL2RenderingContext) {
    flight.classList.add("is-live"); // высота сразу окончательная, иначе якоря уезжают
    const go = () => idle(() => startFlight().catch(still));
    if (document.readyState === "complete") go(); else addEventListener("load", go);
  }

  // ---------- сейчас на связи ----------
  const now = $("#now");
  if (now) {
    // Хабаровск живёт в часовом поясе Asia/Vladivostok (UTC+10).
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Vladivostok", hour: "2-digit", minute: "2-digit" });
    const tick = () => {
      const time = fmt.format(new Date()), h = Number(time.slice(0, 2)), on = h >= 10 && h < 23;
      now.classList.toggle("off", !on);
      now.replaceChildren(document.createElement("i"), `${on ? now.dataset.on : now.dataset.off}, ${now.dataset.city} ${time}`);
      now.hidden = false;
    };
    tick();
    setInterval(tick, 20000);
  }

  // ---------- сборка задачи ----------
  const form = $("#brief-form");
  if (form) {
    const T = JSON.parse(form.dataset.t), outEl = $("#brief-text"), send = $("#brief-send"), mail = $("#brief-mail");
    const plain = send.href;
    let text = "", started = false;
    const render = () => {
      const pick = (k) => $$(`input[name="${k}"]:checked`, form).map((i) => i.value).join(", ");
      const need = pick("need"), have = pick("have"), when = pick("when"), note = form.elements.note.value.trim();
      const lines = [need && `${T.need}: ${need}`, have && `${T.have}: ${have}`, when && `${T.when}: ${when}`, note].filter(Boolean);
      text = lines.length ? [T.hi, ...lines].join("\n") : "";
      outEl.classList.toggle("empty", !text);
      outEl.textContent = text || outEl.dataset.empty;
      send.href = text ? `https://t.me/sysrootix?text=${encodeURIComponent(text)}` : plain;
      mail.href = `mailto:root@sysrootix.com?subject=${encodeURIComponent(T.subject)}${text ? `&body=${encodeURIComponent(text)}` : ""}`;
    };
    form.addEventListener("input", () => { if (!started) { started = true; track("brief-start"); } render(); });
    form.addEventListener("submit", (e) => e.preventDefault());
    $("#brief-copy").addEventListener("click", () => copy(text || T.hi));
    // «Пока ничего» и остальные ответы исключают друг друга.
    const have = $$('input[name="have"]', form), none = have.at(-1);
    have.forEach((i) => i.addEventListener("change", () => { if (i.checked) have.forEach((x) => { if (x !== i && (i === none || x === none)) x.checked = false; }); render(); }));
    render();
  }

  // На русской главной гостю с другим языком браузера предлагаем английскую. Без перенаправления: поиску и человеку видна та страница, которую открыли.
  if (location.pathname === "/" && !store.get("sx.lang-hint") && !/^(ru|uk|be|kk)/i.test(navigator.language || "ru")) {
    const hint = document.createElement("aside");
    hint.className = "lang-hint";
    hint.lang = "en";
    hint.innerHTML = '<a href="/en/">Read this page in English</a><button type="button" aria-label="Close">×</button>';
    hint.addEventListener("click", () => { store.set("sx.lang-hint", "1"); hint.remove(); });
    document.body.append(hint);
  }

  $$(".faq details").forEach((d) => d.addEventListener("toggle", () => d.open && track("faq-open", { q: $("summary", d).textContent.replace(/ /g, " ") })));
})();
