/** Обложки для соцсетей лежат в public/assets/og, собираются tools/og.mjs. */
export const og = (name: string) => ({ url: `/assets/og/${name}.jpg`, width: 1200, height: 630 })
