import { SITE, home, href, type Lang } from "@/content/home"
import { faqLd, person, updated } from "@/lib/seo"
import { About } from "./about"
import { Cases } from "./cases"
import { Contact } from "./contact"
import { Faq } from "./faq"
import { Hero } from "./hero"
import { Ld } from "./ld"
import { Process } from "./process"
import { Results } from "./results"
import { Services } from "./services"
import { Stack } from "./stack"

export function HomePage({ lang }: { lang: Lang }) {
  const t = home[lang], url = SITE + href(lang, "/")
  return (
    <>
      <Ld graph={[
        { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "sysrootix", inLanguage: ["ru", "en"], publisher: { "@id": `${SITE}/#nikita` } },
        { "@type": "ProfilePage", "@id": `${url}#page`, url, name: t.title, description: t.description, inLanguage: lang, dateModified: updated, isPartOf: { "@id": `${SITE}/#site` }, mainEntity: { "@id": `${SITE}/#nikita` } },
        person(lang), faqLd(t.faq.items),
      ]} />
      <Hero lang={lang} />
      <About lang={lang} />
      <Stack lang={lang} />
      <Cases lang={lang} />
      <Results lang={lang} />
      <Process lang={lang} />
      <Services lang={lang} />
      <Faq title={t.faq.title} items={t.faq.items} art={{ alt: t.faq.alt, play: t.hero.play, pause: t.hero.pause }} />
      <Contact lang={lang} />
    </>
  )
}
