import type { Metadata } from "next"

import { og } from "@/content/og"
import { GITHUB, MAIL, SITE, TELEGRAM, home, type Lang } from "@/content/home"

export const updated = "2027-01-01"

type Page = { lang: Lang; path: string; title: string; description: string; image: string; pair?: string; index?: boolean }

/** Общие метатеги: canonical, пара на другом языке, обложка. pair — путь без /en, одинаковый для обеих версий. */
export function seo({ lang, path, title, description, image, pair, index = true }: Page): Metadata {
  const img = og(image)
  return {
    metadataBase: new URL(SITE),
    title, description,
    authors: [{ name: home[lang].hero.h1[0].replace(".", ""), url: SITE }],
    alternates: { canonical: path, ...(pair ? { languages: { ru: pair, en: `/en${pair}`, "x-default": pair } } : {}) },
    openGraph: { type: "website", siteName: "sysrootix", locale: home[lang].locale, url: path, title, description, images: [img] },
    twitter: { card: "summary_large_image", site: "@sysrootix", title, description, images: [img.url] },
    icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/assets/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/assets/apple-touch.png" },
    robots: index ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } : { index: false, follow: true },
  }
}

const abs = (path: string) => SITE + path

export const person = (lang: Lang) => ({
  "@type": "Person", "@id": `${SITE}/#nikita`,
  name: lang === "ru" ? "Никита Терехин" : "Nikita Terekhin",
  alternateName: ["sysrootix", lang === "ru" ? "Nikita Terekhin" : "Никита Терехин"],
  url: SITE + "/", image: abs("/assets/icon-512.png"), email: `mailto:${MAIL}`,
  jobTitle: lang === "ru" ? "Разработчик и технический руководитель" : "Developer and technical lead",
  address: { "@type": "PostalAddress", addressLocality: lang === "ru" ? "Хабаровск" : "Khabarovsk", addressCountry: "RU" },
  knowsAbout: ["Rust", "TypeScript", "Swift", "React", "Next.js", "Expo", "SwiftUI", "PostgreSQL", "Telegram Mini Apps", "CRM", "1C"],
  knowsLanguage: ["ru", "en"],
  sameAs: [GITHUB, TELEGRAM, "https://x.com/sysrootix", "https://ui.sysrootix.com/", "https://bandito.dev/", "https://omut.chat/"],
})

export const crumbs = (items: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
})

export const faqLd = (items: string[][]) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
})

export const ld = (...graph: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")
