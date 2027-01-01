"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** Expandable region. Plays the open or close cue on user toggles; `open` and `defaultOpen` work as usual. */
function Collapsible({ onOpenChange, ...props }: CollapsiblePrimitive.Root.Props) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      onOpenChange={(open, details) => {
        onOpenChange?.(open, details)
        if (!details.isCanceled) play(open ? "open" : "close")
      }}
      {...props}
    />
  )
}

/** Icon-only raised toggle (secondary, 36px). Give it an `aria-label`. */
function CollapsibleTrigger({ className, ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(buttonVariants({ variant: "secondary", size: "icon-lg" }), className)}
      {...props}
    />
  )
}

/** Panel whose height animates; unmounted when closed, so hidden content cannot take focus. */
function CollapsibleContent({ className, ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn("sx-collapsible-content overflow-hidden", className)}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
