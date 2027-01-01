"use client"

import * as React from "react"
import { animate, useReducedMotion } from "motion/react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

/* ───────────────────────────── shared helpers (inlined so the component stays one installable file) */

const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value)
const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value))

// Свои названия вместо Intl: у Safari и Node разные строки дат, и React ругается на несовпадение.
const NAMES = {
  ru: { months: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"], days: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"], date: (w: string, d: number, m: string, y: number) => `${w}, ${d} ${m} ${y}` },
  en: { months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], date: (w: string, d: number, m: string, y: number) => `${w}, ${m} ${d}, ${y}` },
}
const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const formatNumber = (value: number | null | undefined) => (finite(value) ? numberFormat.format(value) : "–")

/** Width and height of an element, kept up to date by a ResizeObserver. 0 until measured. */
function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const read = () => {
      const { width, height } = node.getBoundingClientRect()
      setSize((prev) => (Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5 ? prev : { width, height }))
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/**
 * Numbers that glide to their target. A new target mid-flight continues from where the values are on screen,
 * never from the start. With `start` set, the first run (and any new slot) grows from that number; reduced motion jumps.
 */
function useTween(target: number[], enabled = true, start?: number, duration = 0.6): number[] {
  const reduce = useReducedMotion()
  const key = target.join("|")
  const [values, setValues] = React.useState<number[]>(() => (start === undefined ? target : target.map(() => start)))
  const shown = React.useRef(values)
  React.useEffect(() => {
    if (!enabled) return
    const to = target
    const from = to.map((t, i) => shown.current[i] ?? start ?? t)
    if (reduce || from.every((f, i) => f === to[i])) {
      shown.current = to
      setValues(to)
      return
    }
    const controls = animate(0, 1, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (p) => {
        const next = from.map((f, i) => f + (to[i] - f) * p)
        shown.current = next
        setValues(next)
      },
    })
    return () => controls.stop()
  }, [key, enabled, reduce])
  return values.length === target.length ? values : target.map((t, i) => values[i] ?? start ?? t)
}

/** 0 → 1 once, when `enabled` first turns true. Reduced motion jumps to 1. */
function useProgress(enabled: boolean, duration = 0.9) {
  const reduce = useReducedMotion()
  const [progress, setProgress] = React.useState(0)
  React.useEffect(() => {
    if (!enabled) return
    if (reduce) return setProgress(1)
    const controls = animate(0, 1, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setProgress })
    return () => controls.stop()
  }, [enabled, reduce, duration])
  return progress
}

/** Floating readout inside a `relative` box of the given size. Sits beside `at`, on the side with room, and keeps its last reading while it fades out. */
function Tip({ slot, at, open, width, height, children }: { slot: string; at: { x: number; y: number } | null; open: boolean; width: number; height: number; children: React.ReactNode }) {
  const live = open && at ? { at, children } : null
  const last = React.useRef(live)
  React.useEffect(() => {
    if (live) last.current = live
  })
  const current = live ?? last.current
  const ref = React.useRef<HTMLDivElement>(null)
  // Written straight to the style so a pointer move costs one layout read, not a render.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || !current) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    let tx = current.at.x + 14
    if (tx + w > width) tx = current.at.x - 14 - w
    let ty = current.at.y + 10
    if (ty + h > height) ty = current.at.y - 10 - h
    el.style.transform = `translate(${Math.max(0, Math.min(tx, width - w))}px, ${Math.max(0, Math.min(ty, height - h))}px)`
  })
  if (!current) return null
  return (
    <div
      ref={ref}
      aria-hidden
      data-slot={`${slot}-tooltip`}
      data-state={open ? "open" : "closed"}
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 min-w-32 max-w-[min(18rem,100%)] rounded-[10px] border border-border/50 px-2.5 py-1.5 text-xs leading-4 text-foreground shadow-overlay backdrop-blur-md transition-opacity duration-150 ease-out motion-reduce:transition-none",
        "bg-[linear-gradient(135deg,color-mix(in_oklab,var(--background)_82%,transparent),color-mix(in_oklab,var(--chart-3)_9%,color-mix(in_oklab,var(--background)_78%,transparent)))]",
        open ? "opacity-100" : "opacity-0",
      )}
    >
      {current.children}
    </div>
  )
}

