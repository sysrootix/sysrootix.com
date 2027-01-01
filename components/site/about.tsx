import { IconArrowUpRight } from "@tabler/icons-react"

import activity from "@/content/activity.json"
import { GITHUB, home, type Lang } from "@/content/home"
import { Activity } from "./activity"
import { PathStrip } from "./path-strip"
import { Story } from "./story"

export function About({ lang }: { lang: Lang }) {
  const t = home[lang].about
  const total = activity.total.toLocaleString(lang === "ru" ? "ru-RU" : "en-US")
  return (
    <section id="about" className="pb-24 lg:pb-36">
      <div className="wrap">
      <Story title={t.title} pieces={t.story} />
      <dl className="mt-14 grid gap-5 sm:grid-cols-3 sm:gap-8 lg:mt-24">
        {t.facts.map(([n, label], i) => (
          <div key={label} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="flex flex-row-reverse items-center justify-end gap-5 sm:flex-col-reverse sm:items-start sm:gap-2">
            <dt className="max-w-[9.5rem] sm:max-w-[16rem] text-[17px] leading-snug text-muted-foreground">{label}</dt>
            <dd className="text-[clamp(2.75rem,5.4vw,4.75rem)] leading-none font-[550] tracking-[-0.045em] tabular-nums" data-count>{n}</dd>
          </div>
        ))}
      </dl>

      <div data-reveal className="mt-14 rounded-[24px] bg-sand p-6 sm:p-8 lg:mt-20 lg:p-10">
        <div className="mb-8 flex items-start justify-between gap-4 lg:mb-10">
          <div>
            <h3 className="text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-tight font-medium tracking-[-0.03em]">{t.activity(total)}</h3>
            <p className="mt-2 text-[17px] text-muted-foreground">{t.activityNote}</p>
          </div>
          <a href={GITHUB} target="_blank" rel="noopener me" aria-label={t.activityLink} title={t.activityLink} className="grid size-11 shrink-0 place-items-center rounded-full bg-background text-foreground transition-colors duration-150 hover:bg-hover"><IconArrowUpRight className="size-5" stroke={1.75} /></a>
        </div>
        <div className="wave"><Activity days={activity.days as [string, number][]} lang={lang} /></div>
      </div>

      </div>
      <PathStrip title={t.pathTitle} steps={t.path} labels={{ back: t.pathBack, next: t.pathNext }} />
    </section>
  )
}
