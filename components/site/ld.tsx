import { ld } from "@/lib/seo"

export const Ld = ({ graph }: { graph: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(...graph) }} />
