// Статистика посещений: свой Umami на stats.sysrootix.com, без cookies. Подключается на всех страницах.
// Не считать свои заходы: один раз открыть https://sysrootix.com/?me=1 (вернуть — ?me=0).
(() => {
  try {
    const me = new URLSearchParams(location.search).get("me");
    if (me === "1") localStorage.setItem("umami.disabled", "1");
    if (me === "0") localStorage.removeItem("umami.disabled");
  } catch {}

  const queue = [];
  const track = (name, data) => (window.umami ? window.umami.track(name, data) : queue.length < 30 && queue.push([name, data]));
  window.sxTrack = track;

  const s = document.createElement("script");
  s.src = "https://stats.sysrootix.com/sx.js";
  s.defer = true;
  s.dataset.websiteId = "99bda1e8-c5c9-4c67-a45a-fe4b3dc055b4";
  s.dataset.domains = "sysrootix.com,ebal.cc";
  s.dataset.excludeHash = "true";
  s.onload = () => queue.splice(0).forEach((e) => track(...e));
  document.head.append(s);

  // Клики: заявки (telegram, email), резюме, переходы на проекты. place — секция, где кнопка стоит.
  document.addEventListener("click", (e) => {
    const el = e.target.closest?.("a[href], [data-ev]");
    if (!el) return;
    const place = el.dataset.place || el.closest("section[id], header, footer")?.id || el.closest("header, footer")?.tagName.toLowerCase() || "page";
    if (el.dataset.ev) return track(el.dataset.ev, { place });
    let url;
    try { url = new URL(el.href); } catch { return; }
    if (url.protocol === "mailto:") track("lead-email", { place });
    else if (url.host === "t.me") track("lead-telegram", { place });
    else if (url.pathname.endsWith(".pdf")) track("resume-pdf", { file: url.pathname });
    else if (url.host !== location.host) track("open-link", { url: url.host + url.pathname, place });
  }, true);

  // Докуда долистали: каждая секция засчитывается один раз, если её видели хотя бы секунду.
  const watch = () => {
    if (!("IntersectionObserver" in window)) return;
    const timers = new Map();
    const io = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting }) => {
      clearTimeout(timers.get(target));
      if (isIntersecting) timers.set(target, setTimeout(() => { io.unobserve(target); track("section", { id: target.id }); }, 1000));
    }), { rootMargin: "-40% 0px -40% 0px" });
    document.querySelectorAll("main section[id]").forEach((el) => io.observe(el));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
})();
