import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react"

import { LinkButton } from "@/components/site/link-button"
import { caseText, cases, linkLabel, type Case } from "@/content/cases"
import { SITE, home, href, telegram, type Lang } from "@/content/home"
import { crumbs, person, updated } from "@/lib/seo"
import { cn } from "@/lib/utils"
import { Phone } from "./bits"
import { Ld } from "./ld"
import { LivingScene } from "./living"
import { Playground } from "./playground-lazy"
import { Zoom } from "./zoom"

export function CasePage({ c, lang }: { c: Case; lang: Lang }) {
  const t = caseText(c, lang), p = home[lang].casePage, ui = home[lang].ui
  const next = cases[(cases.indexOf(c) + 1) % cases.length]
  const path = href(lang, `/cases/${c.slug}/`)
  const phones = t.shots.filter((s) => s.h > s.w), wides = t.shots.filter((s) => s.w > s.h)
  return (
    <article>
      <Ld graph={[
        { "@type": "CreativeWork", "@id": `${SITE}${path}#case`, name: c.name, headline: t.title, description: t.description, url: SITE + path, image: `${SITE}/assets/case/${c.slug}-1200.webp`, inLanguage: lang, dateModified: updated, creator: { "@id": `${SITE}/#nikita` } },
        person(lang), crumbs([[ui.home, href(lang, "/")], [c.name, path]]),
      ]} />
      <header className="wrap pt-6 md:pt-10">
        <a href={`${href(lang, "/")}#cases`} className="link inline-flex min-h-10 items-center text-[15px] text-muted-foreground">{p.all}</a>
        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h1 className="display lg:col-span-7">{t.h1}</h1>
          <div className="lg:col-span-5">
            <p className="lead"><b>{t.lead[0]}</b> {t.lead[1]}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {c.links.map(([url, label], i) => <LinkButton key={url} variant={i ? "outline" : "default"} className="h-11 px-5 text-[15px]" href={url} target="_blank" rel="noopener">{linkLabel(label, lang)}<IconArrowUpRight stroke={1.75} /></LinkButton>)}
            </div>
          </div>
        </div>
        <div data-cover={c.slug} className="relative mt-9 overflow-hidden rounded-[24px] bg-sand-strong lg:mt-12 lg:rounded-[28px]" style={{ viewTransitionName: `cover-${c.slug}` }}>
          <img src={`/assets/case/${c.slug}.webp`} srcSet={`/assets/case/${c.slug}-1200.webp 1200w, /assets/case/${c.slug}.webp 2400w`} sizes="(max-width: 767px) 160vw, 1248px" width={2400} height={1351} fetchPriority="high" alt={t.alt} className="aspect-[4/3] w-full object-cover object-[76%_50%] md:aspect-[16/9] md:object-center" />
          <LivingScene name={`cover-${c.slug}`} find={`[data-cover="${c.slug}"] img`} labels={{ play: home[lang].hero.play, pause: home[lang].hero.pause }} className="object-[76%_50%] md:object-center" button="absolute right-3 bottom-3 z-3 lg:right-5 lg:bottom-5" />
        </div>
        <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-3">
          {([[p.role, t.role], [p.platforms, t.platforms], [p.stack, lang === "en" ? c.stack.replace("1С", "1C") : c.stack]] as const).map(([k, v]) => (
            <div key={k}><dt className="text-[15px] text-muted-foreground">{k}</dt><dd className="mt-1 text-[17px] leading-snug">{v}</dd></div>
          ))}
        </dl>
      </header>

      <section id="task" className="wrap grid gap-6 pt-20 lg:grid-cols-12 lg:gap-8 lg:pt-32">
        <h2 data-reveal className="title lg:col-span-5">{p.task}</h2>
        <p data-reveal className="text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] leading-[1.45] tracking-[-0.018em] lg:col-span-7">{t.task}</p>
      </section>

      {phones.length > 0 && (
        <section id="screens" className="wrap pt-20 lg:pt-28" aria-labelledby="screens-title">
          <h2 id="screens-title" className="sr-only">{p.screens}</h2>
          <div data-reveal tabIndex={0} role="group" aria-label={p.screens} className="flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto rounded-[28px] bg-sand px-6 py-10 outline-none [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:gap-8 sm:px-10 sm:py-14 lg:justify-center lg:gap-12">
            {phones.map((s, i) => <div key={s.src} className={cn("w-[15.5rem] shrink-0 snap-start", phones.length > 3 ? "lg:w-[14.5rem]" : "lg:w-[17.5rem]", i % 2 && "lg:mt-10")}><Phone src={s.src} alt={s.alt} /></div>)}
          </div>
        </section>
      )}

      <section id="did" className="wrap grid gap-8 pt-20 lg:grid-cols-12 lg:pt-32">
        <h2 data-reveal className="title self-start lg:sticky lg:top-24 lg:col-span-5">{p.did}</h2>
        <ol className="space-y-9 lg:col-span-7">
          {t.did.map(([name, text]) => (
            <li key={name} data-reveal>
              <h3 className="text-[24px] leading-tight font-medium tracking-[-0.03em]">{name}</h3>
              <p className="mt-2 max-w-[38rem] text-[17px] leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {c.slug === "ui" && <section id="try" className="wrap pt-20 lg:pt-28" aria-label="sysrootix/ui"><Playground lang={lang} /></section>}

      {wides.length > 0 && (
        <section id="shots" className="wrap grid gap-5 pt-20 lg:pt-28" aria-label={p.screens}>
          {wides.map((s) => <div key={s.src} data-reveal><Zoom {...s} label={p.zoom} /></div>)}
        </section>
      )}

      <section id="how" className="wrap pt-20 lg:pt-32">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h2 data-reveal className="title lg:col-span-7">{p.how}</h2>
          <p data-reveal className="lead lg:col-span-5">{t.howNote}</p>
        </div>
        <ol data-reveal className="mt-10 flex flex-col gap-2 lg:flex-row lg:items-stretch lg:gap-3">
          {t.how.map((node, i) => (
            <li key={node} style={{ "--i": i } as React.CSSProperties} className="flex flex-col gap-2 lg:flex-1 lg:flex-row lg:items-center lg:gap-3">
              {i > 0 && <IconArrowRight aria-hidden className="mx-6 size-5 shrink-0 rotate-90 text-muted-foreground lg:mx-0 lg:rotate-0" stroke={1.75} />}
              <span className="flow flex min-h-20 flex-1 items-center rounded-[20px] bg-sand px-6 py-5 text-[19px] leading-snug font-medium tracking-[-0.02em] lg:min-h-32 lg:self-stretch">{node}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="numbers" className="wrap pt-20 lg:pt-28">
        <h2 className="sr-only">{p.numbers}</h2>
        <dl className="grid gap-8 sm:grid-cols-3">
          {t.numbers.map(([n, label]) => (
            <div key={label} data-reveal className="flex flex-col-reverse justify-end gap-2">
              <dt className="max-w-[17rem] text-[17px] leading-snug text-muted-foreground">{label}</dt>
              <dd className="text-[clamp(3rem,5.4vw,4.75rem)] leading-none font-[550] tracking-[-0.045em]" data-count>{n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="want" className="wrap grid gap-4 pt-24 lg:grid-cols-2 lg:pt-36">
        <div data-reveal className="flex flex-col justify-between gap-10 rounded-[24px] bg-sand p-7 sm:p-10">
          <div>
            <h2 className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-[1.08] font-[550] tracking-[-0.035em]">{p.want}</h2>
            <p className="lead mt-3 max-w-[26rem]">{p.wantText}</p>
          </div>
          <LinkButton className="h-12 w-fit px-7 text-base" href={telegram(p.hello(c.name))} data-place={`case-${c.slug}`} target="_blank" rel="noopener">{p.write}</LinkButton>
        </div>
        <a data-reveal href={href(lang, `/cases/${next.slug}/`)} className="group relative block min-h-[20rem] overflow-hidden rounded-[24px] bg-sand-strong outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <img src={`/assets/case/${next.slug}-1200.webp`} alt="" width={1200} height={676} loading="lazy" className="absolute inset-0 size-full object-cover object-[74%_50%] transition-[scale] duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
          <span className="absolute bottom-4 left-4 flex items-center gap-4 rounded-full bg-background py-2.5 pr-3 pl-5"><span className="text-[15px] text-muted-foreground">{p.next}</span><span className="text-[17px] font-medium">{next.name}</span><IconArrowRight className="size-5" stroke={1.75} /></span>
        </a>
      </section>
    </article>
  )
}
