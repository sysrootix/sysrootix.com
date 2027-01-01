import { Contact } from "@/components/site/contact"
import { Ld } from "@/components/site/ld"
import { Services } from "@/components/site/services"
import { SITE } from "@/content/home"
import { services } from "@/content/services"
import { crumbs, person, seo } from "@/lib/seo"

export const metadata = seo({
  lang: "ru", path: "/services/", image: "home",
  title: "Услуги: приложения, Telegram, CRM, 1С, сайты и ИИ-агенты | sysrootix",
  description: "Шесть вещей, которые делаю для бизнеса: мобильные приложения, Telegram Mini App, бонусы и CRM, интеграция с 1С, сайты и ИИ-агенты. Хабаровск, удалённо.",
})

export default function Page() {
  return (
    <div className="pt-10 md:pt-16">
      <Ld graph={[
        { "@type": "ItemList", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}/` })) },
        person("ru"), crumbs([["Главная", "/"], ["Услуги", "/services/"]]),
      ]} />
      <Services lang="ru" heading="h1" />
      <Contact lang="ru" />
    </div>
  )
}
