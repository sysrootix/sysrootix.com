"use client"

import * as React from "react"
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react"
import { animate, useReducedMotion, type AnimationPlaybackControls } from "motion/react"

import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog"

export type LightboxImage = {
  src: string
  alt: string
  /** Intrinsic size; the viewer uses its ratio to fit the photo. Falls back to the loaded image. */
  width?: number
  height?: number
  /** A small version that is already on screen: shown blurred under a shimmer until `src` has loaded. */
  preview?: string
  /** Shown under the photo. */
  caption?: React.ReactNode
}

type Box = { x: number; y: number; width: number; height: number; radius: number }

type Zoom = { scale: number; x: number; y: number }

/** Where the photo comes from, in viewport coordinates. `element` is hidden while the photo is away from it. */
type OriginRect = { left: number; top: number; width: number; height: number; element?: HTMLElement | null }

const REST: Zoom = { scale: 1, x: 0, y: 0 }
const MAX_WIDTH = 920
/** Room kept above and below the photo for the close button and the caption. */
const MAX_HEIGHT_SPARE = 190
const PHOTO_RADIUS = 16
const VIEW_RADIUS = 24
const ZOOM_SCALE = 2.5
/** Drag farther than this and the photo leaves (or moves to the next one). */
const SWIPE_DISTANCE = 110
const DOUBLE_TAP_MS = 300
const DOUBLE_TAP_PX = 24

