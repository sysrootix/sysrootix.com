import { cases } from "@/content/cases"
import { MAIL, SITE, TELEGRAM, home } from "@/content/home"
import { services } from "@/content/services"

export const dynamic = "force-static"

/** Краткая справка для ИИ-ассистентов. Собирается из тех же текстов, что и страницы. */
export function GET() {
  const lines = [
    "# sysrootix (Никита Терехин / Nikita Terekhin)", "",
    "> Разработчик и технический руководитель из Хабаровска (UTC+10), работает удалённо. Пишет на Rust, TypeScript и Swift. Делает мобильные приложения, сайты, Telegram Mini App, бонусные программы, CRM и ИИ-агентов целиком: от базы данных до экрана. Developer and technical lead: Rust, TypeScript, Swift, end-to-end products.", "",
    "Один ведёт весь IT двух розничных сетей: на его системах работают 50+ магазинов, в базах лояльности 65 000+ клиентов. Свои продукты: Bandito, Omut, sysrootix/ui.",
    `Связь: ${TELEGRAM}, ${MAIL}`, "",
    "## Кейсы", ...cases.map((c) => `- [${c.name}](${SITE}/cases/${c.slug}/): ${c.ru.lead.join(" ")} Стек: ${c.stack}.`), "",
    "## Услуги", ...services.map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.short}`), "",
    "## Ещё", `- [English version](${SITE}/en/)`, `- [Резюме PDF](${SITE}/portfolio/resume.pdf), [Résumé PDF](${SITE}/portfolio/resume-en.pdf)`, `- [Rust и Rattle: замер скорости сборки](${SITE}/public/stock-allocation-lab/)`, `- [Разбор подписки ALL VPN](${SITE}/public/allvpn/)`, "",
    "## Вопросы и ответы", ...home.ru.faq.items.flatMap(([q, a]) => [`**${q}** ${a}`, ""]),
  ]
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } })
}
