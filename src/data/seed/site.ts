import type { SiteContent } from '@/data/schema';
import { buildWeek } from './helpers';

export const siteContent: SiteContent = {
  brand: {
    name: 'One More Bite',
    tagline: 'Seasonal kitchen · Portland',
    logoAlt: 'One More Bite',
  },
  hero: {
    eyebrow: 'Seasonal kitchen · Portland',
    title: 'Just one',
    titleAccent: 'more bite.',
    subtitle:
      'Food made slowly, shared freely, and remembered long after the last plate is cleared.',
    primaryCta: { label: 'View the menu', href: '/menu' },
    secondaryCta: { label: 'Order delivery', href: '/order' },
  },
  announcement: {
    enabled: true,
    text: 'Late-night bites every Friday until midnight — walk-ins welcome.',
    href: '/menu',
  },
  story: {
    eyebrow: 'A table worth gathering around',
    title: 'Familiar food,',
    titleAccent: 'made surprising.',
    body: [
      'We cook with what is growing nearby, pairing generous flavors with a little curiosity. No fuss, no pretense — just plates designed to bring people closer.',
      'The menu changes with the market and the weather. Some dishes stay because regulars would riot; everything else is a conversation between the kitchen and the season.',
    ],
    chefName: 'Sam Rivera',
    chefTitle: 'Chef & owner',
    chefBio:
      'Sam grew up cooking Sunday dinners in East Portland and spent a decade in kitchens from Copenhagen to San Francisco before opening One More Bite. They still make the sourdough every morning.',
    images: [
      { kind: 'seed', key: 'space/chef', alt: 'Chef finishing a plate in the One More Bite kitchen' },
      { kind: 'seed', key: 'space/interior', alt: 'Warm dining room at One More Bite' },
    ],
  },
  delivery: {
    feeCents: 499,
    freeOverCents: 6000,
    minOrderCents: 2500,
    taxRateBps: 0,
    prepMinutes: 15,
    deliveryMinutes: 30,
    radiusZips: [
      '97201',
      '97204',
      '97205',
      '97209',
      '97210',
      '97212',
      '97214',
      '97217',
      '97227',
      '97232',
      '97239',
    ],
    enforceHours: false,
  },
  hours: buildWeek('17:00', '22:00', ['mon']),
  contact: {
    email: 'hello@onemorebite.com',
    phone: '(503) 555-0142',
  },
  social: {
    instagram: 'https://instagram.com/onemorebite',
    facebook: 'https://facebook.com/onemorebite',
  },
  newsletter: {
    heading: 'Updates, secret menus & late-night dinners.',
    blurb: 'One short email a month. No noise, no resale, no nonsense.',
  },
  gallery: [
    { kind: 'seed', key: 'space/interior', alt: 'Dining room with warm pendant lighting' },
    { kind: 'seed', key: 'space/table', alt: 'A table set for dinner at One More Bite' },
    { kind: 'seed', key: 'space/chef', alt: 'Chef plating a dish in the open kitchen' },
    { kind: 'seed', key: 'space/gallery01', alt: 'Seasonal ingredients on the pass' },
    { kind: 'seed', key: 'space/gallery02', alt: 'Guests sharing plates at the bar' },
    { kind: 'seed', key: 'space/gallery03', alt: 'Detail of a finished plate' },
  ],
  awards: [
    {
      id: 'award-james-beard',
      title: 'James Beard Semifinalist',
      note: 'Best New Restaurant · 2025',
      image: { kind: 'seed', key: 'brand/award01', alt: 'James Beard award badge' },
    },
    {
      id: 'award-portland-monthly',
      title: 'Portland Monthly',
      note: 'Restaurant of the Year · 2025',
      image: { kind: 'seed', key: 'brand/award02', alt: 'Portland Monthly award badge' },
    },
    {
      id: 'award-wine-spectator',
      title: 'Wine Spectator',
      note: 'Award of Excellence · 2024',
      image: { kind: 'seed', key: 'brand/award03', alt: 'Wine Spectator award badge' },
    },
  ],
  testimonials: [
    {
      id: 'quote-1',
      quote:
        'The kind of dinner that makes you cancel tomorrow’s plans so you can come back. The gnocchi alone is worth the trip.',
      name: 'Maya Chen',
      detail: 'Regular since 2021',
    },
    {
      id: 'quote-2',
      quote:
        'Every plate felt considered without feeling fussy. We ordered almost the whole menu and regretted nothing.',
      name: 'Andre Whitfield',
      detail: 'First visit, June 2026',
    },
    {
      id: 'quote-3',
      quote:
        'A neighborhood room with city-wide ambition. The service is warm, the wine list is smart, and the ribeye is absurd.',
      name: 'Portland Food Notes',
      detail: 'Independent review',
    },
  ],
};
