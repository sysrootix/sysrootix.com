"use client"

import * as React from "react"

import { Heatmap } from "@/components/ui/heatmap"
import { home, type Lang } from "@/content/home"

/** Год на GitHub. На узком экране видна последняя половина года, чтобы квадраты не мельчили. */
export function Activity({ days, lang }: { days: [string, number][]; lang: Lang }) {
  const t = home[lang].about
  const [weeks, setWeeks] = React.useState(53)
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const observer = new ResizeObserver(([e]) => setWeeks(Math.max(16, Math.min(53, Math.floor(e.contentRect.width / 12.5)))))
    if (box.current) observer.observe(box.current)
    return () => observer.disconnect()
  }, [])
  // Один рекордный день не должен гасить остальные.
  const sorted = days.map((d) => d[1]).sort((a, b) => a - b)
  return (
    <div ref={box} className="min-w-0">
      <Heatmap data={days.map(([date, value]) => ({ date, value }))} endDate={days[days.length - 1][0]} weeks={weeks} max={sorted[Math.floor(sorted.length * 0.95)]} locale={lang === "ru" ? "ru-RU" : "en-US"} formatValue={t.day} label={lang === "ru" ? "Активность на GitHub по дням" : "GitHub activity by day"} labels={{ less: t.less, more: t.more, empty: t.none }} />
    </div>
  )
}
