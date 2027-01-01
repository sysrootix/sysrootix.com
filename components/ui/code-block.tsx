"use client"

import * as React from "react"
import { IconAlertTriangle, IconCheck, IconCode, IconCopy, IconDownload } from "@tabler/icons-react"
import type { HighlighterCore, LanguageRegistration, ThemeRegistrationRaw } from "shiki/core"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { play } from "@/lib/sound"
import { cn } from "@/lib/utils"

type CodeLanguage = "ts" | "tsx" | "js" | "jsx" | "sh"
type DiffLine = { kind: "add" | "remove" | "context"; text: string }
type Token = { content: string; light: string; dark: string }

// Copy-button marks: 160ms scale and fade; reduced motion keeps only the fade (see the scale-100 pairs at the call sites).
const markClass = "col-start-1 row-start-1 size-4 transition-[opacity,scale] duration-160 ease-snap motion-reduce:transition-opacity"

type CodeBlockProps = Omit<React.ComponentProps<"figure">, "children"> & {
  /** Source to show and copy. In diff mode it is the new file; without it, copy takes the non-removed lines. */
  code?: string
  /** Lines of a change. Shown instead of `code` when `showDiff` is on. */
  diff?: DiffLine[]
  /** Line number of the first line of the old file. */
  oldStart?: number
  /** Line number of the first line of the new file. */
  newStart?: number
  /** Name shown in the header. */
  filename?: string
  language?: CodeLanguage
  /** Show line numbers in the gutter. */
  lineNumbers?: boolean
  /** Offer a download button. A string sets the file name; `true` uses `filename`. */
  download?: boolean | string
  /** Show the diff when `diff` is given. */
  showDiff?: boolean
  /** Copy button label and tooltip. */
  copyLabel?: string
  /** Tooltip after a successful copy. */
  copiedLabel?: string
  /** Tooltip after a failed copy. */
  copyFailedLabel?: string
  /** Download button label and tooltip. */
  downloadLabel?: string
}

