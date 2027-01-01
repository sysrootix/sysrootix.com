"use client"

import * as React from "react"

import { play } from "@/lib/sound"

const load = () => import("@/components/ui/lightbox").then((m) => ({ default: m.LightboxViewer }))
const Viewer = React.lazy(load)

/** Снимок открывается на весь экран. Просмотрщик скачивается, когда к снимку потянулись. */
export function Zoom({ src, alt, w, h, label }: { src: string; alt: string; w: number; h: number; label: string }) {
  const [open, setOpen] = React.useState(false)
  const [ready, setReady] = React.useState(false)
  const photo = React.useRef<HTMLImageElement>(null)
  const images = React.useMemo(() => [{ src, alt, width: w, height: h }], [src, alt, w, h])
  const origin = () => {
    const el = photo.current, r = el?.getBoundingClientRect()
    return el && r ? { left: r.left, top: r.top, width: r.width, height: r.height, element: el } : null
  }
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={`${label}: ${alt}`} onPointerEnter={load} onFocus={load}
        onClick={() => { setReady(true); setOpen(true); play("open") }}
        className="sx-lightbox-trigger relative block w-full cursor-zoom-in rounded-[16px] shadow-[0_0_0_1px_var(--border)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <img ref={photo} src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" draggable={false} className="block h-auto w-full rounded-[16px] select-none" />
      </button>
      {ready && <React.Suspense fallback={null}><Viewer images={images} index={0} open={open} getOrigin={origin} onOpenChange={setOpen} /></React.Suspense>}
    </>
  )
}
