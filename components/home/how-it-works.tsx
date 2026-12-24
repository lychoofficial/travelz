import { Reveal } from '@/components/site/reveal'

const steps = [
  {
    number: '01',
    title: 'Tell us where you want to go.',
    description:
      'Share a destination, a date window or just a feeling. A designer reads every enquiry — the Concierge can help you get started.',
    detail: 'Takes about two minutes',
  },
  {
    number: '02',
    title: 'Discover your perfect travel package.',
    description:
      'Receive a handpicked shortlist with day-by-day plans, real inclusions and clear per-person pricing.',
    detail: 'Usually within one working day',
  },
  {
    number: '03',
    title: 'Let us help you plan your journey.',
    description:
      'We confirm availability, coordinate every supplier and stay reachable while you travel — from arrival to homecoming.',
    detail: 'Support until you are home',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 lg:py-32" aria-labelledby="how-heading">
      <div className="shell">
        <Reveal>
          <p className="eyebrow text-forest">
            <span aria-hidden="true" className="h-px w-8 bg-forest/40" />
            How it works
          </p>
          <h2 id="how-heading" className="display mt-5 max-w-[20ch] text-[clamp(2.2rem,4.6vw,3.75rem)] text-deep">
            Three steps from daydream to <span className="italic text-forest">departure</span>.
          </h2>
        </Reveal>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.number} className="border-t border-border pt-7">
              <Reveal delay={index * 110}>
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-[3.25rem] leading-none font-light text-forest/25">
                    {step.number}
                  </span>
                  <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-semibold text-forest">
                    {step.detail}
                  </span>
                </div>
                <h3 className="mt-7 font-serif text-[1.65rem] leading-[1.15] tracking-tight text-deep">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
