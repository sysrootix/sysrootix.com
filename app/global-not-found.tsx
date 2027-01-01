import "./globals.css"
import type { Metadata } from "next"

import { Shell } from "@/components/site/shell"
import { LinkButton } from "@/components/site/link-button"

export const metadata: Metadata = { title: "Страница не найдена | sysrootix", description: "Такой страницы на sysrootix.com нет.", robots: { index: false }, icons: { icon: "/favicon.ico" } }

export default function NotFound() {
  return (
    <Shell lang="ru">
      <section id="not-found" className="wrap pt-8 md:pt-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h1 className="display lg:col-span-8">Такой страницы нет</h1>
          <div className="lg:col-span-4">
            <p className="lead"><b>Енот уснул, страницу не нашёл.</b> Ссылка устарела или в адресе опечатка. <span lang="en">Page not found.</span></p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <LinkButton className="h-11 px-6 text-[15px]" href="/">На главную</LinkButton>
              <LinkButton variant="outline" className="h-11 px-6 text-[15px]" href="/game.html">Сыграть в katana.exe</LinkButton>
            </div>
          </div>
        </div>
        <picture>
          <source media="(max-width: 1023px)" srcSet="/assets/scene/night-m.webp" />
          <img src="/assets/scene/night.webp" width={2400} height={1351} alt="Енот спит на закрытом ноутбуке, за окном ночной Амур" className="mt-10 aspect-square w-full rounded-[28px] object-cover sm:aspect-[16/9]" />
        </picture>
      </section>
    </Shell>
  )
}
