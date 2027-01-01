"use client"

import * as React from "react"
import { IconContrast, IconContrastFilled, IconMoon, IconSun } from "@tabler/icons-react"

import { useAppearance } from "@/lib/appearance"
import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type ToggleProps = React.ComponentProps<"button">

const base = cn(
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none [&_svg]:size-[18px]",
  "transition-[background-color,color,scale] duration-150 ease-snap hover:bg-hover hover:text-foreground active:scale-95",
  "focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none",
)

const turn = "transition-[rotate] duration-500 ease-snap motion-reduce:transition-none"

/** Light or dark. The new theme spreads as a circle from the button. */
function ThemeToggle({ className, onClick, labels, ...props }: ToggleProps & { labels?: { light?: string; dark?: string } }) {
  const { theme, setTheme } = useAppearance()
  const dark = theme === "dark"
  const label = dark ? (labels?.light ?? "Light theme") : (labels?.dark ?? "Dark theme")
  return (
    <button
      type="button"
      data-slot="theme-toggle"
      aria-label={label}
      title={label}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        setTheme(dark ? "light" : "dark", e.currentTarget)
        play("notification")
      }}
      className={cn(base, "group", className)}
      {...props}
    >
      {dark ? <IconMoon className={cn(turn, "group-hover:-rotate-12")} /> : <IconSun className={cn(turn, "group-hover:rotate-45")} />}
    </button>
  )
}

/** Neutral or ink colours, with the same reveal. */
function PaletteToggle({ className, onClick, labels, ...props }: ToggleProps & { labels?: { neutral?: string; ink?: string } }) {
  const { palette, setPalette } = useAppearance()
  const ink = palette === "ink"
  const label = ink ? (labels?.neutral ?? "Neutral colours") : (labels?.ink ?? "Ink colours")
  return (
    <button
      type="button"
      data-slot="palette-toggle"
      aria-label={label}
      title={label}
      aria-pressed={ink}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        setPalette(ink ? "neutral" : "ink", e.currentTarget)
        play("notification")
      }}
      className={cn(base, "group", className)}
      {...props}
    >
      {ink ? <IconContrastFilled className={cn(turn, "group-hover:rotate-180")} /> : <IconContrast className={cn(turn, "group-hover:rotate-180")} />}
    </button>
  )
}

export { PaletteToggle, ThemeToggle }
