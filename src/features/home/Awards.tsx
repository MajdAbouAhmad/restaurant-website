import { AssetImage } from '@/components/ui/AssetImage';
import { Reveal } from '@/components/ui/Reveal';
import { useSite } from '@/store/selectors';

export function Awards() {
  const site = useSite();

  return (
    <section aria-labelledby="awards-heading" className="bg-cream px-5 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-5 border-t border-ink/10 pt-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-olive">Kind words</p>
            <h2
              id="awards-heading"
              className="mt-4 font-display text-[clamp(2.6rem,4.5vw,4.5rem)] leading-[.9] tracking-[-.04em]"
            >
              A little outside <span className="italic text-olive">validation.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-moss">
            Awards are nice. Regulars are better. Both keep the lights on.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-3">
          {site.awards.map((award) => (
            <li
              key={award.id}
              className="flex items-center gap-5 rounded-2xl border border-ink/10 bg-white/45 p-5"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded-full bg-cream">
                <AssetImage asset={award.image} className="size-full object-contain p-1" />
              </div>
              <div>
                <p className="font-display text-xl leading-tight">{award.title}</p>
                <p className="mt-1 text-xs leading-5 text-moss">{award.note}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {site.testimonials.map((quote, index) => (
            <Reveal
              key={quote.id}
              delay={index * 90}
              as="figure"
              className="flex h-full flex-col justify-between rounded-[1.75rem] bg-forest-700 p-7 text-cream"
            >
              <blockquote className="font-display text-2xl leading-snug tracking-tight">
                “{quote.quote}”
              </blockquote>
              <figcaption className="mt-8 text-[10px] font-bold uppercase tracking-[.18em] text-lime">
                {quote.name}
                <span className="mt-1 block font-normal normal-case tracking-normal text-white/50">
                  {quote.detail}
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
