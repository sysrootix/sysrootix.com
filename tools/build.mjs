// Собирает статические страницы из content/. Без зависимостей: node tools/build.mjs
// node tools/build.mjs --check — ничего не пишет, падает, если собранное отстало от content/.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { home, wallets, updated } from "../content/home.mjs";
import { services } from "../content/services.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://sysrootix.com";
const check = process.argv.includes("--check");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Короткие слова не остаются в конце строки.
const t = (s) => esc(s).replace(/(^|[\s(«])([а-яёa-z]{1,2}) (?=\S)/giu, "$1$2\u00a0").replace(/(^|[\s(«\u00a0])([а-яёa-z]{1,2}) (?=\S)/giu, "$1$2\u00a0");
const v = (file) => `/${file}?v=${createHash("sha1").update(readFileSync(join(root, file))).digest("hex").slice(0, 8)}`;
const tg = (text) => `https://t.me/sysrootix?text=${encodeURIComponent(text)}`;
const ext = (href) => (href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : "");
const ICON = {
  tg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 4.3 3.4 10.9c-1.2.5-1.2 1.1-.2 1.4l4.4 1.4 1.7 5.3c.2.6.4.8 1 .8.5 0 .7-.2 1-.6l2.4-3.3 4.6 3.4c.8.5 1.4.2 1.6-.8L21.7 5.4c.3-1.3-.5-1.9-1-1.1zM8.8 13.6l8.8-5.4c.4-.3.8-.1.5.2l-7.1 6.4-.3 3.3-1.9-4.5z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" class="line"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true" class="line"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path class="line on" d="M16 9.5a4.5 4.5 0 0 1 0 5M18.4 7a8 8 0 0 1 0 10"/><path class="line off" d="m16 9.5 5 5m0-5-5 5"/></svg>',
  star: '<svg viewBox="0 0 100 100" aria-hidden="true" class="mark"><circle cx="50" cy="50" r="46"/><path d="M50 90 26.489 17.639 88.042 62.361H11.958L73.511 17.639z"/></svg>',
};
const SIZE = { "hero-lb": [936, 1800], "hero-mda": [927, 1800], "p-lb-1": [680, 1500], "p-lb-2": [755, 1500], "p-lb-3": [680, 1500], "p-mda-1": [680, 1500], "p-mda-2": [755, 1500], "p-mda-3": [680, 1500] };
const img = (name, alt, { sizes = "100vw", eager = false, cls = "" } = {}) => {
  const [w, h] = SIZE[name] || (name === "bandito" || name === "omut" ? [1600, 1000] : [1440, 900]);
  const small = SIZE[name] ? 420 : 800;
  return `<img src="/portfolio/img/${name}.webp" srcset="/assets/img/${name}-${small}.webp ${small}w, /portfolio/img/${name}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;

const person = (L) => ({
  "@type": "Person", "@id": `${SITE}/#person`, name: L === home.en ? "Nikita Terekhin" : "Никита Терехин", alternateName: ["sysrootix", L === home.en ? "Никита Терехин" : "Nikita Terekhin"],
  url: `${SITE}/`, image: `${SITE}/assets/og/home.png`, jobTitle: L.ldJob, email: "root@sysrootix.com",
  address: { "@type": "PostalAddress", addressLocality: L.ldCity, addressCountry: "RU" },
  knowsAbout: ["React Native", "Expo", "SwiftUI", "Rust", "TypeScript", "PostgreSQL", "Telegram Mini Apps", "1C:Enterprise", "Bitrix", "CRM", "SEO", "AI agents"],
  sameAs: ["https://github.com/sysrootix", "https://x.com/sysrootix", "https://t.me/sysrootix", "https://youtube.com/@sysrootix"],
});
const faqLd = (faq, url) => ({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

function page({ L, path, title, description, og, alternates = [], body, graph, cls = "", robots = "", scene = false }) {
  const url = SITE + path;
  return `<!DOCTYPE html>
<html lang="${L === home.en ? "en" : "ru"}">
<head>
<!-- Собрано tools/build.mjs из content/. Руками не править. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#000000">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots || "index, follow, max-image-preview:large, max-snippet:-1"}">
<link rel="canonical" href="${url}">
${alternates.map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${SITE}${href}">`).join("\n")}
<meta property="og:type" content="website">
<meta property="og:site_name" content="sysrootix">
<meta property="og:locale" content="${L.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og/${og}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-64.png" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="/assets/apple-touch.png">
<link rel="preload" href="/assets/fonts/unbounded-${L === home.en ? "latin" : "cyrillic"}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/onest-${L === home.en ? "latin" : "cyrillic"}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v("site.css")}">
<script>document.documentElement.classList.add("js")</script>
${ld(graph)}
</head>
<body${cls ? ` class="${cls}"` : ""}>
<a class="skip" href="#main">${L.skip}</a>
${scene ? `<video class="blade" muted loop playsinline preload="none" poster="/assets/katana.webp" data-src="/assets/katana.mp4?v=2" aria-hidden="true" tabindex="-1"></video>
<canvas id="scene" data-hero="right" data-src="${v("scene.js")}" aria-hidden="true"></canvas>` : ""}
${header(L, path)}
<main id="main">
${body}
</main>
${footer(L)}
${terminal(L)}
<div class="toast" role="status" aria-live="polite"></div>
<audio id="ambient" src="/assets/ambient.mp3?v=5" loop preload="none"></audio>
<script defer src="${v("stats.js")}"></script>
<script defer src="${v("site.js")}"></script>
<script defer src="${v("terminal.js")}"></script>
</body>
</html>
`;
}

function header(L, path) {
  const base = path === L.path ? "" : L.path;
  const links = L.nav.map(([href, name]) => `<a href="${href.startsWith("#") ? base + href : href}">${name}</a>`).join("");
  return `<header class="bar" id="bar">
  <a class="logo" href="${L.path}">${ICON.star}<span>sysrootix</span></a>
  <nav class="bar-nav" id="nav" aria-label="${L.menu}">${links}<a class="nav-lang" href="${L.other}" hreflang="${L.otherLabel}" lang="${L.otherLabel}" aria-label="${L.otherAria}">${L.otherLabel}</a></nav>
  <div class="bar-side">
    <button class="ib" id="sound" type="button" aria-pressed="false" aria-label="${L.sound}" data-ev="sound">${ICON.sound}</button>
    <button class="ib js-term" type="button" aria-label="${L.term}" data-ev="terminal"><span aria-hidden="true">&gt;_</span></button>
    <a class="btn btn-s" href="${base}#brief">${L.navCta}</a>
    <button class="ib burger" id="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="${L.menu}" data-open="${L.menu}" data-close="${L.close}"><i></i><i></i></button>
  </div>
</header>`;
}

function footer(L) {
  const f = L.foot, ru = L === home.ru;
  return `<footer class="foot">
  <div class="wrap foot-grid">
    <p class="foot-name" aria-hidden="true">sysrootix</p>
    ${ru ? `<nav aria-label="${f.services}"><h2>${f.services}</h2>${services.map((s) => `<a href="/services/${s.slug}/">${t(s.name)}</a>`).join("")}</nav>` : ""}
    <nav aria-label="${f.read}"><h2>${f.read}</h2><a href="${ru ? "/portfolio/" : "/portfolio/en/"}">${f.cv}</a><a href="${f.pdf[0]}">${f.pdf[1]}</a>${f.articles.map(([h, n]) => `<a href="${h}">${t(n)}</a>`).join("")}</nav>
    <nav aria-label="${f.me}"><h2>${f.me}</h2><a href="https://t.me/sysrootix" target="_blank" rel="me noopener">Telegram</a><a href="https://github.com/sysrootix" target="_blank" rel="me noopener">GitHub</a><a href="https://x.com/sysrootix" target="_blank" rel="me noopener">X</a><a href="https://youtube.com/@sysrootix" target="_blank" rel="me noopener">YouTube</a><a href="/support/">${f.support}</a></nav>
    <p class="foot-note">${t(f.note)} <span class="fine">${f.hint}</span></p>
  </div>
</footer>`;
}

const terminal = (L) => `<div class="term" id="term" role="dialog" aria-modal="true" aria-label="${L.term}" hidden>
  <div class="term-win">
    <div class="term-bar"><span>root@sysrootix: ~</span><button type="button" class="term-x" id="term-x" aria-label="${L.close}">×</button></div>
    <div class="term-out" id="term-out"></div>
    <form class="term-line" id="term-form" autocomplete="off"><label for="term-in">root@sysrootix:~#</label><input id="term-in" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" enterkeyhint="send"></form>
  </div>
</div>`;

const faqBlock = (title, faq) => `<section class="faq wrap" id="faq">
  <h2 class="h2 rv">${t(title)}</h2>
  <div class="faq-list">${faq.map(([q, a]) => `<details class="rv"><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join("\n")}</div>
