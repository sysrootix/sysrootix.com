"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { IconAlertCircle, IconInfoCircle } from "@tabler/icons-react"

import { play, type SoundName } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type ToastState = "success" | "error" | "warning" | "info" | "loading"
type ToastPosition = "top-start" | "top-center" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end"
type ToastAction = { label: string; run: () => void }
type ToastMessage = string | { message: string; description?: React.ReactNode }

type ToastOptions = {
  description?: React.ReactNode
  /** Picks the icon and the cue. `loading` shows a spinner. */
  state?: ToastState
  /** A button on the toast. Pressing it runs `run` and dismisses the toast. */
  action?: ToastAction
  /**
   * Milliseconds before it goes away. `0` keeps it until dismissed. Defaults to 2.5s, 5.5s with a description, 6s with an action,
   * and no timer for `state: "loading"`. Calling `toast` again with the same `id` and another state restarts the timer.
   */
  duration?: number
  /** Reusing the id of a toast that is still showing updates it in place. */
  id?: string
  /** Cue played when it appears. `false` silences it. Defaults to the cue of the state. */
  sound?: SoundName | false
}

type ToastPromiseOptions<Value> = {
  loading: ToastMessage
  success: ToastMessage | ((value: Value) => ToastMessage)
  error: ToastMessage | ((reason: unknown) => ToastMessage)
}

type ToastData = { state?: ToastState }

const manager = ToastPrimitive.createToastManager<ToastData>()

/*
 * One manager serves the whole app, so only one <Toaster> may render it. The first one mounted is active; the others
 * render nothing until it unmounts, then the next takes over.
 */
const toasters: object[] = []
const toasterListeners = new Set<() => void>()
const emitToasters = () => toasterListeners.forEach((listener) => listener())
const subscribeToasters = (listener: () => void) => {
  toasterListeners.add(listener)
  return () => void toasterListeners.delete(listener)
}

function useIsActiveToaster() {
  const token = React.useRef({})
  React.useEffect(() => {
    const me = token.current
    if (process.env.NODE_ENV !== "production" && toasters.length > 0) {
      console.warn("Toaster: another <Toaster> is already mounted. Only the first one shows toasts; mount a single Toaster near the root of the app.")
    }
    toasters.push(me)
    emitToasters()
    return () => {
      toasters.splice(toasters.indexOf(me), 1)
      emitToasters()
    }
  }, [])
  return React.useSyncExternalStore(subscribeToasters, () => toasters[0] === token.current, () => false)
}

/* Calls made before a <Toaster> has mounted wait here, so a toast fired from an effect on first render still shows. */
let mounted = 0
let soundOn = true
const pending: Array<() => void> = []

function run(job: () => void) {
  if (mounted > 0) job()
  else {
    pending.push(job)
    if (pending.length > 16) pending.shift()
  }
}

const cues: Record<ToastState, SoundName | undefined> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "notification",
  loading: undefined,
}

/** A loading toast waits for its work, so it has no timer unless you give it a duration. */
const defaultDuration = (options: ToastOptions) =>
  options.duration ?? (options.state === "loading" ? 0 : options.action ? 6000 : options.description ? 5500 : 2500)

const toMessage = (message: ToastMessage) => (typeof message === "string" ? { message } : message)

/**
 * Shows a toast from anywhere: an event handler, an effect, plain module code. Needs a `Toaster` somewhere in the app.
 * Returns the toast id for `toast.dismiss(id)`.
 */
