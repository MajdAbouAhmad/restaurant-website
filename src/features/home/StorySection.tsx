import { ArrowRight } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { LinkButton } from '@/components/ui/LinkButton';
import { Reveal } from '@/components/ui/Reveal';
import { useSite } from '@/store/selectors';

export function StorySection() {
  const site = useSite();
  const story = site.story;

  return (
    <section id="story" className="bg-cream px-5 pb-24 pt-4 md:px-10 md:pb-36">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-10 md:grid-cols-[.9fr_1.8fr]">
          <p className="eyebrow pt-3 text-olive">{story.eyebrow}</p>
          <div>
            <h2 className="font-display text-[clamp(3rem,6.5vw,7rem)] leading-[.88] tracking-[-.045em]">
              {story.title}
              <span className="block italic text-olive">{story.titleAccent}</span>
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-16">
              <div className="space-y-4 text-base leading-7 text-moss">
                {story.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
              <LinkButton to="/about" variant="primary" className="self-start md:justify-self-end">
                Read our story
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
            </div>
          </div>
        </div>

        <div className="mt-20 grid items-end gap-5 md:mt-32 md:grid-cols-12">
          <Reveal as="figure" className="overflow-hidden rounded-[1.5rem] md:col-span-7">
            <AssetImage
              asset={story.images[0] ?? null}
              className="aspect-[4/3] w-full transition duration-700 hover:scale-[1.03]"
            />
          </Reveal>
          <Reveal
            as="figure"
            delay={120}
            className="overflow-hidden rounded-[1.5rem] md:col-span-4 md:col-start-9 md:mb-[-4rem]"
          >
            <AssetImage
              asset={story.images[1] ?? null}
              className="aspect-[4/5] w-full transition duration-700 hover:scale-[1.03]"
            />
          </Reveal>
        </div>

        <div className="mt-20 grid gap-6 border-t border-ink/10 pt-8 md:mt-28 md:grid-cols-[.9fr_1.8fr]">
          <p className="eyebrow pt-1 text-moss">In the kitchen</p>
          <div className="max-w-2xl">
            <p className="font-display text-2xl italic leading-snug text-olive">
              “{story.chefBio}”
            </p>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[.18em] text-ink">
              {story.chefName} · {story.chefTitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
