"use client"

import * as React from "react"
import type { VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button"
import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

/** Ссылка с видом кнопки. Обычный Button без нативной кнопки ставит role="button", а для перехода нужна обычная ссылка. */
export function LinkButton({ variant = "default", size = "lg", rounded = true, className, onClick, children, ...props }: React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>) {
  return (
    <a data-slot="button" data-variant={variant} data-size={size} className={cn(buttonVariants({ variant, size, rounded }), className)} onClick={(e) => { play("tap"); onClick?.(e) }} {...props}>
      <span data-slot="button-label" className="sx-button-label relative inline-flex grow items-center justify-center gap-[inherit]">{children}</span>
    </a>
  )
}
