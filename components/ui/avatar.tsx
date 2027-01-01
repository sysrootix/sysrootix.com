"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

/** The hovered item rises by LIFT px and grows; each step away from it keeps FALLOFF of the lift. */
const LIFT = 4
const FALLOFF = 0.45

type GroupState = { hovered: number | null; animated: boolean }

const GroupContext = React.createContext<GroupState>({ hovered: null, animated: false })
const IndexContext = React.createContext<number | null>(null)

const itemClass = "sx-avatar-item relative flex size-12 shrink-0 rounded-full"
/** Index of the direct child of `group` that contains `target`, or null when the pointer is outside every child. */
function childIndexAt(group: Element, target: EventTarget | null) {
  let node = target instanceof Node ? target : null
  while (node && node.parentNode !== group) node = node.parentNode
  return node ? Array.from(group.children).indexOf(node as Element) : null
}

/** Lift for the item at this position, relative to the hovered item in the group. */
function useLift(): React.CSSProperties | undefined {
  const { hovered, animated } = React.useContext(GroupContext)
  const index = React.useContext(IndexContext)
  if (!animated || hovered === null || index === null) return undefined
  const distance = Math.abs(index - hovered)
  return {
    "--sx-lift": `${-LIFT * FALLOFF ** distance}px`,
    "--sx-scale": distance === 0 ? "1.05" : "1",
  } as React.CSSProperties
}

/**
 * Overlapping row of avatars. Hover lifts the pointed avatar and, with decaying strength,
 * its neighbours. Pass `animated={false}` to keep the row still.
 */
function AvatarGroup({
  className,
  animated = true,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<"div"> & {
  /** Lift neighbours on hover. Reduced-motion users get no movement either way. */
  animated?: boolean
}) {
  const [hovered, setHovered] = React.useState<number | null>(null)
  const state = React.useMemo(() => ({ hovered, animated }), [hovered, animated])
  return (
    <GroupContext.Provider value={state}>
      <div
        data-slot="avatar-group"
        data-hovering={hovered !== null || undefined}
        className={cn("sx-avatar-group flex items-center -space-x-3", className)}
        onPointerMove={(e) => {
          onPointerMove?.(e)
          if (!animated) return
          // Track the group, not each avatar: a lifted avatar must not drop its own hover.
          // An item is a direct child of the group, so a trigger wrapped around an avatar counts as that item.
          setHovered(childIndexAt(e.currentTarget, e.target))
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          setHovered(null)
        }}
        {...props}
      >
        {React.Children.map(children, (child, i) => (
          <IndexContext.Provider value={i}>{child}</IndexContext.Provider>
        ))}
      </div>
    </GroupContext.Provider>
  )
}

function Avatar({ className, style, ...props }: AvatarPrimitive.Root.Props) {
  const lift = useLift()
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        itemClass,
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border after:content-['']",
        className,
      )}
      style={{ ...lift, ...style }}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("size-full rounded-[inherit] object-cover", className)} {...props} />
}

/** Initials or an icon, shown while the image loads or when it fails. */
function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center rounded-[inherit] bg-muted text-sm font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

/** "+N" tile that closes the row. Lifts with the avatars around it. */
function AvatarGroupCount({ className, style, ...props }: React.ComponentProps<"div">) {
  const lift = useLift()
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(itemClass, "items-center justify-center bg-muted text-base text-muted-foreground", className)}
      style={{ ...lift, ...style }}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount }
