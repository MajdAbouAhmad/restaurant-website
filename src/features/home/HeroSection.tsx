import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { AppLink } from '@/components/ui/AppLink';
import { HERO_POSTER, HERO_VIDEO } from '@/data/assets';
import { useSite } from '@/store/selectors';
import { useHeaderTheme } from '@/components/layout/header-theme';

export function HeroSection() {
  const site = useSite();
  const { setOverHero } = useHeaderTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) {
      setOverHero(true);
      return;
    }
    setOverHero(true);
    // True while any part of the hero sits under the header. The header also
    // goes solid as soon as the page scrolls, so this only matters at the top.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setOverHero(entry.isIntersecting);
      },
      { rootMargin: '-80px 0px 0px 0px', threshold: 0 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      setOverHero(false);
    };
  }, [setOverHero]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-[112svh] bg-forest-800 text-white"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {videoFailed ? (
          <img
            src={HERO_POSTER}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <video
            className="hero-media absolute inset-0 size-full object-cover"
            autoPlay={!reducedMotion}
            loop
            muted
            playsInline
            preload="metadata"
            poster={HERO_POSTER}
            aria-hidden="true"
            tabIndex={-1}
            onError={() => setVideoFailed(true)}
          >
            <source src={HERO_VIDEO} type="video/mp4" />
          </video>
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,13,8,.68)_0%,rgba(5,13,8,.12)_38%,rgba(5,13,8,.82)_100%)]" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-end px-5 pb-20 pt-28 md:px-10 md:pb-16">
          <div className="grid w-full items-end gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-5 text-lime">{site.hero.eyebrow}</p>
              <h1 className="max-w-5xl font-display text-[clamp(4.2rem,10vw,10rem)] leading-[.73] tracking-[-.055em]">
                {site.hero.title}
                <span className="block pl-[.42em] italic text-lime">{site.hero.titleAccent}</span>
              </h1>
            </div>
            <div className="max-w-xs md:mb-3">
              <p className="border-l border-white/40 pl-5 text-sm leading-6 text-white/75">
                {site.hero.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <AppLink
                  to={site.hero.primaryCta.href}
                  className="inline-flex items-center gap-3 rounded-full bg-lime px-5 py-3 text-[10px] font-bold uppercase tracking-[.16em] text-ink transition hover:bg-white"
                >
                  {site.hero.primaryCta.label}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </AppLink>
                <AppLink
                  to={site.hero.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/45 px-5 py-3 text-[10px] font-bold uppercase tracking-[.16em] text-white transition hover:bg-white hover:text-ink"
                >
                  {site.hero.secondaryCta.label}
                </AppLink>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] uppercase tracking-[.25em] text-white/60">
          Scroll to taste
          <ArrowDown aria-hidden="true" className="size-4 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
