import { IconArrowUpRight } from "@tabler/icons-react"

import { home, type Lang } from "@/content/home"
import { SectionHead } from "./bits"
import { Crew } from "./crew"

export function Process({ lang }: { lang: Lang }) {
  const t = home[lang].process
  return (
    <section id="process" className="wrap py-24 lg:py-36">
      <SectionHead title={t.title} lead={t.lead} />
      <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-12">
        <div data-reveal className="overflow-hidden rounded-[24px] lg:col-span-7">
          <img src="/assets/scene/crew.webp" srcSet="/assets/scene/crew-1200.webp 1200w, /assets/scene/crew.webp 2400w" sizes="(max-width: 1023px) 130vw, 1150px" width={2400} height={1351} loading="lazy" decoding="async" alt={t.alt} className="aspect-[4/3] size-full object-cover lg:aspect-auto" />
        </div>
        <div data-reveal style={{ "--d": "90ms" } as React.CSSProperties} className="flex flex-col rounded-[24px] bg-sand p-5 sm:p-7 lg:col-span-5">
          <Crew t={t} />
          <a href="https://github.com/sysrootix/claude-agent-team" target="_blank" rel="noopener" className="link mt-auto flex w-fit items-center gap-1 pt-6 pb-1 text-[15px]">{t.link}<IconArrowUpRight className="size-4" stroke={1.75} /></a>
        </div>
      </div>
    </section>
  )
}
