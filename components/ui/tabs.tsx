"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

/** `pill`: a sliding capsule behind the selected tab. `underline`: a bar under it. */
type TabsIndicatorStyle = "pill" | "underline"
/** `active`: only the selected tab shows its icon. `all`: every tab. `none`: no icons. */
type TabsIconMode = "active" | "all" | "none"

type TabsRootProps = TabsPrimitive.Root.Props & {
  /** Plays the select cue when the selection changes. `false` silences it. */
  sound?: boolean
}

type TabsListProps = TabsPrimitive.List.Props & {
  indicator?: TabsIndicatorStyle
  /** Solid indicator with inverted text instead of the soft one. Pill only. */
  flat?: boolean
  icons?: TabsIconMode
}

type TabsTriggerProps = TabsPrimitive.Tab.Props & {
  /** Icon shown before the label. Its visibility follows `icons` on the list. */
  icon?: React.ReactNode
}

type TabsContentProps = TabsPrimitive.Panel.Props

/* ───────────────────────────── indicator motion */

/** Stiffness of the edge that leads and of the one that trails. Both springs are critically damped: no overshoot. */
const LEAD = 1000
const TRAIL = 360
/** The capsule never gets thinner than this while its edges cross paths (px). */
const MIN_SIZE = 2

type Edges = { start: number; end: number }
type Box = { x: Edges; y: Edges }

const measure = (tab: HTMLElement): Box => ({
  x: { start: tab.offsetLeft, end: tab.offsetLeft + tab.offsetWidth },
  y: { start: tab.offsetTop, end: tab.offsetTop + tab.offsetHeight },
})

/**
 * Moves the capsule to the selected tab like a drop of liquid: the edge facing the destination leaves first on a stiff
 * spring, the other edge follows on a softer one, so the capsule stretches on the way and settles back to the tab's size.
 * Both springs are critically damped, so there is no overshoot, and each keeps its velocity when a click interrupts it.
 *
 * A CSS transition cannot do this: it has one duration for left and width, and the icons change the tabs' widths while
 * the capsule travels, so the target moves every frame and the transition keeps restarting. Here every frame steps the
 * springs towards wherever the selected tab is right now, so all four edges settle together on the final geometry.
 */
