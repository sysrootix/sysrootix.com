"use client"

import * as React from "react"
import { IconCheck, IconCopy } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { LinkButton } from "@/components/site/link-button"
import { FilterChips } from "@/components/ui/filter-chips"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { MAIL, home, telegram, type Lang } from "@/content/home"
import { play } from "@/lib/sound"
import { track } from "@/lib/track"
import { Status } from "./chat"

/** Сообщение собирается само из отмеченного и слов человека. Отправляет его он сам из своего Telegram или почты. */
export function Contact({ lang }: { lang: Lang }) {
  const t = home[lang].contact
  const [need, setNeed] = React.useState<string[]>([])
  const [words, setWords] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const text = [t.hi, need.length ? `${t.needs} ${need.join(", ").toLowerCase().replace("telegram mini app", "Telegram Mini App").replace("1с", "1С").replace("ии-", "ИИ-").replace("crm", "CRM").replace("erp", "ERP").replace("ai agent", "AI agent")}.` : "", words.trim() || (need.length ? "" : t.wait)].filter(Boolean).join("\n")
  const mail = `mailto:${MAIL}?subject=${encodeURIComponent("sysrootix.com")}&body=${encodeURIComponent(text)}`

  const copy = () =>
    Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(
      () => { setCopied(true); play("copy"); track("lead-brief-copy"); setTimeout(() => setCopied(false), 1800) },
      () => toast(t.failed, { state: "error" }),
    )

  return (
    <section id="contact" className="wrap pb-10">
      <div data-reveal className="grid gap-10 rounded-[28px] bg-sand p-4 pt-8 sm:p-10 lg:grid-cols-12 lg:gap-8 lg:p-14">
        <div className="flex flex-col justify-between gap-8 max-sm:px-2 lg:col-span-6">
          <div>
            <h2 className="title">{t.title}</h2>
            <p className="lead mt-5 max-w-[30rem]"><b>{t.lead[0]}</b> {t.lead[1]}</p>
          </div>
          <div>
            <div className="flex items-end gap-3">
              <img src="/assets/face/hi.webp" alt="" width={64} height={64} loading="lazy" className="size-12 rounded-full sm:size-16" />
              <div className="min-w-0 flex-1">
                <p className="mb-1.5 text-sm text-muted-foreground">{t.preview}</p>
                <p aria-live="polite" className="w-fit max-w-full rounded-[18px_18px_18px_6px] bg-(--blue) px-4 py-2.5 text-[17px] leading-snug wrap-anywhere whitespace-pre-line text-(--blue-foreground)">{text}</p>
              </div>
            </div>
            <Status t={home[lang].hero} className="mt-6 text-[15px]" />
          </div>
        </div>
        <div className="min-w-0 rounded-[22px] bg-background p-5 sm:p-7 lg:col-span-6">
          <p id="need" className="text-[15px] font-medium">{t.need}</p>
          <FilterChips aria-labelledby="need" className="chips mt-2 -ml-1" items={t.chips.map((c) => ({ value: c, label: c }))} value={need} onChange={setNeed} />
          <label htmlFor="words" className="mt-6 block text-[15px] font-medium">{t.words}</label>
          <Textarea id="words" value={words} onChange={(e) => setWords(e.target.value)} maxLength={1200} rows={4} placeholder={t.placeholder} className="mt-2.5 min-h-28 text-base" />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <div className="flex items-center gap-2.5 max-sm:w-full">
              <LinkButton className="h-12 px-7 text-base max-sm:flex-1 max-sm:px-3" href={telegram(text)} data-place="contact" target="_blank" rel="noopener">{t.send}</LinkButton>
              <Button rounded variant="outline" size="icon" className="size-12" aria-label={copied ? t.copied : t.copy} title={t.copy} onClick={copy}>{copied ? <IconCheck className="size-5" stroke={1.75} /> : <IconCopy className="size-5" stroke={1.75} />}</Button>
            </div>
            <span className="text-[15px] text-muted-foreground">{t.or} <a href={mail} data-place="contact" className="link py-2 text-foreground">{MAIL}</a></span>
          </div>
        </div>
      </div>
    </section>
  )
}
