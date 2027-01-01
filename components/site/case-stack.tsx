"use client"

import * as React from "react"
import { IconArrowRight } from "@tabler/icons-react"

import { cn } from "@/lib/utils"
import { LivingScene } from "./living"

export type DeckCard = { slug: string; name: string; line: string; stack: string; alt: string; url: string }

/** Цвет края обложки: под текстом на телефоне и за картинкой, пока она грузится. */
const edge: Record<string, string> = { bandito: "#070403", ui: "#c6c5c8", "5lb": "#120501", medusa: "#15063f", omut: "#07211f", rootdesk: "#061c19" }

/** Колода кейсов: следующая карточка наезжает на предыдущую, та чуть уходит вглубь. Без скриптов это просто список. */
export function CaseStack({ cards, open, labels }: { cards: DeckCard[]; open: string; labels: { play: string; pause: string } }) {
  const list = React.useRef<HTMLOListElement>(null)
  const [covered, setCovered] = React.useState(0)
  const [front, setFront] = React.useState(-1)

  React.useEffect(() => {
    const items = [...list.current!.children] as HTMLElement[]
    let frame = 0
    const read = () => {
      frame = 0
      const box = items.map((n) => n.getBoundingClientRect())
      if (box[0].top > innerHeight || box[box.length - 1].bottom < 0) return
      let under = 0, near = 0
      items.forEach((n, i) => {
        const p = i < items.length - 1 ? Math.min(1, Math.max(0, 1 - (box[i + 1].top - box[i].top) / box[i].height)) : 0
        n.style.setProperty("--p", p.toFixed(3))
        if (p > 0.985) under = i + 1
        if (box[i].top < innerHeight * 0.5) near = i
      })
      setCovered(under)
      setFront(near)
    }
    const ask = () => { frame ||= requestAnimationFrame(read) }
    read()
    addEventListener("scroll", ask, { passive: true })
    addEventListener("resize", ask)
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask) }
  }, [])

  // С клавиатуры карточка могла бы получить фокус под следующей: прокручиваем к её месту в колоде.
  const reveal = (i: number, link: HTMLElement) => {
    if (!link.matches(":focus-visible")) return
    const items = [...list.current!.children] as HTMLElement[]
    const top = parseFloat(getComputedStyle(items[i]).top) || 88
    const gap = parseFloat(getComputedStyle(list.current!).rowGap) || 0
    const before = items.slice(0, i).reduce((sum, n) => sum + n.offsetHeight + gap, 0)
    scrollTo({ top: list.current!.getBoundingClientRect().top + scrollY + before - top })
  }

  return (
    <ol ref={list} className="deck mt-10 grid gap-5 lg:mt-14 lg:gap-8">
      {cards.map((c, i) => {
        const light = c.slug === "ui"
        return (
          <li key={c.slug} data-case={c.slug} className="deck-card">
            <article style={{ background: edge[c.slug], viewTransitionName: front === i ? `cover-${c.slug}` : undefined }} className={cn("deck-in group relative isolate grid h-full overflow-hidden rounded-[24px] lg:rounded-[32px]", light ? "text-neutral-950" : "text-white")}>
              <div data-cover={c.slug} className={cn("absolute inset-x-0 bottom-0 h-[71%] lg:inset-y-0 lg:right-auto lg:h-full lg:w-full", c.slug === "rootdesk" && "lg:left-[9%]")}>
                <div className="deck-cover absolute inset-0">
                  <img src={`/assets/case/${c.slug}-1200.webp`} srcSet={`/assets/case/${c.slug}-1200.webp 1200w, /assets/case/${c.slug}.webp 2400w`} sizes="(max-width: 1023px) 170vw, 1250px" width={2400} height={1351} loading="lazy" decoding="async" alt={c.alt} className="size-full object-cover object-[74%_50%]" />
                  <LivingScene name={`cover-${c.slug}`} find={`[data-cover="${c.slug}"] img`} labels={labels} idle={i < covered} className="object-[74%_50%]" button={cn("absolute right-3 bottom-3 z-30 lg:bottom-5", c.slug === "rootdesk" ? "lg:right-[calc(9%+1.25rem)]" : "lg:right-5")} />
                </div>
              </div>
              {/* Без relative: ссылка внутри растягивается на всю карточку, а кнопка паузы остаётся над ней. */}
              <div className="z-10 flex h-full flex-col items-start p-6 sm:p-9 lg:w-[38%] lg:p-12">
                <h3 className="text-[clamp(2.5rem,1.6rem+3.4vw,4.75rem)] leading-none font-[550] tracking-[-0.045em]">
                  <a href={c.url} data-ev={`case-${c.slug}`} onFocus={(e) => reveal(i, e.currentTarget)} className="outline-none after:absolute after:inset-0 after:z-20 after:rounded-[24px] focus-visible:after:ring-[4px] focus-visible:after:ring-ring focus-visible:after:ring-inset lg:after:rounded-[32px]">{c.name}</a>
                </h3>
                <p className={cn("mt-3 max-w-[22rem] text-[18px] leading-snug tracking-[-0.012em] lg:mt-5 lg:text-[22px]", light ? "text-neutral-800" : "text-white/85")}>{c.line}</p>
                <span aria-hidden className={cn("mt-auto hidden h-12 items-center gap-2 rounded-full pr-4 pl-6 text-[16px] font-medium transition-[gap] duration-300 ease-out group-hover:gap-3.5 lg:flex", light ? "bg-neutral-950 text-white" : "bg-white text-neutral-950")}>{open}<IconArrowRight className="size-5" stroke={1.75} /></span>
              </div>
              <span aria-hidden className={cn("absolute bottom-3 left-3 z-10 flex h-11 items-center gap-1.5 rounded-full pr-3.5 pl-5 text-[15px] font-medium lg:hidden", light ? "bg-neutral-950 text-white" : "bg-white text-neutral-950")}>{open}<IconArrowRight className="size-[18px]" stroke={1.75} /></span>
              <i aria-hidden className="deck-shade pointer-events-none absolute inset-0 z-40 bg-black" />
            </article>
          </li>
        )
      })}
    </ol>
  )
}
