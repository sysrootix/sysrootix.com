import localFont from "next/font/local"

const latin = localFont({ src: "./fonts/geist-latin.woff2", weight: "400 600", variable: "--font-geist-latin", adjustFontFallback: false })
// Кириллица отдельным файлом: английская версия его не скачивает.
const cyrillic = localFont({
  src: "./fonts/geist-cyrillic.woff2", weight: "400 600", variable: "--font-geist-cyrillic", preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
})

export const fonts = `${latin.variable} ${cyrillic.variable}`
