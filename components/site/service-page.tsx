import { IconArrowRight, IconCheck } from "@tabler/icons-react"

import { LinkButton } from "@/components/site/link-button"
import { SITE, home, telegram } from "@/content/home"
import { services, type Service } from "@/content/services"
import { crumbs, faqLd, person } from "@/lib/seo"
import { Phone } from "./bits"
import { Faq } from "./faq"
import { Ld } from "./ld"

export function ServicePage({ s }: { s: Service }) {
  const path = `/services/${s.slug}/`, t = home.ru
  const write = <LinkButton className="h-12 px-7 text-base" href={telegram(`${t.contact.hi} Интересует: ${s.name.toLowerCase().replace("telegram", "Telegram").replace("mini app", "Mini App").replace("crm", "CRM").replace("1с", "1С").replace("ии-", "ИИ-")}.`)} data-place={`service-${s.slug}`} target="_blank" rel="noopener">Обсудить в Telegram</LinkButton>
  return (
    <>
      <Ld graph={[
        { "@type": "Service", "@id": `${SITE}${path}#service`, name: s.name, serviceType: s.name, description: s.description, url: SITE + path, areaServed: "RU", provider: { "@id": `${SITE}/#nikita` } },
        person("ru"), faqLd(s.faq), crumbs([["Главная", "/"], ["Услуги", "/services/"], [s.name, path]]),
      ]} />
      <section id="top" className="wrap pt-6 md:pt-10">
        <a href="/services/" className="link inline-flex min-h-10 items-center text-[15px] text-muted-foreground">Все услуги</a>
        <div className="mt-5 grid overflow-hidden rounded-[28px] bg-sand lg:min-h-[36rem] lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-7 p-6 py-10 sm:p-10 lg:p-14">
            <h1 className="title lg:text-[2.9rem]">{s.h1}</h1>
            <p className="lead text-foreground">{s.lead}</p>
            <div>{write}</div>
          </div>
          {s.pics[0].wide ? (
            <img src={s.pics[0].src} alt={s.pics[0].alt} width={1600} height={900} fetchPriority="high" className={`h-64 w-full object-cover sm:h-96 lg:h-full ${s.pics[0].left ? "object-left" : ""}`} />
          ) : (
            <div className="flex h-[19rem] items-start justify-center gap-4 overflow-hidden px-6 pt-2 sm:h-[32rem] sm:gap-7 lg:h-full lg:pt-14">
              {s.pics.map((p, i) => <Phone key={p.src} src={p.src} alt={p.alt} eager className={`w-[8.75rem] shrink-0 sm:w-[15.5rem] ${i ? "mt-8 sm:mt-16" : ""}`} />)}
            </div>
          )}
        </div>
      </section>

      <section id="includes" className="wrap grid gap-8 pt-20 lg:grid-cols-12 lg:pt-32">
        <h2 data-reveal className="title self-start lg:sticky lg:top-24 lg:col-span-5">{s.includesTitle}</h2>
        <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:col-span-7">
          {s.includes.map(([name, text]) => <li key={name} data-reveal><h3 className="text-[21px] leading-tight font-medium tracking-[-0.025em]">{name}</h3><p className="mt-2 text-[17px] leading-relaxed text-muted-foreground">{text}</p></li>)}
        </ul>
      </section>

      <section id="proof" className="mt-20 bg-sand py-20 lg:mt-32 lg:py-28">
        <div className="wrap grid gap-8 lg:grid-cols-12">
          <h2 data-reveal className="title lg:col-span-5">{s.proofTitle}</h2>
          <div data-reveal className="space-y-5 text-[19px] leading-relaxed tracking-[-0.01em] lg:col-span-7">
            {s.proof.map((p) => <p key={p}>{p}</p>)}
            <a href={s.proofLink[0]} className="link inline-flex items-center gap-1.5 py-1">{s.proofLink[1]}<IconArrowRight className="size-5" stroke={1.75} /></a>
          </div>
        </div>
      </section>

      <section id="scope" className="wrap grid gap-8 py-20 lg:grid-cols-12 lg:py-32">
        <h2 data-reveal className="title lg:col-span-5">{s.scopeTitle}</h2>
        <ul data-reveal className="space-y-4 text-[19px] leading-snug tracking-[-0.01em] lg:col-span-7">
          {s.scope.map((x) => <li key={x} className="flex gap-3"><IconCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" stroke={1.75} />{x}</li>)}
        </ul>
      </section>

      <Faq title="Вопросы" items={s.faq} />

      <section id="want" className="wrap">
        <div data-reveal className="flex flex-col items-start justify-between gap-8 rounded-[28px] bg-sand p-7 sm:p-10 lg:flex-row lg:items-end lg:p-14">
          <div><h2 className="title max-w-[40rem]">{t.contact.title}</h2><p className="lead mt-4 max-w-[34rem]"><b>{t.contact.lead[0]}</b> {t.contact.lead[1]}</p></div>
          <div className="shrink-0">{write}</div>
        </div>
        <h2 className="mt-16 text-[26px] leading-tight font-medium tracking-[-0.03em]">Часто берут вместе</h2>
        <ul className="mt-5 grid gap-3 lg:grid-cols-3">
          {s.related.map((slug) => services.find((x) => x.slug === slug)!).map((r) => (
            <li key={r.slug}><a href={`/services/${r.slug}/`} className="block h-full rounded-[24px] bg-sand p-6 transition-colors duration-200 hover:bg-sand-strong"><span className="block text-[21px] leading-tight font-medium tracking-[-0.025em]">{r.name}</span><span className="mt-1.5 block text-[15px] leading-snug text-muted-foreground">{r.short}</span></a></li>
          ))}
        </ul>
      </section>
    </>
  )
}
