import { codeToHtml } from "shiki"

/** Подсветка при сборке: в браузер уходит готовая разметка. */
export const highlight = (code: string, lang: string) =>
  codeToHtml(code.trimEnd(), { lang, themes: { light: "github-light-high-contrast", dark: "github-dark-default" } })