const spring = { type: "spring", stiffness: 320, damping: 30, mass: 1 } as const
const easeOut = { duration: 0.26, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
// The photo leaves its thumbnail quickly and lands softly; the way back is shorter and even.
const openEase = { duration: 0.46, ease: [0.2, 0.9, 0.1, 1] as [number, number, number, number] }
const closeEase = { duration: 0.28, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }

function fitBox(stageW: number, stageH: number, aspect: number): Box {
  // Never touches the screen edge: 16px of room on each side.
  let width = Math.min(MAX_WIDTH, stageW - 32)
  let height = width / aspect
  const maxHeight = Math.max(120, stageH - MAX_HEIGHT_SPARE)
  if (height > maxHeight) {
    height = maxHeight
    width = height * aspect
  }
  return { x: (stageW - width) / 2, y: (stageH - height) / 2, width, height, radius: VIEW_RADIUS }
}

function lerpBox(a: Box, b: Box, p: number): Box {
  return {
    x: a.x + (b.x - a.x) * p,
    y: a.y + (b.y - a.y) * p,
    width: a.width + (b.width - a.width) * p,
    height: a.height + (b.height - a.height) * p,
    radius: a.radius + (b.radius - a.radius) * p,
  }
}

type LightboxViewerProps = {
  images: LightboxImage[]
  /** Index of the photo in view. */
  index: number
  open: boolean
  /** Rect of the element the viewer opens from and closes back to. */
  getOrigin?: () => OriginRect | null
  onOpenChange: (open: boolean) => void
  onIndexChange?: (index: number) => void
}

/**
 * Full-screen photo viewer on our Dialog: focus trap, Escape, scroll lock. Opens from the rect of the element
 * it was given and closes back to it. Arrow keys and the arrows step through `images`; a double tap zooms to 2.5x,
 * dragging pans while zoomed and swipes away (or to the next photo) when not.
 */
function LightboxViewer({ images, index, open, getOrigin, onOpenChange, onIndexChange }: LightboxViewerProps) {
  const reduce = useReducedMotion()
  const stageRef = React.useRef<HTMLDivElement>(null)
  const zoomRef = React.useRef<HTMLDivElement>(null)
  const layerRef = React.useRef<HTMLDivElement>(null)
  const box = React.useRef<Box | null>(null)
  const zoom = React.useRef<Zoom>(REST)
  const closing = React.useRef(false)
  // Ratio of each photo that came without width and height, by index. The src check drops it when the list changes.
  const loaded = React.useRef(new Map<number, { src: string; ratio: number }>())
  // `from` is the zoom at the press: a pan is measured from there, not from the last frame.
  const drag = React.useRef<{ id: number; x: number; y: number; from: Zoom; moved: boolean } | null>(null)
  const captionTop = React.useRef(0)
  const lastTap = React.useRef<{ t: number; x: number; y: number } | null>(null)
  // The running animations. A new one stops the old one first, and unmounting stops both.
  const boxAnim = React.useRef<AnimationPlaybackControls | null>(null)
  const layerAnim = React.useRef<AnimationPlaybackControls | null>(null)
  const count = images.length
  const image = images[index]
  const captionRef = React.useRef<HTMLDivElement>(null)
  const hidden = React.useRef<HTMLElement | null>(null)
  const [full, setFull] = React.useState<string | null>(null)
  const [failed, setFailed] = React.useState<string | null>(null)
  const shownIndex = React.useRef(index)

  /** Hide the thumbnail the photo now stands for, and give the previous one back. */
  const takePlace = (element?: HTMLElement | null) => {
    if (hidden.current && hidden.current !== element) hidden.current.style.visibility = ""
    hidden.current = element ?? null
    if (element) element.style.visibility = "hidden"
  }

  /** The caption sits just under the fitted photo. */
  const placeCaption = (fit: Box) => {
    captionTop.current = fit.y + fit.height + 16
    if (captionRef.current) captionRef.current.style.top = `${captionTop.current}px`
  }

  // A caption that mounts after the photo was fitted still has to land under it.
  const attachCaption = React.useCallback((el: HTMLDivElement | null) => {
    captionRef.current = el
    if (el) el.style.top = `${captionTop.current}px`
  }, [])

  const stopBox = () => {
    boxAnim.current?.stop()
    boxAnim.current = null
  }
  const stopLayer = () => {
    layerAnim.current?.stop()
    layerAnim.current = null
  }

  React.useEffect(() => {
    return () => {
      stopBox()
      stopLayer()
      takePlace(null)
    }
  }, [])

  const aspectAt = (i: number) => {
    const img = images[i]
    if (img?.width && img?.height) return img.width / img.height
    const known = loaded.current.get(i)
    if (known && known.src === img?.src) return known.ratio
    return 4 / 3
  }

  const paintBox = (b: Box) => {
    const el = zoomRef.current
    if (!el) return
    box.current = b
    el.style.left = `${b.x}px`
    el.style.top = `${b.y}px`
    el.style.width = `${b.width}px`
    el.style.height = `${b.height}px`
    el.style.borderRadius = `${b.radius}px`
  }

  const paintLayer = (z: Zoom) => {
    zoom.current = z
    const el = layerRef.current
    if (!el) return
    el.style.transform = `translate3d(${z.x}px, ${z.y}px, 0) scale(${z.scale})`
    const host = zoomRef.current
    if (!host) return
    if (z.scale > 1) host.dataset.zoomed = ""
    else delete host.dataset.zoomed
  }

  const stageRect = () => stageRef.current?.getBoundingClientRect() ?? null

  const toStage = (o: OriginRect): Box | null => {
    const s = stageRect()
    if (!s) return null
    return { x: o.left - s.left, y: o.top - s.top, width: o.width, height: o.height, radius: PHOTO_RADIUS }
  }

  /** Animate the photo box from where it is to `to`. Reduced motion jumps. */
  const morph = (to: Box, done?: () => void, transition: typeof spring | typeof openEase = spring) => {
    stopBox()
    const from = box.current ?? to
    if (reduce) {
      paintBox(to)
      done?.()
      return
    }
    boxAnim.current = animate(0, 1, {
      ...transition,
      onUpdate: (p: number) => paintBox(lerpBox(from, to, p)),
      onComplete: () => {
        boxAnim.current = null
        done?.()
      },
    })
  }

  /** Move the photo layer to `to`. A spring for releases, an ease for the reset before closing. Reduced motion jumps. */
  const glide = (to: Zoom, transition: typeof spring | typeof easeOut, done?: () => void) => {
    stopLayer()
    const from = { ...zoom.current }
    if (reduce || (from.scale === to.scale && from.x === to.x && from.y === to.y)) {
      paintLayer(to)
      done?.()
      return
    }
    layerAnim.current = animate(0, 1, {
      ...transition,
      onUpdate: (p: number) =>
        paintLayer({
          scale: from.scale + (to.scale - from.scale) * p,
          x: from.x + (to.x - from.x) * p,
          y: from.y + (to.y - from.y) * p,
        }),
      onComplete: () => {
        layerAnim.current = null
        done?.()
      },
    })
  }

  const runOpen = () => {
    const s = stageRect()
    if (!s) return
    const fit = fitBox(s.width, s.height, aspectAt(index))
    const origin = getOrigin?.()
    const start = origin ? toStage(origin) : null
    stopBox()
    stopLayer()
    paintLayer(REST)
    placeCaption(fit)
    if (!start || reduce) {
      paintBox(fit)
      return
    }
    takePlace(origin?.element)
    paintBox(start)
    morph(fit, undefined, openEase)
  }

  const runClose = () => {
    if (closing.current) return
    closing.current = true
    stopBox()
    // The zoom goes back to rest first, then the photo flies back to where it came from.
    glide(REST, easeOut, () => {
      const from = box.current
      const origin = getOrigin?.()
      const to = origin ? toStage(origin) : null
      takePlace(to && !reduce ? origin?.element : null)
      const finish = () => {
        takePlace(null)
        closing.current = false
        onOpenChange(false)
      }
      if (!from || !to || reduce) {
        finish()
        return
      }
      // Backdrop and controls fade while the photo flies, so the dialog can go the moment it lands.
      stageRef.current?.closest('[data-slot="dialog-portal"]')?.setAttribute("data-closing", "")
      boxAnim.current = animate(0, 1, {
        ...closeEase,
        onUpdate: (p: number) => paintBox(lerpBox(from, to, p)),
        onComplete: () => {
          boxAnim.current = null
          finish()
        },
      })
    })
  }

  React.useEffect(() => {
    if (!open) return
    let frame = 0
    let tries = 0
    const attempt = () => {
      if (!stageRef.current && tries++ < 10) {
        frame = requestAnimationFrame(attempt)
        return
      }
      runOpen()
    }
    frame = requestAnimationFrame(attempt)
    return () => cancelAnimationFrame(frame)
    // Only on open: later index changes are handled by `go`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Closed from outside (the `open` prop): no flight back, but give the thumbnail back and start clean next time.
  React.useEffect(() => {
    if (open) return
    stopBox()
    stopLayer()
    takePlace(null)
    closing.current = false
    drag.current = null
  }, [open])

  // Another photo is in view: hide its thumbnail instead of the previous one.
  React.useEffect(() => {
    if (shownIndex.current === index) return
    shownIndex.current = index
    if (!open || reduce || closing.current) return
    takePlace(getOrigin?.()?.element)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  const toggleZoom = () => {
    glide({ scale: zoom.current.scale > 1 ? 1 : ZOOM_SCALE, x: 0, y: 0 }, spring)
  }

  /** Steps to photo `next`. Returns false when there is no such photo (the ends), so the caller can spring back. */
  const go = (next: number) => {
    if (closing.current || next < 0 || next >= count || next === index) return false
    const s = stageRect()
    if (!s) return false
    stopBox()
    // A zoomed photo leaves at rest; an unzoomed one keeps the offset of the drag and springs back to the centre.
    if (zoom.current.scale > 1) paintLayer(REST)
    glide(REST, spring)
    const fit = fitBox(s.width, s.height, aspectAt(next))
    placeCaption(fit)
    morph(fit)
    onIndexChange?.(next)
    play("tap")
    return true
  }

  /** The browser took the photo's pointer away (pointercancel or lost capture). Settles the photo without tap or swipe logic. */
  const cancelDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    lastTap.current = null
    // The photo is already on its way out: settling it would cut the flight and leave the dialog open.
    if (closing.current) return
    if (zoomRef.current) delete zoomRef.current.dataset.panning
    const z = zoom.current
    if (z.scale > 1) {
      const p = clampPan(z.scale, z.x, z.y)
      glide({ scale: z.scale, x: p.x, y: p.y }, spring)
      return
    }
    glide(REST, spring)
  }

  const clampPan = (scale: number, x: number, y: number) => {
    const b = box.current
    if (!b) return { x, y }
    const maxX = ((scale - 1) * b.width) / 2
    const maxY = ((scale - 1) * b.height) / 2
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) }
  }

  const handlePhotoLoad = (i: number, el: HTMLImageElement) => {
    const img = images[i]
    if (!img || !el.naturalWidth || !el.naturalHeight) return
    const ratio = el.naturalWidth / el.naturalHeight
    loaded.current.set(i, { src: img.src, ratio })
    // Without a declared size the box was fitted to a guess. Refit it to the real shape once the photo is in.
    if (i !== index || (img.width && img.height) || closing.current) return
    const s = stageRect()
    if (!s) return
    const fit = fitBox(s.width, s.height, ratio)
    placeCaption(fit)
    morph(fit, undefined, openEase)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (closing.current) return
    if (e.pointerType === "mouse" && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    // A new press takes over from a spring that is still running.
    stopLayer()
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: { ...zoom.current }, moved: false }
    if (zoomRef.current && zoom.current.scale > 1) zoomRef.current.dataset.panning = ""
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId || closing.current) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true
    // The jitter of a tap moves nothing.
    if (!d.moved) return
    const z = zoom.current
    if (z.scale > 1) {
      const p = clampPan(z.scale, d.from.x + dx, d.from.y + dy)
      paintLayer({ scale: z.scale, x: p.x, y: p.y })
      return
    }
    // Not zoomed: the photo follows the pointer and shrinks a little, like a rubber band.
    const dist = Math.hypot(dx, dy)
    paintLayer({ scale: Math.max(0.6, 1 - 0.0007 * dist), x: dx * 0.9, y: dy * 0.9 })
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (zoomRef.current) delete zoomRef.current.dataset.panning
    if (closing.current) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved) {
      // A tap. Two taps close together zoom in or back out, zoomed or not.
      const now = performance.now()
      const prev = lastTap.current
      if (prev && now - prev.t < DOUBLE_TAP_MS && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < DOUBLE_TAP_PX) {
        lastTap.current = null
        toggleZoom()
      } else {
        lastTap.current = { t: now, x: e.clientX, y: e.clientY }
        // A press can stop a spring half way: finish it.
        if (zoom.current.scale < 1.5) glide(REST, spring)
      }
      return
    }
    lastTap.current = null
    // Zoomed: the pan stays where the pointer left it.
    if (zoom.current.scale > 1) return
    if (Math.hypot(dx, dy) > SWIPE_DISTANCE) {
      const horizontal = count > 1 && Math.abs(dx) > Math.abs(dy)
      if (!horizontal) {
        runClose()
        return
      }
      if (go(dx < 0 ? index + 1 : index - 1)) return
      // Past the first or last photo there is nothing to move to: the photo springs back.
    }
    glide(REST, spring)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (count < 2) return
    if (e.key === "ArrowLeft") go(index - 1)
    else if (e.key === "ArrowRight") go(index + 1)
    else return
    e.preventDefault()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) runClose()
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-label={image?.alt}
        onKeyDown={handleKeyDown}
        className={cn(
          "sx-lightbox pointer-events-none max-w-none w-full h-full p-0 gap-0 rounded-none bg-transparent text-foreground shadow-none ring-0 overflow-visible",
          "!translate-none !scale-none",
        )}
      >
        <div ref={stageRef} data-slot="lightbox-stage" className="pointer-events-none absolute -inset-4">
          <div
            ref={zoomRef}
            data-slot="lightbox-zoom"
            className="sx-lightbox-zoom pointer-events-auto"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
          >
            <div ref={layerRef} data-slot="lightbox-layer" className="sx-lightbox-layer">
              {image?.preview && full !== image.src && (
                <span aria-hidden data-failed={failed === image.src || undefined} data-slot="lightbox-preview" className="sx-lightbox-preview">
                  <img src={image.preview} alt="" draggable={false} />
                </span>
              )}
              {image && (
                <img
                  key={index}
                  ref={(el) => {
                    // A cached photo can be complete before React listens for its load.
                    if (el?.complete && el.naturalWidth) setFull(image.src)
                  }}
                  src={image.src}
                  alt={image.alt}
                  draggable={false}
                  onLoad={(e) => {
                    setFull(image.src)
                    handlePhotoLoad(index, e.currentTarget)
                  }}
                  // The preview stays; only the "still loading" sweep stops.
                  onError={() => setFailed(image.src)}
                  data-waiting={(image.preview && full !== image.src) || undefined}
                  className="sx-lightbox-photo pointer-events-none relative size-full object-contain select-none"
                />
              )}
            </div>
          </div>
          <DialogClose
            aria-label="Close"
            data-slot="lightbox-close"
            className="sx-lightbox-glass sx-lightbox-close pointer-events-auto absolute top-4 end-4 inline-flex size-11 items-center justify-center rounded-full [&_svg]:size-5"
          >
            <IconX stroke={2} />
          </DialogClose>
          {image?.caption && (
            <div ref={attachCaption} data-slot="lightbox-caption" className="sx-lightbox-caption">
              {image.caption}
            </div>
          )}
          {count > 1 && (
            <>
              <button
                type="button"
                data-slot="lightbox-previous"
                aria-label="Previous photo"
                disabled={index === 0}
                onClick={() => go(index - 1)}
                className="sx-lightbox-glass sx-lightbox-step pointer-events-auto absolute start-4 top-1/2 -translate-y-1/2 inline-flex size-11 items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-40 rtl:rotate-180"
              >
                <IconChevronLeft stroke={2} className="size-4" />
              </button>
              <button
                type="button"
                data-slot="lightbox-next"
                aria-label="Next photo"
                disabled={index === count - 1}
                onClick={() => go(index + 1)}
                className="sx-lightbox-glass sx-lightbox-step pointer-events-auto absolute end-4 top-1/2 -translate-y-1/2 inline-flex size-11 items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-40 rtl:rotate-180"
              >
                <IconChevronRight stroke={2} className="size-4" />
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

type LightboxProps = Omit<React.ComponentProps<"button">, "children"> & LightboxImage

/**
 * One photo that opens full screen when pressed. The photo grows from its place to a fitted size; press again,
 * press Escape, or drag it away to close it. Passes anything it does not read straight through to the button.
 */
function Lightbox({ src, alt, width, height, preview, caption, className, onClick, ...props }: LightboxProps) {
  const [open, setOpen] = React.useState(false)
  const photoRef = React.useRef<HTMLImageElement>(null)
  const image = React.useMemo(() => ({ src, alt, width, height, preview, caption }), [src, alt, width, height, preview, caption])

  return (
    <>
      <button
        type="button"
        data-slot="lightbox"
        aria-haspopup="dialog"
        onClick={(e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          setOpen(true)
          play("open")
        }}
        className={cn(
          "sx-lightbox-trigger relative inline-block max-w-full cursor-zoom-in rounded-[16px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className,
        )}
        {...props}
      >
        <img
          ref={photoRef}
          data-slot="lightbox-photo"
          src={preview ?? src}
          alt={alt}
          width={width}
          height={height}
          draggable={false}
          className="block h-auto max-w-full rounded-[16px] object-cover select-none"
        />
      </button>
      <LightboxViewer
        images={[image]}
        index={0}
        open={open}
        getOrigin={() => {
          const el = photoRef.current
          if (!el) return null
          const r = el.getBoundingClientRect()
          return { left: r.left, top: r.top, width: r.width, height: r.height, element: el }
        }}
        onOpenChange={setOpen}
      />
    </>
  )
}

export { Lightbox, LightboxViewer }
export type { LightboxProps, LightboxViewerProps }
