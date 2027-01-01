import { cn } from "@/lib/utils"

/** Заголовок раздела: крупная строка слева, пояснение справа. Первая фраза пояснения чёрная, остальное серое. */
export function SectionHead({ title, lead, as: Tag = "h2", className }: { title: string; lead?: [string, string] | string[]; as?: "h1" | "h2"; className?: string }) {
  return (
    <div data-reveal className={cn("grid gap-5 lg:grid-cols-12 lg:gap-8", className)}>
      <Tag className="title lg:col-span-7">{title}</Tag>
      {lead && <p className="lead max-w-[34rem] lg:col-span-5 lg:pt-1.5"><b>{lead[0]}</b> {lead[1]}</p>}
    </div>
  )
}

/** Телефон вокруг снимка экрана. */
export function Phone({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn("rounded-[13.5%/6.2%] bg-neutral-950 p-[2.2%] shadow-[0_0_0_1px_#ffffff26,0_30px_60px_-20px_#00000066]", className)}>
      <img src={src} alt={alt} width={720} height={1617} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full rounded-[12%/5.4%]" />
    </div>
  )
}
