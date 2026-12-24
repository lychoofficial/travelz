import Link from 'next/link'

export type LegalSection = {
  id: string
  heading: string
  paragraphs?: string[]
  list?: string[]
}

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string
  title: string
  updated: string
  intro: string
  sections: LegalSection[]
}) {
  return (
    <>
      <section className="grain relative overflow-hidden bg-deep pt-36 pb-14 text-cream lg:pt-44 lg:pb-16">
        <div className="shell relative z-10">
          <p className="eyebrow text-lime">
            <span aria-hidden="true" className="h-px w-8 bg-lime/50" />
            {eyebrow}
          </p>
          <h1 className="display mt-5 max-w-[18ch] text-[clamp(2.5rem,5.4vw,4.25rem)] text-cream">{title}</h1>
          <p className="mt-6 max-w-2xl text-[14.5px] leading-relaxed text-cream/70">{intro}</p>
          <p className="mt-5 text-[12px] font-medium tracking-[0.14em] text-cream/45 uppercase">
            Last updated · {updated}
          </p>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-28">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                On this page
              </p>
              <ul className="mt-4 space-y-2.5 border-l border-border">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="-ml-px block border-l border-transparent pl-4 text-[13px] leading-snug text-muted-foreground transition-colors hover:border-forest hover:text-forest"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="max-w-3xl">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28 border-t border-border pt-8 pb-10 first:border-t-0 first:pt-0">
                <h2 className="font-serif text-[clamp(1.55rem,2.6vw,2rem)] leading-tight tracking-tight text-deep">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-[14.5px] leading-[1.8] text-charcoal/85">
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-4 space-y-2.5">
                    {section.list.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-[14.5px] leading-[1.75] text-charcoal/85"
                      >
                        <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-forest" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="mt-10 rounded-[24px] bg-sage/60 p-6">
              <p className="text-[14px] leading-relaxed text-charcoal/85">
                Questions about this policy? Write to{' '}
                <a
                  href="mailto:hello@travelos.example"
                  className="font-semibold text-forest underline underline-offset-4"
                >
                  hello@travelos.example
                </a>{' '}
                or use our{' '}
                <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">
                  contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
