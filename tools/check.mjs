// Проверяет собранный сайт (out/) без браузера: ссылки, якоря, картинки, title/description, canonical, hreflang, JSON-LD, sitemap.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../out"), SITE = "https://sysrootix.com";
const errors = [], fail = (m) => errors.push(m);
const file = (path) => { const p = join(root, decodeURIComponent(path)); return existsSync(p) && statSync(p).isDirectory() ? join(p, "index.html") : p; };
const read = (path) => readFileSync(file(path), "utf8");
const attr = (h, re) => h.match(re)?.[1];

const sitemap = [...read("/sitemap.xml").matchAll(/<loc>([^<]+)/g)].map((m) => m[1].replace(SITE, ""));
// Статьи и резюме свёрстаны отдельно, их проверяем только на ссылки.
const own = (page) => !page.startsWith("/public/") && !page.startsWith("/portfolio/") && page !== "/game.html" && page !== "/404/";
const built = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith("index.html")).map((f) => `/${f.slice(0, -"index.html".length)}`).filter(own);
for (const page of built) if (!sitemap.includes(page) && page !== "/support/" && !page.startsWith("/_")) fail(`${page}: собрана, но её нет в sitemap`);

const titles = new Map();
for (const page of new Set([...sitemap, ...built, "/support/", "/404.html", "/game.html"])) {
  if (page.startsWith("/_")) continue;
  if (!existsSync(file(page))) { fail(`${page}: нет файла`); continue; }
  if (!file(page).endsWith(".html")) continue;
  const h = read(page), title = attr(h, /<title>([^<]+)/), desc = attr(h, /<meta name="description" content="([^"]+)/);
  if (!title || !desc) fail(`${page}: нет title или description`);
  if (title && titles.has(title)) fail(`${page}: title повторяет ${titles.get(title)}`);
  titles.set(title, page);
  if (sitemap.includes(page)) {
    if (attr(h, /<link rel="canonical" href="([^"]+)/) !== SITE + page) fail(`${page}: canonical не совпадает`);
    if (/name="robots" content="[^"]*noindex/.test(h)) fail(`${page}: в sitemap, но noindex`);
    if (!h.includes("/stats.js")) fail(`${page}: нет статистики`);
    if (!/property="og:image"/.test(h)) fail(`${page}: нет обложки для соцсетей`);
  }
  if (own(page)) {
    if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${page}: должен быть ровно один h1`);
    if (/<img(?![^>]*\salt=)[^>]*>/.test(h)) fail(`${page}: картинка без alt`);
  }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { fail(`${page}: битый JSON-LD`); }
  for (const m of h.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)) {
    const pair = m[2].replace(SITE, "");
    if (!existsSync(file(pair)) || !read(pair).includes(`href="${SITE}${page}"`)) fail(`${page}: hreflang ${m[1]} ведёт на ${pair}, а обратной ссылки нет`);
  }
  const body = h.replace(/<script(?![^>]*\ssrc=)[\s\S]*?<\/script>/g, "");
  const refs = [...body.matchAll(/\s(?:href|src|data-src|poster)="([^"]+)"/g)].map((m) => m[1]);
  for (const m of body.matchAll(/srcset="([^"]+)"/gi)) refs.push(...m[1].split(",").map((s) => s.trim().split(" ")[0]));
  for (const m of body.matchAll(/property="og:image" content="([^"]+)"/g)) refs.push(m[1]);
  for (const ref of new Set(refs)) {
    const u = new URL(ref.replace(/&amp;/g, "&"), SITE + page);
    if (u.origin !== SITE) continue;
    if (!existsSync(file(u.pathname))) { fail(`${page}: битая ссылка ${ref}`); continue; }
    if (u.hash.length > 1 && !read(u.pathname).includes(`id="${u.hash.slice(1)}"`)) fail(`${page}: нет якоря ${ref}`);
  }
}
for (const must of ["/CNAME", "/.nojekyll", "/robots.txt", "/llms.txt", "/favicon.ico", "/ef108e6409bed64a213b582ef08372da.txt", "/portfolio/index.html", "/portfolio/en/index.html", "/portfolio/resume.pdf", "/portfolio/resume-en.pdf"]) if (!existsSync(join(root, must))) fail(`нет ${must}`);
// Картинки не должны раздувать сайт незаметно.
for (const f of readdirSync(join(root, "assets"), { recursive: true }).map(String)) { const s = statSync(join(root, "assets", f)); if (s.isFile() && /\.(webp|png|jpg)$/.test(f) && s.size > 700_000) fail(`assets/${f}: ${Math.round(s.size / 1000)} КБ, сожмите`); }
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`проверено страниц: ${titles.size}`);
