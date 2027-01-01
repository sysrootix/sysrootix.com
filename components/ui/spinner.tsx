"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type SpinnerVariant = "default" | "gradient" | "bars" | "rays"

type SpinnerProps = React.ComponentProps<"svg"> & {
  /** `default` ring, `gradient` comet, `bars` twelve bars, `rays` eight full-strength rays for use inside controls. */
  variant?: SpinnerVariant
  /** Lets the arc of the `default` ring stretch and drift at an uneven pace. */
  dynamic?: boolean
}

const between = (min: number, max: number) => min + Math.random() * (max - min)

/** Chains randomly timed tweens of one stroke property until the returned cleanup runs. */
function wander(el: Element, from: string, next: () => [value: string, easing: string]) {
  let current = from
  let animation: Animation | undefined
  const step = () => {
    const [value, easing] = next()
    animation = el.animate([{ strokeDasharray: current }, { strokeDasharray: value }], {
      duration: between(600, 1100),
      easing,
      fill: "forwards",
    })
    animation.onfinish = () => {
      const done = animation
      current = value
      step()
      done?.cancel()
    }
  }
  step()
  return () => {
    if (animation) animation.onfinish = null
    animation?.cancel()
  }
}

function Ring({ dynamic }: { dynamic: boolean }) {
  const arc = React.useRef<SVGCircleElement>(null)

  React.useEffect(() => {
    const el = arc.current
    if (!dynamic || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let long = false
    return wander(el, "28 72", () => {
      long = !long
      const length = long ? between(36, 48) : between(16, 30)
      return [`${length} ${100 - length}`, long ? "cubic-bezier(0.65, 0, 0.35, 1)" : "cubic-bezier(0.45, 0, 0.55, 1)"]
    })
  }, [dynamic])

  return (
    <>
      <circle cx="11" cy="11" r="10" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2" />
      <circle
        ref={arc}
        cx="11"
        cy="11"
        r="10"
        pathLength="100"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="28 72"
      />
    </>
  )
}

function Comet() {
  const id = React.useId()
  return (
    <>
      <defs>
        <linearGradient id={`${id}-head`} gradientUnits="userSpaceOnUse" x1="11" y1="20.5" x2="11" y2="1.5">
          <stop stopColor="currentColor" stopOpacity="0.56" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${id}-tail`} gradientUnits="userSpaceOnUse" x1="11" y1="1.5" x2="11" y2="16">
          <stop stopColor="currentColor" stopOpacity="0.32" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M11 18.98a1.52 1.52 0 0 0 0 3.04Z" fill="currentColor" fillOpacity="0.56" />
      <path d="M11 20.5a9.5 9.5 0 0 0 0-19" stroke={`url(#${id}-head)`} strokeWidth="3" />
      <path d="M11 1.5a9.5 9.5 0 0 0-8.08 14.5" stroke={`url(#${id}-tail)`} strokeWidth="3" />
    </>
  )
}

/**
 * An indeterminate loading indicator.
 * Inherits the text color; size it with `size-*`.
 */
function Spinner({ className, variant = "default", dynamic = true, ...props }: SpinnerProps) {
  const spokes = variant === "bars" ? 12 : 8
  const turning = variant === "default" || variant === "gradient"
  return (
    <svg
      viewBox={variant === "rays" ? "0 0 24 24" : "0 0 22 22"}
      fill="none"
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      data-variant={variant}
      className={cn(
        "size-4 shrink-0",
        turning && "sx-spinner-turn",
        variant === "gradient" && "[--spinner-dur:1s]",
        className,
      )}
      {...props}
    >
      {variant === "default" && <Ring dynamic={dynamic} />}
      {variant === "gradient" && <Comet />}
      {variant === "bars" &&
        Array.from({ length: spokes }, (_, i) => (
          <rect
            key={i}
            x="9.95"
            width="2.1"
            height="6.4"
            rx="1.05"
            fill="currentColor"
            transform={`rotate(${i * 30} 11 11)`}
            className="animate-[sx-spinner-ray_var(--spinner-dur,1.2s)_linear_infinite]"
            style={{ animationDelay: `${(i + 1 - spokes) * 0.1}s` }}
          />
        ))}
      {variant === "rays" &&
        Array.from({ length: spokes }, (_, i) => (
          <rect
            key={i}
            x="11"
            y="2"
            width="2"
            height="6"
            rx="1"
            fill="currentColor"
            transform={`rotate(${i * 45} 12 12)`}
            className="animate-[sx-spinner-bar_var(--spinner-dur,1.2s)_linear_infinite]"
            style={{ animationDelay: `${(i - spokes) * 0.15}s` }}
          />
        ))}
    </svg>
  )
}

type SpinnerStatusProps = Omit<React.ComponentProps<"span">, "children"> &
  Pick<SpinnerProps, "variant" | "dynamic"> & {
    /** Covers the spinner with a filled disc and draws the tick. */
    complete?: boolean
    /** Announced while running and once complete. */
    label?: string
    completeLabel?: string
  }

/** A spinner that resolves into a check. Size it with `size-*`; the disc sits 2px proud on every side. */
function SpinnerStatus({
  className,
  variant,
  dynamic,
  complete = false,
  label = "Loading",
  completeLabel = "Complete",
  ...props
}: SpinnerStatusProps) {
  return (
    <span
      role="status"
      aria-label={complete ? completeLabel : label}
      data-slot="spinner-status"
      data-complete={complete || undefined}
      className={cn("relative inline-flex size-[22px] shrink-0", className)}
      {...props}
    >
      <Spinner
        variant={variant}
        dynamic={dynamic}
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className={cn("size-full transition-opacity duration-150 ease-out", complete && "opacity-0 duration-[110ms]")}
      />
      <span
        aria-hidden
        className={cn(
          "sx-spinner-disc absolute -inset-0.5 flex items-center justify-center rounded-full bg-highlight text-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.12)]",
          complete ? "opacity-100 scale-100" : "opacity-0 scale-[0.917] motion-reduce:scale-100",
        )}
      >
        <svg viewBox="0 0 26 26" fill="none" className="size-full">
          <path
            d="M9 13.6l2.8 2.8 5.6-5.8"
            pathLength="1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 2"
            className={cn(
              "motion-reduce:transition-none",
              complete
                ? "opacity-100 transition-[stroke-dashoffset] delay-[140ms] duration-300 ease-out [stroke-dashoffset:0]"
                : "opacity-0 [stroke-dashoffset:1.1]",
            )}
          />
        </svg>
      </span>
    </span>
  )
}

export { Spinner, SpinnerStatus }
export type { SpinnerProps, SpinnerStatusProps, SpinnerVariant }
