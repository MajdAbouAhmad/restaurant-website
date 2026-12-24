import { useEffect, useRef, useState } from 'react';
import type { MenuItem } from '@/data/schema';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DishDialog } from '@/features/menu/DishDialog';
import { useAddToCart } from '@/features/cart/useAddToCart';
import { HeroSection } from './HeroSection';
import { BiteOfDay } from './BiteOfDay';
import { ActionCards } from './ActionCards';
import { StorySection } from './StorySection';
import { PopularBites } from './PopularBites';
import { DeliverySteps } from './DeliverySteps';
import { Awards } from './Awards';
import { Gallery } from './Gallery';
import { LocationsPreview } from './LocationsPreview';
import { NewsletterSection } from './NewsletterSection';

export function HomePage() {
  usePageMeta(
    undefined,
    'One More Bite is a seasonal kitchen in Portland. Browse the menu, order delivery or pickup, and find your table.',
  );
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [heroCovered, setHeroCovered] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const addToCart = useAddToCart();

  // The hero is sticky behind the page, so track when the content has fully
  // scrolled over it: then the hero goes inert and its video pauses.
  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const measure = () => setHeroCovered(node.getBoundingClientRect().top <= 0);
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <>
      <HeroSection covered={heroCovered} />
      <div ref={contentRef} className="relative z-10">
        <BiteOfDay onDetails={setSelected} onAdd={addToCart} />
        <ActionCards />
        <StorySection />
        <PopularBites onDetails={setSelected} onAdd={addToCart} />
        <DeliverySteps />
        <Awards />
        <Gallery />
        <LocationsPreview />
        <NewsletterSection />
      </div>
      <DishDialog item={selected} open={selected !== null} onClose={() => setSelected(null)} />
    </>
  );
}
