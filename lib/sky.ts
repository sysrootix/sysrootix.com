export const SKIES = ["morning", "day", "evening", "night"] as const
export type Sky = (typeof SKIES)[number]

/** Час в Хабаровске (UTC+10, без перевода часов). */
export const localHour = (now = new Date()) => (now.getUTCHours() + 10) % 24
export const skyAt = (hour: number): Sky => (hour < 6 || hour >= 23 ? "night" : hour < 11 ? "morning" : hour < 17 ? "day" : "evening")
export const isOnline = (hour: number) => hour >= 10 && hour < 23

/** До первой отрисовки: нужное небо и ранняя загрузка одной картинки из четырёх. Повторяет skyAt без импорта. */
export const skyScript = `try{var h=(new Date().getUTCHours()+10)%24,s=h<6||h>=23?"night":h<11?"morning":h<17?"day":"evening",r=document.documentElement;r.dataset.sky=s;if(/^\\/(en\\/)?$/.test(location.pathname)){var m=matchMedia("(max-width:1023px)").matches,l=document.createElement("link"),p="/assets/scene/"+s;l.rel="preload";l.as="image";l.fetchPriority="high";if(m)l.href=p+"-m.webp";else{l.href=p+".webp";l.imageSrcset=p+"-1200.webp 1200w, "+p+".webp 2400w";l.imageSizes="(max-width: 1376px) 96vw, 1248px"}document.head.append(l)}}catch(e){}`
