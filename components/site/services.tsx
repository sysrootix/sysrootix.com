import { home, servicesEn, telegram, type Lang } from "@/content/home"
import { services } from "@/content/services"
import { SectionHead } from "./bits"
import type { Art } from "./service-art"
import { ServiceList } from "./service-list"

export function Services({ lang, heading }: { lang: Lang; heading?: "h1" }) {
  const t = home[lang]
  const rows = lang === "ru"
    ? services.map((s) => ({ art: s.slug as Art, name: s.name, text: s.short, url: `/services/${s.slug}/`, out: false }))
    : servicesEn.map(([name, text], i) => ({ art: services[i].slug as Art, name, text, url: telegram(`${t.contact.hi} ${t.contact.needs} ${name}.`), out: true }))
  return (
    <section id="services" className="wrap pb-24 lg:pb-36">
      <SectionHead as={heading} title={t.services.title} lead={t.services.lead} />
      <ServiceList rows={rows} lang={lang} />
    </section>
  )
}
