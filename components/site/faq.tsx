import { LivingScene } from "./living"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function Faq({ title, items, id = "faq", art }: { title: string; items: [string, string][] | string[][]; id?: string; art?: { alt: string; play: string; pause: string } }) {
  return (
    <section id={id} className="wrap pb-24 lg:pb-36">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 data-reveal className="title">{title}</h2>
          {art && <div data-reveal data-cover="faq" className="relative mt-8 overflow-hidden rounded-[24px] bg-sand-strong lg:mt-10 lg:mr-8"><img src="/assets/scene/faq.webp" alt={art.alt} width={1200} height={900} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" /><LivingScene name="faq" find='[data-cover="faq"] img' labels={art} button="absolute right-3 bottom-3 z-3" /></div>}
        </div>
        <div data-reveal className="lg:col-span-7">
          <Accordion defaultValue={["0"]}>
            {items.map(([q, a], i) => (
              <AccordionItem key={q} value={String(i)}>
                <AccordionTrigger className="min-h-14 text-left text-[19px] font-medium tracking-[-0.015em]">{q}</AccordionTrigger>
                <AccordionContent className="max-w-[40rem] text-[17px] leading-relaxed text-muted-foreground" keepMounted>{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
