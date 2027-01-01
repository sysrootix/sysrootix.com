import "@/app/globals.css"
import { Shell } from "@/components/site/shell"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>
}
