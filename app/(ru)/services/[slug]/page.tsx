import { ServicePage } from "@/components/site/service-page"
import { services } from "@/content/services"
import { seo } from "@/lib/seo"

export const dynamicParams = false
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }))

type Props = { params: Promise<{ slug: string }> }
const find = async (params: Props["params"]) => { const { slug } = await params; return services.find((s) => s.slug === slug)! }

export async function generateMetadata({ params }: Props) {
  const s = await find(params)
  return seo({ lang: "ru", path: `/services/${s.slug}/`, title: s.title, description: s.description, image: s.slug })
}

export default async function Page({ params }: Props) {
  return <ServicePage s={await find(params)} />
}
