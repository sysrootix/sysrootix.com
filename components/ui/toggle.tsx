"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type ToggleProps = TogglePrimitive.Props & {
  /** Plays the on/off cue when pressed. `false` silences it. */
  sound?: boolean
}

/** A two-state button. Alone it keeps its own pressed state; inside a ToggleGroup the group owns it. */
function Toggle({ className, sound = true, onPressedChange, ...props }: ToggleProps) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(
        "sx-toggle relative inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-1 rounded-[10px] px-2 text-sm leading-5 font-normal whitespace-nowrap text-foreground outline-none select-none",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      onPressedChange={(pressed, details) => {
        onPressedChange?.(pressed, details)
        if (sound && !details.isCanceled) play(pressed ? "toggleOn" : "toggleOff")
      }}
      {...props}
    />
  )
}

export { Toggle }
export type { ToggleProps }