// Our own token colours: keywords blue, strings green, comments muted. Light and dark share the scopes.
const lightTheme: ThemeRegistrationRaw = {
  name: "sx-code-light",
  type: "light",
  colors: { "editor.background": "#ffffff", "editor.foreground": "#171717" },
  settings: [
    { scope: ["keyword", "storage", "keyword.operator.new"], settings: { foreground: "#0060c1" } },
    { scope: ["string"], settings: { foreground: "#04773b" } },
    { scope: ["comment"], settings: { foreground: "#8a8a8a", fontStyle: "italic" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#8a4b00" } },
  ],
}

const darkTheme: ThemeRegistrationRaw = {
  name: "sx-code-dark",
  type: "dark",
  colors: { "editor.background": "#1f1f1f", "editor.foreground": "#f2f2f2" },
  settings: [
    { scope: ["keyword", "storage", "keyword.operator.new"], settings: { foreground: "#7aaaff" } },
    { scope: ["string"], settings: { foreground: "#6fd69a" } },
    { scope: ["comment"], settings: { foreground: "#7d7d7d", fontStyle: "italic" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#e3b07a" } },
  ],
}

// Only the grammar that is asked for is loaded. Each grammar is a separate chunk.
const languages: Record<CodeLanguage, { id: string; load: () => Promise<{ default: LanguageRegistration[] }> }> = {
  ts: { id: "typescript", load: () => import("shiki/dist/langs/typescript.mjs") },
  tsx: { id: "tsx", load: () => import("shiki/dist/langs/tsx.mjs") },
  js: { id: "javascript", load: () => import("shiki/dist/langs/javascript.mjs") },
  jsx: { id: "jsx", load: () => import("shiki/dist/langs/jsx.mjs") },
  sh: { id: "shellscript", load: () => import("shiki/dist/langs/shellscript.mjs") },
}

// One highlighter per language, shared by every block on the page. The plain code renders before it.
const highlighters: Partial<Record<CodeLanguage, Promise<HighlighterCore>>> = {}
function getHighlighter(language: CodeLanguage) {
  highlighters[language] ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    languages[language].load(),
  ]).then(([core, engine, grammar]) =>
    core.createHighlighterCore({
      themes: [lightTheme, darkTheme],
      langs: grammar.default,
      engine: engine.createJavaScriptRegexEngine(),
    }),
  )
  return highlighters[language]!
}

type Highlight = { source: string; language: CodeLanguage; lines: Token[][] }

/** Tokens for `source`, or null until they match it. Stale tokens for an older source are never returned. */
function useHighlight(source: string, language: CodeLanguage): Token[][] | null {
  const [state, setState] = React.useState<Highlight | null>(null)

  React.useEffect(() => {
    if (source === "" || !languages[language]) return
    let alive = true
    getHighlighter(language)
      .then((highlighter) =>
        highlighter.codeToTokensWithThemes(source, {
          lang: languages[language].id,
          themes: { light: lightTheme.name!, dark: darkTheme.name! },
        }),
      )
      .then((result) => {
        if (!alive) return
        const lines = result.map((line) =>
          line.map((token) => ({
            content: token.content,
            light: token.variants.light?.color ?? "",
            dark: token.variants.dark?.color ?? "",
          })),
        )
        setState({ source, language, lines })
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [source, language])

  return state && state.source === source && state.language === language ? state.lines : null
}

function Highlighted({ tokens, fallback }: { tokens?: Token[]; fallback: string }) {
  if (!tokens) return <>{fallback || " "}</>
  return (
    <>
      {tokens.map((token, i) => (
        <span
          key={i}
          className="sx-code-tok"
          style={{ "--tok-light": token.light, "--tok-dark": token.dark } as React.CSSProperties}
        >
          {token.content}
        </span>
      ))}
    </>
  )
}

/**
 * A code snippet with a header (file name, copy and download) and syntax colours.
 * With `diff` and `showDiff` it shows a change: removed and added lines get bars, and two number gutters.
 */
function CodeBlock({
  code,
  diff,
  oldStart = 1,
  newStart = 1,
  filename = "snippet",
  language = "ts",
  lineNumbers = true,
  download = true,
  showDiff = true,
  copyLabel = "Copy",
  copiedLabel = "Copied",
  copyFailedLabel = "Clipboard is blocked",
  downloadLabel = "Download",
  className,
  ...props
}: CodeBlockProps) {
  const isDiff = showDiff && diff !== undefined
  const rows: DiffLine[] = isDiff
    ? diff
    : code !== undefined
      ? code.split("\n").map((text) => ({ kind: "context", text }))
      : (diff ?? []).filter((row) => row.kind !== "remove").map((row) => ({ kind: "context", text: row.text }))
  const copyText = code ?? rows.filter((row) => row.kind !== "remove").map((row) => row.text).join("\n")

  // Removed lines are highlighted as their own block, so they never change how the new lines are coloured.
  const keptText = rows.filter((row) => row.kind !== "remove").map((row) => row.text).join("\n")
  const removedText = rows.filter((row) => row.kind === "remove").map((row) => row.text).join("\n")
  const keptTokens = useHighlight(keptText, language)
  const removedTokens = useHighlight(removedText, language)
  let keptIndex = 0
  let removedIndex = 0
  const tokensByRow = rows.map((row) =>
    row.kind === "remove" ? removedTokens?.[removedIndex++] : keptTokens?.[keptIndex++],
  )

  const added = rows.filter((row) => row.kind === "add").length
  const removed = rows.filter((row) => row.kind === "remove").length

  const [copyState, setCopyState] = React.useState<"idle" | "done" | "failed">("idle")
  const resetTimer = React.useRef<number | undefined>(undefined)
  const scheduleReset = React.useCallback(() => {
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), 1600)
  }, [])
  React.useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(copyText)
      play("copy")
      setCopyState("done")
    } catch {
      setCopyState("failed")
    }
    scheduleReset()
  }

  function downloadFile() {
    const url = URL.createObjectURL(new Blob([copyText], { type: "text/plain" }))
    const link = document.createElement("a")
    link.href = url
    link.download = typeof download === "string" ? download : (filename.split("/").pop() ?? filename)
    // Some browsers start a download only for a link that is in the page.
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  let oldNo = oldStart
  let newNo = newStart
  const numbered = rows.map((row) => {
    const old = row.kind === "add" ? null : oldNo++
    const next = row.kind === "remove" ? null : newNo++
    return { ...row, old, next }
  })

  return (
    <figure
      data-slot="code-block"
      className={cn("sx-code-block relative w-full max-w-lg overflow-hidden rounded-[14px] border border-border bg-card text-foreground", className)}
      {...props}
    >
      <figcaption data-slot="code-block-header" className="flex items-center gap-2 border-b border-border py-1.5 pr-1.5 pl-3">
        <IconCode aria-hidden stroke={1.5} className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate font-mono text-xs">{filename}</span>
        {isDiff && (
          <span data-slot="code-block-stats" className="flex shrink-0 gap-1.5 font-mono text-xs tabular-nums">
            <span className="text-success">+{added}</span>
            <span className="text-error">-{removed}</span>
          </span>
        )}
        {download && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label={downloadLabel} onClick={downloadFile} className="text-muted-foreground" />
              }
            >
              <IconDownload data-slot="download-icon" aria-hidden stroke={1.5} className="size-4" />
            </TooltipTrigger>
            <TooltipContent>{downloadLabel}</TooltipContent>
          </Tooltip>
        )}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copyState === "failed" ? "Copy failed" : copyLabel}
                onClick={copy}
                sound={false}
                className="text-muted-foreground"
              />
            }
          >
            {/* The three marks stack in one cell; the active one scales and fades in, the others step aside. */}
            <span aria-hidden className="grid size-4 place-items-center">
              <IconCopy
                data-slot="copy-icon"
                aria-hidden
                stroke={1.5}
                className={cn(markClass, copyState === "idle" ? "scale-100 opacity-100" : "scale-[0.6] opacity-0 motion-reduce:scale-100")}
              />
              <IconCheck
                data-slot="copy-check"
                aria-hidden
                stroke={2}
                className={cn(markClass, "text-success", copyState === "done" ? "scale-100 opacity-100" : "scale-[0.6] opacity-0 motion-reduce:scale-100")}
              />
              <IconAlertTriangle
                data-slot="copy-failed-icon"
                aria-hidden
                stroke={1.5}
                className={cn(markClass, "text-error", copyState === "failed" ? "scale-100 opacity-100" : "scale-[0.6] opacity-0 motion-reduce:scale-100")}
              />
            </span>
          </TooltipTrigger>
          <TooltipContent>{copyState === "failed" ? copyFailedLabel : copyState === "done" ? copiedLabel : copyLabel}</TooltipContent>
        </Tooltip>
      </figcaption>
      <div className="overflow-x-auto py-2">
        <div className="w-max min-w-full font-mono text-[13px] leading-6">
          {numbered.map((row, i) => (
            <div
              key={i}
              data-slot="code-block-line"
              data-kind={row.kind}
              className={cn(
                "flex",
                isDiff && row.kind === "add" && "bg-success/8",
                isDiff && row.kind === "remove" && "bg-error/8",
              )}
            >
              {isDiff && (
                <span
                  aria-hidden
                  className={cn(
                    "w-1.5 shrink-0",
                    row.kind === "add" && "bg-success",
                    row.kind === "remove" && "sx-code-block-hatch",
                  )}
                />
              )}
              {lineNumbers && (
                <span
                  aria-hidden
                  className={cn(
                    "flex shrink-0 select-none border-r border-border pl-2.5 text-muted-foreground/70",
                    isDiff ? "gap-2 pr-2" : "w-9 justify-end pr-2",
                  )}
                >
                  {isDiff ? (
                    <>
                      <span className="w-4 text-right tabular-nums">{row.old ?? ""}</span>
                      <span className="w-4 text-right tabular-nums">{row.next ?? ""}</span>
                    </>
                  ) : (
                    <span className="tabular-nums">{row.next ?? row.old}</span>
                  )}
                </span>
              )}
              {isDiff && (
                <span
                  aria-hidden
                  className={cn(
                    "w-7 shrink-0 text-center",
                    row.kind === "add" && "text-success",
                    row.kind === "remove" && "text-error",
                  )}
                >
                  {row.kind === "add" ? "+" : row.kind === "remove" ? "-" : ""}
                </span>
              )}
              <span className={cn("whitespace-pre pr-4", lineNumbers ? "pl-2" : "pl-3", row.kind === "context" && isDiff && "text-muted-foreground")}>
                {row.kind === "context" && isDiff ? row.text || " " : <Highlighted tokens={tokensByRow[i]} fallback={row.text} />}
              </span>
            </div>
          ))}
        </div>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {copyState === "failed" ? "Could not copy the code." : copyState === "done" ? "Copied." : ""}
      </span>
    </figure>
  )
}

export { CodeBlock }
export type { CodeBlockProps, DiffLine, CodeLanguage }
