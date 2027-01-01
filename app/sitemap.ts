import type { MetadataRoute } from "next"

import { cases } from "@/content/cases"
import { SITE } from "@/content/home"
import { services } from "@/content/services"
import { updated } from "@/lib/seo"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const pair = (path: string) => {
    const languages = { ru: SITE + path, en: `${SITE}/en${path}`, "x-default": SITE + path }
    return [path, `/en${path}`].map((p) => ({ url: SITE + p, lastModified: updated, alternates: { languages } }))
  }
  return [
    ...pair("/"),
    ...cases.flatMap((c) => pair(`/cases/${c.slug}/`)),
    ...["/services/", ...services.map((s) => `/services/${s.slug}/`)].map((p) => ({ url: SITE + p, lastModified: updated })),
    // Отдельные статьи и игра живут в public/, дата у них своя.
    ...["/public/stock-allocation-lab/", ...["en", "de", "es", "ja", "pt", "zh"].map((l) => `/public/stock-allocation-lab/${l}/`), "/public/allvpn/", "/game.html"].map((p) => ({ url: SITE + p })),
  ]
}
