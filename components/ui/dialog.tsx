"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { IconArrowLeft, IconX } from "@tabler/icons-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type DialogProps = DialogPrimitive.Root.Props & {
  /** Plays the open/close cues. `false` silences them. */
  sound?: boolean
}

/** Owns the open state. Escape, a click on the dim backdrop and `DialogClose` all dismiss it. */
function Dialog({ sound = true, onOpenChange, ...props }: DialogProps) {
  return (
    <DialogPrimitive.Root
      onOpenChange={(open, details) => {
        onOpenChange?.(open, details)
        if (sound && !details.isCanceled) play(open ? "open" : "close")
      }}
      {...props}
    />
  )
}

/** Renders a <button>. Pass `render={<Button />}` to reuse one of our buttons. */
function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

/** The dimmed, softly blurred layer behind the panel. `DialogContent` already renders one. */
function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn("sx-dialog-overlay fixed inset-0 z-50", className)}
      {...props}
    />
  )
}

type DialogSize = "xs" | "sm" | "md" | "lg"

const sizes: Record<DialogSize, string> = {
  xs: "max-w-sm",
  sm: "max-w-lg",
  md: "max-w-2xl",
  lg: "max-w-4xl",
}

const closeButton = cn(
  "absolute top-5 z-10 inline-flex size-8 items-center justify-center rounded-full bg-foreground/5 text-muted-foreground outline-none select-none",
  "transition-[color,background-color,scale,box-shadow] duration-150 ease-snap",
  "hover:bg-foreground/10 hover:text-foreground active:scale-95",
  "focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "[&_svg]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const closeSide = { end: "end-5", start: "start-5" }

type DialogContentProps = DialogPrimitive.Popup.Props & {
  /** Panel width: xs 384px, sm 512px, md 672px, lg 896px. Never wider than the screen minus 32px. */
  size?: DialogSize
  /** Round close button in the corner. */
  showCloseButton?: boolean
  /** Replaces the cross with a back arrow. Use it on a dialog opened from another dialog. */
  stepBack?: boolean
  /** Accessible name of the close button. */
  closeLabel?: string
  /** Accessible name of the back button (`stepBack`). */
  backLabel?: string
}

/**
 * Portal, backdrop and centred panel in one part. Focus is trapped while open, the page behind does not scroll,
 * and a dialog opened inside another one slides the first one back instead of stacking dim layers.
 * Long content: wrap it in `DialogBody` so only that block scrolls.
 */
function DialogContent({
  className,
  size = "sm",
  showCloseButton = true,
  stepBack = false,
  closeLabel = "Close",
  backLabel = "Back",
  initialFocus,
  children,
  ...props
}: DialogContentProps) {
  const popupRef = React.useRef<HTMLDivElement>(null)
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Viewport
        data-slot="dialog-viewport"
        className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden pt-[max(1rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]"
      >
        <DialogPrimitive.Popup
          ref={popupRef}
          data-slot="dialog-content"
          data-size={size}
          data-close-button={showCloseButton ? (stepBack ? "start" : "end") : undefined}
          initialFocus={
            initialFocus ??
            (() =>
              (props.role === "alertdialog" && popupRef.current?.querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]')) ||
              popupRef.current)
          }
          className={cn(
            "sx-dialog group/dialog relative flex max-h-full min-h-0 w-full flex-col gap-4 overflow-y-auto overscroll-contain rounded-3xl bg-popover py-6 text-sm text-popover-foreground shadow-2xl ring-1 ring-foreground/10 outline-none",
            sizes[size],
            className,
          )}
          {...props}
        >
          {children}
          {showCloseButton && (
            <DialogPrimitive.Close
              data-slot="dialog-close"
              aria-label={stepBack ? backLabel : closeLabel}
              className={cn(closeButton, stepBack ? closeSide.start : closeSide.end)}
            >
              {stepBack ? <IconArrowLeft className="rtl:rotate-180" stroke={2} /> : <IconX stroke={2} />}
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPortal>
  )
}

/** Closes the dialog. Renders a <button>; pass `render={<Button />}` to reuse one of our buttons. */
function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

/** Title and description stack. Keeps clear of the corner close button. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1 px-6 group-data-[close-button=end]/dialog:pe-16 group-data-[close-button=start]/dialog:ps-16",
        "[[data-slot=dialog-step]>&]:px-0 [[data-slot=dialog-step]>&]:group-data-[close-button=end]/dialog:pe-10 [[data-slot=dialog-step]>&]:group-data-[close-button=start]/dialog:ps-10",
        className,
      )}
      {...props}
    />
  )
}

/** The scrolling region between header and footer. Only this block scrolls when the content is taller than the screen. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-6", className)}
      {...props}
    />
  )
}

/** Actions row. Right-aligned on wide screens; stacked full-width with the main action on top on phones. */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 px-6 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-bold tracking-tight text-foreground", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

type DialogStepsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Index of the `DialogStep` to show. Moving forward slides the next step in from the end; moving back reverses it. */
  step?: number
  children: React.ReactNode
}

/**
 * Shows one `DialogStep` at a time. The panel grows or shrinks to the new step's height while the old step
 * slides out and the new one slides in. Keep the actions in a `DialogFooter` outside the steps.
 */
function DialogSteps({ step = 0, className, children, ...props }: DialogStepsProps) {
  const reduce = useReducedMotion()
  const items = React.Children.toArray(children).filter(React.isValidElement)
  const index = Math.min(Math.max(Math.round(step) || 0, 0), Math.max(items.length - 1, 0))
  const current = items[index]
  const previous = React.useRef(index)
  const direction = index >= previous.current ? 1 : -1
  const slide = reduce ? 0 : direction
  const measure = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number>()
  const [animating, setAnimating] = React.useState(false)

  React.useEffect(() => {
    const el = measure.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // After a step change, rescue focus only if it was inside the step that is leaving (or already lost to <body>).
  // Focus on the footer buttons stays where it is, so Enter on "Continue" can be pressed again.
  React.useLayoutEffect(() => {
    if (previous.current === index) return
    previous.current = index
    setAnimating(true)
    const el = measure.current
    const next = el?.querySelector<HTMLElement>(`[data-step="${index}"]`)
    const active = document.activeElement
    const lost = !active || active === document.body
    const inLeavingStep = !!el && !!next && el.contains(active) && !next.contains(active)
    if (next && (lost || inLeavingStep)) next.focus({ preventScroll: true })
  }, [index])

  return (
    <div
      data-slot="dialog-steps"
      data-animating={animating || undefined}
      className={cn("sx-dialog-steps relative -mt-3 -mb-1 min-h-0 px-6 py-3", className)}
      style={height === undefined ? undefined : { height: height + 24 }}
      {...props}
    >
      <div ref={measure} className="relative">
        <AnimatePresence
          initial={false}
          mode="popLayout"
          custom={slide}
          onExitComplete={() => setAnimating(false)}
        >
          {current ? React.cloneElement(current as React.ReactElement<{ "data-step"?: number; custom?: number }>, { key: index, "data-step": index, custom: slide }) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

const stepVariants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 12 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -12 }),
}

type DialogStepProps = Omit<React.ComponentProps<typeof motion.div>, "ref" | "children"> & { children?: React.ReactNode }

/** One page inside `DialogSteps`. Lay its content out as a 24px column: header first, then the fields. */
function DialogStep({ className, ...props }: DialogStepProps) {
  return (
    <motion.div
      data-slot="dialog-step"
      tabIndex={-1}
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex flex-col gap-6 outline-none", className)}
      {...props}
    />
  )
}

/**
 * A `Dialog` that asks for a decision. Same panel, announced as an alert dialog, narrow by default.
 * Focus starts on `AlertDialogCancel` so Enter never runs the risky action by accident.
 */
function AlertDialogContent({ size = "xs", ...props }: DialogContentProps) {
  return <DialogContent size={size} role="alertdialog" {...props} />
}

const AlertDialog = Dialog
const AlertDialogTrigger = DialogTrigger

/** The safe way out. Closes the dialog and takes initial focus. */
function AlertDialogCancel({ children = "Cancel", ...props }: DialogPrimitive.Close.Props) {
  return (
    <DialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant="outline" size="default" sound={false} />}
      {...props}
    >
      {children}
    </DialogPrimitive.Close>
  )
}

type AlertDialogActionProps = DialogPrimitive.Close.Props & {
  variant?: React.ComponentProps<typeof Button>["variant"]
}

/** The decision itself. Closes the dialog after your `onClick` runs; use `variant="destructive"` for irreversible actions. */
function AlertDialogAction({ variant = "default", ...props }: AlertDialogActionProps) {
  return (
    <DialogPrimitive.Close
      data-slot="alert-dialog-action"
      render={<Button variant={variant} size="default" sound={false} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTrigger,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogStep,
  DialogSteps,
  DialogTitle,
  DialogTrigger,
}
export type { DialogContentProps, DialogProps, DialogSize, DialogStepProps, DialogStepsProps }
