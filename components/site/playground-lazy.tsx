"use client"

import dynamic from "next/dynamic"

/** Компоненты с анимацией нужны одному кейсу. Остальные пять их не скачивают. */
export const Playground = dynamic(() => import("./playground").then((m) => m.Playground))
