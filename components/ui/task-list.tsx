"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { IconCheck, IconChevronDown } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { CollapsibleContent } from "@/components/ui/collapsible"

type TaskStatus = "done" | "in-progress" | "not-started"

type Task = {
  /** Shown on the row, and in the folded header while this task is in progress. */
  title: string
  /** Drives the mark, the strike-through and the header count. */
  status: TaskStatus
  /** Shown as a percentage pill on the in-progress row. Omit it to hide the pill. */
  progress?: number
}

/** Words the list shows. English defaults. `finished` replaces the heading when folded and everything is done. */
type TaskListLabels = {
  finished?: string
  done?: string
  inProgress?: string
  notStarted?: string
}

type TaskListProps = {
  /** The steps, in order. Statuses are yours to set; the component only renders them. */
  tasks: Task[]
  /** Heading next to the header mark while the list is open. */
  title?: string
  /** Whether the list starts expanded. */
  defaultOpen?: boolean
  /** Words for the finished heading and the status icons. Pass translated strings here. */
  labels?: TaskListLabels
  /** Extra classes for the root. */
  className?: string
}

const ROLL_INTERVAL_MS = 300
const DIGITS = Array.from({ length: 10 }, (_, i) => i)

/** Progress as a whole percentage between 0 and 100. Anything that is not a number counts as 0. */
function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0
}
const CIRCLE = 2 * Math.PI * 7.125
const DEFAULT_LABELS: Required<TaskListLabels> = {
  finished: "Nothing left to do",
  done: "Done",
  inProgress: "In progress",
  notStarted: "Not started",
}

/**
 * A checklist an agent works through. The header counts finished tasks and turns into a check once all of them are done.
 * While the list is open each row shows its status, and the in-progress row sweeps its label and can show a percentage.
 * Folded, the header names the task in progress instead. Statuses come from props only: nothing advances on its own.
 */
function TaskList({ tasks, title = "Tasks", defaultOpen = true, labels, className }: TaskListProps) {
  const l = { ...DEFAULT_LABELS, ...labels }
  const [open, setOpen] = React.useState(defaultOpen)
  const total = tasks.length
  const done = tasks.filter((task) => task.status === "done").length
  const allDone = total > 0 && done === total
  const active = tasks.find((task) => task.status === "in-progress")
  const folded = !open
  const headline = folded && active ? active.title : folded && allDone ? l.finished : title

  return (
    <CollapsiblePrimitive.Root
      data-slot="task-list"
      open={open}
      onOpenChange={(next, details) => {
        setOpen(next)
        if (!details.isCanceled) play(next ? "open" : "close")
      }}
      className={cn(
        "w-full max-w-md min-w-0 rounded-[14px] border border-border bg-card text-sm leading-5 text-foreground",
        className,
      )}
    >
      <CollapsiblePrimitive.Trigger
        data-slot="collapsible-trigger"
        className="group/task-header flex w-full cursor-pointer items-start gap-3 rounded-[14px] px-3.5 py-3 text-start outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <TaskMark done={done} total={total} spinning={folded && !!active} />
        <span className={cn("min-w-0 flex-1 font-bold break-words", folded && active && "sx-task-sweep")}>{headline}</span>
        <span className="flex shrink-0 items-center gap-1 tabular-nums text-muted-foreground">
          <RollingText text={`${done}/${total}`} />
          <IconChevronDown
            aria-hidden
            stroke={1.75}
            className="size-3.5 transition-transform duration-160 ease-snap group-aria-expanded/task-header:rotate-180 motion-reduce:transition-none"
          />
        </span>
      </CollapsiblePrimitive.Trigger>

      <CollapsibleContent>
        <ul className="-mt-1 flex flex-col pt-0 pr-14 pb-2 pl-3.5">
          {tasks.map((task, i) => (
            <TaskRow key={i} task={task} labels={l} />
          ))}
        </ul>
      </CollapsibleContent>
    </CollapsiblePrimitive.Root>
  )
}

/**
 * The header mark. A ring fills with the done share; folded while a task runs it spins as a dashed ring instead;
 * once every task is done it becomes a solid check.
 */
