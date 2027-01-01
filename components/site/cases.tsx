import { IconArrowUpRight } from "@tabler/icons-react"

import { cases } from "@/content/cases"
import { home, href, type Lang } from "@/content/home"
import { SectionHead } from "./bits"
import { CaseStack } from "./case-stack"

export function Cases({ lang }: { lang: Lang }) {
  const t = home[lang].cases
  return (
    <section id="cases" className="wrap pb-24 lg:pb-36">
      <SectionHead title={t.title} lead={t.lead} />
      <CaseStack open={t.open} labels={{ play: home[lang].hero.play, pause: home[lang].hero.pause }} cards={cases.map((c) => ({ slug: c.slug, name: c.name, line: c[lang].line, stack: c.stack, alt: c[lang].alt, url: href(lang, `/cases/${c.slug}/`) }))} />

      <h3 data-reveal className="mt-20 text-[26px] leading-tight font-medium tracking-[-0.03em]">{t.moreTitle}</h3>
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
        {t.more.map((m, i) => (
          <li key={m.name} data-reveal style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
            <a href={m.url} {...(m.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="group block rounded-[18px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className="block aspect-[16/10] overflow-hidden rounded-[18px] bg-sand-strong"><img src={`/assets/case/shot-${m.img}.webp`} alt="" width={1440} height={900} loading="lazy" decoding="async" className="size-full object-cover transition-[scale] duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" /></span>
              <span className="mt-3.5 flex items-center gap-1 text-[17px] font-medium tracking-[-0.015em]">{m.name}<IconArrowUpRight className="size-4 text-muted-foreground" stroke={1.75} /></span>
              <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">{m.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
