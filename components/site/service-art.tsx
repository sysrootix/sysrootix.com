"use client"

import * as React from "react"
import { IconCheck } from "@tabler/icons-react"

import type { Lang } from "@/content/home"
import { cn } from "@/lib/utils"
import { Phone } from "./bits"

const words = {
  ru: {
    store: "Бонусная карта", open: "Открыть карту", hi: "Ваша карта готова. Покажите её на кассе.",
    who: "Кому", tags: ["покупали креатин", "не были 60 дней", "есть бонусы"], msg: "Ваши бонусы сгорят в воскресенье. Заглянете?", test: "Сначала отправить себе",
    source: "Цена в 1С", places: ["Сайт", "Приложение", "Касса"],
    agent: "Нашёл фото для 245 товаров. Ещё 174 ушли списком на съёмку.", ask: "Опубликовать на сайте?", yes: "Опубликовать", look: "Проверить", done: "Опубликовано",
    alt: { app: "Каталог и карта в приложении 5LB", tg: "Бонусная карта Medusa в Telegram", site: "Главная страница магазина 5lb.pro" },
  },
  en: {
    store: "Loyalty card", open: "Open the card", hi: "Your card is ready. Show it at the till.",
    who: "Audience", tags: ["bought creatine", "away for 60 days", "has bonuses"], msg: "Your bonuses expire on Sunday. Drop by?", test: "Send to myself first",
    source: "Price in the ERP", places: ["Website", "App", "Till"],
    agent: "Found photos for 245 products. 174 more went to the photographer as a list.", ask: "Publish to the site?", yes: "Publish", look: "Review", done: "Published",
    alt: { app: "The catalog and card in the 5LB app", tg: "The Medusa loyalty card in Telegram", site: "The 5lb.pro store home page" },
  },
}
export type Art = "mobile-app" | "telegram-mini-app" | "loyalty-crm" | "1c-integration" | "online-store" | "ai-agents"

/** Меняет значение по кругу, пока блок виден. */
function useCycle(length: number, ms: number) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let id: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(([e]) => {
      clearInterval(id)
      if (e.isIntersecting) id = setInterval(() => setI((x) => (x + 1) % length), ms)
    })
    if (ref.current) observer.observe(ref.current)
    return () => { clearInterval(id); observer.disconnect() }
  }, [length, ms])
  return [ref, i] as const
}

function Price({ value, delay = 0 }: { value: string; delay?: number }) {
  return <span key={value} className="price inline-block tabular-nums" style={{ animationDelay: `${delay}ms` }}>{value}</span>
}

function Sync({ w, lang }: { w: (typeof words)["ru"]; lang: Lang }) {
  const prices = lang === "ru" ? ["1 690 ₽", "1 490 ₽", "1 590 ₽"] : ["₽1,690", "₽1,490", "₽1,590"]
  const [ref, i] = useCycle(3, 2800)
  return (
    <div ref={ref} className="w-full max-w-[25rem] lg:scale-[1.35]">
      <div className="flex items-baseline justify-between rounded-[20px] bg-neutral-950 px-5 py-4 text-white"><span className="text-[15px] text-white/70">{w.source}</span><span className="text-[28px] font-medium tracking-[-0.03em]"><Price value={prices[i]} /></span></div>
      <div className="mx-auto h-5 w-0.5 bg-neutral-950/70" />
      <ul className="grid grid-cols-3 gap-2">
        {w.places.map((p, n) => <li key={p} className="rounded-[18px] bg-white px-3 py-4 text-center text-neutral-950"><span className="block text-[13px] text-neutral-600">{p}</span><span className="mt-1 block text-[17px] font-medium tracking-[-0.02em]"><Price value={prices[i]} delay={260 + n * 180} /></span></li>)}
      </ul>
    </div>
  )
}

