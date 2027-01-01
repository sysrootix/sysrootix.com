import { IconArrowUpRight } from "@tabler/icons-react"

import activity from "@/content/activity.json"
import { GITHUB, home, type Lang } from "@/content/home"
import { Activity } from "./activity"
import { SectionHead } from "./bits"

export function About({ lang }: { lang: Lang }) {
  const t = home[lang].about
  const total = activity.total.toLocaleString(lang === "ru" ? "ru-RU" : "en-US")
  return (
    <section id="about" className="wrap pb-24 lg:pb-36">
      <SectionHead title={t.title} lead={t.lead} />
      <dl className="mt-10 grid gap-5 sm:grid-cols-3 sm:gap-8 lg:mt-16">
        {t.facts.map(([n, label], i) => (
          <div key={label} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="flex flex-row-reverse items-center justify-end gap-5 sm:flex-col-reverse sm:items-start sm:gap-2">
            <dt className="max-w-[9.5rem] sm:max-w-[16rem] text-[17px] leading-snug text-muted-foreground">{label}</dt>
            <dd className="text-[clamp(2.75rem,5.4vw,4.75rem)] leading-none font-[550] tracking-[-0.045em] tabular-nums">{n}</dd>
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
        <Activity days={activity.days as [string, number][]} lang={lang} />
      </div>

      <h3 data-reveal className="mt-16 text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-tight font-medium tracking-[-0.03em] lg:mt-24">{t.pathTitle}</h3>
      <ol className="mt-7 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:mt-9 lg:grid-cols-3">
        {t.path.map((step, i) => (
          <li key={step.time} data-reveal style={{ "--d": `${(i % 3) * 70}ms` } as React.CSSProperties}>
            <p className="text-[15px] text-muted-foreground">{step.time}</p>
            <p className="mt-1.5 text-[21px] leading-tight font-medium tracking-[-0.025em]">{step.title}</p>
            <p className="mt-1.5 max-w-[24rem] text-[17px] leading-snug text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
