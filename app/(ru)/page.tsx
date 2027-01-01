import { HomePage } from "@/components/site/home-page"
import { home } from "@/content/home"
import { seo } from "@/lib/seo"

export const metadata = seo({ lang: "ru", path: "/", pair: "/", title: home.ru.title, description: home.ru.description, image: "home" })

export default function Page() {
  return <HomePage lang="ru" />
}
