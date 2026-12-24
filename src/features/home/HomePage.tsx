import { useState } from 'react';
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
  const addToCart = useAddToCart();

  return (
    <>
      <HeroSection />
      <BiteOfDay onDetails={setSelected} onAdd={addToCart} />
      <ActionCards />
      <StorySection />
      <PopularBites onDetails={setSelected} onAdd={addToCart} />
      <DeliverySteps />
      <Awards />
      <Gallery />
      <LocationsPreview />
      <NewsletterSection />
      <DishDialog item={selected} open={selected !== null} onClose={() => setSelected(null)} />
    </>
  );
}
