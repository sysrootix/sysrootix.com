"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { play, type SoundName } from "@/lib/sound"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "group/button relative isolate inline-flex [perspective:320px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg text-sm font-normal select-none outline-none",
    "transition-[color,box-shadow,translate] duration-150 ease-snap",
    "focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "sx-raise sx-raise-primary",
        destructive: "sx-raise sx-raise-destructive",
        outline: "sx-raise sx-raise-outline",
        secondary: "sx-raise sx-raise-secondary",
        ghost: "sx-button-ghost text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        push: "sx-button-push text-foreground",
      },
      size: {
        default: "h-8 gap-1.5 px-2.5",
        xs: "h-6 gap-1 rounded-md px-2 text-xs",
        sm: "h-7 gap-1 rounded-md px-2.5 text-[0.8rem]",
        lg: "h-9 gap-2 px-4",
        icon: "size-8",
        "icon-sm": "size-7 rounded-md",
        "icon-lg": "size-9",
      },
      rounded: { true: "rounded-full", false: "" },
      flat: { true: "sx-flat", false: "" },
    },
    defaultVariants: { variant: "default", size: "lg", rounded: false, flat: false },
  },
)

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Rolls the label out and a spinner in, and blocks presses. The label keeps its space, so the width does not change. */
    loading?: boolean
    /** Rolls the label when its text changes. Turn it off for a label that ticks (a countdown). Changes less than 1.5 s apart are never animated. */
    animateLabel?: boolean
    /** Interface cue played on press. `false` silences it. Defaults to "tap" ("destructive" for that variant). */
    sound?: SoundName | false
  }

let exitCount = 0
const SWAP_EASE = "cubic-bezier(0.33, 1, 0.68, 1)"
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
/** Without the Web Animations API (old engines, jsdom) a changed label simply changes. */
const canAnimate = () => typeof Element !== "undefined" && typeof Element.prototype.animate === "function"
/** A label that changes faster than this is a ticking value, not a message, so it is left alone. */
const SWAP_GAP_MS = 1500

/** Twelve spokes that fade in turn. Decorative: the button announces its busy state itself. */
function LoadingMark() {
  return (
    <svg aria-hidden viewBox="0.96 0.96 22.08 22.08" fill="currentColor" data-slot="button-spinner" className="size-4 shrink-0">
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x="16"
          y="11.1"
          width="5.2"
          height="1.8"
          rx="0.9"
          transform={`rotate(${i * 30} 12 12)`}
          className="sx-button-spoke"
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
    </svg>
  )
}

/** The words in `children`. Icons and other markup are ignored, so only a change of text swaps the label. */
function textOf(node: React.ReactNode, depth = 0): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (depth > 8 || node == null || typeof node === "boolean") return ""
  if (Array.isArray(node)) return node.map((child) => textOf(child, depth + 1)).join("")
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children, depth + 1)
  return ""
}

/** The label as one string when it is only text; anything else (icons, markup) has no plain form. */
function plainText(node: React.ReactNode): string | null {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node) && node.every((child) => typeof child === "string" || typeof child === "number")) return node.join("")
  return null
}

/**
 * Animates a change of label text: the old content slides out, the new one slides in, and the width follows.
 * Nothing runs on mount or on an ordinary re-render, only when the text itself changes.
 */
