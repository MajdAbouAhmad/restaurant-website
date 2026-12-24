import { NewsletterForm } from '@/features/newsletter/NewsletterForm';
import { useSite } from '@/store/selectors';

export function NewsletterSection() {
  const site = useSite();

  return (
    <section aria-labelledby="newsletter-heading" className="bg-lime px-5 py-20 text-ink md:px-10 md:py-28">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1.5fr_1fr] md:gap-24">
        <div>
          <p className="eyebrow">Come hungry</p>
          <h2
            id="newsletter-heading"
            className="mt-5 font-display text-[clamp(3.4rem,7vw,7rem)] leading-[.82] tracking-[-.05em]"
          >
            Save your
            <span className="block italic">seat at the table.</span>
          </h2>
          <div className="mt-10 grid max-w-md grid-cols-2 gap-8 text-sm leading-6">
            <div>
              <p className="font-bold">Visit</p>
              <p className="mt-2 text-ink/70">
                204 Alder Street
                <br />
                Portland, OR 97205
              </p>
            </div>
            <div>
              <p className="font-bold">Hours</p>
              <p className="mt-2 text-ink/70">
                Tue–Sun
                <br />
                5 pm until late
              </p>
            </div>
          </div>
        </div>
        <div className="self-end border-t border-ink/30 pt-8">
          <h3 className="text-[10px] font-bold uppercase tracking-[.2em]">
            {site.newsletter.heading}
          </h3>
          <NewsletterForm className="mt-2" />
          <p className="mt-8 text-sm leading-6 text-ink/70">{site.newsletter.blurb}</p>
        </div>
      </div>
    </section>
  );
}
