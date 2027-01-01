"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

/** Число докручивается до своего значения: «65 000+», «×4», «−58%». Текст вокруг числа не меняется. */
function count(node: HTMLElement) {
  const full = node.textContent ?? ""
  const match = full.match(/\d[\d\s\u00a0\u202f,]*/)
  const end = match ? Number(match[0].replace(/\D/g, "")) : 0
  if (!match || end < 10) return
  const digits = match[0].trimEnd(), gap = digits.match(/\D/)?.[0] ?? ""
  const begin = performance.now()
  const tick = (now: number) => {
    const k = Math.min(1, Math.max(0, now - begin) / 1400)
    const value = Math.round(end * (1 - (1 - k) ** 4))
    node.textContent = k === 1 ? full : full.replace(digits, String(value).replace(/\B(?=(\d{3})+$)/g, gap))
    if (k < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/** Один наблюдатель на страницу: показывает блоки с data-reveal, когда они подходят к экрану. */
export function Reveal() {
  const path = usePathname()
  // Ссылка сразу на раздел. Пока страница собирается, высота блоков меняется, и Safari бросает плавную прокрутку на полпути.
  // Поэтому при загрузке встаём на место без анимации, а плавность включаем после.
  React.useEffect(() => {
    const root = document.documentElement
    const kind = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type
    const target = kind !== "back_forward" && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
    let touched = false
    const touch = () => { touched = true }
    const place = () => { if (!touched) target?.scrollIntoView({ behavior: "instant" }) }
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const
    events.forEach((e) => addEventListener(e, touch, { passive: true, once: true }))
    place()
    let id: ReturnType<typeof setTimeout>
    const settle = () => { place(); id = setTimeout(() => { place(); root.classList.add("smooth") }, 250) }
    if (document.readyState === "complete") settle()
    else addEventListener("load", settle, { once: true })
    return () => { clearTimeout(id); removeEventListener("load", settle); events.forEach((e) => removeEventListener(e, touch)) }
  }, [])
  React.useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)")]
    // Что уже на экране, не прячем: иначе оно мигнёт.
    nodes.forEach((n) => n.getBoundingClientRect().top < innerHeight && n.classList.add("in"))
    document.documentElement.classList.add("ready")
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) return
          e.target.classList.add("in")
          if (e.isIntersecting && !still) e.target.querySelectorAll<HTMLElement>("[data-count]").forEach(count)
          observer.unobserve(e.target)
        }),
      { rootMargin: "0px 0px -8% 0px" },
    )
    nodes.forEach((n) => n.classList.contains("in") || observer.observe(n))
    return () => observer.disconnect()
  }, [path])
  return null
}
