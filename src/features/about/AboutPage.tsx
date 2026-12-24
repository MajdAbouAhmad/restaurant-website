import { ArrowRight, Leaf, Sparkles, Users } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { LinkButton } from '@/components/ui/LinkButton';
import { PageHeader } from '@/components/ui/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSite } from '@/store/selectors';
import { Gallery } from '@/features/home/Gallery';

const values = [
  {
    title: 'Seasonal, not fussy',
    body: 'The menu follows the market. If the peaches are perfect, there will be peaches. If not, there won’t.',
    Icon: Leaf,
  },
  {
    title: 'Local by default',
    body: 'Most of what we cook grew within a hundred miles. The rest is coffee, citrus, and things worth the miles.',
    Icon: Sparkles,
  },
  {
    title: 'Generous at the table',
    body: 'Plates are built for sharing, servers will tell you when to stop, and nobody minds a second order of bread.',
    Icon: Users,
  },
];

export function AboutPage() {
  usePageMeta(
    'Our story',
    'Meet the kitchen behind One More Bite: seasonal food, a Portland room, and a chef who still bakes the bread.',
  );
  const site = useSite();
  const story = site.story;

  return (
    <>
      <PageHeader
        eyebrow={story.eyebrow}
        title={story.title}
        accent={story.titleAccent}
        description={story.body[0]}
      >
        <div className="flex flex-wrap gap-3">
          <LinkButton to="/menu" variant="lime">
            View the menu
          </LinkButton>
          <LinkButton to="/locations" variant="light">
            Find a table
          </LinkButton>
        </div>
      </PageHeader>

      <section className="bg-cream px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1300px] items-center gap-10 md:grid-cols-2 md:gap-16">
          <Reveal as="figure" className="overflow-hidden rounded-[2rem]">
            <AssetImage
              asset={story.images[0] ?? null}
              className="aspect-[4/3] w-full"
            />
          </Reveal>
          <div>
            <p className="eyebrow text-olive">How it started</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,4.5vw,4rem)] leading-[.9] tracking-[-.04em]">
              A Sunday dinner that <span className="italic text-olive">got out of hand.</span>
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-moss">
              {story.body.map((paragraph) => (
                <p key={paragraph.slice(0, 30)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-forest-700 px-5 py-16 text-cream md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1300px] items-center gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16">
          <Reveal as="figure" className="overflow-hidden rounded-[2rem]">
            <AssetImage
              asset={story.images[1] ?? null}
              className="aspect-[4/5] w-full"
            />
          </Reveal>
          <div>
            <p className="eyebrow text-lime">In the kitchen</p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
              {story.chefName}
            </h2>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-lime">
              {story.chefTitle}
            </p>
            <p className="mt-6 max-w-xl font-display text-2xl italic leading-snug text-cream/90">
              “{story.chefBio}”
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {values.map(({ title, body, Icon }) => (
                <div key={title} className="rounded-2xl border border-white/15 p-4">
                  <Icon aria-hidden="true" className="size-5 text-lime" />
                  <h3 className="mt-3 font-display text-xl leading-tight">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/55">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1300px]">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow text-olive">Kind words</p>
              <h2 className="mt-4 font-display text-[clamp(2.6rem,4.5vw,4rem)] leading-[.9] tracking-[-.04em]">
                The press <span className="italic text-olive">and the regulars.</span>
              </h2>
            </div>
            <LinkButton to="/menu" variant="outline">
              See what they ate
              <ArrowRight aria-hidden="true" className="size-4" />
            </LinkButton>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {site.awards.map((award) => (
              <li
                key={award.id}
                className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white/50 p-5"
              >
                <div className="size-14 shrink-0 overflow-hidden rounded-full bg-cream">
                  <AssetImage asset={award.image} className="size-full object-contain p-1" />
                </div>
                <div>
                  <p className="font-display text-xl leading-tight">{award.title}</p>
                  <p className="mt-1 text-xs text-moss">{award.note}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {site.testimonials.map((quote) => (
              <figure
                key={quote.id}
                className="flex h-full flex-col justify-between rounded-[1.5rem] bg-white/55 p-6"
              >
                <blockquote className="font-display text-xl leading-snug text-ink">
                  “{quote.quote}”
                </blockquote>
                <figcaption className="mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-olive">
                  {quote.name}
                  <span className="mt-1 block font-normal normal-case tracking-normal text-moss">
                    {quote.detail}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Gallery />

      <section className="bg-lime px-5 py-16 text-ink md:px-10 md:py-20">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow">Come hungry</p>
            <h2 className="mt-3 font-display text-[clamp(2.6rem,5vw,4.5rem)] leading-[.9] tracking-[-.04em]">
              One more bite <span className="italic">won’t hurt.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/menu" variant="primary" size="lg">
              View the menu
            </LinkButton>
            <LinkButton to="/locations" variant="light" size="lg">
              Find us
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
