/** Событие в счётчик посещений (public/stats.js). Без счётчика ничего не делает. */
export const track = (name: string, data?: Record<string, string>) =>
  (window as unknown as { sxTrack?: (name: string, data?: Record<string, string>) => void }).sxTrack?.(name, data)
