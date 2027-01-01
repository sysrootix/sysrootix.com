"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { IconCornerDownLeft, IconDots, IconDownload, IconListCheck, IconMinus } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type PlanStep = {
  /** One line of the plan. Steps are listed in order. */
  title: string
}

/** Words the card shows besides the three button labels. English defaults. `more` takes {n}. */
type PlanCardLabels = {
  steps?: string
  more?: string
  less?: string
  download?: string
  stopCountdown?: string
  approvesIn?: string
  seconds?: string
  error?: string
}

type PlanCardProps = {
  /** Heading of the plan, next to the icon. */
  title: string
  /** The steps the agent intends to run. */
  steps: PlanStep[]
  /** Tile icon at the start of the heading. Omit it to drop the tile. */
  icon?: React.ReactNode
  /** Short summary under the heading. */
  description?: React.ReactNode
  /** How many steps show before the list is expanded. */
  visibleSteps?: number
  /** Seconds until the plan is approved on its own. Omit it, or pass 0 or less, to wait for a person. */
  autoApproveIn?: number
  /** Runs on Approve or Cmd/Ctrl + Enter. Once it succeeds the plan counts as approved and cannot be approved again. */
  onApprove?: () => void | Promise<void>
  /** Runs once when the countdown reaches zero. A rejection leaves the plan unapproved and the countdown stopped. */
  onAutoApprove?: () => void | Promise<void>
  /** Runs when the countdown is stopped by the person. The countdown returns only when `autoApproveIn` changes. */
  onCancelAutoApprove?: () => void
  /** Runs when the list is expanded. */
  onView?: () => void
  /** Adds a download button in the heading when given. */
  onDownload?: () => void
  /** Label of the approve button. */
  approveLabel?: string
  /** Label of the button that expands the list. */
  viewLabel?: string
  /** Label of the button that collapses the list again. */
  hideLabel?: string
  /** Words for the step count, the "more" toggle, the download and countdown controls. Pass translated strings here. */
  labels?: PlanCardLabels
  /** Extra classes for the root. */
  className?: string
}

const RING_RADIUS = 7
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const DEFAULT_LABELS: Required<PlanCardLabels> = {
  steps: "Steps",
  more: "{n} more",
  less: "Show less",
  download: "Download plan",
  stopCountdown: "Stop the countdown",
  approvesIn: "Approves in",
  seconds: "s",
  error: "That didn’t go through. Try again.",
}

/** The countdown length from the prop, or undefined when no countdown should run. */
function countdownLength(value: number | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined
}

/**
 * A plan an agent wants to run, with the steps it intends to take and a way to approve it.
 * Approval is the caller's: the card waits for the promise, locks while it is pending, and stays approved once it succeeds.
 * A manual Approve turns the countdown off for good.
 */
