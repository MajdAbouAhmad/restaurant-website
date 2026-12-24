import { describe, expect, it } from 'vitest';
import {
  isHttpsUrl,
  isInternalPath,
  isLinkHref,
  locationSchema,
  ctaSchema,
} from '@/data/schema';
import { locations } from '@/data/seed/locations';
import { siteContent } from '@/data/seed/site';
import {
  checkoutSchema,
  contentFormSchema,
  dishFormSchema,
  expiryValid,
  luhnValid,
  registerSchema,
} from '@/lib/validation';

const baseContentForm = {
  heroEyebrow: siteContent.hero.eyebrow,
  heroTitle: siteContent.hero.title,
  heroAccent: siteContent.hero.titleAccent,
  heroSubtitle: siteContent.hero.subtitle,
  announcementEnabled: siteContent.announcement.enabled,
  announcementText: siteContent.announcement.text,
  announcementHref: siteContent.announcement.href ?? '',
  storyTitle: siteContent.story.title,
  storyAccent: siteContent.story.titleAccent,
  storyBody: siteContent.story.body.join('\n\n'),
  chefName: siteContent.story.chefName,
  chefTitle: siteContent.story.chefTitle,
  chefBio: siteContent.story.chefBio,
  contactEmail: siteContent.contact.email,
  contactPhone: siteContent.contact.phone,
  instagram: siteContent.social.instagram ?? '',
  facebook: siteContent.social.facebook ?? '',
  newsletterHeading: siteContent.newsletter.heading,
  newsletterBlurb: siteContent.newsletter.blurb,
};

const baseCheckout = {
  name: 'Jordan Lee',
  email: 'jordan@example.com',
  phone: '503-555-0123',
  fulfillment: 'pickup' as const,
  line1: '',
  line2: '',
  city: '',
  state: '',
  zip: '',
  locationId: 'loc-alder',
  slotType: 'asap' as const,
  slotAt: '',
  tipCents: 0,
  paymentMethod: 'cash' as const,
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  note: '',
};

describe('validation', () => {
  it('accepts a minimal pickup order', () => {
    expect(checkoutSchema.safeParse(baseCheckout).success).toBe(true);
  });

  it('requires a complete address for delivery', () => {
    const result = checkoutSchema.safeParse({
      ...baseCheckout,
      fulfillment: 'delivery',
      line1: '1 Main St',
      city: 'Portland',
      state: 'OR',
      zip: '',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'zip')).toBe(true);
    }
  });

  it('requires a future scheduled slot', () => {
    const result = checkoutSchema.safeParse({
      ...baseCheckout,
      slotType: 'scheduled',
      slotAt: '',
    });
    expect(result.success).toBe(false);
  });

  it('validates demo card fields', () => {
    expect(luhnValid('4242 4242 4242 4242')).toBe(true);
    expect(luhnValid('4242 4242 4242 4241')).toBe(false);
    expect(expiryValid('12/99')).toBe(true);
    expect(expiryValid('13/99')).toBe(false);
    expect(expiryValid('01/20')).toBe(false);

    const result = checkoutSchema.safeParse({
      ...baseCheckout,
      paymentMethod: 'demo-card',
      cardNumber: '4242 4242 4242 4242',
      cardExpiry: '12/99',
      cardCvc: '123',
    });
    expect(result.success).toBe(true);
  });

  it('enforces password policy on registration', () => {
    expect(
      registerSchema.safeParse({
        name: 'Jordan',
        email: 'jordan@example.com',
        password: 'Demo1234!',
        confirm: 'Demo1234!',
      }).success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({
        name: 'Jordan',
        email: 'jordan@example.com',
        password: 'password',
        confirm: 'password',
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        name: 'Jordan',
        email: 'jordan@example.com',
        password: 'Demo1234!',
        confirm: 'Different1',
      }).success,
    ).toBe(false);
  });

  it('validates dish forms', () => {
    const valid = {
      name: 'Charred ribeye',
      slug: '',
      categoryId: 'cat-fire',
      price: '38.00',
      description: 'Dry-aged ribeye finished with bone-marrow butter.',
      calories: '640',
      diet: [],
      allergens: ['dairy'],
      available: true,
      featured: false,
      ageRestricted: false,
      imageAlt: '',
    };
    expect(dishFormSchema.safeParse(valid).success).toBe(true);
    expect(dishFormSchema.safeParse({ ...valid, price: '0' }).success).toBe(false);
    expect(dishFormSchema.safeParse({ ...valid, description: 'Too short' }).success).toBe(false);
    expect(dishFormSchema.safeParse({ ...valid, calories: 'lots' }).success).toBe(false);
  });

  it('only allows internal paths or full https links', () => {
    expect(isHttpsUrl('https://example.com/menu')).toBe(true);
    expect(isHttpsUrl('http://example.com')).toBe(false);
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpsUrl('//evil.example')).toBe(false);

    expect(isInternalPath('/menu')).toBe(true);
    expect(isInternalPath('//evil.example')).toBe(false);
    expect(isInternalPath('menu')).toBe(false);
    expect(isInternalPath('javascript:alert(1)')).toBe(false);

    expect(isLinkHref('/order')).toBe(true);
    expect(isLinkHref('https://example.com')).toBe(true);
    expect(isLinkHref('//evil.example')).toBe(false);

    expect(ctaSchema.safeParse({ label: 'Menu', href: '/menu' }).success).toBe(true);
    expect(ctaSchema.safeParse({ label: 'Bad', href: 'javascript:alert(1)' }).success).toBe(false);
    expect(ctaSchema.safeParse({ label: 'Bad', href: '//evil.example' }).success).toBe(false);
  });

  it('requires https URLs for maps and social links in content forms and schemas', () => {
    expect(locationSchema.safeParse(locations[0]).success).toBe(true);
    expect(
      locationSchema.safeParse({ ...locations[0], mapUrl: 'javascript:alert(1)' }).success,
    ).toBe(false);
    expect(locationSchema.safeParse({ ...locations[0], mapUrl: 'http://maps.example' }).success).toBe(
      false,
    );

    expect(contentFormSchema.safeParse(baseContentForm).success).toBe(true);
    expect(
      contentFormSchema.safeParse({ ...baseContentForm, announcementHref: '/menu' }).success,
    ).toBe(true);
    expect(
      contentFormSchema.safeParse({ ...baseContentForm, announcementHref: '//evil.example' })
        .success,
    ).toBe(false);
    expect(
      contentFormSchema.safeParse({ ...baseContentForm, instagram: 'javascript:alert(1)' }).success,
    ).toBe(false);
    expect(
      contentFormSchema.safeParse({ ...baseContentForm, instagram: 'https://instagram.com/omb' })
        .success,
    ).toBe(true);
  });
});
