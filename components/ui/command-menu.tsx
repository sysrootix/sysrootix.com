"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { IconChevronRight } from "@tabler/icons-react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type Crumb = { id: string; title: string }

type CommandContextValue = {
  search: string
  setSearch: (search: string) => void
  /** The pages opened so far, outermost first. Empty on the home page. */
  pages: Crumb[]
  openPage: (crumb: Crumb) => void
  goTo: (depth: number) => void
  activeId: string | undefined
  setActiveId: (id: string | undefined) => void
  /** Closes the menu; `quiet` skips the close cue (a choice has already played its own). */
  close: (quiet?: boolean) => void
  sound: boolean
  /** Last pointer position, so a row that scrolls under a resting pointer does not steal the highlight. */
  pointer: React.RefObject<{ x: number; y: number }>
}

const CommandContext = React.createContext<CommandContextValue | null>(null)

function useCommand() {
  const ctx = React.useContext(CommandContext)
  if (!ctx) throw new Error("CommandMenu parts must be used inside <CommandMenu>")
  return ctx
}

/** Which page a part belongs to. Parts outside any `CommandMenuPage` belong to the home page, `""`. */
const ScopeContext = React.createContext("")

const norm = (text: string) => text.toLocaleLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(" ")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

/** True when the platform's command key is Command, not Control. */
const isApple = () => typeof navigator !== "undefined" && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

/**
 * Menus that listen for a shortcut, in mount order. When several want the same key only the first one acts,
 * so a second menu cannot open on top of it or fight it over the key press.
 */
const hotkeyOwners: Array<{ key: string }> = []

type CommandMenuProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Key that opens the menu together with Command (macOS) or Control. `false` turns the shortcut off.
   * The shortcut never fires while a modifier other than that one is held, and the listener is removed with the component.
   * Only one menu on a page can own a given key: the first mounted wins, later ones stay closed to it. Give the others
   * `hotkey={false}` or a different key.
   */
  hotkey?: string | false
  /** Plays the open, close and choose cues. `false` silences them. */
  sound?: boolean
  children?: React.ReactNode
}

/**
 * Owns the open state, the search text and the page stack. Command+K (Control+K elsewhere) toggles it.
 * Everything inside it, trigger and content, shares that state.
 */
function CommandMenu({ open: openProp, defaultOpen = false, onOpenChange, hotkey = "k", sound = true, children }: CommandMenuProps) {
  const [openState, setOpenState] = React.useState(defaultOpen)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : openState
  const [search, setSearch] = React.useState("")
  const [pages, setPages] = React.useState<Crumb[]>([])
  const [activeId, setActiveId] = React.useState<string>()
  const pointer = React.useRef({ x: -1, y: -1 })

  const openRef = React.useRef(open)
  openRef.current = open
  const onOpenChangeRef = React.useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange

  const reset = React.useCallback(() => {
    setSearch("")
    setPages([])
    setActiveId(undefined)
  }, [])

  const setOpen = React.useCallback(
    (next: boolean, quiet = false) => {
      if (next === openRef.current) return
      if (next) reset()
      if (sound && !quiet) play(next ? "command" : "close")
      if (openProp === undefined) setOpenState(next)
      onOpenChangeRef.current?.(next)
    },
    [openProp, reset, sound],
  )

  // The shortcut lives on the document and goes away with the component. It leaves alone any key press another
  // handler already claimed, repeats of a held key, text composition, and combinations with Alt or Shift.
  React.useEffect(() => {
    if (hotkey === false) return
    const key = hotkey.toLowerCase()
    const me = { key }
    if (process.env.NODE_ENV !== "production" && hotkeyOwners.some((owner) => owner.key === key)) {
      console.warn(
        `CommandMenu: another menu already listens for the "${hotkey}" shortcut, so only the first one will open. Pass hotkey={false} or a different key to the others.`,
      )
    }
    hotkeyOwners.push(me)
    const onKeyDown = (event: KeyboardEvent) => {
      // keyCode 229 marks a key press consumed by an input method; some browsers do not set isComposing on it.
      if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) return
      if (event.altKey || event.shiftKey) return
      const mod = isApple() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey
      if (!mod || event.key.toLowerCase() !== key) return
      if (hotkeyOwners.find((owner) => owner.key === key) !== me) return
      event.preventDefault()
      setOpen(!openRef.current)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      hotkeyOwners.splice(hotkeyOwners.indexOf(me), 1)
    }
  }, [hotkey, setOpen])

  const value = React.useMemo<CommandContextValue>(
    () => ({
      search,
      setSearch: (next) => {
        setSearch(next)
      },
      pages,
      openPage: (crumb) => {
        setPages((current) => [...current, crumb])
        setSearch("")
      },
      goTo: (depth) => {
        setPages((current) => current.slice(0, depth))
        setSearch("")
      },
      activeId,
      setActiveId,
      close: (quiet) => setOpen(false, quiet),
      sound,
      pointer,
    }),
    [search, pages, activeId, setOpen, sound],
  )

  return (
    <CommandContext.Provider value={value}>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next, details) => {
          if (!details.isCanceled) setOpen(next)
        }}
        onOpenChangeComplete={(done) => {
          if (!done) reset()
        }}
      >
        {children}
      </DialogPrimitive.Root>
    </CommandContext.Provider>
  )
}

