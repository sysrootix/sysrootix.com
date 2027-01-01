"use client"

import * as React from "react"
import { IconAlertTriangle, IconCheck, IconCopy } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button, type ButtonProps } from "@/components/ui/button"

type MessageRole = "user" | "assistant"

type MessageContextValue = {
  role: MessageRole
  time?: string
  timeId: string
  open: boolean
  toggle: () => void
}

const MessageContext = React.createContext<MessageContextValue>({
  role: "assistant",
  timeId: "",
  open: false,
  toggle: () => {},
})

/** Elements that keep their own click or key behaviour; a press on them does not toggle the time. */
const CONTROL_SELECTOR = "a,button,input,textarea,select,label,[contenteditable='true'],[role='button'],[role='link']"

function isInsideControl(target: EventTarget, root: HTMLElement) {
  if (!(target instanceof Element)) return false
  const hit = target.closest(CONTROL_SELECTOR)
  return !!hit && hit !== root && root.contains(hit)
}

/** True when text inside `root` is selected. The press that ends a drag-selection is not a reveal. */
function hasSelectionIn(root: HTMLElement) {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || selection.toString() === "") return false
  return [selection.anchorNode, selection.focusNode].some((node) => !!node && root.contains(node))
}

/**
 * One turn of a conversation. `role` picks the side and the bubble tail.
 * With `time`, pressing the bubble reveals the timestamp under it.
 * The layout is a two-row grid: the avatar and bubble share the first row, so the time and actions below never move the avatar.
 */
function Message({
  role = "assistant",
  time,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { role?: MessageRole; time?: string }) {
  const [open, setOpen] = React.useState(false)
  const timeId = React.useId()
  const toggle = React.useCallback(() => setOpen((value) => !value), [])
  const value = React.useMemo(() => ({ role, time, timeId, open, toggle }), [role, time, timeId, open, toggle])
  return (
    <MessageContext.Provider value={value}>
      <div
        data-slot="message"
        data-role={role}
        className={cn(
          "group/message grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 text-sm text-foreground",
          "data-[role=user]:grid-cols-[minmax(0,1fr)_auto]",
          className,
        )}
        {...props}
      >
        {children}
        {time && <MessageTime />}
      </div>
    </MessageContext.Provider>
  )
}

/** Avatar beside the bubble, bottom-aligned with it. Moves to the other side for `role="user"`. */
function MessageAvatar({ className, ...props }: React.ComponentProps<typeof Avatar>) {
  return (
    <Avatar
      data-slot="message-avatar"
      className={cn(
        "row-start-1 col-start-1 size-8 self-end group-data-[role=user]/message:col-start-2",
        className,
      )}
      {...props}
    />
  )
}

/** Column that holds the bubble. Keeps long words inside the row. */
function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "row-start-1 col-start-2 flex min-w-0 max-w-full flex-col group-data-[role=user]/message:col-start-1 group-data-[role=user]/message:items-end",
        className,
      )}
      {...props}
    />
  )
}

/**
 * The text bubble. With a time on the parent `Message` it is a button (role, keyboard, aria-expanded) that toggles the timestamp.
 * A press on a link or button inside the bubble does its own job and does not toggle. Assistant and user bubbles differ in colour and in which corner carries the tail.
 */
function MessageBubble({ className, children, onClick, onKeyDown, ...props }: React.ComponentProps<"div">) {
  const { role, time, timeId, open, toggle } = React.useContext(MessageContext)
  const classes = cn(
    "relative block w-fit max-w-[min(32rem,100%)] min-w-0 px-3.5 py-2 text-left leading-[1.375] break-words [overflow-wrap:anywhere]",
    role === "user"
      ? "rounded-[18px_18px_8px_18px] bg-(--blue) text-(--blue-foreground)"
      : "rounded-[18px_18px_18px_8px] bg-foreground/10 text-foreground dark:bg-foreground/15",
    time && "cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
    className,
  )
  if (!time) {
    return (
      <div data-slot="message-bubble" data-role={role} className={classes} onClick={onClick} onKeyDown={onKeyDown} {...props}>
        {children}
      </div>
    )
  }
  return (
    <div
      role="button"
      tabIndex={0}
      data-slot="message-bubble"
      data-role={role}
      aria-expanded={open}
      aria-controls={timeId}
      {...props}
      className={classes}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || isInsideControl(event.target, event.currentTarget)) return
        if (hasSelectionIn(event.currentTarget)) return
        toggle()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Keys from a focused link or button inside the bubble belong to that control.
        if (event.defaultPrevented || event.target !== event.currentTarget) return
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          toggle()
        }
      }}
    >
      {children}
    </div>
  )
}

/** The timestamp under the bubble. Its height animates from 0; `Message` renders it when `time` is set. */
function MessageTime({ className, ...props }: React.ComponentProps<"div">) {
  const { time, timeId, open } = React.useContext(MessageContext)
  return (
    <div
      id={timeId}
      data-slot="message-time"
      data-open={open || undefined}
      className={cn(
        "row-start-2 col-start-2 grid transition-[grid-template-rows,opacity] duration-200 ease-out group-data-[role=user]/message:col-start-1 group-data-[role=user]/message:justify-self-end motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
      {...props}
      inert={!open}
    >
      <time className="block min-h-0 overflow-hidden">
        <span className="block px-3.5 pt-1 text-xs leading-4 text-muted-foreground group-data-[role=user]/message:text-end">{time}</span>
      </time>
    </div>
  )
}

/** Row of small actions under the bubble. Shown on hover, on keyboard focus within, and always on touch screens. */
function MessageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-actions"
      className={cn(
        "row-start-3 col-start-2 flex items-center gap-0.5 pt-1 opacity-0 transition-opacity duration-150 group-hover/message:opacity-100 focus-within:opacity-100 group-data-[role=user]/message:col-start-1 group-data-[role=user]/message:justify-self-end [@media(hover:none)]:opacity-100 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

type CopyState = "idle" | "copied" | "failed"

async function writeClipboard(text: string) {
  try {
    if (!navigator.clipboard) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/**
 * Copies `text` to the clipboard. If the browser refuses (no permission, no clipboard API), the icon turns into a warning
 * for a moment and the error is announced; nothing is copied silently.
 */
function MessageCopy({
  text,
  label = "Copy message",
  copiedLabel = "Copied",
  failedLabel = "Copy failed",
  className,
  onClick,
  ...props
}: ButtonProps & { text: string; label?: string; copiedLabel?: string; failedLabel?: string }) {
  const [state, setState] = React.useState<CopyState>("idle")
  const timer = React.useRef<number | undefined>(undefined)
  const mounted = React.useRef(false)

  // The clipboard write is async: if the message unmounts meanwhile, no state update and no timer are started.
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      window.clearTimeout(timer.current)
    }
  }, [])

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        sound={false}
        data-state={state}
        className={cn("text-muted-foreground hover:text-foreground", state === "failed" && "text-error", className)}
        onClick={async (event) => {
          onClick?.(event)
          const ok = await writeClipboard(text)
          if (!mounted.current) return
          setState(ok ? "copied" : "failed")
          play(ok ? "copy" : "error")
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setState("idle"), 1600)
        }}
        {...props}
      >
        {state === "copied" ? <IconCheck stroke={2} /> : state === "failed" ? <IconAlertTriangle stroke={2} /> : <IconCopy stroke={1.5} />}
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? copiedLabel : state === "failed" ? failedLabel : ""}
      </span>
    </>
  )
}

export { Message, MessageAvatar, MessageContent, MessageBubble, MessageTime, MessageActions, MessageCopy }
export type { MessageRole }
