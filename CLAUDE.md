# sysrootix.com

Personal portfolio of **sysrootix**. Next.js static export on GitHub Pages (`public/CNAME` → sysrootix.com), built and deployed by GitHub Actions; `out/` is never committed. Talk to the owner in Russian.

## Who the owner is

- Full-stack developer from **Khabarovsk** (not Vladivostok; the clock uses `Asia/Vladivostok` only because Khabarovsk shares that UTC+10 zone). Usually online 10:00–23:00 local.
- Not a sysadmin: full-stack + devops (runs own servers and deploys) + marketing (landing pages, bots, promo codes, ad reports, SEO).
- Main work (in Khabarovsk and other cities): retail chains end to end — storefront, mobile app, backend, CRM, POS/1C, servers. Plus own products.
- Main languages: TypeScript and Rust; Swift for iOS/macOS.
- Stack: React, Vite, Next.js, Expo / React Native, SwiftUI, three.js, Tailwind, PWA · Rust (axum, sqlx), Node/Express, Telegram bots and Mini Apps · PostgreSQL, Redis · Docker Compose, nginx, Caddy, EAS · 1C and Bitrix integrations.
- About 36 projects in total; only the ones below are meant for the site.

## Projects shown on the site

| project | what | stack | link |
|---|---|---|---|
| 5LB | client, sports-nutrition chain: app, PWA account, CRM, staff bot, bonuses, orders, 1C | Expo, Rust, Node, Postgres, 1C, Bitrix | https://5lb.pro (app: https://mobile.5lb.pro) |
| Medusa | client, store chain: loyalty, in-store booking, Mini App, admin, app, landings | Node, React, Postgres, Swift/Expo | https://mda-medusa.ru (app: https://app.mda-platform.top) |
| RootDesk | shared inbox: all request channels into one card; internal tool first (Medusa contour), SaaS later; own card on the site | Rust, Postgres, Redis, Next.js, Docker, nginx | https://rootdesk.mda-platform.top/ |
| sysrootix/ui | own library: 89 React components; this site is built with them | React, Tailwind, Base UI, motion | https://ui.sysrootix.com |
| sysrootix.watch | own personal cinema: catalog, players, friends, watch parties, bot | React 19, Vite, Rust/axum, Postgres, PWA | https://sysrootix.watch |
| Bandito | own product: one shared memory for Claude, Codex and Cursor, kept on your own computer (text checked against bandito.dev, 01.2027) | Rust, Swift | https://bandito.dev |
| Omut | own messenger: Telegram, WhatsApp and its own chat in one app | Swift, Rust | https://omut.chat |
| CheckUsage | macOS menu bar: remaining limits of installed AI tools | Swift 6 | https://github.com/sysrootix/check-usage |
| Полчища | 3D survivors in the browser, 20-minute run | three.js, single HTML, PWA | https://sysrootix.github.io/polchisha/ |
| katana.exe | slicing game on this site | three.js | game.html |