/** Renders a <button>. Pass `render={<Button />}` to reuse one of our buttons. */
function CommandMenuTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="command-menu-trigger" {...props} />
}

/* ───────────────────────────── content */

type CommandMenuContentProps = Omit<DialogPrimitive.Popup.Props, "children"> & {
  children?: React.ReactNode
  /** Accessible name of the dialog. */
  label?: string
  placeholder?: string
  /** Shown when nothing matches the search. */
  emptyLabel?: string
  /** Label of the crumb that leads back to the first page. */
  homeLabel?: string
  /** Label of the button in the corner that closes the menu. */
  escapeLabel?: string
  /** Announced to screen readers after each search; receives the number of matches. */
  countLabel?: (count: number) => string
}

const crumbClass =
  "rounded-md bg-muted px-2 py-1 outline-none transition-colors duration-150 ease-snap"

/** Everything inside the popup. It mounts with the popup, so every open starts fresh. */
function CommandPanel({
  children,
  inputRef,
  label,
  placeholder,
  emptyLabel,
  homeLabel,
  escapeLabel,
  countLabel,
}: Required<Pick<CommandMenuContentProps, "label" | "placeholder" | "emptyLabel" | "homeLabel" | "escapeLabel" | "countLabel">> & {
  children?: React.ReactNode
  inputRef: React.RefObject<HTMLInputElement | null>
}) {
  const { search, setSearch, pages, goTo, activeId, setActiveId, close } = useCommand()
  const page = pages.at(-1)?.id ?? ""
  const listId = React.useId()
  const list = React.useRef<HTMLDivElement>(null)
  const indicator = React.useRef<HTMLDivElement>(null)
  const measure = React.useRef<HTMLDivElement>(null)
  const [count, setCount] = React.useState(0)
  const [height, setHeight] = React.useState<number>()
  const [sized, setSized] = React.useState(false)

  const options = () => Array.from(list.current?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? [])
  const rowOf = (id: string | undefined) => (id ? list.current?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`) : null)

  // Typing or opening a page highlights the first match.
  React.useLayoutEffect(() => {
    setActiveId(options()[0]?.id)
  }, [search, page, setActiveId])

  // Runs after every render: keeps the count and the highlight valid when rows come and go, and slides the
  // highlight block to the active row.
  React.useLayoutEffect(() => {
    const found = options()
    if (found.length !== count) setCount(found.length)
    if (found.length > 0 && !found.some((el) => el.id === activeId)) setActiveId(found[0].id)
    const box = indicator.current
    const row = rowOf(activeId)
    if (!box) return
    if (!row) {
      box.style.opacity = "0"
      return
    }
    box.style.opacity = "1"
    box.style.height = `${row.offsetHeight}px`
    box.style.transform = `translateY(${row.offsetTop}px)`
  })

  // The panel grows and shrinks with the page instead of jumping.
  React.useLayoutEffect(() => {
    const el = measure.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  React.useEffect(() => {
    if (height === undefined || sized) return
    const frame = requestAnimationFrame(() => setSized(true))
    return () => cancelAnimationFrame(frame)
  }, [height, sized])

  const move = (step: 1 | -1) => {
    const all = options()
    if (all.length === 0) return
    const at = all.findIndex((el) => el.id === activeId)
    const next = all[Math.min(Math.max(at + step, 0), all.length - 1)]
    setActiveId(next.id)
    next.scrollIntoView({ block: "nearest" })
  }

  const back = (depth: number) => {
    goTo(depth)
    inputRef.current?.focus()
  }

  return (
    <div className="sx-command-size" data-ready={sized || undefined} style={height === undefined ? undefined : { height }}>
      <div ref={measure}>
        <div data-slot="command-menu-breadcrumbs" className="flex flex-wrap gap-2 px-4 pt-3 text-xs/4.5 text-muted-foreground">
          {pages.length === 0 ? (
            <span className={crumbClass}>{homeLabel}</span>
          ) : (
            <>
              <button type="button" onClick={() => back(0)} className={cn(crumbClass, "hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50")}>
                {homeLabel}
              </button>
              {pages.map((crumb, index) =>
                index === pages.length - 1 ? (
                  <span key={crumb.id} aria-current="page" className={crumbClass}>
                    {crumb.title}
                  </span>
                ) : (
                  <button
                    key={crumb.id}
                    type="button"
                    onClick={() => back(index + 1)}
                    className={cn(crumbClass, "hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50")}
                  >
                    {crumb.title}
                  </button>
                ),
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <input
            ref={inputRef}
            data-slot="command-menu-input"
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            aria-label={placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={placeholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
              if (event.key === "ArrowDown") {
                event.preventDefault()
                move(1)
              } else if (event.key === "ArrowUp") {
                event.preventDefault()
                move(-1)
              } else if (event.key === "Enter") {
                event.preventDefault()
                rowOf(activeId)?.click()
              } else if (event.key === "Backspace" && search === "" && pages.length > 0) {
                event.preventDefault()
                goTo(pages.length - 1)
              }
            }}
            className="min-w-0 flex-1 bg-transparent text-[0.95rem]/[1.425rem] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => close()}
            className="rounded-md border border-border px-2 py-1 text-xs/4.5 text-muted-foreground outline-none transition-colors duration-150 ease-snap hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {escapeLabel}
          </button>
        </div>
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label={label}
          data-slot="command-menu-list"
          className="sx-command-list relative max-h-[min(24rem,calc(100dvh-18dvh-9rem))] overflow-y-auto overscroll-contain p-2"
        >
          <div ref={indicator} aria-hidden className="sx-command-indicator" />
          <ScopeContext.Provider value="">
            <div key={page} className="sx-command-level">
              {children}
            </div>
          </ScopeContext.Provider>
          {count === 0 && (
            <div role="presentation" data-slot="command-menu-empty" className="py-8 text-center text-sm text-muted-foreground">
              {emptyLabel}
            </div>
          )}
        </div>
        <span role="status" className="sr-only">
          {countLabel(count)}
        </span>
      </div>
    </div>
  )
}

/**
 * The dialog: a search field, the crumbs of the pages you have opened, and the list. Focus stays in the field while
 * the arrow keys move the highlight; Enter chooses it, Escape closes the menu, Backspace in an empty field steps back one page.
 */
function CommandMenuContent({
  className,
  children,
  label = "Command menu",
  placeholder = "Type a command or search…",
  emptyLabel = "No results found.",
  homeLabel = "Home",
  escapeLabel = "Esc",
  countLabel = (count) => `${count} results`,
  ...props
}: CommandMenuContentProps) {
  const input = React.useRef<HTMLInputElement>(null)
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop data-slot="command-menu-overlay" className="sx-command-overlay fixed inset-0 z-50" />
      <DialogPrimitive.Viewport
        data-slot="command-menu-viewport"
        className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden px-4 pt-[18dvh] pb-4"
      >
        <DialogPrimitive.Popup
          {...props}
          data-slot="command-menu-content"
          aria-label={label}
          initialFocus={input}
          className={cn(
            "sx-command w-full max-w-155 overflow-hidden rounded-[14px] border border-border bg-popover text-popover-foreground shadow-2xl outline-none",
            className,
          )}
        >
          <CommandPanel
            inputRef={input}
            label={label}
            placeholder={placeholder}
            emptyLabel={emptyLabel}
            homeLabel={homeLabel}
            escapeLabel={escapeLabel}
            countLabel={countLabel}
          >
            {children}
          </CommandPanel>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

/* ───────────────────────────── list parts */

/** One page of commands. Only the page you have opened is shown; give the item that leads here the same `page` id. */
function CommandMenuPage({ id, children }: { id: string; children?: React.ReactNode }) {
  const { pages } = useCommand()
  if ((pages.at(-1)?.id ?? "") !== id) return null
  return <ScopeContext.Provider value={id}>{children}</ScopeContext.Provider>
}

/** A labelled set of items. Hides itself when the search leaves it empty. */
function CommandMenuGroup({ heading, className, children, ...props }: Omit<React.ComponentProps<"div">, "children"> & { heading?: React.ReactNode; children?: React.ReactNode }) {
  const headingId = React.useId()
  // No page check here: the rows and pages inside decide for themselves what is shown, and a group with nothing
  // to show hides in CSS. That lets a `CommandMenuPage` sit inside a group.
  return (
    <div
      {...props}
      role="group"
      aria-labelledby={heading ? headingId : undefined}
      data-slot="command-menu-group"
      className={cn("sx-command-group", className)}
    >
      {heading && (
        <div id={headingId} role="presentation" data-slot="command-menu-heading" className="px-2.5 pt-2 pb-1 text-xs/4.5 font-medium text-muted-foreground">
          {heading}
        </div>
      )}
      {children}
    </div>
  )
}

type CommandMenuItemProps = Omit<React.ComponentProps<"div">, "onSelect" | "children"> & {
  children?: React.ReactNode
  icon?: React.ReactNode
  /** Key caps shown on the right, one string per key. */
  shortcut?: string[]
  /** Quiet text on the right, such as the current value of a setting. */
  hint?: React.ReactNode
  /** Extra words the search matches besides the label. */
  keywords?: string[]
  /** Text the search matches and the crumb shows. Defaults to the text of `children`. */
  label?: string
  /** Opens the `CommandMenuPage` with this id instead of running `onSelect`. */
  page?: string
  disabled?: boolean
  /** Runs when the item is chosen with Enter or a click. */
  onSelect?: () => void
  /** Keeps the menu open after the choice. Items that open a page never close it. */
  keepOpen?: boolean
}

/** A row. It matches the search by its label and keywords and renders nothing when it does not match. */
function CommandMenuItem({
  className,
  children,
  icon,
  shortcut,
  hint,
  keywords,
  label,
  page,
  disabled,
  onSelect,
  keepOpen,
  id: idProp,
  onPointerDown,
  onPointerMove,
  onClick,
  ...props
}: CommandMenuItemProps) {
  const { search, pages, openPage, activeId, setActiveId, close, sound, pointer } = useCommand()
  const scope = React.useContext(ScopeContext)
  const autoId = React.useId()
  // The id is what `aria-activedescendant` on the search field points at, so a custom one is used as is.
  const id = idProp ?? autoId
  const text = label ?? textOf(children)
  const visible = (pages.at(-1)?.id ?? "") === scope && (!search.trim() || norm([text, ...(keywords ?? [])].join(" ")).includes(norm(search.trim())))
  if (!visible) return null
  const active = activeId === id

  return (
    <div
      {...props}
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-slot="command-menu-item"
      data-active={active || undefined}
      data-disabled={disabled || undefined}
      tabIndex={-1}
      // Keeps focus in the search field.
      onPointerDown={(event) => {
        event.preventDefault()
        onPointerDown?.(event)
      }}
      onPointerMove={(event) => {
        // A row sliding under a resting pointer reports a move at the same spot; only a real move takes the highlight.
        const moved = event.clientX !== pointer.current.x || event.clientY !== pointer.current.y
        pointer.current = { x: event.clientX, y: event.clientY }
        if (moved && !disabled && !active) setActiveId(id)
        onPointerMove?.(event)
      }}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || disabled) return
        if (page) {
          if (sound) play("select")
          openPage({ id: page, title: text })
          return
        }
        if (sound) play("select")
        onSelect?.()
        if (!keepOpen) close(true)
      }}
      className={cn(
        "sx-command-item relative z-10 flex cursor-default items-center justify-between gap-2 rounded-lg p-2.5 text-[0.9rem]/[1.35rem] text-foreground select-none",
        "data-[disabled]:opacity-50",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="grid size-4.5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4.5">{icon}</span>}
        <span className="min-w-0 truncate">{children}</span>
      </span>
      {shortcut && shortcut.length > 0 && (
        <span className="flex shrink-0 items-center gap-1 ps-2">
          {shortcut.map((key, index) => (
            <kbd key={index} className="grid h-[1.4rem] min-w-[1.4rem] place-items-center rounded-[0.3rem] bg-muted px-[0.35rem] font-sans text-[0.7rem]/[1.05rem] text-muted-foreground">
              {key}
            </kbd>
          ))}
        </span>
      )}
      {hint !== undefined && <span className="shrink-0 ps-2 text-xs/4.5 text-muted-foreground">{hint}</span>}
      {page && <IconChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" stroke={2} aria-hidden />}
    </div>
  )
}

export { CommandMenu, CommandMenuContent, CommandMenuGroup, CommandMenuItem, CommandMenuPage, CommandMenuTrigger }
export type { CommandMenuContentProps, CommandMenuItemProps, CommandMenuProps }