</section>`;

const contact = (L, hello) => `<section class="contact wrap" id="contact" data-shape="4">
  <h2 class="h2 rv">${t(L.contactTitle)}</h2>
  <p class="lead rv">${t(L.contactText)}</p>
  <div class="cta rv"><a class="btn" href="${tg(hello)}" target="_blank" rel="noopener">${ICON.tg}${L.cta}</a></div>
  <p class="mail rv"><a href="mailto:root@sysrootix.com">root@sysrootix.com</a><button type="button" class="copy" data-copy="root@sysrootix.com" data-ev="copy-email">${L.copyMail}</button></p>
</section>`;

function homePage(L) {
  const ru = L === home.ru, B = L.brief;
  const chips = (key, [label, list], type) => `<fieldset class="chips" data-key="${key}"><legend>${label}</legend>${list.map((x) => `<label><input type="${type}" name="${key}" value="${esc(x)}"><span>${x}</span></label>`).join("")}</fieldset>`;
  const list = ru ? services.map((s) => [s.name, s.short, `/services/${s.slug}/`]) : L.services.map(([n, d]) => [n, d, "#brief"]);
  const body = `<section class="hero" id="top" data-shape="0">
  <div class="wrap hero-in">
    <div class="hero-text">
      <h1>${t(L.h1)}</h1>
      <p class="lead">${t(L.sub)}</p>
      <div class="cta"><a class="btn" href="${tg(L.hello)}" target="_blank" rel="noopener">${ICON.tg}${L.cta}</a><a class="btn btn-line" href="#works">${L.cta2}</a></div>
      <p class="now" id="now" data-on="${L.online}" data-off="${L.offline}" data-city="${L.city}" hidden></p>
    </div>
    <div class="hero-phones">${img("hero-mda", L.heroAlt[1], { sizes: "(max-width: 760px) 42vw, 300px", eager: true, cls: "ph-b" })}${img("hero-lb", L.heroAlt[0], { sizes: "(max-width: 760px) 46vw, 330px", eager: true, cls: "ph-a" })}</div>
    <dl class="facts">${L.facts.map(([n, d]) => `<div><dt>${n}</dt><dd>${t(d)}</dd></div>`).join("")}</dl>
  </div>
