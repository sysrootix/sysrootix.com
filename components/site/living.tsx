"use client"

import * as React from "react"
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-react"

import type { living as Living } from "@/lib/living"
import type { Sky } from "@/lib/sky"
import { cn } from "@/lib/utils"

/** Часть полного кадра, которая видна на узкой версии картинки. */
const narrow: [number, number, number, number] = [0.411, 0, 0.518, 1]
const full: [number, number, number, number] = [0, 0, 1, 1]

/** Пауза одна на весь сайт: остановили одну картинку, остановились все. */
const pause = { on: false, all: new Set<() => void>() }
const usePaused = () => React.useSyncExternalStore((notify) => { pause.all.add(notify); return () => pause.all.delete(notify) }, () => pause.on, () => false)

/** На этой ширине <picture> берёт другую картинку, поэтому холст собирается заново. */
const WIDE = "(min-width: 1024px)"
const subscribeWide = (notify: () => void) => { const m = matchMedia(WIDE); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify) }

/** Холст поверх картинки `find`. Включается после загрузки страницы и только когда сцена на экране.
 *  `idle` останавливает сцену, пока её закрывает другая карточка. */
export function LivingScene({ name, find, className, button, labels, idle = false }: { name: Sky | "end" | "faq" | `cover-${string}`; find: string; className?: string; button?: string; labels: { play: string; pause: string }; idle?: boolean }) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const run = React.useRef<ReturnType<typeof Living>>(null)
  const visible = React.useRef(false)
  const [shown, setShown] = React.useState<string | null>(null)
  const wide = React.useSyncExternalStore(subscribeWide, () => matchMedia(WIDE).matches, () => true)
  const key = `${name}-${wide}`
  const paused = usePaused()
  const still = React.useRef(false)
  const sync = React.useCallback(() => { if (run.current) { if (visible.current && !still.current && !document.hidden) run.current.play(); else run.current.stop() } }, [])

  React.useEffect(() => { still.current = paused || idle; sync() }, [paused, idle, sync])

  React.useEffect(() => {
    const node = canvas.current
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!node || saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let gone = false, starting = false, fade: ReturnType<typeof setTimeout>
    const start = async () => {
      if (starting || gone) return
      starting = true
      if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true }))
      await new Promise((r) => setTimeout(r, 500))
      const img = document.querySelector<HTMLImageElement>(find)
      if (!img || gone) return
      img.loading = "eager"
      await img.decode().catch(() => {})
      const [{ living }, film] = await Promise.all([
        import("@/lib/living"),
        name.startsWith("cover-") ? import("@/lib/living-covers").then((m) => m.cover(name.slice(6))) : import("@/lib/living-room").then((m) => m.room(name as Sky | "end" | "faq")),
      ])
      if (gone || !img.naturalWidth) return
      run.current = living(node, img, film, img.naturalWidth / img.naturalHeight < 1.2 ? narrow : full, () => setShown(null))
      if (!run.current) return
      run.current.at(0)
      fade = setTimeout(() => setShown(key), 60)
      sync()
    }
    const observer = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; if (e.isIntersecting) void start(); sync() }, { rootMargin: "80px" })
    observer.observe(node)
    document.addEventListener("visibilitychange", sync)
    return () => { gone = true; clearTimeout(fade); observer.disconnect(); document.removeEventListener("visibilitychange", sync); run.current?.end(); run.current = null }
  }, [name, find, sync, key])

  const on = shown === key
  return (
    <>
      <canvas key={key} ref={canvas} aria-hidden data-film={name} className={cn("pointer-events-none absolute inset-0 z-2 size-full object-cover transition-opacity duration-500", on ? "opacity-100" : "opacity-0", className)} />
      {on && (
        <button type="button" aria-label={paused ? labels.play : labels.pause} title={paused ? labels.play : labels.pause}
          onClick={() => { pause.on = !pause.on; pause.all.forEach((notify) => notify()) }}
          className={cn("grid size-10 cursor-pointer place-items-center rounded-full bg-black/45 text-white outline-none transition-colors duration-150 hover:bg-black/65 focus-visible:ring-[3px] focus-visible:ring-white/60", button)}>
          {paused ? <IconPlayerPlayFilled className="size-4" /> : <IconPlayerPauseFilled className="size-4" />}
        </button>
      )}
    </>
  )
}
