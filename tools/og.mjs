// Обложки для соцсетей: node tools/og.mjs. Нужен Playwright (npm i --no-save playwright) и Chromium, путь к нему можно дать в CHROME.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cases } from "../content/cases.ts";
import { services } from "../content/services.ts";

const { chromium } = createRequire(process.cwd() + "/")("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const b64 = (p, type) => `data:${type};base64,${readFileSync(join(root, p)).toString("base64")}`;
const img = (p) => b64("public" + p, "image/webp");
const face = img("/assets/face/hi.webp");

const pages = [
  { name: "home", title: "Никита Терехин", line: "Один за весь IT-отдел: приложения, сайты, CRM и боты", pic: "/assets/scene/evening.webp" },
  { name: "home-en", title: "Nikita Terekhin", line: "A one-person IT team: apps, websites, CRMs and bots", pic: "/assets/scene/evening.webp" },
  ...cases.map((c) => ({ name: `case-${c.slug}`, title: c.name, line: c.ru.line, pic: `/assets/case/${c.slug}.webp` })),
  ...services.map((s) => ({ name: s.slug, title: s.name, line: s.short, pic: s.pics[0].wide && s.pics[0].src, top: s.slug === "ai-agents" || s.slug === "online-store", phones: !s.pics[0].wide && s.pics.map((p) => p.src) })),
];
const html = ({ title, line, pic, phones, top }) => `<meta charset="utf-8"><style>
@font-face{font-family:G;src:url(${b64("app/fonts/geist-latin.woff2", "font/woff2")});font-weight:400 600}
@font-face{font-family:G;src:url(${b64("app/fonts/geist-cyrillic.woff2", "font/woff2")});font-weight:400 600;unicode-range:U+0301,U+0400-045F,U+2116}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;padding:36px 40px 40px;background:#fff;color:#171717;font-family:G;display:flex;flex-direction:column;gap:26px}
header{display:flex;justify-content:space-between;gap:30px}h1{font-size:64px;line-height:1;font-weight:550;letter-spacing:-.045em}p{margin-top:12px;font-size:26px;line-height:1.2;letter-spacing:-.02em;color:#666}
.me{display:flex;align-items:center;gap:12px;font-size:25px;font-weight:500;letter-spacing:-.02em;height:60px;white-space:nowrap}.me img{width:54px;height:54px;border-radius:50%}
.pic{flex:1;min-height:0;border-radius:30px;overflow:hidden;background:#f3f1ec;display:flex;justify-content:center;gap:56px}.pic>img{width:100%;height:100%;object-fit:cover}
.phone{width:290px;height:652px;margin-top:38px;padding:7px;border-radius:44px;background:#0a0a0a;box-shadow:0 30px 60px -20px #0006}.phone+.phone{margin-top:84px}.phone img{width:100%;border-radius:37px;display:block}
</style><div><header><h1>${title}</h1><div class="me"><img src="${face}">sysrootix.com</div></header><p>${line}</p></div>
<div class="pic">${phones ? phones.map((p) => `<div class="phone"><img src="${img(p)}"></div>`).join("") : `<img src="${img(pic)}"${top ? ' style="object-position:top"' : ""}>`}</div>`;

mkdirSync(join(root, "public/assets/og"), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of pages) {
  await page.setContent(html(p));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, `public/assets/og/${p.name}.jpg`), type: "jpeg", quality: 84 });
}
await browser.close();
console.log(`обложек: ${pages.length}`);
