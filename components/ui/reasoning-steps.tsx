"use client"

import * as React from "react"
import { IconCheck, IconChevronDown, IconFileText } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type ReasoningStepsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Step labels, in order. In the demo timeline each one stays active for `stageMs`. */
  stages: string[]
  /** Sources the model looked at. In the demo they appear during the first step. */
  sources?: string[]
  /** Reasoning paragraphs. In the demo they stream in word by word, starting `reasonMs` into the second step. */
  reasoning?: string[]
  /** Demo timeline only: how long each step stays active, in milliseconds. */
  stageMs?: number
  /** Demo timeline only: delay before the reasoning starts to stream, in milliseconds. */
  reasonMs?: number
  /**
   * Controlled mode for a real agent. Pass `running` or `done` and the component runs no timers: the label follows `activeStep`,
   * sources and reasoning show exactly as passed (stream the reasoning yourself by passing the growing text), and `onDone` is not called.
   * Leave it out for the demo timeline.
   */
  status?: "running" | "done"
  /** Controlled mode: index into `stages` of the step that is active now. */
  activeStep?: number
  /** Controlled mode: whole seconds the run took. Shown after "Thought" once done; without it the trigger reads just "Thought". */
  seconds?: number
  /** Visible words of the trigger. `seconds` builds the run-length text. English by default. */
  labels?: { thought?: string; seconds?: (seconds: number) => string }
  /** Demo timeline only: called once every step has run, with the run length in whole seconds. */
  onDone?: (seconds: number) => void
}

const WORD_MS = 40
const DOTS = Array.from({ length: 9 }, (_, i) => i)

/**
 * Shows a model working before it answers. While running it names the active step, lists its sources and shows its reasoning.
 * Once done it settles into "Thought", with "for N s" when the run length is known, and that opens the full trace in place.
 * Opening grows the trace in place and brings its rows in together with a soft blur; closing is quick and plain. Without `status` it plays a demo timeline; with `status` it follows your state.
 */