function useLiquidPill() {
  const pillRef = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const pill = pillRef.current
    const list = pill?.closest<HTMLElement>('[data-slot="tabs-list"]')
    if (!pill || !list) return

    const selected = () => list.querySelector<HTMLElement>(':scope > [role="tab"][data-active]')
    const write = ({ x, y }: Box) => {
      pill.style.setProperty("--active-tab-left", `${x.start}px`)
      pill.style.setProperty("--active-tab-width", `${x.end - x.start}px`)
      pill.style.setProperty("--active-tab-top", `${y.start}px`)
      pill.style.setProperty("--active-tab-height", `${y.end - y.start}px`)
    }

    let tab = selected()
    let shown: Box | null = tab ? measure(tab) : null
    if (shown) write(shown)

    // Spring state per edge: velocity, and which edge of each axis leads (set when the move starts).
    const velocity = { xs: 0, xe: 0, ys: 0, ye: 0 }
    const leads = { x: "end" as keyof Edges, y: "end" as keyof Edges }
    let frame = 0
    let last = 0

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const settle = (box: Box) => {
      stop()
      velocity.xs = velocity.xe = velocity.ys = velocity.ye = 0
      write((shown = box))
    }

    // One axis, one edge: a critically damped spring towards `to`, stepped in small fixed slices so a slow frame stays stable.
    const step = (from: number, to: number, v: number, k: number, dt: number): [number, number] => {
      const c = 2 * Math.sqrt(k)
      let x = from
      let vel = v
      for (let t = 0; t < dt; t += 1 / 240) {
        const h = Math.min(1 / 240, dt - t)
        vel += (-k * (x - to) - c * vel) * h
        x += vel * h
      }
      return [x, vel]
    }

    const tick = (now: number) => {
      frame = 0
      const target = tab && shown ? measure(tab) : null
      if (!target || !shown) return
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now

      const next: Box = { x: { ...shown.x }, y: { ...shown.y } }
      let moving = false
      for (const axis of ["x", "y"] as const) {
        const [sKey, eKey] = axis === "x" ? (["xs", "xe"] as const) : (["ys", "ye"] as const)
        const startLeads = leads[axis] === "start"
        const [s, vs] = step(shown[axis].start, target[axis].start, velocity[sKey], startLeads ? LEAD : TRAIL, dt)
        const [e, ve] = step(shown[axis].end, target[axis].end, velocity[eKey], startLeads ? TRAIL : LEAD, dt)
        velocity[sKey] = vs
        velocity[eKey] = ve
        next[axis] = { start: s, end: Math.max(e, s + MIN_SIZE) }
        if (Math.abs(s - target[axis].start) > 0.05 || Math.abs(e - target[axis].end) > 0.05 || Math.abs(vs) > 0.5 || Math.abs(ve) > 0.5) moving = true
      }

      if (moving) {
        write((shown = next))
        frame = requestAnimationFrame(tick)
      } else {
        settle(target)
      }
    }

    const move = () => {
      const next = selected()
      if (next === tab) return
      tab = next
      if (!next) return stop()
      const target = measure(next)
      if (!shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return settle(target)
      // The edge on the side the capsule is heading to leads.
      for (const axis of ["x", "y"] as const) {
        leads[axis] = target[axis].start + target[axis].end >= shown[axis].start + shown[axis].end ? "end" : "start"
      }
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    // Resizes (fonts, container, icon mode) snap the capsule; while it travels the frames already follow them.
    const resize = new ResizeObserver(() => {
      if (!frame && tab) settle(measure(tab))
    })
    const observeAll = () => {
      resize.disconnect()
      resize.observe(list)
      list.querySelectorAll(':scope > [role="tab"]').forEach((el) => resize.observe(el))
    }
    observeAll()

    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) {
        observeAll()
        if (tab && !frame) settle(measure(tab))
      }
      move()
    })
    mutations.observe(list, { subtree: true, childList: true, attributeFilter: ["data-active"] })

    return () => {
      stop()
      resize.disconnect()
      mutations.disconnect()
    }
  }, [])

  return pillRef
}

/* ───────────────────────────── root, list */

function Tabs({ className, sound = true, onValueChange, ...props }: TabsRootProps) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      // Sized by its tabs but never wider than the space around it, so a long list scrolls inside itself.
      className={cn("w-max max-w-full", className)}
      onValueChange={(value, details) => {
        onValueChange?.(value, details)
        if (sound && !details.isCanceled) play("select")
      }}
      {...props}
    />
  )
}

function TabsList({ className, indicator = "pill", flat = false, icons = "active", children, ...props }: TabsListProps) {
  const pillRef = useLiquidPill()
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-indicator={indicator}
      data-flat={flat || undefined}
      data-icons={icons}
      className={cn("sx-tabs-list", className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator data-slot="tabs-indicator" className="sx-tabs-indicator">
        <span ref={pillRef} data-slot="tabs-pill" className="sx-tabs-pill" aria-hidden />
      </TabsPrimitive.Indicator>
    </TabsPrimitive.List>
  )
}

/* ───────────────────────────── trigger, content */

function TabsTrigger({ className, icon, children, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab data-slot="tabs-trigger" className={cn("sx-tabs-trigger", className)} {...props}>
      {icon !== undefined && (
        <span data-slot="tabs-icon" className="sx-tabs-icon" aria-hidden>
          <span className="sx-tabs-icon-inner">{icon}</span>
        </span>
      )}
      {children}
    </TabsPrimitive.Tab>
  )
}

function TabsContent({ className, ...props }: TabsContentProps) {
  return <TabsPrimitive.Panel data-slot="tabs-content" className={cn("sx-tabs-content flex-1 outline-none", className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
export type { TabsRootProps, TabsListProps, TabsTriggerProps, TabsContentProps, TabsIndicatorStyle, TabsIconMode }
