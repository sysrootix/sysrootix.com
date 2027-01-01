"use client"

import * as React from "react"
import { IconArrowUp, IconArrowUpRight } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Message, MessageBubble, MessageContent } from "@/components/ui/message"
import type { Home, Reply } from "@/content/home"
import { play } from "@/lib/sound"
import { isOnline, localHour } from "@/lib/sky"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"
import { SKIES } from "@/lib/sky"

type Line = { id: number; from: "me" | "you"; text: string; link?: [href: string, label: string] }

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** Часы Хабаровска. До загрузки скрипта пусто, чтобы разметка совпала с сервером. */
export function useLocalTime() {
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  if (!now) return null
  const hour = localHour(now)
  return { hour, time: `${String(hour).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`, online: isOnline(hour) }
}

export function Status({ t, className }: { t: Home["hero"]; className?: string }) {
  const clock = useLocalTime()
  return (
    <span className={cn("flex items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums", className)}>
      {clock ? (
        <>
          <i className={cn("size-2 rounded-full", clock.online ? "bg-success" : "bg-warning")} />
          {t.place}, {clock.time}, {clock.online ? t.online : clock.hour >= 23 || clock.hour < 7 ? t.asleep : t.early}
        </>
      ) : t.place}
    </span>
  )
}

export function Chat({ t, hero, telegram, works, className }: { t: Home["chat"]; hero: Home["hero"]; telegram: string; works: [href: string, name: string, img: string][]; className?: string }) {
  const [lines, setLines] = React.useState<Line[]>([])
  const [typing, setTyping] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [asked, setAsked] = React.useState<string[]>([])
  const scroller = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const ids = React.useRef(0)
  const queue = React.useRef<Promise<void>>(Promise.resolve())
  const alive = React.useRef(true)

  React.useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  React.useEffect(() => {
    const box = scroller.current
    if (box && lines.length) box.scrollTo({ top: box.scrollHeight, behavior: reduced() ? "auto" : "smooth" })
  }, [lines, typing])

  const push = (line: Omit<Line, "id">) => setLines((all) => [...all, { ...line, id: ++ids.current }])
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced() ? 0 : ms))

  const answer = (say: string[], link?: Line["link"]) => {
    queue.current = queue.current.then(async () => {
      for (const [i, text] of say.entries()) {
        if (!alive.current) return
        setTyping(true)
        await wait(Math.min(1400, 450 + text.length * 9))
        setTyping(false)
        push({ from: "me", text, link: i === say.length - 1 ? link : undefined })
        play("notification")
        await wait(220)
      }
    })
  }

  const ask = (reply: Reply) => {
    setAsked((all) => [...all, reply.id])
    push({ from: "you", text: reply.ask })
    track("chat", { q: reply.id })
    answer(reply.say, reply.link)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return input.current?.focus()
    setDraft("")
    const lower = text.toLowerCase()
    const match = t.replies.find((r) => r.words.some((w) => lower.includes(w)))
    push({ from: "you", text })
    track("chat", { q: match ? match.id : "own" })
    if (match) { setAsked((all) => [...all, match.id]); answer(match.say, match.link) }
    else answer([t.handoff], [`${telegram}?text=${encodeURIComponent(text)}`, t.handoffLink])
  }

  const left = t.replies.filter((r) => !asked.includes(r.id))

  return (
    <section aria-label={t.label} className={cn("flex flex-col overflow-hidden rounded-[22px] bg-background shadow-overlay", className)}>
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <img src="/assets/face/hi.webp" alt="" width={40} height={40} fetchPriority="low" className="size-10 rounded-full" />
        <div className="min-w-0">
          <p className="text-[15px] leading-tight font-medium">{t.title}</p>
          <Status t={hero} className="mt-0.5" />
        </div>
      </header>

      <div ref={scroller} role="log" aria-live="polite" tabIndex={0} aria-label={t.label} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-4 pt-2 pb-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset">
        <Message><MessageContent><MessageBubble className="text-[15px]"><span className="greet">{SKIES.map((s) => <span key={s} data-sky={s}>{t.greet[s]}</span>)}</span></MessageBubble></MessageContent></Message>
        <Message>
          <MessageContent>
            <MessageBubble className="w-full text-[15px]">
              {t.shown}
              <span className="mt-2.5 mb-1 grid grid-cols-3 gap-1.5">
                {works.map(([url, name, img]) => (
                  <a key={url} href={url} data-ev="chat-case" className="group rounded-[12px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    <span className="block aspect-[4/5] overflow-hidden lg:[@media(max-height:960px)]:aspect-square lg:[@media(max-height:800px)]:aspect-[6/5] rounded-[12px]"><img src={img} alt="" width={240} height={300} fetchPriority="low" className="size-full object-cover transition-[scale] duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none" /></span>
                    <span className="mt-1.5 block truncate text-[13px] leading-tight">{name}</span>
                  </a>
                ))}
              </span>
            </MessageBubble>
          </MessageContent>
        </Message>
        {lines.map((line) => (
          <Message key={line.id} role={line.from === "me" ? "assistant" : "user"} className="msg-in">
            <MessageContent>
              <MessageBubble className="text-[15px]">
                {line.text}
                {line.link && (
                  <a href={line.link[0]} data-place="chat" {...(line.link[0].startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="link mt-1.5 flex w-fit items-center gap-1 py-0.5 font-medium">
                    {line.link[1]}{line.link[0].startsWith("http") && <IconArrowUpRight className="size-4" stroke={1.75} />}
                  </a>
                )}
              </MessageBubble>
            </MessageContent>
          </Message>
        ))}
        {typing && (
          <div className="msg-in flex h-9 w-fit items-center gap-1 rounded-[18px_18px_18px_8px] bg-foreground/10 px-3.5" role="status" aria-label={t.typing}>
            {[0, 1, 2].map((i) => <i key={i} className="dot size-1.5 rounded-full bg-foreground/60" style={{ animationDelay: `${i * 140}ms` }} />)}
          </div>
        )}
      </div>

      <div className="px-3 pb-3">
        {left.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1 pb-3">
            {left.map((r) => <Button key={r.id} variant="secondary" rounded className="h-10 px-3.5" sound={false} onClick={() => { play("tap"); ask(r) }}>{r.ask}</Button>)}
          </div>
        )}
        <form onSubmit={submit} className="flex items-center gap-2 rounded-full bg-muted p-1 pl-4 focus-within:ring-[3px] focus-within:ring-ring/50">
          <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} enterKeyHint="send" autoComplete="off" aria-label={t.placeholder} placeholder={t.placeholder} className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          <Button type="submit" rounded size="icon" className="size-10" aria-label={t.send}><IconArrowUp className="size-[18px]" stroke={2} /></Button>
        </form>
        <p className="pt-2 text-center text-xs text-muted-foreground">{t.note}</p>
      </div>
    </section>
  )
}
