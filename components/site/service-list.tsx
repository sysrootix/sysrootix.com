"use client"

import * as React from "react"
import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react"

import type { Lang } from "@/content/home"
import { cn } from "@/lib/utils"
import { ServiceArt, type Art } from "./service-art"

/** Список услуг. На широком экране картинка справа меняется вместе с выбранной строкой, на телефоне своя у каждой. */
export function ServiceList({ rows, lang }: { rows: { art: Art; name: string; text: string; url: string; out: boolean }[]; lang: Lang }) {
  const [now, setNow] = React.useState(0)
  return (
    <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-12 lg:items-stretch lg:gap-8">
      <ul className="space-y-10 lg:col-span-6 lg:-mx-6 lg:space-y-0">
        {rows.map((r, i) => (
          <li key={r.art} data-reveal style={{ "--d": `${i * 40}ms` } as React.CSSProperties}>
            <a href={r.url} {...(r.out ? { target: "_blank", rel: "noopener" } : {})} onPointerEnter={() => setNow(i)} onFocus={() => setNow(i)}
              className={cn("group block rounded-[24px] outline-none transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:px-6 lg:py-5", now === i && "lg:bg-sand")}>
              <span aria-hidden className="block lg:hidden"><ServiceArt art={r.art} lang={lang} className="mb-5 h-[18rem] rounded-[24px] sm:h-[26rem]" /></span>
              <span className="flex items-center justify-between gap-5">
                <span>
                  <span className="block text-[26px] leading-tight font-medium tracking-[-0.03em] lg:text-[28px]">{r.name}</span>
                  <span className="mt-1.5 block max-w-[30rem] text-[17px] leading-snug text-muted-foreground">{r.text}</span>
                </span>
                <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-sand transition-[background-color,color] duration-200", now === i ? "lg:bg-primary lg:text-primary-foreground" : "lg:bg-transparent lg:text-muted-foreground")}>{r.out ? <IconArrowUpRight className="size-5" stroke={1.75} /> : <IconArrowRight className="size-5" stroke={1.75} />}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div data-reveal aria-hidden className="relative hidden min-h-[36rem] overflow-hidden rounded-[28px] lg:col-span-6 lg:block">
        {rows.map((r, i) => <ServiceArt key={r.art} art={r.art} lang={lang} className={cn("absolute inset-0 transition-[opacity,visibility] duration-300", now === i ? "visible opacity-100" : "invisible opacity-0")} />)}
      </div>
    </div>
  )
}