function TaskMark({ done, total, spinning }: { done: number; total: number; spinning: boolean }) {
  if (total > 0 && done === total) {
    return (
      <span data-state="done" className="mt-[3px] grid size-3.5 shrink-0 place-items-center">
        <span className="sx-task-pop grid size-4 place-items-center rounded-full bg-highlight text-background shadow-[0_0.5px_2px_rgb(0_0_0/0.1)]">
          <IconCheck aria-hidden stroke={3} className="size-2.5" />
        </span>
      </span>
    )
  }
  if (spinning) {
    return (
      <span data-state="running" className="relative mt-[3px] block size-3.5 shrink-0">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="sx-task-spin absolute inset-0 size-3.5">
          <circle cx="8" cy="8" r="7.125" strokeWidth="1.75" strokeDasharray="3.2 2.6" className="stroke-foreground" />
        </svg>
      </span>
    )
  }
  const share = total > 0 ? done / total : 0
  return (
    <span data-state="running" className="relative mt-[3px] block size-3.5 shrink-0">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="absolute inset-0 size-3.5">
        <circle cx="8" cy="8" r="7.125" strokeWidth="1.75" className="stroke-muted-foreground/45" />
        <circle
          cx="8"
          cy="8"
          r="7.125"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="stroke-foreground transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
          strokeDasharray={CIRCLE}
          style={{ strokeDashoffset: CIRCLE * (1 - share) }}
          transform="rotate(-90 8 8)"
        />
      </svg>
    </span>
  )
}

function TaskRow({ task, labels }: { task: Task; labels: Required<TaskListLabels> }) {
  const { status, title, progress } = task
  const done = status === "done"
  const active = status === "in-progress"
  return (
    <li data-slot="task-list-row" data-status={status} className="relative flex items-start gap-3 py-[3px]">
      <TaskGlyph status={status} labels={labels} />
      <span className="min-w-0 flex-1 text-sm leading-5 break-words">
        <span
          className={cn(
            "relative",
            done && "text-foreground/45",
            active && "sx-task-sweep",
            status === "not-started" && "text-muted-foreground",
          )}
        >
          {title}
          {done && (
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px bg-current"
            />
          )}
        </span>
      </span>
      {active && progress !== undefined && (
        <span className="absolute top-[3px] -right-[42px] flex h-5 items-center rounded-full bg-muted px-1.5 text-xs leading-5 tabular-nums text-muted-foreground">
          <RollingPercent value={clampPercent(progress)} />
        </span>
      )}
    </li>
  )
}

function TaskGlyph({ status, labels }: { status: TaskStatus; labels: Required<TaskListLabels> }) {
  if (status === "done") {
    return (
      <span role="img" aria-label={labels.done} className="mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-full bg-foreground/45 text-background">
        <IconCheck aria-hidden stroke={3.5} className="size-2" />
      </span>
    )
  }
  if (status === "in-progress") {
    return (
      <svg role="img" aria-label={labels.inProgress} viewBox="0 0 14 14" fill="none" className="mt-[3px] size-3.5 shrink-0 text-foreground">
        <circle cx="7" cy="7" r="6.25" stroke="currentColor" strokeWidth="1.25" />
        <path d="M4.25 7h5.25M7.4 4.9 9.5 7l-2.1 2.1" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg role="img" aria-label={labels.notStarted} viewBox="0 0 14 14" fill="none" className="mt-[3px] size-3.5 shrink-0 text-muted-foreground/60">
      <circle cx="7" cy="7" r="6.25" stroke="currentColor" strokeWidth="1.25" strokeDasharray="2.2 2.2" />
    </svg>
  )
}

/**
 * Progress often arrives many times a second. A digit that is retargeted before it lands shows as two halves,
 * so the pill takes at most one new value per interval and always ends on the latest one.
 */
function RollingPercent({ value }: { value: number }) {
  const [shown, setShown] = React.useState(value)
  const last = React.useRef(0)
  React.useEffect(() => {
    const id = window.setTimeout(
      () => {
        last.current = performance.now()
        setShown(value)
      },
      Math.max(0, last.current + ROLL_INTERVAL_MS - performance.now()),
    )
    return () => window.clearTimeout(id)
  }, [value])
  return <RollingText text={`${shown}%`} />
}

/** Text whose digits roll into place when they change. The plain text stays available to screen readers. */
function RollingText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {Array.from(text).map((char, i) =>
          /\d/.test(char) ? (
            <RollingDigit key={i} digit={Number(char)} />
          ) : (
            <span key={i} className="block h-5">
              {char}
            </span>
          ),
        )}
      </span>
    </>
  )
}

function RollingDigit({ digit }: { digit: number }) {
  return (
    <span className="relative block h-5 overflow-hidden">
      <span
        className="flex flex-col transition-transform duration-150 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateY(${-digit * 20}px)` }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-5">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

export { TaskList }
export type { Task, TaskListLabels, TaskListProps, TaskStatus }
