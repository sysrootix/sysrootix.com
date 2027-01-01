import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function Faq({ title, items, id = "faq" }: { title: string; items: [string, string][] | string[][]; id?: string }) {
  return (
    <section id={id} className="wrap pb-24 lg:pb-36">
      <div className="grid gap-8 lg:grid-cols-12">
        <h2 data-reveal className="title lg:col-span-5">{title}</h2>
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