Deliberately left off the site for now: Мой Супермаркет 3D (removed at the owner's request), cheapai.lol (API-key shop, clashes with the portfolio image), Finansy, Exchanger, LoalityPlus, drafts and forks. Ask before adding them.
Don't publish client-internal numbers, client contacts, server addresses or anything from `.env`-type files.

## Site structure

The site is about the owner: who he is, what he writes in, his work, then services. 5LB and Medusa are shown **inside the cases**, never as the face of the site. The owner rejected versions that looked like a site about those chains (01.01.2027).

- Stack: Next.js (static export, `trailingSlash`), React 19, Tailwind v4, the owner's own components from https://ui.sysrootix.com copied into `components/ui` (own code: edit when needed).
- `app/(ru)`, `app/(en)/en`: pages. `app/global-not-found.tsx`: 404. `sitemap.ts`, `robots.ts`, `llms.txt/route.ts`: built from the same content.
- `content/home.ts` (all ru + en texts, wallets), `content/cases.ts` (6 cases, ru + en), `content/services.ts` (service pages, Russian only), `content/code/*` (real code for the stack tabs), `content/activity.json` (GitHub activity, refresh with `node tools/github.mjs`).
- `components/site/*`: sections. Links that look like buttons use `LinkButton`, real buttons use `ui/button`.
- Links are plain `<a>` on purpose: full page loads give cross-document view transitions (`cover-<slug>`) and correct statistics, speculation rules prefetch the next page.
- Scene on the first screen: `public/assets/scene/{morning,day,evening,night}` with `-1200` and `-m`; chosen by Khabarovsk time in `lib/sky.ts` before the first paint, the visitor can switch it.
- Home sections: `story.tsx` (about, words light up on scroll), `path-strip.tsx`, `stack-map.tsx` + `content/uses.ts` (technology → cases, keep in step with `stack` in `cases.ts`), `case-stack.tsx` (sticky deck of cases), `service-list.tsx` + `service-art.tsx` (live previews).
- `public/`: hand-written pages (`game.html`, `public/*` articles), `portfolio/` (redirects to the home page, résumé html + pdf), `stats.js`, IndexNow key.
- When texts change, change `updated` in `lib/seo.ts` (sitemap `lastmod`).
- Dev: `npm run dev` (port 3200). Check: `bash .claude/verify.sh` = types, build, `tools/check.mjs` (links, anchors, titles, canonical, hreflang, JSON-LD, sitemap).
- Delivery: branch → PR → CI → merge to `main` = deploy (`.github/workflows/site.yml`, Pages source is "GitHub Actions"), then IndexNow. The same workflow redeploys `main` every night to refresh the GitHub activity.

## Motion

- Living pictures: a canvas over an ordinary `<img>` (`components/site/living.tsx`, runner `lib/living.ts`). Raccoon rooms are in `lib/living-room.ts`, case covers in `lib/living-covers.ts` (one GLSL snippet per slug). Coordinates are fractions of the full 16:9 frame: after replacing a picture, redo its coordinates. Screens of phones and laptops must never move.
- No video files. The canvas starts after `load`, only on screen, and falls back to the picture with reduced motion, data saving, no GPU, a software renderer or slow frames. One pause button stops every picture.
- Scroll effects (`.lit`, `.widen`, `.strip img`) are CSS `animation-timeline` inside `@supports`; without it everything is simply visible. Numbers count up through `data-count` in `reveal.tsx`.
- `html.smooth` is added after load. Do not enable smooth scrolling earlier: Safari then stops halfway on links like `/#cases`.

## Pictures

- App screens in `public/assets/app` come from the current Telegram Mini Apps of 5LB and Medusa (the owner asked for these, 01.2027) with made-up customers. Never show real customers' data, vape goods, unreleased features or generated screens.
- Case covers `assets/case/<slug>.webp` (2400×1351, `-1200`): a Codex-generated scene with the real screen composited in. `shot-*` are real screenshots.
- RootDesk screenshots (`shot-rootdesk*`) come from a mock API with made-up people. On `shot-5lb` the shop phone is painted over: keep it that way.
- Covers for social networks: `node tools/og.mjs` → `assets/og/*.jpg`. Run it after a new case, service or title.
- The owner is shown as a raccoon. Never generate a human portrait of him.

## Résumé (`public/portfolio/`)

- `resume.html` → `resume.pdf`, `resume-en.html` → `resume-en.pdf`, one A4 page each: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=5000 --print-to-pdf=$PWD/resume.pdf "file://$PWD/resume.html"`.
- Company numbers were approved by the owner on 02.11.2026. Never publish the absolute check counts; only "+300 чеков в день".

## Copy rules

- Plain Russian on «вы», first person. No invented prices, terms, clients or numbers; only facts from this file and the portfolio.
- Video analytics is not offered as a service: the counting is not reliable yet (12.2026).
- No legal form, contracts or taxes on the site; ask the owner first.

## Analytics

Own Umami at https://stats.sysrootix.com (server card in the owner's brain, `sites/notes/analytics.md`). `public/stats.js` is on every page, no cookies. From components call `track()` from `lib/track.ts`; on links set `data-place` or `data-ev`. Everything that counts as a contact starts with `lead-`. The mirror ebal.cc is counted too. Don't count yourself: open `/?me=1` once.

## Style

Calm and modern, close to x.ai/bot, which the owner likes: Geist, neutral colours with one warm sand surface, raised pill buttons from sysrootix/ui, large 550-weight headings, first sentence of a lead dark and the rest grey. The raccoon scenes carry the mood. Light and dark themes. No decorative gradients, emoji, small labels above headings or icon cards. Touch targets 40px and more on phones.

Check 1440, 1366×640, 1024, 768, 390, 320, both themes, `prefers-reduced-motion`, keyboard, and the page without JS.

## Performance

- The first screen is a plain `<picture>`, no JS needed. Heavy parts load on demand: search (`search.tsx`), the photo viewer (`zoom.tsx`), the `ui` case playground.
- `assets/vendor/three`, `assets/fonts` and `assets/ambient.mp3` belong to `game.html` only.
