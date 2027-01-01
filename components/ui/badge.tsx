import * as React from "react"

import { cn } from "@/lib/utils"

type BadgeVariant = "blue" | "green" | "amber" | "neutral"

/** Compact status or category label. Tinted by `variant`; neutral is the default. */
function Badge({
  variant = "neutral",
  className,
  ...props
}: React.ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn(
        "sx-badge group/badge relative isolate inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full border border-transparent px-2 text-sm leading-5 whitespace-nowrap text-(--badge-fg)",
        className,
      )}
      {...props}
    />
  )
}

export { Badge }
export type { BadgeVariant }