function Agent({ w }: { w: (typeof words)["ru"] }) {
  const [ref, i] = useCycle(2, 3200)
  return (
    <div ref={ref} className="w-full max-w-[24rem] lg:scale-[1.35] space-y-2 text-[15px] leading-snug">
      <div className="flex items-end gap-2.5">
        <img src="/assets/face/loupe.webp" alt="" width={40} height={40} loading="lazy" className="size-9 rounded-full" />
        <p className="rounded-[18px_18px_18px_6px] bg-white px-4 py-3 text-neutral-950">{w.agent}</p>
      </div>
      <div className="ml-[2.875rem] rounded-[18px] bg-white p-4 text-neutral-950">
        <p className="font-medium">{w.ask}</p>
        <div className="mt-3 flex gap-2 text-[14px] font-medium">
          <span className={cn("flex h-9 items-center gap-1.5 rounded-full px-3.5 transition-colors duration-300", i ? "bg-[#1a8f5a] text-white" : "bg-neutral-950 text-white")}>{i ? <><IconCheck className="size-4" stroke={2.25} />{w.done}</> : w.yes}</span>
          <span className={cn("flex h-9 items-center rounded-full bg-neutral-100 px-3.5 transition-opacity duration-300", i && "opacity-0")}>{w.look}</span>
        </div>
      </div>
    </div>
  )
}

const field: Record<Art, string> = {
  "mobile-app": "bg-[#e8590c]", "telegram-mini-app": "bg-[#3b2375]", "loyalty-crm": "bg-[#bcd7ff]",
  "1c-integration": "bg-[#ffd83d]", "online-store": "bg-[#22211f]", "ai-agents": "bg-[#0f4a3a]",
}

/** Картинка услуги: настоящие экраны или маленький кусок работающего интерфейса. */
export function ServiceArt({ art, lang, className }: { art: Art; lang: Lang; className?: string }) {
  const w = words[lang]
  return (
    <div data-ui className={cn("relative flex items-center justify-center overflow-hidden", field[art], className)}>
      {art === "mobile-app" && <div className="flex size-full items-start justify-center gap-[5%] px-[6%] pt-[8%]"><Phone src="/assets/app/lb-catalog.webp" alt={w.alt.app} className="w-[46%]" /><Phone src="/assets/app/lb-card.webp" alt="" className="mt-[15%] w-[46%]" /></div>}
      {art === "telegram-mini-app" && (
        <>
          <Phone src="/assets/app/mda-card.webp" alt={w.alt.tg} className="absolute top-[9%] right-[7%] w-[50%]" />
          <div className="absolute bottom-[9%] left-[6%] w-[12.5rem] text-[15px] leading-snug text-neutral-950">
            <p className="rounded-[18px_18px_18px_6px] bg-white px-4 py-3">{w.hi}</p>
            <p className="mt-1.5 rounded-[14px] bg-[#6d4ad0] py-2.5 text-center font-medium text-white">{w.open}</p>
          </div>
        </>
      )}
      {art === "loyalty-crm" && (
        <div className="w-[86%] max-w-[25rem] rounded-[24px] bg-white p-4 text-neutral-950 sm:p-5 lg:scale-[1.3]">
          <p className="mb-2 text-[14px] text-neutral-600 max-sm:hidden">{w.who}</p>
          <p className="flex flex-wrap gap-1.5">{w.tags.map((x) => <span key={x} className="rounded-full bg-neutral-100 px-3 py-1.5 text-[14px] max-[359px]:last:hidden">{x}</span>)}</p>
          <p className="mt-3 w-fit sm:mt-4 rounded-[18px_18px_6px_18px] bg-[#0a6cdf] px-4 py-3 text-[16px] leading-snug text-white">{w.msg}</p>
          <p className="mt-3 rounded-full bg-neutral-950 sm:mt-4 py-3 text-center text-[15px] font-medium text-white">{w.test}</p>
        </div>
      )}
      {art === "1c-integration" && <div className="flex w-[88%] justify-center"><Sync w={w} lang={lang} /></div>}
      {art === "online-store" && (
        <div className="absolute top-[13%] left-[8%] w-[118%] overflow-hidden rounded-[16px] bg-white">
          <div className="flex h-9 items-center gap-1.5 px-4">{[0, 1, 2].map((i) => <i key={i} className="size-2.5 rounded-full bg-neutral-300" />)}<span className="ml-3 text-[13px] text-neutral-600">5lb.pro</span></div>
          <img src="/assets/case/shot-5lb.webp" alt={w.alt.site} width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
        </div>
      )}
      {art === "ai-agents" && <div className="flex w-[88%] justify-center"><Agent w={w} /></div>}
    </div>
  )
}