</section>

<section class="works wrap" id="works" data-shape="1">
  <h2 class="h2 rv">${t(L.worksTitle)}</h2>
  <p class="lead rv">${t(L.worksLead)}</p>
  ${L.cases.map((c) => `<article class="case case-${c.id}">
    <div class="case-pics rv">${img(c.wide[0], c.wide[1], { sizes: "(max-width: 900px) 100vw, 760px", cls: "case-wide" })}${img(c.phone[0], c.phone[1], { sizes: "(max-width: 900px) 38vw, 250px", cls: "case-phone" })}</div>
    <div class="case-text">
      <h3 class="rv">${c.name}</h3>
      <p class="kind rv">${t(c.kind)}</p>
      <p class="rv">${t(c.text)}</p>
      <ul class="rv">${c.list.map((x) => `<li>${t(x)}</li>`).join("")}</ul>
      <p class="links rv">${c.links.map(([h, n]) => `<a href="${h}"${ext(h)}>${n}${h.startsWith("http") ? ICON.out : ICON.arrow}</a>`).join("")}</p>
    </div>
  </article>`).join("\n  ")}
</section>

<section class="field ember" id="results">
  <div class="wrap">
    <h2 class="h2 rv">${t(L.resultsTitle)}</h2>
    <dl class="nums">${L.results.map(([n, w, d]) => `<div class="rv"><dt><b>${n}</b> ${t(w)}</dt><dd>${t(d)}</dd></div>`).join("")}</dl>
    <p class="fine rv">${t(L.resultsNote)}</p>
  </div>
</section>

<section class="field cream" id="services">
  <div class="wrap">
    <div class="split"><h2 class="h2 rv">${t(L.servicesTitle)}</h2><p class="lead rv">${t(L.servicesLead)}</p></div>
    <ul class="rows">${list.map(([n, d, h]) => `<li class="rv"><a href="${h}"${ru ? "" : ' data-ev="service-en"'}><b>${t(n)}</b><span>${t(d)}</span>${ICON.arrow}</a></li>`).join("")}</ul>
  </div>
</section>

