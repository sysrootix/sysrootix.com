"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { IconArrowRight } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type AccordionVariant = "primary" | "secondary"

const VariantContext = React.createContext<AccordionVariant>("primary")
const useVariant = () => React.useContext(VariantContext)

type AskState = { value: string; setValue: (value: string) => void }
const AskContext = React.createContext<AskState | null>(null)

function toArray(value: unknown): unknown[] {
  if (value === undefined || value === null) return []
  return Array.isArray(value) ? value : [value]
}

type AccordionProps = AccordionPrimitive.Root.Props & {
  /** "primary" is a flat list with hairlines; "secondary" stacks raised cards. */
  variant?: AccordionVariant
}

/** Stack of disclosure sections. Plays the open or close cue on user changes; `multiple` lets several stay open. */
function Accordion({ variant = "primary", className, value, defaultValue, onValueChange, ...props }: AccordionProps) {
  // The last known value tells an open from a close. Controlled values are read on every render.
  const known = React.useRef<unknown[]>(toArray(value ?? defaultValue))
  if (value !== undefined) known.current = toArray(value)
  return (
    <VariantContext.Provider value={variant}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        data-variant={variant}
        className={cn("flex w-full flex-col", variant === "secondary" && "gap-3", className)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          onValueChange?.(next, details)
          if (details.isCanceled) return
          const nextArray = toArray(next)
          play(nextArray.some((item) => !known.current.includes(item)) ? "open" : "close")
          known.current = nextArray
        }}
        {...props}
      />
    </VariantContext.Provider>
  )
}

/** One section. Primary rows separate with a hairline; secondary rows are cards. */
function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  const variant = useVariant()
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "sx-accordion-item",
        variant === "primary"
          ? "border-t border-foreground/15 first:border-t-0"
          : "rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
      {...props}
    />
  )
}

/** Plus-or-chevron glyph in the trigger. It morphs to a cross while its item is open. */
function AccordionIcon({ variant }: { variant: AccordionVariant }) {
  if (variant === "primary") {
    return (
      <svg viewBox="0 0 18 18" aria-hidden="true" data-slot="accordion-icon" className="sx-accordion-chevron size-[18px] shrink-0 text-foreground/50" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 7.5 9 12" />
        <path d="M13.5 7.5 9 12" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" data-slot="accordion-icon" className="sx-accordion-plus size-5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
      <path d="M10 4.5v11M4.5 10h11" />
    </svg>
  )
}

/** Header row that toggles the section. Its icon is the only decoration; the label is the text. */
function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  const variant = useVariant()
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "sx-accordion-trigger flex w-full min-w-0 cursor-pointer items-center justify-between gap-4 rounded-md text-start text-foreground outline-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          variant === "primary" ? "py-5 text-base leading-6 font-semibold" : "px-5 py-4 text-sm leading-5 font-semibold",
          className,
        )}
        {...props}
      >
        {children}
        <AccordionIcon variant={variant} />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

/** Body of a section. Its height animates; unmounted when closed, so hidden text cannot take focus. */
function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  const variant = useVariant()
  return (
    <AccordionPrimitive.Panel data-slot="accordion-content" className={cn("sx-accordion-panel overflow-hidden", className)} {...props}>
      <div
        className={cn(
          "sx-accordion-body",
          variant === "primary" ? "pb-5 text-base leading-[26px] text-foreground/70" : "px-5 pb-4 text-[15px] leading-[1.625] text-muted-foreground",
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

/** Block after the items: a hairline in primary, a card in secondary. Holds an AccordionAsk or any content. */
function AccordionFooter({ className, ...props }: React.ComponentProps<"div">) {
  const variant = useVariant()
  return (
    <div
      data-slot="accordion-footer"
      className={cn(variant === "primary" ? "border-t border-foreground/15" : "rounded-2xl border border-border bg-card shadow-sm", className)}
      {...props}
    />
  )
}

type AccordionAskProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  /** Gets the trimmed question; the field clears afterwards. Blank questions never reach it. */
  onSubmit?: (event: React.FormEvent<HTMLFormElement>, question: string) => void
}

/**
 * Question form for the footer: put an AccordionAskInput inside. The arrow button stays disabled until something is typed.
 * Keys inside the field never reach the accordion triggers.
 */
function AccordionAsk({ className, onSubmit, children, ...props }: AccordionAskProps) {
  const variant = useVariant()
  const [question, setQuestion] = React.useState("")
  const trimmed = question.trim()
  return (
    <AskContext.Provider value={{ value: question, setValue: setQuestion }}>
      <form
        data-slot="accordion-ask"
        className={cn(
          "flex items-center gap-4",
          variant === "primary" ? "py-5" : "px-5 py-4",
          className,
        )}
        onSubmit={(event) => {
          event.preventDefault()
          if (!trimmed) return
          onSubmit?.(event, trimmed)
          setQuestion("")
        }}
        {...props}
      >
        {children}
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          rounded
          aria-label="Send question"
          disabled={!trimmed}
          className="shrink-0"
        >
          <IconArrowRight stroke={1.75} className="rtl:rotate-180" />
        </Button>
      </form>
    </AskContext.Provider>
  )
}

/** Text field of AccordionAsk. Works on its own too, as a plain input. */
function AccordionAskInput({ className, onChange, onKeyDown, ...props }: React.ComponentProps<"input">) {
  const variant = useVariant()
  const ask = React.useContext(AskContext)
  return (
    <input
      data-slot="accordion-ask-input"
      type="text"
      autoComplete="off"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Enter that only confirms an IME composition must not send the form.
        if (event.key === "Enter" && event.nativeEvent.isComposing) event.preventDefault()
      }}
      onChange={(event) => {
        onChange?.(event)
        ask?.setValue(event.target.value)
      }}
      className={cn(
        "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
        variant === "primary" ? "text-base leading-6" : "text-sm leading-5",
        className,
      )}
      {...props}
      // Inside AccordionAsk the form owns the value.
      {...(ask && { value: ask.value })}
    />
  )
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  AccordionFooter,
  AccordionAsk,
  AccordionAskInput,
}
export type { AccordionProps, AccordionAskProps, AccordionVariant }