/** One line of a tooltip: swatch, name, value. */
function TipRow({ color, name, value }: { color?: string; name: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {color && <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />}
      <span className="min-w-0 truncate text-muted-foreground">{name}</span>
      <span className="ms-auto shrink-0 ps-4 font-pixel tabular-nums">{value}</span>
    </div>
  )
}

type HeatmapDatum = {
  /** `YYYY-MM-DD` or a Date. Several entries for one day add up. */
  date: string | Date
  /** Count for the day. Negative or non-numeric values count as 0. */
  value: number
}

type HeatmapLabels = {
  less?: string
  more?: string
  /** Shown over the grid when `data` is empty. */
  empty?: string
}

type HeatmapProps = Omit<React.ComponentProps<"div">, "children"> & {
  data: HeatmapDatum[]
  /** Most weeks to show. Fewer are shown when the container is too narrow for readable cells. Default 26. */
  weeks?: number
  /** Last day of the grid. Default: the latest day in `data`, or today. */
  endDate?: string | Date
  /** First day of the week: 0 Sunday, 1 Monday. Default 1. */
  weekStart?: 0 | 1
  /** Value of the darkest cell. Default: the largest value shown. */
  max?: number
  /** Language of month and weekday names, a BCP 47 tag. Default `en-US`. */
  locale?: string
  /** How a day's value is written in the tooltip. */
  formatValue?: (value: number) => string
  /** Short description read by screen readers. */
  label?: string
  labels?: HeatmapLabels
  /** Plays a cue when the keyboard moves between days. `false` silences it. */
  sound?: boolean
}

const DAY_MS = 86_400_000
const GAP = 3
const MIN_CELL = 9
const MAX_CELL = 18
const TOP = 18
const LEFT = 30

/** Days since 1970-01-01 for a `YYYY-MM-DD` string or a Date, or null when it is neither. */
function toDay(input: unknown): number | null {
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : Math.floor(Date.UTC(input.getFullYear(), input.getMonth(), input.getDate()) / DAY_MS)
  if (typeof input !== "string") return null
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(input.trim())
  if (!m) return null
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(t) ? null : Math.floor(t / DAY_MS)
}
/** 0 Sunday … 6 Saturday. */
const weekdayOf = (day: number) => (((day + 4) % 7) + 7) % 7

const EMPTY = "color-mix(in oklab, var(--foreground) 7%, transparent)"
/** Colour of a cell at `t` (0 to 1) of the scale. The same ramp paints the legend. */
const shade = (t: number) => (t <= 0 ? EMPTY : `color-mix(in oklab, var(--chart-3) ${Math.round(24 + 76 * Math.pow(Math.min(1, t), 0.8))}%, transparent)`)

