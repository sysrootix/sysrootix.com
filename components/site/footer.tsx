
import { cases } from "@/content/cases"
import { GITHUB, MAIL, TELEGRAM, home, href, type Lang } from "@/content/home"
import { services } from "@/content/services"

export function Footer({ lang }: { lang: Lang }) {
  const t = home[lang]
  const item = "inline-block py-1.5 text-[15px] text-muted-foreground transition-colors duration-150 hover:text-foreground"
  return (
    <footer className="wrap pt-20 pb-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        <nav aria-label={t.ui.cases}>
          <p className="mb-2 text-[15px] font-medium">{t.ui.cases}</p>
          <ul>{cases.map((c) => <li key={c.slug}><a className={item} href={href(lang, `/cases/${c.slug}/`)}>{c.name}</a></li>)}</ul>
        </nav>
        {lang === "ru" && (
          <nav aria-label={t.ui.services}>
            <p className="mb-2 text-[15px] font-medium">{t.ui.services}</p>
            <ul>{services.map((s) => <li key={s.slug}><a className={item} href={`/services/${s.slug}/`}>{s.name}</a></li>)}</ul>
          </nav>
        )}
        <nav aria-label={t.footer.read}>
          <p className="mb-2 text-[15px] font-medium">{t.footer.read}</p>
          <ul>{t.footer.articles.map(([url, label]) => <li key={url}><a className={item} href={url}>{label}</a></li>)}</ul>
        </nav>
        <nav aria-label="sysrootix">
          <p className="mb-2 text-[15px] font-medium">sysrootix</p>
          <ul>
            <li><a className={item} href={TELEGRAM} data-place="footer" target="_blank" rel="noopener">Telegram</a></li>
            <li><a className={item} href={GITHUB} target="_blank" rel="noopener me">GitHub</a></li>
            <li><a className={item} href={`mailto:${MAIL}`} data-place="footer">{MAIL}</a></li>
            <li><a className={item} href={t.footer.resume[0]} data-ev="resume">{t.footer.resume[1]}</a></li>
            {lang === "ru" && <li><a className={item} href="/support/">{t.footer.support}</a></li>}
          </ul>
        </nav>
      </div>
      <div className="mt-16 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {lang === "ru" ? "Никита Терехин" : "Nikita Terekhin"}. {t.footer.built} <a className="link" href={lang === "ru" ? "https://ui.sysrootix.com/ru/" : "https://ui.sysrootix.com/"}>sysrootix/ui</a></p>
        <p>{t.footer.privacy}</p>
      </div>
    </footer>
  )
}
