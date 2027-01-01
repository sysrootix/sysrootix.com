import { readFileSync } from "node:fs"
import { join } from "node:path"
import { IconArrowUpRight, IconBrandRust, IconBrandSwift, IconBrandTypescript, IconTerminal2 } from "@tabler/icons-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { home, type Lang } from "@/content/home"
import { highlight } from "@/lib/highlight"
import { SectionHead } from "./bits"

const langs = [
  { id: "rust", name: "Rust", icon: <IconBrandRust stroke={1.5} />, file: "rate_limit.rs", grammar: "rust", url: "https://github.com/sysrootix/bandito-dev/blob/main/server/bandito-cloud/src/rate_limit.rs" },
  { id: "ts", name: "TypeScript", icon: <IconBrandTypescript stroke={1.5} />, file: "sound.ts", grammar: "ts", url: "https://ui.sysrootix.com/" },
  { id: "swift", name: "Swift", icon: <IconBrandSwift stroke={1.5} />, file: "forecast.swift", grammar: "swift", url: "https://github.com/sysrootix/check-usage/blob/main/Sources/CheckUsage/Models/BurnForecast.swift" },
  { id: "bash", name: "Bash", icon: <IconTerminal2 stroke={1.5} />, file: "verify.sh", grammar: "bash", url: "https://github.com/sysrootix/claude-agent-team/blob/main/hooks/verify-on-stop.sh" },
] as const

export async function Stack({ lang }: { lang: Lang }) {
  const t = home[lang].stack
  const code = await Promise.all(langs.map((l) => highlight(readFileSync(join(process.cwd(), "content/code", l.file), "utf8"), l.grammar)))
  return (
    <section id="stack" className="wrap pb-24 lg:pb-36">
      <SectionHead title={t.title} lead={t.lead} />
      <Tabs defaultValue="rust" data-reveal className="mt-10 lg:mt-14">
        <TabsList aria-label={t.tabs} icons="all" className="max-w-full">
          {langs.map((l) => <TabsTrigger key={l.id} value={l.id} icon={l.icon}>{l.name}</TabsTrigger>)}
        </TabsList>
        {langs.map((l, i) => (
          <TabsContent key={l.id} value={l.id} keepMounted className="mt-4">
            <div className="grid overflow-hidden rounded-[24px] bg-sand lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-4">
                <div>
                  <h3 className="text-[26px] leading-[1.15] font-medium tracking-[-0.03em]">{t.langs[l.id].title}</h3>
                  <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">{t.langs[l.id].text}</p>
                </div>
                <a href={l.url} target="_blank" rel="noopener" className="link flex w-fit items-center gap-1 py-1 text-[15px]">{t.source}<IconArrowUpRight className="size-4" stroke={1.75} /></a>
              </div>
              <div className="min-w-0 p-2 pt-0 lg:col-span-8 lg:pt-2 lg:pl-0">
                <div data-ui className="sx-code h-[27rem] overflow-auto rounded-[18px] bg-background p-5 text-[13px] leading-[1.65] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-6 [&_pre]:outline-none" tabIndex={0} role="region" aria-label={`${l.name}: ${l.file}`} dangerouslySetInnerHTML={{ __html: code[i].replace(' tabindex="0"', "") }} />
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <dl className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
        {t.groups.map(([name, list], i) => (
          <div key={name} data-reveal style={{ "--d": `${(i % 3) * 60}ms` } as React.CSSProperties}>
            <dt className="text-[15px] text-muted-foreground">{name}</dt>
            <dd className="mt-1 text-[19px] leading-snug tracking-[-0.015em]">{list}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
