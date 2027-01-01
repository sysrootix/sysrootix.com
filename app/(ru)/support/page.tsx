import { Copy } from "@/components/site/copy"
import { wallets } from "@/content/home"
import { seo } from "@/lib/seo"

export const metadata = seo({ lang: "ru", path: "/support/", image: "home", index: false, title: "Поддержать проекты | sysrootix", description: "Адреса кошельков для поддержки бесплатных игр и открытых программ sysrootix." })

export default function Page() {
  return (
    <section id="wallets" className="wrap pt-10 md:pt-16">
      <h1 className="title">Поддержать проекты</h1>
      <p className="lead mt-5 max-w-[36rem]"><b>Игры и открытые программы бесплатны.</b> Если что-то пригодилось, можно прислать крипту. <span lang="en">Support my free projects with crypto.</span></p>
      <ul className="mt-10 grid gap-3 lg:grid-cols-2">
        {wallets.map(([name, address, qr]) => (
          <li key={name} className="flex items-center gap-5 rounded-[24px] bg-sand p-5 sm:p-6">
            <img src={`/assets/qr/${qr}.svg`} width={112} height={112} alt={`QR-код: ${name}`} loading="lazy" className="size-24 shrink-0 rounded-[12px] bg-white p-1.5 sm:size-28" />
            <div className="min-w-0">
              <h2 className="text-[19px] font-medium">{name}</h2>
              <p className="mt-1 mb-3 text-[15px] leading-snug break-all text-muted-foreground">{address}</p>
              <Copy text={address} label="Скопировать" done="Скопировано" failed="Не получилось" event="copy-wallet" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