function toast(message: React.ReactNode, options: ToastOptions = {}): string {
  const { description, state, action, id: requestedId, sound } = options
  const id = requestedId ?? `sx-toast-${Math.random().toString(36).slice(2, 10)}`
  run(() => {
    const cue = sound === undefined ? (state ? cues[state] : "notification") : sound
    if (soundOn && cue) play(cue)
    manager.add({
      id,
      title: message,
      description,
      // Base UI never times out its own `loading` type. With an explicit duration the toast is an ordinary one that merely shows a spinner.
      type: state === "loading" ? (options.duration ? undefined : "loading") : state,
      data: { state },
      priority: state === "error" ? "high" : "low",
      timeout: defaultDuration(options),
      actionProps: action
        ? {
            children: action.label,
            onClick: () => {
              action.run()
              manager.close(id)
            },
          }
        : undefined,
    })
  })
  return id
}

/** Closes one toast, or all of them without an id. */
toast.dismiss = (id?: string) => run(() => manager.close(id))

/**
 * Shows a spinner toast while `promise` runs, then turns it into a success or error toast.
 * Returns `promise` itself, so you can still await it; a rejection stays yours to handle.
 */
toast.promise = <Value,>(promise: Promise<Value>, options: ToastPromiseOptions<Value>): Promise<Value> => {
  const shape = (message: ToastMessage, timeout?: number) => {
    const { message: title, description } = toMessage(message)
    return { title, description, timeout: timeout ?? (description ? 5500 : 2500) }
  }
  run(() => {
    if (soundOn) play("notification")
    manager
      .promise(promise, {
        loading: shape(options.loading, 0),
        success: (value: Value) => {
          if (soundOn) play("success")
          return shape(typeof options.success === "function" ? options.success(value) : options.success)
        },
        error: (reason: unknown) => {
          if (soundOn) play("error")
          return { ...shape(typeof options.error === "function" ? options.error(reason) : options.error), priority: "high" as const }
        },
      })
      .catch(() => {})
  })
  return promise
}

/* ───────────────────────────── pieces of one toast */

/**
 * Shows `children`; when `id` changes the previous content fades out over the top while the new one fades in.
 * The first content appears without any animation.
 */
function Swap({ id, children, className, clip = false }: { id: string; children: React.ReactNode; className?: string; clip?: boolean }) {
  const last = React.useRef({ id, node: children })
  const [arrived, setArrived] = React.useState<string>()
  const [leaving, setLeaving] = React.useState<{ node: React.ReactNode } | null>(null)

  React.useLayoutEffect(() => {
    if (last.current.id !== id) {
      setArrived(id)
      setLeaving({ node: last.current.node })
    }
    last.current = { id, node: children }
  })
  React.useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => setLeaving(null), 220)
    return () => clearTimeout(timer)
  }, [leaving])

  return (
    <span className={cn("relative inline-flex min-w-0 items-center", className)}>
      <span key={id} className={cn("min-w-0", clip && "truncate", arrived === id && "sx-toast-in")}>
        {children}
      </span>
      {leaving && (
        <span aria-hidden className={cn("sx-toast-out absolute inset-y-0 start-0 flex items-center", clip && "truncate")}>
          {leaving.node}
        </span>
      )}
    </span>
  )
}

function StateIcon({ state }: { state: ToastState | undefined }) {
  if (!state) return null
  const common = "size-4 shrink-0"
  return (
    <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden>
      {state === "loading" && <Spinner role="presentation" aria-label={undefined} aria-hidden className={common} />}
      {state === "success" && (
        <svg viewBox="0 0 18 18" className="size-[18px] shrink-0 text-white" fill="none">
          <circle cx="9" cy="9" r="9" className="fill-highlight" />
          <path
            d="M5.4 9.3l2.3 2.3 4.9-5"
            pathLength="1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="sx-toast-check"
          />
        </svg>
      )}
      {state === "info" && <IconInfoCircle stroke={2} className={cn(common, "text-info")} />}
      {state === "warning" && <IconAlertCircle stroke={2} className={cn(common, "text-warning")} />}
      {state === "error" && <IconAlertCircle stroke={2} className={cn(common, "text-error")} />}
    </span>
  )
}