<section class="brief wrap" id="brief" data-shape="2">
  <h2 class="h2 rv">${t(L.briefTitle)}</h2>
  <p class="lead rv">${t(L.briefLead)}</p>
  <form class="brief-grid" id="brief-form" data-t="${esc(JSON.stringify({ hi: B.hi, need: B.needL, have: B.haveL, when: B.whenL, copied: B.copied, subject: B.mailSubject }))}">
    <div class="brief-in rv">
      ${chips("need", B.need, "checkbox")}
      ${chips("have", B.have, "checkbox")}
      ${chips("when", B.when, "radio")}
      <label class="note"><span>${B.note}</span><textarea name="note" rows="3" maxlength="600" placeholder="${esc(B.notePh)}"></textarea></label>
    </div>
    <div class="brief-out rv">
      <p class="brief-cap">${B.preview}</p>
      <output class="bubble" id="brief-text" data-empty="${esc(B.empty)}">${t(B.empty)}</output>
      <a class="btn" id="brief-send" href="${tg(L.hello)}" target="_blank" rel="noopener" data-ev="lead-brief">${ICON.tg}${B.send}</a>
      <p class="brief-alt"><button type="button" id="brief-copy" data-ev="lead-brief-copy">${B.copy}</button><a id="brief-mail" href="mailto:root@sysrootix.com">${B.mail}</a></p>
    </div>
  </form>
</section>

<section class="process wrap" id="process" data-shape="2">
  <div class="split"><h2 class="h2 rv">${t(L.processTitle)}</h2><p class="lead rv">${t(L.processLead)}</p></div>
  <div class="process-grid">
    <ol class="steps">${L.steps.map(([n, d]) => `<li class="rv"><h3>${n}</h3><p>${t(d)}</p></li>`).join("")}</ol>
    <figure class="log rv" data-ui><figcaption>${L.log[0]}</figcaption><pre>${L.log.slice(1).map(([a, b]) => `<span><b>${esc(a)}</b>${esc(b)}</span>`).join("")}</pre><a href="${L.logLink[0]}"${ext(L.logLink[0])}>${L.logLink[1]}${ICON.out}</a></figure>
  </div>
</section>

<section class="own wrap" id="own" data-shape="2">
  <h2 class="h2 rv">${L.ownTitle}</h2>
  <div class="own-grid">${L.own.map((o) => `<a class="own-big rv" href="${o.href}"${ext(o.href)}>${img(o.img[0], o.img[1], { sizes: "(max-width: 900px) 100vw, 680px" })}<h3>${o.name}${ICON.out}</h3><p>${t(o.text)}</p></a>`).join("")}</div>
  <ul class="own-more">${L.more.map(([n, d, h]) => `<li class="rv"><a href="${h}"${ext(h)}><b>${n}${ICON.out}</b><span>${t(d)}</span></a></li>`).join("")}</ul>
</section>

${faqBlock(L.faqTitle, L.faq)}

<section class="play wrap" id="play" data-shape="3">
  <h2 class="h2 rv">${t(L.playTitle)}</h2>
  <p class="lead rv">${t(L.playText)}</p>
  <p class="cta rv"><a class="btn btn-line" href="/game.html" data-ev="game-open">${L.playBtn}${ICON.arrow}</a><span class="best" id="best" hidden>${L.best} <b></b></span></p>
</section>

${contact(L, L.hello)}`;
  const url = SITE + L.path;
  return page({
    L, path: L.path, title: L.title, description: L.description, og: ru ? "home" : "home-en", body, scene: true, cls: "home",
    alternates: [["ru", "/"], ["en", "/en/"], ["x-default", "/"]],
    graph: [
      { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "sysrootix", alternateName: "sysrootix.com", inLanguage: ["ru", "en"], publisher: { "@id": `${SITE}/#person` } },
      { "@type": "ProfilePage", "@id": `${url}#page`, url, name: L.title, description: L.description, inLanguage: ru ? "ru" : "en", isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": `${SITE}/#person` } },
      { ...person(L), makesOffer: list.map(([n, d, h]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: n, description: d, ...(ru ? { url: SITE + h } : {}) } })) },
      faqLd(L.faq, url),
    ],
  });
}

const crumbs = (items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })) });

