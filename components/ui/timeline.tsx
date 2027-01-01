"use client"

import * as React from "react"
import { IconChevronDown } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type TimelineTone = "neutral" | "info" | "success" | "warning" | "error"

type TimelineItem = {
  id: string
  title: React.ReactNode
  /** Shown above the title, e.g. "09:14" or "2 min ago". */
  time?: React.ReactNode
  description?: React.ReactNode
  /** Colors the marker. Only status tones carry color. */
  tone?: TimelineTone
  /** Hidden behind a button until the user expands the item. */
  details?: React.ReactNode
}

type TimelineProps = Omit<React.ComponentProps<"ol">, "children"> & {
  items: TimelineItem[]
  /** Items fade in one after another when the list mounts. */
  animate?: boolean
  /** Details collapse behind a button. `false` shows every detail at once. */
  expandable?: boolean
  /** Shown when there are no items. */
  emptyLabel?: React.ReactNode
  /** Visible words of the details button. English by default. */
  labels?: { showDetails?: string; hideDetails?: string }
}

/**
 * A list of events in time order. Each item has a marker, a time, a title and an optional description.
 * Items with `details` expand on a button; the region is `inert` while closed, so its content is out of the tab order.
 */
function Timeline({ items, animate = true, expandable = true, emptyLabel = "No events yet.", labels, className, ...props }: TimelineProps) {
  const baseId = React.useId()
  const [openIds, setOpenIds] = React.useState<ReadonlySet<string>>(() => new Set())

  const toggle = (id: string, open: boolean) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (open) next.add(id)
      else next.delete(id)
      return next
    })
    play(open ? "open" : "close")
  }

  if (items.length === 0) {
    return (
      <p data-slot="timeline-empty" className="text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    )
  }

  return (
    <ol
      data-slot="timeline"
      data-animate={animate || undefined}
      className={cn("sx-timeline", className)}
      {...props}
    >
      {items.map((item, index) => {
        const open = openIds.has(item.id)
        const detailsId = `${baseId}-${item.id}`
        const hasDetails = item.details != null
        return (
          <li
            key={item.id}
            data-slot="timeline-item"
            className="sx-timeline-item"
            style={{ "--sx-i": Math.min(index, 8) } as React.CSSProperties}
          >
            <span data-slot="timeline-marker" data-tone={item.tone ?? "neutral"} className="sx-timeline-marker" aria-hidden />
            <div data-slot="timeline-content" className="sx-timeline-content">
              {item.time != null && (
                <time data-slot="timeline-time" className="sx-timeline-time">
                  {item.time}
                </time>
              )}
              <p data-slot="timeline-title" className="text-sm leading-5 font-medium text-foreground [overflow-wrap:anywhere]">
                {item.title}
              </p>
              {item.description != null && (
                <p data-slot="timeline-description" className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                  {item.description}
                </p>
              )}
              {hasDetails && expandable && (
                <>
                  <button
                    type="button"
                    data-slot="timeline-toggle"
                    aria-expanded={open}
                    aria-controls={detailsId}
                    onClick={() => toggle(item.id, !open)}
                    className="sx-timeline-toggle"
                  >
                    {open ? (labels?.hideDetails ?? "Hide details") : (labels?.showDetails ?? "Show details")}
                    <IconChevronDown className="sx-timeline-chevron" stroke={2} aria-hidden />
                  </button>
                  <div
                    id={detailsId}
                    data-slot="timeline-details"
                    data-open={open || undefined}
                    inert={!open}
                    className="sx-timeline-details"
                  >
                    <div className="sx-timeline-details-inner text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                      {item.details}
                    </div>
                  </div>
                </>
              )}
              {hasDetails && !expandable && (
                <div data-slot="timeline-details" className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                  {item.details}
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { Timeline }
export type { TimelineProps, TimelineItem, TimelineTone }
