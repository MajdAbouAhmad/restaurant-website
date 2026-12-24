import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react';
import { AppLink } from '@/components/ui/AppLink';
import { HERO_POSTER, HERO_VIDEO } from '@/data/assets';
import { useSite } from '@/store/selectors';
import { useHeaderTheme } from '@/components/layout/header-theme';

interface HeroSectionProps {
  /** True once the following sections fully cover the pinned hero. */
  covered?: boolean;
}

export function HeroSection({ covered = false }: HeroSectionProps) {
  const site = useSite();
  const { setOverHero } = useHeaderTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  // A manual pause is sticky: scrolling away and back must not restart the
  // clip. An automatic pause (the hero covered by the next section) resumes.
  const userPausedRef = useRef(false);
  const autoPausedRef = useRef(false);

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

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setVideoFailed(true);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('error', onError);
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('error', onError);
    };
  }, [videoFailed]);

  // Play while the hero is visible; pause while it sits hidden behind the
  // content. Calling play() explicitly (with muted set on the element) makes
  // autoplay reliable in Safari and when the tab is restored.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;

    if (covered) {
      if (!video.paused) {
        autoPausedRef.current = true;
        video.pause();
      }
      return;
    }

    if (userPausedRef.current) return;
    autoPausedRef.current = false;

    const attempt = () => {
      if (userPausedRef.current) return;
      video.muted = true;
      video.defaultMuted = true;
      void video.play().catch(() => {
        // Autoplay blocked (battery saver or policy): keep the poster frame
        // and leave the play control available for a user-initiated start.
        setPlaying(false);
      });
    };

    attempt();
    if (video.readyState < 2) {
      video.addEventListener('canplay', attempt, { once: true });
      return () => video.removeEventListener('canplay', attempt);
    }
  }, [covered, videoFailed]);

  useEffect(() => {
    const onVisibility = () => {
      const video = videoRef.current;
      if (!video || videoFailed || document.visibilityState !== 'visible') return;
      if (covered || userPausedRef.current || !video.paused) return;
      void video.play().catch(() => setPlaying(false));
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [covered, videoFailed]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      autoPausedRef.current = false;
      void video.play().catch(() => setPlaying(false));
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      inert={covered}
      className="sticky top-0 z-0 h-svh overflow-hidden bg-forest-800 text-white"
    >
      {videoFailed ? (
        <img
          src={HERO_POSTER}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          className="hero-media absolute inset-0 size-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster={HERO_POSTER}
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setVideoFailed(true)}
        >
          <source src={HERO_VIDEO} type="video/mp4" onError={() => setVideoFailed(true)} />
        </video>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,13,8,.68)_0%,rgba(5,13,8,.12)_38%,rgba(5,13,8,.82)_100%)]" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-end px-5 pb-24 pt-28 md:px-10 md:pb-28">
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

      {!videoFailed ? (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? 'Pause background video' : 'Play background video'}
          className="absolute bottom-5 right-5 z-20 grid size-10 place-items-center rounded-full border border-white/35 bg-forest-900/60 text-white backdrop-blur-sm transition hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-4" />
          ) : (
            <Play aria-hidden="true" className="size-4" />
          )}
        </button>
      ) : null}
    </section>
  );
}