function servicePage(s) {
  const L = home.ru, path = `/services/${s.slug}/`, url = SITE + path;
  const hello = `Привет! Пишу с сайта, интересует: ${s.name}.`;
  const wide = s.pics[0][2] === "wide";
  const body = `<section class="s-hero wrap${wide ? " is-wide" : ""}" id="top">
  <div class="s-text">
    <nav class="crumbs" aria-label="Путь"><a href="/">Главная</a> <span aria-hidden="true">/</span> <a href="/services/">Услуги</a></nav>
    <h1>${t(s.h1)}</h1>
    <p class="lead">${t(s.lead)}</p>
    <div class="cta"><a class="btn" href="${tg(hello)}" target="_blank" rel="noopener">${ICON.tg}Обсудить в Telegram</a><a class="btn btn-line" href="#proof">Посмотреть пример</a></div>
  </div>
  <div class="s-pics">${s.pics.map(([n, a], i) => img(n, a, { sizes: wide ? "(max-width: 900px) 100vw, 700px" : "(max-width: 900px) 42vw, 270px", eager: i === 0 })).join("")}</div>
</section>

<section class="field cream" id="includes">
  <div class="wrap">
    <h2 class="h2 rv">${t(s.includesTitle)}</h2>
    <dl class="inc">${s.includes.map(([n, d]) => `<div class="rv"><dt>${t(n)}</dt><dd>${t(d)}</dd></div>`).join("")}</dl>
  </div>
</section>

<section class="proof wrap" id="proof">
  <h2 class="h2 rv">${t(s.proofTitle)}</h2>
  <div class="proof-text">${s.proof.map((p) => `<p class="rv">${t(p)}</p>`).join("")}<p class="links rv"><a href="${s.proofLink[0]}">${t(s.proofLink[1])}${ICON.arrow}</a></p></div>
</section>

<section class="scope wrap" id="scope">
  <h2 class="h2 rv">${t(s.scopeTitle)}</h2>
  <div><ul class="rv">${s.scope.map((x) => `<li>${t(x)}</li>`).join("")}</ul><p class="rv">Ответите на эти вопросы в сообщении, и я разобью задачу на этапы с ценой каждого.</p></div>
</section>

${faqBlock("Что обычно спрашивают", s.faq)}

<section class="near wrap" id="near">
  <h2 class="h2 rv">Часто берут вместе</h2>
  <ul class="rows">${s.related.map((r) => services.find((x) => x.slug === r)).map((r) => `<li class="rv"><a href="/services/${r.slug}/"><b>${t(r.name)}</b><span>${t(r.short)}</span>${ICON.arrow}</a></li>`).join("")}</ul>
</section>

${contact(L, hello)}`;
  return page({
    L, path, title: s.title, description: s.description, og: s.slug, body, cls: "inner",
    graph: [
      { "@type": "Service", "@id": `${url}#service`, name: s.h1, serviceType: s.name, description: s.description, url, areaServed: { "@type": "Country", name: "Россия" }, provider: { "@id": `${SITE}/#person` } },
      person(L), crumbs([["Главная", "/"], ["Услуги", "/services/"], [s.name, path]]), faqLd(s.faq, url),
    ],
  });
}

