"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"

export function Copy({ text, label, done, failed, event }: { text: string; label: string; done: string; failed: string; event: string }) {
  const [state, setState] = React.useState(label)
  return (
    <Button variant="secondary" className="h-10 px-4" data-ev={event} aria-live="polite"
      onClick={() => navigator.clipboard.writeText(text).then(() => setState(done), () => setState(failed)).then(() => setTimeout(() => setState(label), 1800))}>
      {state}
    </Button>
  )
}
