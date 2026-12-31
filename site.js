(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lang = html.lang === "en" ? "en" : "ru";
  const track = (...a) => window.sxTrack?.(...a);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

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
  const burger = $("#burger");
  function menu(open) {
    html.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? burger.dataset.close : burger.dataset.open);
  }
  burger.addEventListener("click", () => menu(!html.classList.contains("menu-open")));
  $("#nav").addEventListener("click", (e) => e.target.closest("a") && menu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && html.classList.contains("menu-open")) { menu(false); burger.focus(); } });
  matchMedia("(min-width: 1081px)").addEventListener?.("change", () => menu(false));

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

  // ---------- прокрутка: один кадр, без чтения раскладки ----------
  const bar = $("#bar"), phones = $(".hero-phones");
  let queued = false;
  function onScroll() {
    queued = false;
    const k = scrollY / innerHeight;
    bar.classList.toggle("solid", scrollY > 24);
    if (phones && !reduce && k < 1.3) phones.style.setProperty("--sy", k.toFixed(3));
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Там, где нужно читать, фон тише. На первом экране, в игре и контактах он в полную силу.
  if ($("#scene") && "IntersectionObserver" in window) {
    const loud = new Set();
    const io = new IntersectionObserver((list) => {
      list.forEach((e) => loud[e.isIntersecting ? "add" : "delete"](e.target));
      html.toggleAttribute("data-quiet", !loud.size);
    }, { rootMargin: "-45% 0px -45% 0px" });
    ["#top", "#play", "#contact"].forEach((s) => $(s) && io.observe($(s)));
  }

  // ---------- тяжёлое грузится после страницы ----------
  function heavy() {
    if (navigator.connection?.saveData) return;
    const canvas = $("#scene");
    if (canvas) {
      const scene = () => import(canvas.dataset.src).catch(() => {});
      // На телефоне 3D-фон ждёт первого касания или прокрутки, чтобы не занимать процессор при открытии.
      if (matchMedia("(pointer: coarse)").matches || innerWidth <= 900) {
        const go = () => { ["touchstart", "scroll", "keydown"].forEach((n) => removeEventListener(n, go)); setTimeout(scene, 250); };
        ["touchstart", "scroll", "keydown"].forEach((n) => addEventListener(n, go, { passive: true }));
      } else scene();
    }
    const blade = $(".blade");
    if (blade && !reduce && innerWidth > 900) {
      blade.src = blade.dataset.src;
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? blade.play().catch(() => {}) : blade.pause()));
      io.observe($("#top"));
    }
  }
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 300);
  if (document.readyState === "complete") idle(heavy);
  else addEventListener("load", () => idle(heavy));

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

  const best = $("#best"), score = Number(store.get("sx.katana.best") || 0);
  if (best && score) { best.hidden = false; $("b", best).textContent = score; }

  $$(".faq details").forEach((d) => d.addEventListener("toggle", () => d.open && track("faq-open", { q: $("summary", d).textContent.replace(/ /g, " ") })));

  // ---------- музыка: только по кнопке ----------
  // Цепочка: файл → фильтр (глушит под терминалом) → анализатор; scene.js читает window.sxAudio.current.
  const audio = $("#ambient"), sound = $("#sound");
  let actx, low, analyser, bins, slow = 0, lastKick = 0, raf = 0;
  const sx = (window.sxAudio = {
    current: null,
    muffle(on) { if (low) low.frequency.setTargetAtTime(on ? 650 : 20000, actx.currentTime, 0.18); },
  });
  function graph() {
    if (actx) return actx.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
    low = actx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 20000;
    analyser = actx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    bins = new Uint8Array(analyser.frequencyBinCount);
    actx.createMediaElementSource(audio).connect(low).connect(analyser).connect(actx.destination);
  }
  const band = (a, b) => bins.subarray(a, b).reduce((s, x) => s + x, 0) / ((b - a) * 255);
  function meter(t) {
    raf = 0;
    if (!analyser || audio.paused) { sx.current = null; return; }
    analyser.getByteFrequencyData(bins);
    const bass = band(1, 5);
    slow += (bass - slow) * 0.05;
    const kick = bass - slow > 0.09 && t - lastKick > 220;
    if (kick) lastKick = t;
    sx.current = { bass, mid: band(6, 30), high: band(30, 90), kick };
    raf = requestAnimationFrame(meter);
  }
  audio.volume = 0.4;
  sound.addEventListener("click", async () => {
    const on = audio.paused;
    if (on) { try { graph(); await audio.play(); } catch { return; } if (!raf && !reduce) raf = requestAnimationFrame(meter); } else audio.pause();
    sound.setAttribute("aria-pressed", on);
  });

  window.sx = { lang, copy, notify, toggleLang: () => $(".nav-lang").click(), toggleSound: () => sound.click() };
})();