function servicesIndex() {
  const L = home.ru, path = "/services/";
  const body = `<section class="s-hero s-list wrap" id="top">
  <div class="s-text"><nav class="crumbs" aria-label="Путь"><a href="/">Главная</a></nav>
  <h1>Услуги для магазинов и сервисов</h1>
  <p class="lead">${t("Приложение, Telegram, бонусы, 1С, сайт и ИИ-агенты. Можно начать с одного и потом соединить в общую систему.")}</p></div>
</section>
<section class="field cream" id="services"><div class="wrap"><h2 class="sr">Список услуг</h2><ul class="rows">${services.map((s) => `<li class="rv"><a href="/services/${s.slug}/"><b>${t(s.name)}</b><span>${t(s.short)}</span>${ICON.arrow}</a></li>`).join("")}</ul></div></section>
${contact(L, L.hello)}`;
  return page({
    L, path, title: "Услуги: приложения, боты, CRM, 1С, сайты | sysrootix", description: "Разработка для магазинов и сервисов: мобильные приложения, Telegram Mini App, программы лояльности и CRM, интеграция с 1С, сайты с SEO, ИИ-агенты.",
    og: "home", body, cls: "inner",
    graph: [person(L), crumbs([["Главная", "/"], ["Услуги", path]]), { "@type": "ItemList", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}/` })) }],
  });
}

function supportPage() {
  const L = home.ru;
  const body = `<section class="s-hero s-list wrap" id="top"><div class="s-text"><h1>Поддержать проекты</h1>
  <p class="lead">${t("Игры и открытые программы бесплатны. Если что-то пригодилось, можно прислать крипту. Support my free projects with crypto.")}</p></div></section>
<section class="wrap pay" id="wallets"><h2 class="sr">Адреса кошельков</h2><ul>${wallets.map(([n, a, q]) => `<li><img src="/assets/qr/${q}.svg" width="132" height="132" alt="QR-код: ${n}" loading="lazy"><div><h3>${n}</h3><code>${a}</code><button type="button" class="copy" data-copy="${a}" data-ev="copy-wallet">скопировать</button></div></li>`).join("")}</ul></section>`;
  return page({ L, path: "/support/", title: "Поддержать проекты | sysrootix", description: "Адреса кошельков для поддержки бесплатных игр и открытых программ sysrootix.", og: "home", body, cls: "inner", robots: "noindex, follow", graph: [person(L)] });
}

function notFound() {
  const L = home.ru;
  const body = `<section class="s-hero s-list wrap" id="top"><div class="s-text"><h1>Такой страницы нет</h1>
  <p class="lead">${t("Ссылка устарела или в адресе опечатка. Page not found.")}</p>
  <div class="cta"><a class="btn" href="/">На главную</a><a class="btn btn-line" href="/game.html">Разрубить баг</a></div></div></section>`;
  return page({ L, path: "/404.html", title: "Страницы нет | sysrootix", description: "Такой страницы нет.", og: "home", body, cls: "inner", robots: "noindex", graph: [person(L)] });
}

const lab = "/public/stock-allocation-lab/";
const urls = [["/", updated, [["ru", "/"], ["en", "/en/"]]], ["/en/", updated, [["ru", "/"], ["en", "/en/"]]], ["/services/", updated], ...services.map((s) => [`/services/${s.slug}/`, updated]),
  ["/portfolio/", updated, [["ru", "/portfolio/"], ["en", "/portfolio/en/"]]], ["/portfolio/en/", updated, [["ru", "/portfolio/"], ["en", "/portfolio/en/"]]],
  ["/game.html", updated], ["/public/allvpn/", "2026-12-19"], ...["", "en/", "es/", "pt/", "de/", "ja/", "zh/"].map((l) => [lab + l, "2026-12-19"])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(([p, d, alt = []]) => `<url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod>${alt.map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${h}"/>`).join("")}</url>`).join("\n")}
</urlset>
`;
const llms = `# sysrootix (Никита Терехин / Nikita Terekhin)

> Разработчик и технический руководитель из Хабаровска (UTC+10), работает удалённо. Делает мобильные приложения, сайты, Telegram Mini App, программы лояльности и CRM для магазинов и связывает их с 1С. Developer and technical lead building apps, online stores, loyalty and CRM systems for retail.

Опыт: ведёт весь IT двух розничных сетей, 5LB (спортивное питание) и Medusa (40+ магазинов). На его системах работают 50+ магазинов, в базах лояльности 65 000+ клиентов.
Связь: https://t.me/sysrootix, root@sysrootix.com

## Услуги
${services.map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.short}`).join("\n")}

## Работы
- [Портфолио с разбором проектов](${SITE}/portfolio/): 5LB, Medusa, результаты в цифрах, схема систем
- [Portfolio in English](${SITE}/portfolio/en/)
- [English home page](${SITE}/en/)
- [Bandito](https://bandito.dev): команда ИИ-агентов на своём компьютере и сервере
- [Omut](https://omut.chat): Telegram, WhatsApp и свой чат в одном приложении

## Статьи
- [Rust и Rattle: замер скорости сборки](${SITE}${lab})
- [Разбор подписки ALL VPN](${SITE}/public/allvpn/)

## Вопросы и ответы
${home.ru.faq.map(([q, a]) => `**${q}** ${a}`).join("\n\n")}
`;

const out = {
  "index.html": homePage(home.ru), "en/index.html": homePage(home.en), "services/index.html": servicesIndex(), "support/index.html": supportPage(), "404.html": notFound(),
  ...Object.fromEntries(services.map((s) => [`services/${s.slug}/index.html`, servicePage(s)])),
  "sitemap.xml": sitemap, "llms.txt": llms, "robots.txt": `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
};
let stale = 0;
for (const [file, text] of Object.entries(out)) {
  const p = join(root, file);
  if (check) { if (!existsSync(p) || readFileSync(p, "utf8") !== text) { console.error("устарел:", file); stale++; } continue; }
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
}
if (stale) { console.error("запусти: node tools/build.mjs"); process.exit(1); }
console.log(check ? "собранные страницы свежие" : `собрано файлов: ${Object.keys(out).length}`);
