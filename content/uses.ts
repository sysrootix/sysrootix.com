import { cases } from "./cases"

/** Технология → кейсы, где она работает. Раздел «На чём пишу» подсвечивает их. */
export const uses: Record<string, string[]> = {
  Rust: ["bandito", "5lb", "omut", "rootdesk"],
  TypeScript: ["bandito", "ui", "5lb", "medusa", "rootdesk"],
  Swift: ["medusa", "omut"],
  PHP: ["5lb", "medusa"],
  "1С": ["5lb", "medusa"],
  "1C": ["5lb", "medusa"],
  axum: ["5lb", "rootdesk"],
  sqlx: ["5lb", "rootdesk"],
  Express: ["5lb", "medusa"],
  Prisma: ["5lb"],
  React: ["ui", "5lb", "medusa", "rootdesk"],
  "Next.js": ["rootdesk"],
  Expo: ["5lb", "medusa"],
  SwiftUI: ["medusa", "omut"],
  "Telegram Mini Apps": ["5lb", "medusa"],
  PostgreSQL: ["5lb", "medusa", "omut", "rootdesk"],
  Redis: ["rootdesk"],
  SQLite: ["bandito"],
  Docker: ["5lb", "rootdesk"],
  nginx: ["rootdesk"],
  MCP: ["bandito", "ui"],
}

export const projects = cases.map((c) => [c.slug, c.name] as const)
