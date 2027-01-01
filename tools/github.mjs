// Активность на GitHub за год → content/activity.json. Сеть недоступна или страница изменилась — остаётся прошлый файл.
import { writeFileSync } from "node:fs"
const file = new URL("../content/activity.json", import.meta.url)
try {
  const html = await (await fetch("https://github.com/users/sysrootix/contributions", { headers: { "user-agent": "Mozilla/5.0", "accept-language": "en" }, signal: AbortSignal.timeout(20000) })).text()
  const ids = new Map([...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="([^"]+)"/g)].map((m) => [m[2], m[1]]))
  const days = [...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([\d,]+|No) contribution/g)]
    .filter((m) => ids.has(m[1]))
    .map((m) => [ids.get(m[1]), m[2] === "No" ? 0 : Number(m[2].replace(/,/g, ""))])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
  if (days.length < 360) throw new Error(`дней всего ${days.length}`)
  const total = days.reduce((sum, d) => sum + d[1], 0)
  writeFileSync(file, JSON.stringify({ total, days }) + "\n")
  console.log(`GitHub: ${total} действий, ${days.length} дней`)
} catch (error) {
  console.warn(`GitHub: оставляю прошлые данные (${error.message})`)
}
