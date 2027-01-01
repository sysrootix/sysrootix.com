import type { ReactNode } from "react"

import { Toaster } from "@/components/ui/toast"
import { cases } from "@/content/cases"
import { MAIL, home, href, telegram, type Lang } from "@/content/home"
import { services } from "@/content/services"
import { appearanceScript } from "@/lib/appearance"
import { skyScript } from "@/lib/sky"
import { fonts } from "@/app/fonts"
import { Footer } from "./footer"
import { Header } from "./header"
import { Reveal } from "./reveal"

/** Общая оболочка обеих версий: <html>, шапка, подвал, счётчик. */
export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = home[lang]
  const { found, ...ui } = t.ui
  return (
    <html lang={lang} className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceScript + skyScript }} />
        <noscript><style>{"@layer theme{.sx-accordion-panel[hidden]{display:block!important;height:auto!important}}"}</style></noscript>
        <script defer src="/stats.js" />
        {/* Обычные переходы между страницами: браузер готовит следующую, когда палец или курсор уже на ссылке. */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: '{"prefetch":[{"where":{"href_matches":["/*","/en/*"]},"eagerness":"moderate"}]}' }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only z-50 rounded-full bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t.skip}</a>
        <Header data={{
          lang, nav: t.nav, home: href(lang, "/"), telegram: telegram(t.hero.hello), mail: MAIL,
          ui: { ...ui, foundWord: found(0).replace(/ ?0$/, "") },
          cases: cases.map((c) => [href(lang, `/cases/${c.slug}/`), c.name, c[lang].line]),
          services: lang === "ru" ? services.map((s) => [`/services/${s.slug}/`, s.name]) : [],
        }} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <Toaster position="bottom-center" />
        <Reveal />
      </body>
    </html>
  )
}
