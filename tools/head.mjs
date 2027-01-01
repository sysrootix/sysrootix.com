// Разрешение на плавный переход стоит ещё раньше: скрипт заставляет браузер посчитать стили до CSS, и без этой строки переход отменяется.
// После сборки: скрипт темы и времени суток идёт перед стилями. Иначе браузер держит его, пока не скачает CSS, и главная картинка начинает грузиться позже.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../out");
let moved = 0;
for (const f of readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
  const path = join(out, f), h = readFileSync(path, "utf8");
  const script = h.match(/<script>(?:(?!<\/script>)[\s\S])*?dataset\.sky=(?:(?!<\/script>)[\s\S])*<\/script>/)?.[0];
  const anchor = '<meta name="viewport" content="width=device-width, initial-scale=1"/>';
  if (!script || !h.includes(anchor)) continue;
  writeFileSync(path, h.replace(script, () => "").replace(anchor, () => anchor + "<style>@view-transition{navigation:auto}</style>" + script));
  moved++;
}
if (!moved) { console.error("tools/head.mjs: скрипт темы не найден, проверьте components/site/shell.tsx"); process.exit(1); }
console.log(`скрипт темы переставлен: ${moved}`);
