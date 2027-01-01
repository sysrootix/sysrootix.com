"use client"

import * as React from "react"
import { IconCheck, IconRefresh } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { Home } from "@/content/home"
import { play } from "@/lib/sound"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

const STEP_MS = 1500

/** Показ схемы работы: человек утверждает план, дальше шаги идут сами. */
export function Crew({ t }: { t: Home["process"] }) {
  const [step, setStep] = React.useState(-1)
  const total = t.steps.length
  const running = step >= 0 && step < total

  React.useEffect(() => {
    if (!running) return
    const id = setTimeout(() => { setStep(step + 1); play(step + 1 === total ? "success" : "tick") }, STEP_MS)
    return () => clearTimeout(id)
  }, [running, step, total])

  return (
    <div>
      <h3 className="text-[22px] leading-tight font-medium tracking-[-0.025em]">{t.demoTitle}</h3>
      <p className="mt-1.5 text-[15px] leading-snug text-muted-foreground">{t.demoText}</p>
      <div data-ui className="mt-5 rounded-[18px] bg-background p-4">
        <p className="font-medium">{t.plan}</p>
        <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{t.planText}</p>
        <ol className="mt-4 space-y-3">
          {t.steps.map((s, i) => {
            const state = step > i ? "done" : step === i ? "now" : "next"
            return (
              <li key={s.title} className={cn("flex items-center gap-3 transition-opacity duration-300", step >= 0 && state === "next" && "opacity-50")}>
                <img src={`/assets/face/${s.who}.webp`} alt="" width={36} height={36} loading="lazy" className="size-9 rounded-full" />
                <span className="min-w-0 flex-1 text-[15px] leading-tight">{s.title}<span className="mt-0.5 block text-[13px] text-muted-foreground">{s.role}</span></span>
                <span className="grid size-6 shrink-0 place-items-center">
                  {state === "done" ? <IconCheck className="msg-in size-5 text-success" stroke={2.25} aria-label={t.labels.done} /> : state === "now" ? <Spinner className="size-4" aria-label={t.labels.inProgress} /> : null}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="mt-4 flex min-h-11 items-center gap-3">
        {step < 0 && <Button rounded className="h-11 px-6 text-[15px]" onClick={() => { setStep(0); track("crew-demo") }}>{t.approve}</Button>}
        {step === total && <Button rounded variant="outline" size="icon" className="size-11" aria-label={t.again} title={t.again} onClick={() => setStep(-1)}><IconRefresh className="size-[18px]" stroke={1.75} /></Button>}
        <p role="status" className="text-sm leading-snug text-muted-foreground">{step < 0 ? t.idle : running ? `${t.steps[step].role}: ${t.working.toLowerCase()}` : t.done}</p>
      </div>
    </div>
  )
}