function PlanCard({
  title,
  steps,
  icon,
  description,
  visibleSteps = 3,
  autoApproveIn,
  onApprove,
  onAutoApprove,
  onCancelAutoApprove,
  onView,
  onDownload,
  approveLabel = "Approve",
  viewLabel = "View Plan",
  hideLabel = "Hide Plan",
  labels,
  className,
}: PlanCardProps) {
  const l = { ...DEFAULT_LABELS, ...labels }
  const reduceMotion = useReducedMotion()
  const [expanded, setExpanded] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [approved, setApproved] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  // `manual` is permanent. `disarmedFor` stops the countdown at its current length (cancel, auto attempt); a new length re-arms it.
  const [manual, setManual] = React.useState(false)
  const [disarmedFor, setDisarmedFor] = React.useState<number>()
  const busy = React.useRef(false)
  const done = React.useRef(false)
  const hiddenCount = Math.max(0, steps.length - visibleSteps)
  const leadSteps = steps.slice(0, visibleSteps)
  const extraSteps = steps.slice(visibleSteps)
  const seconds = countdownLength(autoApproveIn)
  const live = seconds !== undefined && !manual && !approved && disarmedFor !== seconds

  // Locks synchronously through `busy`, so a second press before the first promise settles is ignored.
  const run = React.useCallback((fn?: () => void | Promise<void>) => {
    if (!fn || busy.current || done.current) return
    busy.current = true
    setPending(true)
    setFailed(false)
    new Promise<void>((resolve) => resolve(fn())).then(
      () => {
        done.current = true
        setApproved(true)
      },
      () => setFailed(true),
    ).finally(() => {
      busy.current = false
      setPending(false)
    })
  }, [])

  const approve = () => {
    if (busy.current || done.current) return
    setManual(true)
    run(onApprove)
  }

  const fire = () => {
    setDisarmedFor(seconds)
    run(onAutoApprove)
  }

  const cancel = () => {
    setDisarmedFor(seconds)
    onCancelAutoApprove?.()
  }

  const toggle = () => {
    const next = !expanded
    setExpanded(next)
    if (next) onView?.()
  }

  return (
    <div
      data-slot="plan-card"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          approve()
        }
      }}
      className={cn(
        "flex w-full max-w-lg min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-5 text-foreground",
        className,
      )}
    >
      <div data-slot="plan-card-header" className="flex items-center gap-3">
        {icon && (
          <span
            data-slot="plan-card-icon"
            className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-warning/15 text-warning shadow-[inset_0_1px_0_rgb(255_255_255/0.6)] [&_svg]:size-4"
          >
            {icon}
          </span>
        )}
        <h3 data-slot="plan-card-title" className="min-w-0 flex-1 text-lg leading-7 font-bold break-words">
          {title}
        </h3>
        {onDownload && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={l.download}
                  onClick={onDownload}
                  className="rounded-[8px] text-foreground"
                />
              }
            >
              <IconDownload data-slot="download-icon" aria-hidden stroke={1.75} className="size-[18px]" />
            </TooltipTrigger>
            <TooltipContent>{l.download}</TooltipContent>
          </Tooltip>
        )}
      </div>

      {description && (
        <p data-slot="plan-card-description" className="text-[15px] leading-[1.625] text-muted-foreground">
          {description}
        </p>
      )}

      <div data-slot="plan-card-plan" className="mt-1 rounded-[14px] bg-muted/60 p-3">
        <div className="mb-2.5 flex items-center gap-2 text-[15px] leading-[22.5px]">
          <IconListCheck aria-hidden stroke={1.75} className="size-[18px] shrink-0" />
          <span>{l.steps}</span>
          <span className="ml-auto text-sm leading-5 text-muted-foreground tabular-nums">{steps.length}</span>
        </div>
        <ul data-slot="plan-card-steps" className="flex flex-col">
          {leadSteps.map((step, i) => (
            <PlanStepRow key={i} title={step.title} first={i === 0} />
          ))}
          <AnimatePresence initial={false}>
            {expanded &&
              extraSteps.map((step, i) => (
                <motion.li
                  key={visibleSteps + i}
                  data-slot="plan-card-step"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden pt-2"
                >
                  <StepBody title={step.title} />
                </motion.li>
              ))}
          </AnimatePresence>
          {hiddenCount > 0 && (
            <li className="pt-2">
              <button
                type="button"
                data-slot="plan-card-more"
                aria-expanded={expanded}
                onClick={() => {
                  play("tap")
                  toggle()
                }}
                className={cn(
                  "-mx-1 flex cursor-pointer items-center gap-2.5 rounded-lg px-1 text-[15px] leading-[22.5px] text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  expanded && "text-foreground",
                )}
              >
                {expanded ? (
                  <IconMinus aria-hidden stroke={1.75} className="size-4 shrink-0" />
                ) : (
                  <IconDots aria-hidden stroke={1.75} className="size-4 shrink-0 text-muted-foreground/50" />
                )}
                <SwapText text={expanded ? l.less : l.more.replace("{n}", String(hiddenCount))} />
              </button>
            </li>
          )}
        </ul>
      </div>

      {failed && (
        <p role="alert" data-slot="plan-card-error" className="-mt-1 text-sm leading-5 text-error">
          {l.error}
        </p>
      )}

      <div data-slot="plan-card-footer" className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm leading-5 text-muted-foreground">
          {live && seconds !== undefined && (
            <AutoApproveCountdown key={seconds} seconds={seconds} onFire={fire} onCancel={cancel} labels={l} />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {(hiddenCount > 0 || onView) && (
            <Button
              variant="secondary"
              size="default"
              aria-expanded={expanded}
              onClick={toggle}
              className="rounded-[10px]"
            >
              <SwapText text={expanded ? hideLabel : viewLabel} />
            </Button>
          )}
          <Button
            variant="default"
            size="default"
            loading={pending}
            disabled={approved}
            onClick={approve}
            className="rounded-[10px]"
          >
            {approveLabel}
            <KbdGroup className="gap-1 text-primary-foreground">
              <Kbd size="sm" className="h-5 w-5 rounded-[6px] border-transparent bg-primary-foreground/15 px-0 text-[10px] text-primary-foreground">
                ⌘
              </Kbd>
              <Kbd size="sm" className="h-5 w-5 rounded-[6px] border-transparent bg-primary-foreground/15 px-0 text-primary-foreground">
                <IconCornerDownLeft aria-hidden stroke={1.75} className="size-3" />
              </Kbd>
            </KbdGroup>
          </Button>
        </div>
      </div>
    </div>
  )
}

