"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { PlanCard } from "@/components/ui/plan-card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TaskList } from "@/components/ui/task-list"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { toast } from "@/components/ui/toast"
import { home, type Lang } from "@/content/home"
import { SectionHead } from "./bits"

const words = {
  ru: { head: "Потрогайте", lead: ["Это настоящие компоненты.", "Нажимайте, сворачивайте, меняйте тему."], steps: "Шаги", title: "Список задач", save: "Сохранить", saved: "Сохранено", saving: "Сохраняю", undo: "Вернуть", press: "Нажмите", raised: "Объёмная", tabs: ["Месяц", "Квартал", "Год"], approved: "План утверждён" },
  en: { head: "Try them", lead: ["These are the real components.", "Press, collapse, switch the theme."], steps: "Steps", title: "Task list", save: "Save", saved: "Saved", saving: "Saving", undo: "Undo", press: "Press me", raised: "Raised", tabs: ["Month", "Quarter", "Year"], approved: "Plan approved" },
}

/** Несколько настоящих компонентов библиотеки, их можно трогать. */
export function Playground({ lang }: { lang: Lang }) {
  const w = words[lang], t = home[lang].process
  const [loading, setLoading] = React.useState(false)
  const box = "flex min-w-0 items-center justify-center rounded-[24px] bg-sand p-6 sm:p-10"
  return (
    <>
    <SectionHead title={w.head} lead={w.lead} className="mb-10" />
    <div data-reveal data-ui className="grid gap-4 lg:grid-cols-12">
      <div className={`${box} min-h-56 flex-wrap gap-4 lg:col-span-5`}>
        <Button className="h-11 px-5" loading={loading} onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); toast(w.saved, { state: "success" }) }, 1100) }}>{w.save}</Button>
        <Button variant="secondary" className="h-11 px-5">{w.raised}</Button>
        <Button variant="push" className="h-11 px-5">{w.press}</Button>
        <ThemeToggle className="size-11" labels={{ light: home[lang].ui.light, dark: home[lang].ui.dark }} />
      </div>
      <div className={`${box} lg:col-span-7`}>
        <TaskList className="w-full max-w-md" title={w.title} labels={t.labels} tasks={t.steps.map((s, i) => ({ title: s.title, status: i < 2 ? "done" : i === 2 ? "in-progress" : "not-started", progress: i === 2 ? 64 : undefined }))} />
      </div>
      <div className={`${box} lg:col-span-7`}>
        <PlanCard className="w-full max-w-md" title={t.plan} description={t.planText} steps={t.steps.map((s) => ({ title: s.title }))} approveLabel={t.approve} viewLabel={t.view} hideLabel={t.hide} labels={lang === "ru" ? { steps: "Шаги", more: "Ещё", less: "Меньше" } : undefined} onApprove={async () => { await new Promise((r) => setTimeout(r, 900)); toast(w.approved, { state: "success" }) }} />
      </div>
      <div className={`${box} min-h-44 lg:col-span-5`}>
        <Tabs defaultValue="1"><TabsList aria-label={w.title}>{w.tabs.map((x, i) => <TabsTrigger key={x} value={String(i)}>{x}</TabsTrigger>)}</TabsList></Tabs>
      </div>
    </div>
    </>
  )
}
