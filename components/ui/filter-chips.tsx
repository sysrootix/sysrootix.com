"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Toggle } from "@/components/ui/toggle"
import { cn } from "@/lib/utils"

type FilterChip = {
  /** Value the group reports when this chip is pressed. */
  value: string
  label: string
  /** Shown in a small badge after the label. */
  count?: number
}

type FilterChipsProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  items: FilterChip[]
  /** Pressed chip values, controlled. Pass `[]` to clear every chip. */
  value?: string[]
  /** Pressed chip values at first render. */
  defaultValue?: string[]
  /** Called with the new list of pressed values. */
  onChange?: (value: string[]) => void
}

/**
 * A row of filter chips where any number can stay pressed. Neighbouring pressed chips join
 * into one track. Give the group an `aria-label` that names what is being filtered.
 */
function FilterChips({ items, value, defaultValue, onChange, className, ...props }: FilterChipsProps) {
  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? [])
  const pressed = value ?? internal
  const rootRef = React.useRef<HTMLDivElement | null>(null)

  // A pressed chip that starts a new row has no pressed neighbour on its own row, so it must not join the chip
  // before it (that one is on the row above). The flag is measured, because only layout knows where the row breaks.
  const pressedKey = pressed.join("\u0000")
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mark = () => {
      const chips = Array.from(root.querySelectorAll<HTMLElement>("[data-slot=filter-chips-item]"))
      chips.forEach((chip) => chip.removeAttribute("data-row-start"))
      // Taking the join away from a chip can push the one after it onto the next row, so measure again until stable.
      for (let pass = 0; pass < chips.length; pass++) {
        let changed = false
        chips.forEach((chip, i) => {
          if (i === 0 || chip.hasAttribute("data-row-start")) return
          if (chip.offsetTop - chips[i - 1].offsetTop > 1) {
            chip.setAttribute("data-row-start", "")
            changed = true
          }
        })
        if (!changed) break
      }
    }
    mark()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(mark)
    observer.observe(root)
    return () => observer.disconnect()
  }, [items, pressedKey])

  const setPressed = (next: string[]) => {
    if (value === undefined) setInternal(next)
    onChange?.(next)
  }

  return (
    <div
      data-slot="filter-chips"
      role="group"
      ref={rootRef}
      className={cn("sx-filter-chips flex flex-wrap items-center gap-2 p-1", className)}
      {...props}
    >
      {items.map((item) => {
        const isPressed = pressed.includes(item.value)
        return (
          <Toggle
            key={item.value}
            data-slot="filter-chips-item"
            pressed={isPressed}
            onPressedChange={(next, details) => {
              if (details.isCanceled) return
              setPressed(next ? [...pressed, item.value] : pressed.filter((v) => v !== item.value))
            }}
            className="sx-filter-chips-item relative h-8 gap-2 rounded-full pr-1.5 pl-3 text-muted-foreground data-[pressed]:text-foreground"
          >
            {item.label}
            {item.count !== undefined && (
              <Badge className="h-5 min-w-5 justify-center px-1.5 text-xs tabular-nums">{item.count}</Badge>
            )}
          </Toggle>
        )
      })}
    </div>
  )
}

export { FilterChips }
export type { FilterChipsProps, FilterChip }
