"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

/** Один наблюдатель на страницу: показывает блоки с data-reveal, когда они подходят к экрану. */
export function Reveal() {
  const path = usePathname()
  React.useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)")]
    // Что уже на экране, не прячем: иначе оно мигнёт.
    nodes.forEach((n) => n.getBoundingClientRect().top < innerHeight && n.classList.add("in"))
    document.documentElement.classList.add("ready")
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) return
          e.target.classList.add("in")
          observer.unobserve(e.target)
        }),
      { rootMargin: "0px 0px -8% 0px" },
    )
    nodes.forEach((n) => n.classList.contains("in") || observer.observe(n))
    return () => observer.disconnect()
  }, [path])
  return null
}
