import { LinkButton } from "@/components/site/link-button"
import { caseBy } from "@/content/cases"
import { TELEGRAM, home, href, telegram, type Lang } from "@/content/home"
import { SKIES } from "@/lib/sky"
import { Chat } from "./chat"
import { HeroLife, SkySwitch } from "./scene"

export function Hero({ lang }: { lang: Lang }) {
  const t = home[lang]
  return (
    <section id="top" className="wrap pt-8 pb-20 md:pt-12 lg:pb-32">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
        <h1 className="display hero-in lg:col-span-8">{t.hero.h1[0]}<br />{t.hero.h1[1]}</h1>
        <div className="hero-in lg:col-span-4" style={{ "--d": "90ms" } as React.CSSProperties}>
          <p className="lead"><b>{t.hero.lead[0]}</b> {t.hero.lead[1]}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <LinkButton className="h-11 px-6 text-[15px]" href={telegram(t.hero.hello)} data-place="hero" target="_blank" rel="noopener">{t.hero.write}</LinkButton>
            <LinkButton variant="outline" className="h-11 px-6 text-[15px]" href="#cases" data-ev="hero-cases">{t.hero.cases}</LinkButton>
          </div>
        </div>
      </div>

      <div className="hero-in relative mt-8 md:mt-10" style={{ "--d": "180ms" } as React.CSSProperties}>
        <div className="sky relative aspect-[10/9] overflow-hidden rounded-[24px] bg-sand-strong sm:aspect-[16/10] lg:aspect-auto lg:h-[clamp(34rem,calc(100svh-20.5rem),44rem)] lg:rounded-[28px]">
          {SKIES.map((s) => (
            <picture key={s} data-sky={s} className="absolute inset-0">
              <source media="(max-width: 1023px)" srcSet={`/assets/scene/${s}-m.webp`} />
              <img src={`/assets/scene/${s}.webp`} srcSet={`/assets/scene/${s}-1200.webp 1200w, /assets/scene/${s}.webp 2400w`} sizes="(max-width: 1376px) 96vw, 1248px" width={2400} height={1351} loading="lazy" alt={t.hero.alt[s]} className="size-full object-cover object-[50%_78%] lg:object-[100%_70%]" />
            </picture>
          ))}
        </div>
        <HeroLife labels={{ play: t.hero.play, pause: t.hero.pause }} />
        <SkySwitch labels={t.hero.sky} className="absolute top-3 right-3 z-10 lg:top-auto lg:right-5 lg:bottom-5" />
        <Chat t={t.chat} hero={t.hero} telegram={TELEGRAM} works={["bandito", "medusa", "omut"].map((slug) => [href(lang, `/cases/${slug}/`), caseBy(slug).name, `/assets/case/${slug}-s.webp`])} className="relative z-10 mx-3 -mt-14 h-[30rem] lg:absolute lg:inset-y-5 lg:left-5 lg:m-0 lg:h-auto lg:w-[25.5rem]" />
      </div>
    </section>
  )
}