/** A grid of days, one column per week, shaded by how much happened. The way to see habit and rhythm over months. */
function Heatmap({
  data,
  weeks = 26,
  endDate,
  weekStart = 1,
  max,
  locale = "en-US",
  formatValue,
  label,
  labels,
  sound = true,
  className,
  style,
  onKeyDown,
  onFocus,
  onBlur,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
  ...props
}: HeatmapProps) {
  const areaRef = React.useRef<HTMLDivElement>(null)
  const { width } = useSize(areaRef)
  const [active, setActive] = React.useState<{ day: number; pointer: { x: number; y: number } | null } | null>(null)
  const text = { less: "Less", more: "More", empty: "No data", ...labels }

  const rows = Array.isArray(data) ? data : []
  const sums = new Map<number, number>()
  let latest = -Infinity
  for (const row of rows) {
    const day = toDay(row?.date)
    if (day === null) continue
    latest = Math.max(latest, day)
    sums.set(day, (sums.get(day) ?? 0) + (finite(row.value) && row.value > 0 ? row.value : 0))
  }
  // The clock is only needed for an empty grid, and is read after mount so a page can be prerendered.
  const [clock, setClock] = React.useState(0)
  React.useEffect(() => setClock(toDay(new Date()) ?? 0), [])
  const endDay = toDay(endDate) ?? (Number.isFinite(latest) ? latest : clock)

  // Fewer weeks when the cells would shrink below readable.
  const room = Math.max(0, width - LEFT)
  const fit = Math.max(1, Math.floor((room + GAP) / (MIN_CELL + GAP)))
  const cols = Math.max(1, Math.min(finite(weeks) ? Math.round(weeks) : 26, fit, 104))
  const cell = clamp((room + GAP) / cols - GAP, MIN_CELL, MAX_CELL)
  const step = cell + GAP
  const lastColStart = endDay - ((weekdayOf(endDay) - weekStart + 7) % 7)
  const gridStart = lastColStart - (cols - 1) * 7
  const total = endDay - gridStart + 1
  // A grid narrower than its container sits in the middle.
  const ox = Math.max(0, (width - (LEFT + cols * step - GAP)) / 2)

  // Index 0 is the last day, so a grid that grows or shrinks at the far end keeps every cell's value.
  const target = Array.from({ length: total }, (_, i) => sums.get(endDay - i) ?? 0)
  const shown = useTween(target, width > 0)
  const entrance = useProgress(width > 0, 1.1)
  const top = Math.max(1, ...target)
  const scale = finite(max) && max > 0 ? max : top
  const write = (v: number) => (formatValue ? formatValue(v) : formatNumber(v))

  const names = NAMES[locale.startsWith("ru") ? "ru" : "en"]
  const monthFormat = { format: (d: Date) => names.months[d.getUTCMonth()] }
  const weekdayFormat = { format: (d: Date) => names.days[d.getUTCDay()] }
  const dateFormat = { format: (d: Date) => names.date(names.days[d.getUTCDay()], d.getUTCDate(), names.months[d.getUTCMonth()], d.getUTCFullYear()) }
  const dayName = (day: number) => dateFormat.format(new Date(day * DAY_MS))

  const act = active && active.day >= gridStart && active.day <= endDay ? active : null
  const colOf = (day: number) => Math.floor((day - gridStart) / 7)
  const rowOf = (day: number) => (day - gridStart) % 7
  const dayAt = (col: number, row: number) => gridStart + col * 7 + row
  const valueOfDay = (day: number) => sums.get(day) ?? 0

  const pick = (e: React.PointerEvent) => {
    const box = areaRef.current?.getBoundingClientRect()
    if (!box) return
    const px = e.clientX - box.left
    const py = e.clientY - box.top
    const col = Math.floor((px - ox - LEFT) / step)
    const row = Math.floor((py - TOP) / step)
    const day = col >= 0 && col < cols && row >= 0 && row < 7 ? dayAt(col, row) : null
    if (day !== null && day <= endDay) setActive({ day, pointer: { x: px, y: py } })
    else if (e.pointerType !== "touch") setActive(null)
  }
  const move = (to: number) => {
    const next = clamp(to, gridStart, endDay)
    if (act?.day !== next) {
      setActive({ day: next, pointer: null })
      if (sound) play("select", { index: next - gridStart })
    }
  }

  const gridHeight = TOP + 7 * step - GAP
  const ready = width > 0
  // Month names above the column where the month starts. A name that would run into the one before it is dropped,
  // except that the first (a month already half over) gives way to the next.
  const months: { col: number; name: string }[] = []
  const gapCols = Math.ceil(34 / step)
  for (let c = 0; c < cols; c++) {
    const month = new Date(dayAt(c, 0) * DAY_MS).getUTCMonth()
    const prev = c === 0 ? -1 : new Date(dayAt(c - 1, 0) * DAY_MS).getUTCMonth()
    if (month === prev) continue
    const entry = { col: c, name: monthFormat.format(new Date(dayAt(c, 0) * DAY_MS)) }
    const before = months[months.length - 1]
    if (!before || c - before.col >= gapCols) months.push(entry)
    else if (before.col === 0) months[months.length - 1] = entry
  }
  const tipDay = act?.day ?? endDay
  const tipAt = act ? (act.pointer ?? { x: ox + LEFT + colOf(act.day) * step + cell / 2, y: TOP + rowOf(act.day) * step + cell / 2 }) : null
  const announce = act ? `${dayName(act.day)}: ${write(valueOfDay(act.day))}` : ""

  return (
    <div
      data-slot="heatmap"
      role="group"
      aria-roledescription="heatmap"
      aria-label={label ?? "Activity"}
      tabIndex={0}
      className={cn("relative flex w-full flex-col gap-3 rounded-lg text-xs leading-4 text-muted-foreground outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}
      style={style}
      onFocus={(e) => {
        onFocus?.(e)
        if (!e.defaultPrevented && e.target === e.currentTarget && e.currentTarget.matches(":focus-visible")) setActive({ day: endDay, pointer: null })
      }}
      onBlur={(e) => {
        onBlur?.(e)
        setActive(null)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const at = act?.day ?? endDay + 1
        const key = e.key
        if (key === "ArrowLeft") (e.preventDefault(), move(at - 7))
        else if (key === "ArrowRight") (e.preventDefault(), move(act ? at + 7 : endDay))
        else if (key === "ArrowUp") (e.preventDefault(), move(at - 1))
        else if (key === "ArrowDown") (e.preventDefault(), move(act ? at + 1 : endDay))
        else if (key === "Home") (e.preventDefault(), move(gridStart))
        else if (key === "End") (e.preventDefault(), move(endDay))
        else if (key === "Escape" && act) (e.preventDefault(), setActive(null))
      }}
      onPointerMove={(e) => (onPointerMove?.(e), pick(e))}
      onPointerDown={(e) => (onPointerDown?.(e), pick(e))}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        if (e.pointerType !== "touch") setActive(null)
      }}
      {...props}
    >
      <div ref={areaRef} data-slot="heatmap-plot" className="relative w-full" style={{ minHeight: TOP + 7 * (MIN_CELL + GAP) - GAP, touchAction: "pan-y" }}>
        {ready && (
          <svg aria-hidden width={width} height={gridHeight} viewBox={`0 0 ${width} ${gridHeight}`} className="block overflow-visible">
            <g transform={`translate(${ox} 0)`}>
            {months.map((m) => (
              <text key={m.col} x={LEFT + m.col * step} y={10} fontSize={11} fill="currentColor">
                {m.name}
              </text>
            ))}
            {[0, 2, 4].map((r) => (
              <text key={r} x={0} y={TOP + r * step + cell / 2 + 3.5} fontSize={10} fill="currentColor">
                {weekdayFormat.format(new Date((3 + ((weekStart + r) % 7)) * DAY_MS))}
              </text>
            ))}
            {Array.from({ length: cols * 7 }, (_, k) => {
              const c = Math.floor(k / 7)
              const r = k % 7
              const day = dayAt(c, r)
              if (day > endDay) return null
              const wave = clamp(entrance * 1.7 - (c / cols) * 0.7, 0, 1)
              const grow = 0.55 + 0.45 * wave
              const size = cell * grow
              const on = act?.day === day
              return (
                <rect
                  key={k}
                  x={LEFT + c * step + (cell - size) / 2}
                  y={TOP + r * step + (cell - size) / 2}
                  width={size}
                  height={size}
                  rx={Math.max(2, cell * 0.24)}
                  fill={shade(shown[endDay - day] / scale)}
                  opacity={wave}
                  stroke={on ? "var(--foreground)" : "none"}
                  strokeWidth={on ? 1.5 : 0}
                />
              )
            })}
            </g>
          </svg>
        )}
        {width > 0 && rows.length === 0 && (
          <div data-slot="heatmap-empty" role="status" className="absolute inset-x-0 top-1/2 grid -translate-y-1/2 place-items-center">
            <span className="rounded-md bg-background/80 px-2 py-0.5 text-sm backdrop-blur-sm">{text.empty}</span>
          </div>
        )}
        {ready && (
          <Tip slot="heatmap" at={tipAt} open={!!act} width={width} height={gridHeight}>
            <TipRow color={shade(valueOfDay(tipDay) / scale)} name={dayName(tipDay)} value={write(valueOfDay(tipDay))} />
          </Tip>
        )}
      </div>
      <div data-slot="heatmap-legend" aria-hidden className="flex items-center justify-end gap-1.5" style={{ paddingInline: Math.min(ox, Math.max(0, width - 220) / 2) }}>
        <span>{text.less}</span>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <span key={t} className="size-2.5 shrink-0 rounded-[3px]" style={{ background: shade(t) }} />
        ))}
        <span>{text.more}</span>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {announce}
      </span>
      {/* A table ignores the 1px of sr-only and widens its parent, so the wrapper is what gets hidden. */}
      <div className="sr-only">
        <table>
          <tbody>
            {[...sums.entries()]
              .filter(([day, v]) => v > 0 && day >= gridStart && day <= endDay)
              .sort((a, b) => a[0] - b[0])
              .map(([day, v]) => (
                <tr key={day}>
                  <th scope="row">{dayName(day)}</th>
                  <td>{write(v)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export { Heatmap }
export type { HeatmapProps, HeatmapDatum, HeatmapLabels }