function ToastBody({ toast: t, onWidth }: { toast: ToastPrimitive.Root.ToastObject<ToastData>; onWidth: (width: number) => void }) {
  const inner = React.useRef<HTMLDivElement>(null)
  const state = (t.data?.state ?? t.type) as ToastState | undefined
  const hasAction = Boolean(t.actionProps?.children)
  const hasDescription = t.description !== undefined && t.description !== null && t.description !== false && t.description !== ""
  const padding = (state ? 12 : 16) + (hasAction ? 8 : 16)

  // Reports the width the pill wants, so the toast can ease to it when its content changes.
  React.useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => onWidth((entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width) + padding))
    observer.observe(el)
    return () => observer.disconnect()
  }, [onWidth, padding])

  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "sx-toast-content text-sm text-foreground",
        state ? "ps-3" : "ps-4",
        hasAction ? "pe-2" : "pe-4",
        hasDescription && "pt-0.5",
      )}
    >
      <div ref={inner} className="grid w-max max-w-[calc(min(32rem,100vw-2rem)-1.75rem)] grid-cols-[auto_minmax(0,1fr)_auto] items-center">
        {state && (
          <div className="col-start-1 row-start-1 flex h-9 items-center pe-3">
            <Swap id={state} className="size-4 overflow-visible">
              <StateIcon state={state} />
            </Swap>
          </div>
        )}
        <div className={cn("col-start-2 row-start-1 flex h-9 min-w-0 items-center", !state && "col-start-1 col-span-2")}>
          <ToastPrimitive.Title data-slot="toast-title" render={<span />} className={cn("min-w-0 truncate", hasDescription && "font-bold")}>
            <Swap id={`${state ?? ""}:${String(t.title)}`} className="max-w-full" clip>
              {t.title}
            </Swap>
          </ToastPrimitive.Title>
        </div>
        {hasAction && (
          <div className="col-start-3 row-start-1 ps-7">
            <ToastPrimitive.Action data-slot="toast-action" render={<Button size="sm" />} />
          </div>
        )}
        {hasDescription && (
          <div className="relative -top-1.5 col-span-2 col-start-2 row-start-2 min-w-0">
            <ToastPrimitive.Description data-slot="toast-description" render={<p />} className="pb-0.75 text-pretty text-muted-foreground">
              {t.description}
            </ToastPrimitive.Description>
          </div>
        )}
      </div>
    </ToastPrimitive.Content>
  )
}

function ToastItem({ toast: t, front }: { toast: ToastPrimitive.Root.ToastObject<ToastData>; front: boolean }) {
  const [width, setWidth] = React.useState<number>()
  return (
    <ToastPrimitive.Root
      toast={t}
      swipeDirection={["up", "down", "left", "right"]}
      data-slot="toast"
      data-state={t.data?.state ?? t.type}
      data-front={front || undefined}
      style={width === undefined ? undefined : ({ "--sx-w": `${width}px` } as React.CSSProperties)}
      className="sx-toast bg-popover/80 shadow-[0_1px_2px_0_rgb(0_0_0/0.18),0_8px_24px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.1)] backdrop-blur-md"
    >
      <ToastBody toast={t} onWidth={setWidth} />
    </ToastPrimitive.Root>
  )
}

/* ───────────────────────────── the stack */

type Booked = { left: number; since: number; key: number; held: boolean }
const hiddenTab = () => document.visibilityState === "hidden"
const timed = (t: ToastPrimitive.Root.ToastObject<ToastData>) => t.transitionStatus !== "ending" && t.type !== "loading" && (t.timeout ?? 0) > 0

/**
 * Base UI pauses timers when the window loses focus, which most browsers also do for a hidden tab but not all
 * cases (a tab hidden while its window keeps focus). This covers the rest without touching any global event:
 * while the page is hidden each running toast gets no timer, and when it is visible again the timer restarts
 * with the time that was left. Time spent under the pointer is not tracked, so a restart never gives less than 1.5s.
 */
