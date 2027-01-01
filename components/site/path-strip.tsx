"use client"

import * as React from "react"
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"

type Step = { time: string; title: string; text: string; alt: string }

/** Путь в картинках: лента листается пальцем, колесом, клавишами и стрелками. */
export function PathStrip({ title, steps, labels }: { title: string; steps: Step[]; labels: { back: string; next: string } }) {
  const list = React.useRef<HTMLOListElement>(null)
  const [edge, setEdge] = React.useState({ start: true, end: false })
  const read = () => {
    const el = list.current
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 })
  }
  React.useEffect(() => { read(); addEventListener("resize", read); return () => removeEventListener("resize", read) }, [])
  const go = (side: 1 | -1) => {
    const el = list.current!
    const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
    el.scrollBy({ left: side * step * Math.max(1, Math.floor((el.clientWidth * 0.7) / step)) })
  }
  return (
    <div className="pt-20 lg:pt-28">
      <div className="wrap flex items-end justify-between gap-6" data-reveal>
        <h3 className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-[550] tracking-[-0.035em]">{title}</h3>
        <div className="flex gap-2 max-sm:hidden [html:not(.ready)_&]:hidden">
          <Button variant="outline" rounded size="icon" className="size-11" aria-label={labels.back} disabled={edge.start} onClick={() => go(-1)}><IconArrowLeft className="size-5" stroke={1.75} /></Button>
          <Button variant="outline" rounded size="icon" className="size-11" aria-label={labels.next} disabled={edge.end} onClick={() => go(1)}><IconArrowRight className="size-5" stroke={1.75} /></Button>
        </div>
      </div>
      <ol ref={list} onScroll={read} tabIndex={0} aria-label={title} className="strip mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 outline-none motion-safe:scroll-smooth [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset lg:mt-10 lg:gap-5">
        {steps.map((s, i) => (
          <li key={s.time} className="w-[17rem] shrink-0 snap-start sm:w-[21rem] lg:w-[23.5rem]">
            <img src={`/assets/path/${i + 1}.webp`} alt={s.alt} width={800} height={1000} loading="lazy" decoding="async" draggable={false} className="aspect-[4/5] w-full rounded-[24px] bg-sand-strong object-cover" />
            <p className="mt-4 text-[15px] text-muted-foreground">{s.time}</p>
            <p className="mt-1 text-[21px] leading-tight font-medium tracking-[-0.025em]">{s.title}</p>
            <p className="mt-1.5 max-w-[20rem] text-[17px] leading-snug text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
