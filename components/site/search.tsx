"use client"

import * as React from "react"
import { IconArrowUpRight, IconBrandTelegram, IconBriefcase, IconCopy, IconLanguage, IconLayoutList, IconMoon, IconTool } from "@tabler/icons-react"

import { CommandMenu, CommandMenuContent, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu"
import { toast } from "@/components/ui/toast"
import { setTheme } from "@/lib/appearance"
import { track } from "@/lib/track"
import type { HeaderData } from "./header"

/** Поиск по сайту (⌘K). Отдельный файл, чтобы не грузить его всем. */
export default function Search({ data, other, open, onOpenChange }: { data: HeaderData; other: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { ui, nav, home } = data
  React.useEffect(() => { if (open) track("search") }, [open])

  const go = (url: string) => { location.href = url }
  const copyMail = () =>
    navigator.clipboard.writeText(data.mail).then(() => { toast(ui.copied, { state: "success" }); track("copy-email", { place: "search" }) }, () => toast(ui.copyFailed, { state: "error" }))

  return (
    <CommandMenu open={open} onOpenChange={onOpenChange} hotkey={false}>
      <CommandMenuContent label={ui.search} placeholder={ui.searchPlaceholder} emptyLabel={ui.nothing} homeLabel={ui.home} countLabel={(n) => `${ui.foundWord} ${n}`}>
        <CommandMenuGroup heading={ui.sections}>
          {nav.map(([id, label]) => <CommandMenuItem key={id} icon={<IconLayoutList stroke={1.75} />} onSelect={() => go(`${home}#${id}`)}>{label}</CommandMenuItem>)}
        </CommandMenuGroup>
        <CommandMenuGroup heading={ui.cases}>
          {data.cases.map(([url, name, line]) => <CommandMenuItem key={url} icon={<IconBriefcase stroke={1.75} />} keywords={line.split(" ")} onSelect={() => go(url)}>{name}</CommandMenuItem>)}
        </CommandMenuGroup>
        {data.services.length > 0 && (
          <CommandMenuGroup heading={ui.services}>
            {data.services.map(([url, name]) => <CommandMenuItem key={url} icon={<IconTool stroke={1.75} />} onSelect={() => go(url)}>{name}</CommandMenuItem>)}
          </CommandMenuGroup>
        )}
        <CommandMenuGroup heading={ui.actions}>
          <CommandMenuItem icon={<IconBrandTelegram stroke={1.75} />} hint={<IconArrowUpRight className="size-4" stroke={1.75} />} keywords={["telegram"]} onSelect={() => { track("lead-telegram", { place: "search" }); window.open(data.telegram, "_blank", "noopener") }}>{ui.openTelegram}</CommandMenuItem>
          <CommandMenuItem icon={<IconCopy stroke={1.75} />} keywords={["email", "почта", data.mail]} onSelect={copyMail}>{ui.copyMail}</CommandMenuItem>
          <CommandMenuItem icon={<IconMoon stroke={1.75} />} keywords={["dark", "light", "тёмная", "светлая"]} onSelect={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}>{ui.switchTheme}</CommandMenuItem>
          <CommandMenuItem icon={<IconLanguage stroke={1.75} />} keywords={["english", "русский", "language"]} onSelect={() => go(other)}>{ui.lang}</CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuContent>
    </CommandMenu>
  )
}
