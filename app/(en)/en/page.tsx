import { HomePage } from "@/components/site/home-page"
import { home } from "@/content/home"
import { seo } from "@/lib/seo"

export const metadata = seo({ lang: "en", path: "/en/", pair: "/", title: home.en.title, description: home.en.description, image: "home-en" })

export default function Page() {
  return <HomePage lang="en" />
}
