"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@/lib/utils"

/**
 * Wrap the app (or a toolbar) once. The first tooltip waits `delay`; moving to a neighbouring
 * trigger within the provider's timeout opens the next one with no delay at all.
 */
function TooltipProvider({ delay = 0, closeDelay = 140, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay} {...props} />
}

function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root {...props} />
}

/** Renders a <button>. Pass `render={<Button />}` to reuse one of our buttons. */
function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding">

function TooltipContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "center",
  alignOffset = 0,
  collisionPadding,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        className="sx-tooltip-positioner z-110"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "sx-tooltip max-w-[min(20rem,var(--available-width))] gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] leading-[1.5]",
            "has-[[data-slot^=kbd]]:pr-1.5",
            "bg-foreground text-background dark:bg-popover dark:text-popover-foreground",
            className,
          )}
          {...props}
        >
          <TooltipPrimitive.Viewport className="sx-tooltip-viewport">{children}</TooltipPrimitive.Viewport>
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
export type { TooltipContentProps }
