import { home, type Lang } from "@/content/home"
import { SectionHead } from "./bits"

export function Results({ lang }: { lang: Lang }) {
  const t = home[lang].results
  const num = (n: number) => n.toLocaleString(lang === "ru" ? "ru-RU" : "en-US")
  return (
    <section id="results" className="widen dark bg-[#11110f] py-20 text-foreground lg:py-32">
      <div className="wrap">
        <SectionHead title={t.title} lead={t.lead} />
        <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:mt-16 lg:gap-x-16 lg:gap-y-20">
          {t.items.map((r, i) => (
            <li key={r.big} data-reveal style={{ "--d": `${(i % 2) * 90}ms` } as React.CSSProperties} className="flex flex-col">
              <p className="text-[clamp(3.5rem,7vw,6rem)] leading-none font-[550] tracking-[-0.05em] tabular-nums" data-count>{r.big}</p>
              <h3 className="mt-3 text-[22px] leading-tight font-medium tracking-[-0.025em]">{r.title}</h3>
              <p className="mt-2 max-w-[32rem] text-[17px] leading-relaxed text-muted-foreground">{r.text}</p>
              {r.a !== undefined && r.b !== undefined && (
                <dl className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-[15px]">
                  {([[t.was, r.a, "bg-foreground/20"], [t.now, r.b, "bg-foreground"]] as const).map(([label, value, tone]) => (
                    <div key={label} className="contents">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="flex items-center gap-3 tabular-nums">
                        <i className={`bar block h-7 min-w-1 rounded-[6px] ${tone}`} style={{ width: `${(value / Math.max(r.a!, r.b!)) * 76}%` }} />
                        <span className="whitespace-nowrap">{num(value)}{r.unit}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {r.a === undefined && <div aria-hidden className="ticks mt-7 h-[4.75rem] max-w-[32rem]" />}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
