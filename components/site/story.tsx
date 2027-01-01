import type { Story as Piece } from "@/content/home"
import { cn } from "@/lib/utils"

/** Рассказ о себе крупным текстом. Слова загораются по мере прокрутки (CSS, без скриптов); где это не поддержано, текст просто виден. */
export function Story({ title, pieces }: { title: string; pieces: Piece[] }) {
  const bits = pieces.flatMap((p): Piece[] => (typeof p === "string" ? p.split(" ").filter(Boolean) : [p]))
  return (
    <div className="story">
      <h2 className="sr-only">{title}</h2>
      <p className="max-w-[68rem] text-[clamp(1.75rem,1.05rem+2.9vw,3.625rem)] leading-[1.16] font-[550] tracking-[-0.038em] [text-wrap:wrap]">
        {bits.map((b, i) => {
          const style = { "--w": (i / bits.length).toFixed(3) } as React.CSSProperties
          return typeof b === "string"
            ? <span key={i} className="lit" style={style}>{b} </span>
            : <span key={i} className="lit" style={style}><img src={b.pic} alt="" width={176} height={112} loading="lazy" decoding="async" className={cn("mx-[0.1em] inline-block h-[0.82em] object-cover align-[-0.08em]", b.round ? "w-[0.82em] rounded-full" : "w-[1.45em] rounded-[0.24em]")} style={{ objectPosition: b.at }} /> </span>
        })}
      </p>
    </div>
  )
}
