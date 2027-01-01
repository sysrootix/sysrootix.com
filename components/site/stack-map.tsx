"use client"

import * as React from "react"

import { play } from "@/lib/sound"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

/** Технологии и проекты: выбрали технологию — видно, где она работает. */
export function StackMap({ groups, uses, projects, label }: { groups: [string, string][]; uses: Record<string, string[]>; projects: { slug: string; name: string; url: string }[]; label: string }) {
  const [picked, setPicked] = React.useState("Rust")
  const [over, setOver] = React.useState<string | null>(null)
  const tech = over ?? picked
  const lit = uses[tech] ?? []
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-8">
      <dl className="order-2 space-y-5 lg:order-1 lg:col-span-7">
        {groups.map(([name, list]) => (
          <div key={name} className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:items-baseline">
            <dt className="text-[15px] text-muted-foreground">{name}</dt>
            <dd className="-mx-2.5 flex flex-wrap">
              {list.split(", ").map((x) => uses[x] ? (
                <button key={x} type="button" aria-pressed={picked === x} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(x)} onPointerLeave={() => setOver(null)}
                  onClick={() => { setPicked(x); setOver(null); play("select"); track("stack", { tech: x }) }}
                  className={cn("min-h-10 cursor-pointer rounded-full px-2.5 text-[20px] tracking-[-0.02em] outline-none transition-[background-color,color] duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:text-[22px]", tech === x ? "bg-primary text-primary-foreground" : "hover:bg-hover")}>{x}</button>
              ) : <span key={x} className="inline-flex min-h-10 items-center px-2.5 text-[20px] tracking-[-0.02em] text-muted-foreground sm:text-[22px]">{x}</span>)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="order-1 lg:order-2 lg:col-span-5">
        <ul aria-label={`${label}: ${tech}`} className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {projects.map((p) => {
            const on = lit.includes(p.slug)
            return (
              <li key={p.slug}>
                <a href={p.url} data-ev="stack-case" className={cn("block rounded-[18px] outline-none transition-opacity duration-300 focus-visible:ring-[3px] focus-visible:ring-ring/50", on ? "opacity-100" : "opacity-35 hover:opacity-70")}>
                  <span className={cn("block aspect-square overflow-hidden rounded-[18px] bg-sand-strong transition-[filter] duration-300", !on && "grayscale")}>
                    <img src={`/assets/case/${p.slug}-1200.webp`} alt="" width={1200} height={676} loading="lazy" decoding="async" className={cn("size-full object-cover object-[74%_50%] transition-[scale] duration-500 ease-out", on && "scale-105")} />
                  </span>
                  <span className="mt-2 block truncate text-[15px] font-medium">{p.name}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
