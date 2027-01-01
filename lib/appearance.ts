import * as React from "react"

/*
 * Theme (light / dark) and palette (neutral / ink) of the whole page, saved in localStorage.
 * A change spreads as a circle from the control that made it (View Transitions; an instant switch without them).
 */

export type Theme = "light" | "dark"
export type Palette = "neutral" | "ink"

const THEME_KEY = "sx-theme"
const PALETTE_KEY = "sx-palette"

/** Put this in <head> before paint, so a saved choice does not flash. */
export const appearanceScript = `try{var d=document.documentElement,t=localStorage.getItem("${THEME_KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.classList.add(t);if(localStorage.getItem("${PALETTE_KEY}")==="ink")d.dataset.palette="ink"}catch(e){}`

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private mode: the choice lasts until reload.
  }
}

let latest: ViewTransition | null = null

/** Run a change of colours, revealing the new ones in a circle that grows from `from`. */
export function revealChange(change: () => void, from?: Element | null) {
  const root = document.documentElement
  const run = () => {
    // Colour transitions of single controls would lag behind the sweep.
    root.classList.add("sx-theme-switching")
    change()
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("sx-theme-switching")))
  }
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return run()
  const box = from?.getBoundingClientRect()
  const x = box ? box.left + box.width / 2 : innerWidth / 2
  const y = box ? box.top + box.height / 2 : 0
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.classList.add("sx-theme-reveal")
  const transition = document.startViewTransition(run)
  latest = transition
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "cubic-bezier(0.2, 0.9, 0.1, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A skipped transition (hidden tab, a second press) has already applied the change.
    .catch(() => {})
  // A second press skips the first transition, which must not take the class from under the second.
  const done = () => {
    if (latest === transition) root.classList.remove("sx-theme-reveal")
  }
  transition.finished.then(done, done)
}

export function setTheme(theme: Theme, from?: Element | null) {
  revealChange(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
    save(THEME_KEY, theme)
  }, from)
}

export function setPalette(palette: Palette, from?: Element | null) {
  revealChange(() => {
    const root = document.documentElement
    if (palette === "ink") root.dataset.palette = "ink"
    else delete root.dataset.palette
    save(PALETTE_KEY, palette)
  }, from)
}

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-palette"] })
  return () => observer.disconnect()
}

/** The current theme and palette, kept in step with <html> wherever the change came from. */
export function useAppearance() {
  const theme = React.useSyncExternalStore<Theme>(
    subscribe,
    () => (document.documentElement.classList.contains("dark") ? "dark" : "light"),
    () => "light",
  )
  const palette = React.useSyncExternalStore<Palette>(
    subscribe,
    () => (document.documentElement.dataset.palette === "ink" ? "ink" : "neutral"),
    () => "neutral",
  )
  return { theme, palette, setTheme, setPalette }
}
