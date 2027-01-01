import * as React from "react"

import { cn } from "@/lib/utils"

type KbdSize = "sm" | "md" | "lg" | "xl"

const sizes: Record<KbdSize, string> = {
  sm: "h-4 rounded-[6px] px-1 text-[10px] leading-[15px]",
  md: "h-5 rounded-[6px] px-1 text-xs leading-4",
  lg: "h-6 rounded-lg px-1.5 text-[13px] leading-[19.5px]",
  xl: "h-7 rounded-[10px] px-2 text-sm leading-5",
}

/** Keyboard key cap. Pick a `size` to match the surrounding text. */
function Kbd({
  size = "xl",
  className,
  ...props
}: React.ComponentProps<"kbd"> & { size?: KbdSize }) {
  return (
    <kbd
      data-slot="kbd"
      data-size={size}
      className={cn(
        "inline-flex items-center justify-center border border-border bg-muted font-sans font-normal text-foreground select-none",
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}

/** Row of key caps, spaced 4px apart. */
function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1 text-base leading-6 text-foreground", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
export type { KbdSize }