function PlanStepRow({ title, first }: { title: string; first: boolean }) {
  return (
    <li data-slot="plan-card-step" className={cn(!first && "pt-2")}>
      <StepBody title={title} />
    </li>
  )
}

function StepBody({ title }: { title: string }) {
  return (
    <div className="flex items-start gap-2.5 text-[15px] leading-[22.5px] text-muted-foreground">
      <svg aria-hidden viewBox="0 0 16 16" fill="none" className="mt-[3px] size-4 shrink-0">
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.25" strokeDasharray="2.4 2.4" className="text-muted-foreground/70" />
      </svg>
      <span className="min-w-0 break-words">{title}</span>
    </div>
  )
}

/**
 * Counts down visible time only: while the document is hidden the remainder stays put, and coming back
 * continues from it. Mounted only while the countdown is armed; unmounting cancels the frame loop.
 */
function AutoApproveCountdown({
  seconds,
  onFire,
  onCancel,
  labels,
}: {
  seconds: number
  onFire: () => void
  onCancel: () => void
  labels: Required<PlanCardLabels>
}) {
  const reduceMotion = useReducedMotion()
  const [left, setLeft] = React.useState(Math.floor(seconds))
  const ringRef = React.useRef<SVGCircleElement>(null)
  const fireRef = React.useRef(onFire)

  React.useEffect(() => {
    fireRef.current = onFire
  })

  React.useEffect(() => {
    let frame = 0
    let elapsed = 0
    let last = performance.now()
    let shown = -1
    let fired = false
    const onVisibility = () => {
      last = performance.now()
    }
    const tick = (now: number) => {
      if (!document.hidden) elapsed += Math.max(0, now - last) / 1000
      last = now
      const remaining = Math.max(0, seconds - elapsed)
      const whole = Math.floor(remaining)
      // Reduced motion: the ring only moves once a second, the text still counts down.
      if (!reduceMotion || whole !== shown) {
        ringRef.current?.setAttribute("stroke-dashoffset", String(RING_LENGTH * (1 - remaining / seconds)))
      }
      if (whole !== shown) {
        shown = whole
        setLeft(whole)
      }
      if (remaining <= 0) {
        if (!fired) {
          fired = true
          fireRef.current()
        }
        return
      }
      frame = requestAnimationFrame(tick)
    }
    document.addEventListener("visibilitychange", onVisibility)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [seconds, reduceMotion])

  const share = seconds > 0 ? left / seconds : 0
  const tone = share >= 0.6 ? "text-success" : share >= 0.3 ? "text-warning" : "text-error"

  return (
    <div data-slot="plan-card-countdown" className="flex min-w-0 items-center gap-2">
      <Tooltip>
        <TooltipTrigger
          aria-label={labels.stopCountdown}
          onClick={() => {
            play("tap")
            onCancel()
          }}
          className="relative grid size-[18px] shrink-0 after:absolute after:-inset-[3px] cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <svg aria-hidden viewBox="0 0 18 18" className={cn("size-[18px] -rotate-90 transition-colors duration-300 motion-reduce:transition-none", tone)}>
            <circle cx="9" cy="9" r={RING_RADIUS} fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-20" />
            <circle
              ref={ringRef}
              cx="9"
              cy="9"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={0}
            />
          </svg>
        </TooltipTrigger>
        <TooltipContent>{labels.stopCountdown}</TooltipContent>
      </Tooltip>
      <span className="flex items-center whitespace-nowrap tabular-nums">
        <span>{labels.approvesIn}&nbsp;</span>
        <SwapText text={String(left)} />
        <span>{labels.seconds}</span>
      </span>
    </div>
  )
}

/** Text that slides when it changes. The plain text stays in the DOM for screen readers. */
function SwapText({ text }: { text: string }) {
  const reduceMotion = useReducedMotion()
  return (
    <span className="relative inline-grid overflow-hidden align-middle">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          className="col-start-1 row-start-1 block whitespace-nowrap"
          initial={reduceMotion ? false : { y: "70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { y: "-70%", opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export { PlanCard }
export type { PlanCardLabels, PlanCardProps, PlanStep }