function ReasoningSteps({
  stages,
  sources = [],
  reasoning = [],
  stageMs = 1750,
  reasonMs = 650,
  status,
  activeStep = 0,
  seconds,
  labels,
  onDone,
  className,
  ...props
}: ReasoningStepsProps) {
  const id = React.useId()
  const controlled = status !== undefined
  const [index, setIndex] = React.useState(0)
  const [demoDone, setDemoDone] = React.useState(false)
  const [sourcesShown, setSourcesShown] = React.useState(false)
  const [revealed, setRevealed] = React.useState(0)
  const [measured, setMeasured] = React.useState(0)
  const [open, setOpen] = React.useState(false)

  const done = controlled ? status === "done" : demoDone
  const activeIndex = controlled ? activeStep : index
  const shownSeconds = controlled ? seconds : measured

  const onDoneRef = React.useRef(onDone)
  React.useEffect(() => {
    onDoneRef.current = onDone
  })

  // Tokens alternate word and whitespace, so `revealed` moves by two per tick.
  const tokens = React.useMemo(() => reasoning.join("\n").split(/(\s+)/).filter(Boolean), [reasoning])

  // The demo timeline restarts when its content or timing changes by value, not when the parent re-creates the arrays.
  const runKey = JSON.stringify([stages, sources, reasoning, stageMs, reasonMs])
  React.useEffect(() => {
    if (controlled) return
    setIndex(0)
    setDemoDone(false)
    setSourcesShown(false)
    setRevealed(0)
    setMeasured(0)
    setOpen(false)

    const timers: number[] = []
    let ticker: number | undefined
    const total = stages.length * stageMs

    for (let i = 1; i < stages.length; i++) timers.push(window.setTimeout(() => setIndex(i), i * stageMs))
    if (sources.length) timers.push(window.setTimeout(() => setSourcesShown(true), stageMs / 2))
    if (tokens.length) {
      const start = Math.min(1, Math.max(stages.length - 1, 0)) * stageMs + reasonMs
      timers.push(
        window.setTimeout(() => {
          ticker = window.setInterval(() => {
            setRevealed((count) => {
              const next = Math.min(count + 2, tokens.length)
              if (next >= tokens.length) window.clearInterval(ticker)
              return next
            })
          }, WORD_MS)
        }, start),
      )
    }
    timers.push(
      window.setTimeout(() => {
        const secs = Math.max(1, Math.round(total / 1000))
        setDemoDone(true)
        setMeasured(secs)
        onDoneRef.current?.(secs)
      }, total),
    )

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      window.clearInterval(ticker)
    }
    // runKey stands in for the arrays, so new array identities from the parent do not restart the run.
  }, [runKey, controlled])

  const current = stages[Math.min(activeIndex, Math.max(stages.length - 1, 0))] ?? ""
  const streamed = controlled ? reasoning.join("\n") : tokens.slice(0, revealed).join("")
  const showSources = sources.length > 0 && (controlled || sourcesShown)
  const thoughtText = labels?.thought ?? "Thought"
  const secondsText = labels?.seconds ?? ((n: number) => `for ${n}s`)

  return (
    <div
      data-slot="reasoning-steps"
      data-state={done ? "done" : "running"}
      className={cn("flex max-w-full min-w-0 flex-col py-1 text-sm leading-5 text-foreground", className)}
      {...props}
    >
      {done ? (
        <button
          type="button"
          data-slot="reasoning-steps-trigger"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            const next = !open
            setOpen(next)
            play(next ? "open" : "close")
          }}
          className="flex w-fit max-w-full items-center gap-1 rounded-md py-0.5 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span>{thoughtText}</span>
          {shownSeconds !== undefined && (
            <>
              {" "}
              <span className="text-muted-foreground">{secondsText(shownSeconds)}</span>
            </>
          )}
          <IconChevronDown
            aria-hidden
            stroke={1.75}
            className={cn("size-4 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")}
          />
        </button>
      ) : (
        <>
          <div data-slot="reasoning-steps-status" className="flex min-w-0 items-center gap-1">
            <ReasoningOrb />
            <span role="status" className="sx-reasoning-shimmer min-w-0 break-words">
              {current}
            </span>
          </div>
          {showSources && <Sources items={sources} />}
          {streamed && (
            <p data-slot="reasoning-steps-reasoning" className="pt-2 break-words whitespace-pre-line text-muted-foreground">
              {streamed}
            </p>
          )}
        </>
      )}

      {done && (
        <div
          id={id}
          data-slot="reasoning-steps-trace"
          data-open={open || undefined}
          inert={!open}
          className={cn(
            "sx-reasoning-trace grid transition-[grid-template-rows,opacity] ease-out motion-reduce:transition-none",
            open ? "grid-rows-[1fr] opacity-100 duration-200" : "grid-rows-[0fr] opacity-0 duration-[120ms]",
          )}
        >
          <div className="sx-reasoning-body flex min-h-0 flex-col overflow-hidden">
            <ol className="flex flex-col gap-2 pt-2">
              {stages.map((label, i) => (
                <li key={i} data-slot="reasoning-steps-step" data-status="done" className="flex min-w-0 items-center gap-2 text-muted-foreground">
                  <IconCheck aria-hidden stroke={2} className="size-3.5 shrink-0" />
                  <span className="min-w-0 break-words">{label}</span>
                </li>
              ))}
            </ol>
            {sources.length > 0 && <Sources items={sources} />}
            {reasoning.length > 0 && (
              <p className="pt-2 break-words whitespace-pre-line text-muted-foreground">{reasoning.join("\n")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** The status mark: nine dots that pulse in a wave while a step is active. Decorative; the label carries the meaning. */
function ReasoningOrb({ className }: { className?: string }) {
  return (
    <span aria-hidden data-slot="reasoning-steps-orb" className={cn("grid size-5 shrink-0 place-items-center", className)}>
      <span className="grid size-[11px] grid-cols-3 gap-[2.5px]">
        {DOTS.map((i) => (
          <span key={i} className="sx-reasoning-dot size-[2px] rounded-full bg-muted-foreground" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </span>
    </span>
  )
}

/** Source chips, each fading in after the one before it. */
function Sources({ items }: { items: string[] }) {
  return (
    <ul data-slot="reasoning-steps-sources" className="flex max-w-full flex-wrap gap-2 pt-2">
      {items.map((source, i) => (
        <li
          key={`${i}-${source}`}
          data-slot="reasoning-steps-source"
          className="sx-reasoning-enter flex h-9 max-w-full min-w-0 items-center gap-2 rounded-full border border-border bg-background px-3.5 text-sm text-foreground"
          style={{ "--delay": `${i * 90}ms` } as React.CSSProperties}
        >
          <IconFileText aria-hidden stroke={1.5} className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{source}</span>
        </li>
      ))}
    </ul>
  )
}

export { ReasoningSteps, ReasoningOrb }
export type { ReasoningStepsProps }