function useLabelSwap(children: React.ReactNode, enabled: boolean) {
  const text = textOf(children)
  const label = React.useRef<HTMLSpanElement>(null)
  const content = React.useRef<HTMLSpanElement>(null)
  const exitRef = React.useRef<HTMLSpanElement>(null)
  const width = React.useRef<number | null>(null)
  const last = React.useRef({ text, plain: plainText(children) })
  const changedAt = React.useRef(-Infinity)
  const [exit, setExit] = React.useState<{ id: number; text: string } | null>(null)

  // The last laid-out width, so a swap knows where to start even when it lands mid-animation.
  React.useEffect(() => {
    const el = label.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      width.current = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    const previous = last.current
    last.current = { text, plain: plainText(children) }
    if (previous.text === text) return
    const now = performance.now()
    const quick = now - changedAt.current < SWAP_GAP_MS
    changedAt.current = now
    const el = label.current
    const body = content.current
    if (!enabled || quick || !el || !body || document.hidden || !canAnimate()) return
    const from = width.current
    const calm = reducedMotion()

    body.getAnimations?.().forEach((a) => a.cancel())
    body.animate(
      calm
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, filter: "blur(2px)", transform: "translateX(8px)" },
            { opacity: 1, filter: "blur(0px)", transform: "translateX(0)" },
          ],
      { duration: 200, easing: SWAP_EASE },
    )
    // Only plain text is shown again on the way out: rendering old children twice would repeat ids, refs and effects.
    if (previous.plain !== null) setExit({ id: ++exitCount, text: previous.plain })

    if (!calm && from !== null) {
      el.getAnimations?.().forEach((a) => a.cancel())
      // Layout width, not the bounding box: the label may be mid-roll, and a rolled box is not its real size.
      const to = parseFloat(getComputedStyle(el).width)
      if (Math.abs(to - from) > 0.5) el.animate({ width: [`${from}px`, `${to}px`] }, { duration: 250, easing: SWAP_EASE })
    }
  })

  React.useLayoutEffect(() => {
    const el = exitRef.current
    if (!exit || !el || !canAnimate()) return
    const calm = reducedMotion()
    const done = () => setExit((current) => (current?.id === exit.id ? null : current))
    const run = el.animate(
      calm
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, filter: "blur(0px)", transform: "translateX(0)" },
            { opacity: 0, filter: "blur(2px)", transform: "translateX(-8px)" },
          ],
      { duration: 130, easing: SWAP_EASE, fill: "forwards" },
    )
    run.onfinish = done
    const guard = window.setTimeout(done, 400)
    return () => {
      window.clearTimeout(guard)
      run.onfinish = null
      run.cancel()
    }
  }, [exit])

  return { label, content, exitRef, exit }
}

function Button({
  className,
  variant = "default",
  size = "lg",
  rounded = false,
  flat = false,
  loading = false,
  sound,
  disabled,
  children,
  animateLabel = true,
  onClick,
  onClickCapture,
  onAuxClickCapture,
  ...props
}: ButtonProps) {
  const cue = sound ?? (variant === "destructive" ? "destructive" : "tap")
  const { label, content, exitRef, exit } = useLabelSwap(children, animateLabel)

  // The spinner stays mounted while it rolls out, then unmounts so an idle button runs no animation.
  const [lingering, setLingering] = React.useState(loading)
  React.useEffect(() => {
    if (loading) {
      setLingering(true)
      return
    }
    const timer = window.setTimeout(() => setLingering(false), 400)
    return () => window.clearTimeout(timer)
  }, [loading])

  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      className={cn(buttonVariants({ variant, size, rounded, flat }), loading && "pointer-events-none", className)}
      // Capture phase, so a busy button swallows the press before any handler on it, on a `render` element or above it.
      onClickCapture={(e) => {
        if (loading) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        onClickCapture?.(e)
      }}
      onAuxClickCapture={(e) => {
        if (loading) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        onAuxClickCapture?.(e)
      }}
      onClick={(e) => {
        if (loading) {
          e.preventDefault()
          e.preventBaseUIHandler?.()
          return
        }
        if (cue) play(cue)
        onClick?.(e)
      }}
      {...props}
    >
      <span
        ref={label}
        data-slot="button-label"
        data-rolled={loading || undefined}
        className="sx-button-label relative inline-flex grow gap-[inherit] [align-items:inherit] [justify-content:inherit]"
      >
        <span ref={content} className="inline-flex grow gap-[inherit] [align-items:inherit] [justify-content:inherit]">
          {children}
        </span>
        {exit && (
          <span
            key={exit.id}
            ref={exitRef}
            aria-hidden
            inert
            className="pointer-events-none absolute inset-0 inline-flex gap-[inherit] [align-items:inherit] [justify-content:inherit]"
          >
            {exit.text}
          </span>
        )}
      </span>
      <span
        aria-hidden
        data-shown={loading || undefined}
        className="sx-button-spinner pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        {(loading || lingering) && <LoadingMark />}
      </span>
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
