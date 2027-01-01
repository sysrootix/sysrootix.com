import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react"

import { home, servicesEn, telegram, type Lang } from "@/content/home"
import { services } from "@/content/services"
import { SectionHead } from "./bits"

export function Services({ lang, heading }: { lang: Lang; heading?: "h1" }) {
  const t = home[lang]
  const rows = lang === "ru"
    ? services.map((s) => ({ name: s.name, text: s.short, url: `/services/${s.slug}/`, out: false }))
    : servicesEn.map(([name, text]) => ({ name, text, url: telegram(`${t.contact.hi} ${t.contact.needs} ${name}.`), out: true }))
  return (
    <section id="services" className="wrap pb-24 lg:pb-36">
      <SectionHead as={heading} title={t.services.title} lead={t.services.lead} />
      <ul className="mt-10 grid gap-3 lg:mt-14 lg:grid-cols-2">
        {rows.map((r, i) => (
          <li key={r.name} data-reveal style={{ "--d": `${(i % 2) * 70}ms` } as React.CSSProperties}>
            <a href={r.url} {...(r.out ? { target: "_blank", rel: "noopener" } : {})} className="group flex h-full items-start justify-between gap-5 rounded-[24px] bg-sand p-6 outline-none transition-colors duration-200 hover:bg-sand-strong focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-8">
              <span>
                <span className="block text-[24px] leading-tight font-medium tracking-[-0.03em]">{r.name}</span>
                <span className="mt-2 block max-w-[28rem] text-[17px] leading-snug text-muted-foreground">{r.text}</span>
              </span>
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-background transition-[background-color,color] duration-200 group-hover:bg-primary group-hover:text-primary-foreground">{r.out ? <IconArrowUpRight className="size-5" stroke={1.75} /> : <IconArrowRight className="size-5" stroke={1.75} />}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
