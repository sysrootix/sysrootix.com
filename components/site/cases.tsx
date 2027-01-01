import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react"

import { cases, type Case } from "@/content/cases"
import { home, href, type Lang } from "@/content/home"
import { cn } from "@/lib/utils"
import { SectionHead } from "./bits"

export function CaseCard({ c, lang, className, delay = 0 }: { c: Case; lang: Lang; className?: string; delay?: number }) {
  const t = c[lang]
  return (
    <a href={href(lang, `/cases/${c.slug}/`)} data-ev={`case-${c.slug}`} data-reveal style={{ "--d": `${delay}ms` } as React.CSSProperties} className={cn("group block rounded-[24px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background", className)}>
      <div className="h-[19rem] overflow-hidden rounded-[24px] bg-sand-strong sm:h-[26rem] lg:h-[32rem]" style={{ viewTransitionName: `cover-${c.slug}` }}>
        <img src={`/assets/case/${c.slug}-1200.webp`} srcSet={`/assets/case/${c.slug}-1200.webp 1200w, /assets/case/${c.slug}.webp 2400w`} sizes="(max-width: 1023px) 170vw, 1150px" width={1200} height={676} loading="lazy" decoding="async" alt={t.alt} className="size-full object-cover object-[74%_50%] transition-[scale] duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[26px] leading-tight font-medium tracking-[-0.03em]">{c.name}</h3>
          <p className="mt-1.5 max-w-[30rem] text-[17px] leading-snug text-muted-foreground">{t.line}</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand transition-[background-color,color] duration-200 group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden><IconArrowRight className="size-5 transition-[translate] duration-200 group-hover:translate-x-0.5" stroke={1.75} /></span>
      </div>
    </a>
  )
}

const spans = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-7", "lg:col-span-5"]

export function Cases({ lang }: { lang: Lang }) {
  const t = home[lang].cases
  return (
    <section id="cases" className="wrap pb-24 lg:pb-36">
      <SectionHead title={t.title} lead={t.lead} />
      <div className="mt-10 grid gap-x-5 gap-y-12 lg:mt-14 lg:grid-cols-12 lg:gap-y-16">
        {cases.map((c, i) => <CaseCard key={c.slug} c={c} lang={lang} className={spans[i]} delay={(i % 2) * 90} />)}
      </div>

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
