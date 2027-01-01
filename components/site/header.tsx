"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { IconMenu2, IconSearch, IconVolume, IconVolumeOff, IconX } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { LinkButton } from "@/components/site/link-button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { isSoundOn, onSoundChange, play, setSoundOn } from "@/lib/sound"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"
import type { Lang } from "@/content/home"
import { Logo } from "./logo"

export type HeaderData = {
  lang: Lang
  nav: [string, string][]
  home: string
  telegram: string
  mail: string
  ui: Record<"write" | "menu" | "close" | "home" | "lang" | "langShort" | "light" | "dark" | "soundOn" | "soundOff" | "search" | "searchPlaceholder" | "nothing" | "sections" | "cases" | "services" | "actions" | "switchTheme" | "copyMail" | "copied" | "copyFailed" | "openTelegram" | "foundWord", string>
  cases: [href: string, name: string, line: string][]
  services: [href: string, name: string][]
}

// Поиск нужен не всем: его код приезжает, когда страница уже показана, чтобы ⌘K открывался сразу и первые буквы не терялись.
const loadSearch = () => import("./search")
const Search = React.lazy(loadSearch)

const round = "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,scale] duration-150 ease-snap hover:bg-hover hover:text-foreground active:scale-95 focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-[18px]"

function SoundToggle({ on: onLabel, off: offLabel }: { on: string; off: string }) {
  const on = React.useSyncExternalStore(onSoundChange, isSoundOn, () => false)
  const label = on ? offLabel : onLabel
  return (
    <button type="button" className={round} aria-label={label} title={label}
      onClick={() => { setSoundOn(!on); if (!on) play("success"); track("sound", { on: String(!on) }) }}>
      {on ? <IconVolume stroke={1.75} /> : <IconVolumeOff stroke={1.75} />}
    </button>
  )
}

export function Header({ data }: { data: HeaderData }) {
  const { ui, nav, home } = data
  const path = usePathname()
  const [menu, setMenu] = React.useState(false)
  const [search, setSearch] = React.useState(false)
  const [asked, setAsked] = React.useState(false)
  if (search && !asked) setAsked(true)
  const [scrolled, setScrolled] = React.useState(false)
  const menuButton = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    const read = () => setScrolled(scrollY > 8)
    read()
    addEventListener("scroll", read, { passive: true })
    return () => removeEventListener("scroll", read)
  }, [])
  React.useEffect(() => setMenu(false), [path])
  React.useEffect(() => {
    let id: ReturnType<typeof setTimeout>
    const later = () => { id = setTimeout(() => void loadSearch().catch(() => {}), 1200) }
    if (document.readyState === "complete") later()
    else addEventListener("load", later, { once: true })
    return () => { clearTimeout(id); removeEventListener("load", later) }
  }, [])
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "KeyK" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.repeat) return
      e.preventDefault()
      setSearch((open) => !open)
    }
    addEventListener("keydown", onKey)
    return () => removeEventListener("keydown", onKey)
  }, [])
  React.useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuButton.current?.focus() } }
    const wide = matchMedia("(min-width: 64rem)")
    const close = () => setMenu(false)
    addEventListener("keydown", onKey)
    wide.addEventListener("change", close)
    return () => { removeEventListener("keydown", onKey); wide.removeEventListener("change", close) }
  }, [menu])

  // У кейса есть пара на другом языке, у услуг и поддержки её нет: оттуда ведём на главную.
  const clean = path.replace(/^\/en(?=\/|$)/, "") || "/"
  const paired = clean === "/" || clean.startsWith("/cases")
  const other = data.lang === "ru" ? (paired ? `/en${clean}` : "/en/") : clean

  return (
    <header className={cn("sticky top-0 z-40 border-b bg-background transition-[border-color] duration-200", scrolled || menu ? "border-border" : "border-transparent")}>
      <div className="wrap flex h-16 items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <a href={home} aria-label={`sysrootix, ${ui.home}`} className="mr-auto rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"><Logo /></a>
        <nav aria-label={ui.menu} className="hidden items-center gap-1 lg:flex">
          {nav.map(([id, label]) => (
            <a key={id} href={`${home}#${id}`} className="rounded-full px-3.5 py-2 text-[15px] text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">{label}</a>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-0.5">
          <button type="button" className={cn(round, "max-sm:hidden")} aria-label={ui.search} title={`${ui.search} (⌘K)`} onPointerEnter={loadSearch} onFocus={loadSearch} onClick={() => setSearch(true)}><IconSearch stroke={1.75} /></button>
          <span className="contents max-sm:hidden"><SoundToggle on={ui.soundOn} off={ui.soundOff} /></span>
          <ThemeToggle className="size-10" labels={{ light: ui.light, dark: ui.dark }} />
          <a href={other} hrefLang={data.lang === "ru" ? "en" : "ru"} lang={data.lang === "ru" ? "en" : "ru"} aria-label={ui.lang} title={ui.lang} className={cn(round, "text-sm font-medium")}>{ui.langShort}</a>
          <LinkButton className="ml-2 h-10 px-5 max-sm:hidden" href={data.telegram} data-place="header" target="_blank" rel="noopener">{ui.write}</LinkButton>
          <button ref={menuButton} type="button" className={cn(round, "text-foreground lg:hidden")} aria-label={menu ? ui.close : ui.menu} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => { setMenu(!menu); play(menu ? "close" : "open") }}>
            {menu ? <IconX stroke={1.75} /> : <IconMenu2 stroke={1.75} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!menu} className="wrap absolute inset-x-0 top-full h-[calc(100dvh-4rem)] max-w-none overflow-y-auto bg-background pt-3 pb-8 lg:hidden">
        <nav aria-label={ui.menu} className="flex flex-col">
          {nav.map(([id, label]) => (
            <a key={id} href={`${home}#${id}`} onClick={() => setMenu(false)} className="py-3 text-[28px] leading-tight font-medium tracking-[-0.03em]">{label}</a>
          ))}
          <a href={`${home}#contact`} onClick={() => setMenu(false)} className="py-3 text-[28px] leading-tight font-medium tracking-[-0.03em]">{ui.write}</a>
        </nav>
        <div className="mt-6 flex items-center gap-2 sm:hidden">
          <Button variant="secondary" rounded className="h-11 flex-1" onClick={() => { setMenu(false); setSearch(true) }}><IconSearch stroke={1.75} />{ui.search}</Button>
          <SoundToggle on={ui.soundOn} off={ui.soundOff} />
        </div>
      </div>

      {asked && <React.Suspense fallback={null}><Search data={data} other={other} open={search} onOpenChange={setSearch} /></React.Suspense>}
    </header>
  )
}