function useHiddenTabPause(toasts: ToastPrimitive.Root.ToastObject<ToastData>[]) {
  const book = React.useRef(new Map<string, Booked>())

  const hold = (id: string, entry: Booked) => {
    entry.left = Math.max(0, entry.left - (Date.now() - entry.since))
    entry.held = true
    manager.update(id, { timeout: 0 })
  }

  React.useEffect(() => {
    const entries = book.current
    const ids = new Set(toasts.map((t) => t.id))
    entries.forEach((_, id) => ids.has(id) || entries.delete(id))
    for (const t of toasts) {
      let entry = entries.get(t.id)
      if (entry?.held && t.timeout === 0) {
        entry.key = t.updateKey ?? 0
        continue
      }
      if (!timed(t)) {
        entries.delete(t.id)
        continue
      }
      if (!entry || entry.held || entry.key !== (t.updateKey ?? 0)) {
        entry = { left: t.timeout ?? 0, since: Date.now(), key: t.updateKey ?? 0, held: false }
        entries.set(t.id, entry)
      }
      if (hiddenTab()) hold(t.id, entry)
    }
  })

  React.useEffect(() => {
    const onVisibility = () => {
      const now = Date.now()
      book.current.forEach((entry, id) => {
        if (hiddenTab()) {
          if (!entry.held) hold(id, entry)
        } else if (entry.held) {
          entry.held = false
          entry.since = now
          entry.left = Math.max(entry.left, 1500)
          manager.update(id, { timeout: entry.left })
        }
      })
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])
}

function ToastList({ position, className }: { position: ToastPosition; className?: string }) {
  const { toasts } = ToastPrimitive.useToastManager<ToastData>()
  const viewport = React.useRef<HTMLDivElement>(null)
  const front = toasts.find((t) => t.transitionStatus !== "ending")
  useHiddenTabPause(toasts)

  // Folded toasts are never wider than the one in front; this keeps the peeking edges inside its outline.
  React.useLayoutEffect(() => {
    const el = front?.ref?.current
    const box = viewport.current
    if (!el || !box) return
    const write = (w: number) => box.style.setProperty("--sx-front-w", `${w}px`)
    write(el.offsetWidth)
    const observer = new ResizeObserver(([entry]) => write(entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [front?.id, front?.ref])

  return (
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport
        ref={viewport}
        data-slot="toaster"
        data-position={position}
        className={cn("sx-toaster", className)}
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} front={front?.id === t.id} />
        ))}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  )
}

type ToasterProps = {
  /** Which corner or edge the stack sits at. */
  position?: ToastPosition
  /** Extra classes for the stack container. */
  className?: string
  /** Most toasts shown at once. Older ones past this stay hidden until their timers run out. */
  limit?: number
  /** Plays the cues of `toast()` and `toast.promise()`. `false` silences them all. */
  sound?: boolean
}

/**
 * Mount once, near the root of the app. Toasts stack at the chosen edge; hovering or focusing the stack spreads it out and
 * pauses every timer, so does a hidden tab. Drag a toast away in any direction to dismiss it. F6 moves focus into the stack.
 * Only the first Toaster mounted shows toasts; any other renders nothing and warns in development.
 */
function Toaster({ position = "top-center", className, limit = 10, sound = true }: ToasterProps) {
  const active = useIsActiveToaster()

  React.useEffect(() => {
    if (!active) return
    soundOn = sound
  }, [active, sound])

  React.useEffect(() => {
    if (!active) return
    mounted += 1
    const jobs = pending.splice(0)
    jobs.forEach((job) => job())
    return () => {
      mounted -= 1
    }
  }, [active])

  if (!active) return null
  return (
    <ToastPrimitive.Provider toastManager={manager} timeout={2500} limit={limit}>
      <ToastList position={position} className={className} />
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toast }
export type { ToastAction, ToastMessage, ToastOptions, ToastPosition, ToastPromiseOptions, ToastState, ToasterProps }
