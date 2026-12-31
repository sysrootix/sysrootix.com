// Проверяет собранный сайт без браузера: внутренние ссылки, якоря, картинки, title/description, JSON-LD, sitemap.
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), SITE = "https://sysrootix.com";
const errors = [], fail = (m) => errors.push(m);
const file = (path) => { const p = join(root, decodeURIComponent(path)); return existsSync(p) && statSync(p).isDirectory() ? join(p, "index.html") : p; };
const sitemap = [...readFileSync(join(root, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)/g)].map((m) => m[1].replace(SITE, ""));
const titles = new Map();
for (const page of [...sitemap, "/support/", "/404.html"]) {
  if (!existsSync(file(page))) { fail(`${page}: нет файла`); continue; }
  const h = readFileSync(file(page), "utf8");
  const title = h.match(/<title>([^<]+)/)?.[1], desc = h.match(/<meta name="description" content="([^"]+)/)?.[1];
  if (!title || !desc) fail(`${page}: нет title или description`);
  if (titles.has(title)) fail(`${page}: title повторяет ${titles.get(title)}`);
  titles.set(title, page);
  if (sitemap.includes(page)) {
    if (!h.includes(`rel="canonical" href="${SITE}${page}"`)) fail(`${page}: canonical не совпадает`);
    if (/name="robots" content="noindex/.test(h)) fail(`${page}: в sitemap, но noindex`);
    if (!h.includes("/stats.js")) fail(`${page}: нет статистики`);
  }
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { fail(`${page}: битый JSON-LD`); }
  const refs = [...h.matchAll(/\s(?:href|src|data-src|poster)="([^"]+)"/g)].map((m) => m[1]);
  for (const m of h.matchAll(/srcset="([^"]+)"/g)) refs.push(...m[1].split(",").map((s) => s.trim().split(" ")[0]));
  for (const m of h.matchAll(/property="og:image" content="([^"]+)"/g)) refs.push(m[1]);
  for (const ref of refs) {
    const u = new URL(ref.replace(/&amp;/g, "&"), SITE + page);
    if (u.origin !== SITE) continue;
    if (!existsSync(file(u.pathname))) { fail(`${page}: битая ссылка ${ref}`); continue; }
    if (u.hash.length > 1 && !new RegExp(`id="${u.hash.slice(1)}"`).test(readFileSync(file(u.pathname), "utf8"))) fail(`${page}: нет якоря ${ref}`);
  }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`проверено страниц: ${titles.size}`);
