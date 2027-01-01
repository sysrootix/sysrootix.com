import { CasePage } from "@/components/site/case-page"
import { caseBy, cases } from "@/content/cases"
import { seo } from "@/lib/seo"

export const dynamicParams = false
export const generateStaticParams = () => cases.map(({ slug }) => ({ slug }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const c = caseBy((await params).slug)
  return seo({ lang: "ru", path: `/cases/${c.slug}/`, pair: `/cases/${c.slug}/`, title: c.ru.title, description: c.ru.description, image: `case-${c.slug}` })
}

export default async function Page({ params }: Props) {
  return <CasePage c={caseBy((await params).slug)} lang="ru" />
}
