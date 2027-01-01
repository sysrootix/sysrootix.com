"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

import { cn } from "@/lib/utils"

type TextareaResize = "both" | "vertical" | "horizontal" | "none"

const resizeClass: Record<TextareaResize, string> = {
  both: "resize",
  vertical: "resize-y",
  horizontal: "resize-x",
  none: "resize-none",
}

type TextareaProps = React.ComponentProps<"textarea"> & {
  /** Which directions the user can drag the corner to resize. */
  resize?: TextareaResize
}

/** Multi-line text field. Inside a `Field` it gets its id, name and invalid state automatically. Accepts native textarea props; `resize` picks the drag handle. */
function Textarea({ className, resize = "both", ...props }: TextareaProps) {
  return (
    <FieldPrimitive.Control
      render={<textarea />}
      data-slot="textarea"
      data-resize={resize}
      className={cn(
        "sx-textarea min-h-16 w-full max-w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm leading-5 text-foreground outline-none",
        "transition-[color,background-color,border-color,box-shadow] duration-150 ease-snap",
        "placeholder:text-muted-foreground dark:bg-input/30",
        "focus-visible:border-ring focus-visible:shadow-[inset_0_0_0_0.5px_var(--ring)]",
        "aria-invalid:border-error aria-invalid:focus-visible:shadow-[inset_0_0_0_0.5px_var(--error)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        resizeClass[resize],
        className,
      )}
      // Base UI types the control as an input; the rendered element is a textarea and takes the same props.
      {...(props as FieldPrimitive.Control.Props)}
    />
  )
}

export { Textarea }
export type { TextareaProps, TextareaResize }
