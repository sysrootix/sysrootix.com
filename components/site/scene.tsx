"use client"

import * as React from "react"
import { IconMoon, IconSun, IconSunrise, IconSunset2 } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { SKIES, type Sky } from "@/lib/sky"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"
import { LivingScene } from "./living"

const icons = { morning: IconSunrise, day: IconSun, evening: IconSunset2, night: IconMoon }
const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sky"] })
  return () => observer.disconnect()
}
/** Время суток на сцене. Меняет его только SkySwitch, читают сцена и чат. */
export const useSky = () =>
  React.useSyncExternalStore<Sky>(subscribe, () => (document.documentElement.dataset.sky as Sky) || "evening", () => "evening")

export function SkySwitch({ labels, className }: { labels: Record<Sky | "label", string>; className?: string }) {
  const shown = useSky()
  const [next, setNext] = React.useState<Sky | null>(null)
  const sky = next ?? shown
  const wanted = React.useRef(sky)
  const pick = async (next: Sky) => {
    const root = document.documentElement
    if (next === root.dataset.sky) { wanted.current = next; setNext(null); return }
    play("select", { index: SKIES.indexOf(next) })
    track("sky", { to: next })
    wanted.current = next
    setNext(next)
    // Сначала догружаем картинку, потом меняем: под ней остаётся прежняя, пустоты не видно.
    const img = document.querySelector<HTMLImageElement>(`.sky > [data-sky="${next}"] img`)
    if (img) { img.loading = "eager"; await img.decode().catch(() => {}) }
    if (wanted.current !== next) return
    root.dataset.skyFrom = root.dataset.sky || "evening"
    root.dataset.sky = next
    setNext(null)
  }
  return (
    <div role="radiogroup" aria-label={labels.label} className={cn("flex gap-0.5 rounded-full bg-black/45 p-1 text-white", className)}
      onKeyDown={(e) => {
        const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
        if (!step) return
        e.preventDefault()
        const next = SKIES[(SKIES.indexOf(sky) + step + 4) % 4]
        void pick(next)
        e.currentTarget.querySelector<HTMLElement>(`[data-to="${next}"]`)?.focus()
      }}>
      {SKIES.map((s) => {
        const Icon = icons[s]
        return (
          <button key={s} type="button" role="radio" data-to={s} aria-checked={sky === s} tabIndex={sky === s ? 0 : -1} aria-label={labels[s]} title={labels[s]} onClick={() => pick(s)}
            className={cn("grid size-10 cursor-pointer place-items-center rounded-full outline-none transition-[background-color,color] duration-200 focus-visible:ring-[3px] focus-visible:ring-white/60", sky === s ? "bg-white text-black" : "text-white/80 hover:text-white")}>
            <Icon className="size-[18px]" stroke={1.75} />
          </button>
        )
      })}
    </div>
  )
}

/** Движение на первом экране: для каждого времени суток свой холст. */
export function HeroLife({ labels }: { labels: { play: string; pause: string } }) {
  const sky = useSky()
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[10/9] sm:aspect-[16/10] lg:inset-0 lg:aspect-auto">
      <div className="absolute inset-0 overflow-hidden rounded-[24px] lg:rounded-[28px]">
        <LivingScene key={sky} name={sky} find={`.sky > [data-sky="${sky}"] img`} labels={labels} className="object-[50%_78%] lg:object-[100%_70%]" button="pointer-events-auto absolute top-4 left-3 z-3 lg:top-auto lg:right-[13.5rem] lg:bottom-6 lg:left-auto" />
      </div>
    </div>
  )
}
