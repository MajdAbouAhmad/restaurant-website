import { z } from 'zod';

/* ------------------------------------------------------------------ *
 * Primitives
 * ------------------------------------------------------------------ */

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const DIET_TAGS = ['vegan', 'vegetarian', 'gluten-free', 'spicy'] as const;
export type DietTag = (typeof DIET_TAGS)[number];

export const ALLERGENS = [
  'gluten',
  'dairy',
  'eggs',
  'fish',
  'shellfish',
  'tree-nuts',
  'peanuts',
  'soy',
  'sesame',
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const ORDER_STATUSES = [
  'received',
  'preparing',
  'ready',
  'out-for-delivery',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type Cents = number;
export type IsoDate = string;
export type IsoDateTime = string;
export type Slug = string;

/* ------------------------------------------------------------------ *
 * URL helpers
 * ------------------------------------------------------------------ */

/** Only full https:// URLs are accepted for external links and map embeds. */
export function isHttpsUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    return new URL(trimmed).protocol === 'https:';
  } catch {
    return false;
  }
}

/** A site-relative path ("/menu") that cannot be turned into a protocol-relative URL. */
export function isInternalPath(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//');
}

/** Internal path or a full https:// URL — anything safe to put in an href. */
export function isLinkHref(value: string): boolean {
  return isInternalPath(value) || isHttpsUrl(value);
}

export const httpsUrlSchema = z
  .string()
  .trim()
  .min(1, 'Add a URL.')
  .refine(isHttpsUrl, 'Use a full https:// URL.');

export const linkHrefSchema = z
  .string()
  .trim()
  .min(1, 'Add a link.')
  .refine(isLinkHref, 'Use a path like /menu or a full https:// URL.');

/* ------------------------------------------------------------------ *
 * Schemas
 * ------------------------------------------------------------------ */

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time such as 17:00');

export const dayHoursSchema = z.object({
  open: timeSchema.nullable(),
  close: timeSchema.nullable(),
});

export const weekHoursSchema = z.object({
  sun: dayHoursSchema,
  mon: dayHoursSchema,
  tue: dayHoursSchema,
  wed: dayHoursSchema,
  thu: dayHoursSchema,
  fri: dayHoursSchema,
  sat: dayHoursSchema,
});

export type DayHours = z.infer<typeof dayHoursSchema>;
export type WeekHours = z.infer<typeof weekHoursSchema>;

export const postalAddressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().length(2),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/),
  instructions: z.string().max(200).optional(),
});

export type PostalAddress = z.infer<typeof postalAddressSchema>;

export const addressSchema = postalAddressSchema.extend({
  id: z.string(),
  label: z.string(),
  isDefault: z.boolean(),
});

export type Address = z.infer<typeof addressSchema>;

export const assetRefSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('seed'), key: z.string().min(1), alt: z.string() }),
  z.object({ kind: z.literal('upload'), imageId: z.string().min(1), alt: z.string() }),
]);

export type AssetRef = z.infer<typeof assetRefSchema>;

export const imageRecordSchema = z.object({
  id: z.string(),
  fullDataUrl: z.string().startsWith('data:image/'),
  thumbDataUrl: z.string().startsWith('data:image/'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().nonnegative(),
  alt: z.string().min(1),
  createdAt: z.string(),
});

export type ImageRecord = z.infer<typeof imageRecordSchema>;

export const imagesStateSchema = z.record(z.string(), imageRecordSchema);
export type ImagesState = z.infer<typeof imagesStateSchema>;

export const deliveryConfigSchema = z.object({
  feeCents: z.number().int().nonnegative(),
  freeOverCents: z.number().int().nonnegative(),
  minOrderCents: z.number().int().nonnegative(),
  taxRateBps: z.number().int().min(0).max(3000),
  prepMinutes: z.number().int().min(0).max(240),
  deliveryMinutes: z.number().int().min(0).max(240),
  radiusZips: z.array(z.string()),
  enforceHours: z.boolean(),
});

export type DeliveryConfig = z.infer<typeof deliveryConfigSchema>;

export const awardSchema = z.object({
  id: z.string(),
  title: z.string(),
  note: z.string(),
  image: assetRefSchema,
});

export const testimonialSchema = z.object({
  id: z.string(),
  quote: z.string(),
  name: z.string(),
  detail: z.string(),
});

export const ctaSchema = z.object({
  label: z.string(),
  href: linkHrefSchema,
});

export const siteContentSchema = z.object({
  brand: z.object({
    name: z.string(),
    tagline: z.string(),
    logoAlt: z.string(),
  }),
  hero: z.object({
    eyebrow: z.string(),
    title: z.string(),
    titleAccent: z.string(),
    subtitle: z.string(),
    primaryCta: ctaSchema,
    secondaryCta: ctaSchema,
  }),
  announcement: z.object({
    enabled: z.boolean(),
    text: z.string(),
    href: linkHrefSchema.optional(),
  }),
  story: z.object({
    eyebrow: z.string(),
    title: z.string(),
    titleAccent: z.string(),
    body: z.array(z.string()),
    chefName: z.string(),
    chefTitle: z.string(),
    chefBio: z.string(),
    images: z.array(assetRefSchema),
  }),
  delivery: deliveryConfigSchema,
  hours: weekHoursSchema,
  contact: z.object({ email: z.string(), phone: z.string() }),
  social: z.object({
    instagram: httpsUrlSchema.optional(),
    facebook: httpsUrlSchema.optional(),
    tiktok: httpsUrlSchema.optional(),
  }),
  newsletter: z.object({ heading: z.string(), blurb: z.string() }),
  gallery: z.array(assetRefSchema),
  awards: z.array(awardSchema),
  testimonials: z.array(testimonialSchema),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type DeliveryConfigType = DeliveryConfig;

export const locationSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  address: postalAddressSchema,
  phone: z.string(),
  hours: weekHoursSchema,
  image: assetRefSchema,
  mapUrl: httpsUrlSchema,
  deliveryEnabled: z.boolean(),
  pickupEnabled: z.boolean(),
  note: z.string().optional(),
});

export type Location = z.infer<typeof locationSchema>;

export const categorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string(),
  description: z.string(),
  sort: z.number().int(),
  active: z.boolean(),
});

export type Category = z.infer<typeof categorySchema>;

export const menuItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string().min(1),
  description: z.string(),
  priceCents: z.number().int().positive(),
  categoryId: z.string(),
  image: assetRefSchema.nullable(),
  diet: z.array(z.enum(DIET_TAGS)),
  allergens: z.array(z.enum(ALLERGENS)),
  calories: z.number().int().nonnegative().optional(),
  ageRestricted: z.boolean(),
  available: z.boolean(),
  featured: z.boolean(),
  sort: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type MenuItem = z.infer<typeof menuItemSchema>;

export const passwordRecordSchema = z.object({
  algo: z.literal('PBKDF2-SHA256'),
  iterations: z.number().int().positive(),
  saltB64: z.string(),
  hashB64: z.string(),
});

export type PasswordRecord = z.infer<typeof passwordRecordSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['customer', 'owner']),
  password: passwordRecordSchema,
  addresses: z.array(addressSchema),
  favoriteItemIds: z.array(z.string()),
  createdAt: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const cartLineSchema = z.object({
  itemId: z.string(),
  qty: z.number().int().min(1).max(20),
});

export type CartLine = z.infer<typeof cartLineSchema>;

export const orderLineSchema = z.object({
  itemId: z.string(),
  name: z.string(),
  unitPriceCents: z.number().int(),
  qty: z.number().int(),
});

export type OrderLine = z.infer<typeof orderLineSchema>;

export const orderTotalsSchema = z.object({
  subtotalCents: z.number().int(),
  deliveryFeeCents: z.number().int(),
  taxCents: z.number().int(),
  tipCents: z.number().int(),
  totalCents: z.number().int(),
});

export type OrderTotals = z.infer<typeof orderTotalsSchema>;

export const orderStatusHistorySchema = z.object({
  status: z.enum(ORDER_STATUSES),
  at: z.string(),
  by: z.enum(['system', 'owner', 'customer']),
});

export const orderSchema = z.object({
  id: z.string(),
  number: z.string(),
  userId: z.string().optional(),
  customer: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
  }),
  fulfillment: z.enum(['delivery', 'pickup']),
  locationId: z.string(),
  address: postalAddressSchema.optional(),
  slot: z.object({
    type: z.enum(['asap', 'scheduled']),
    at: z.string().optional(),
  }),
  lines: z.array(orderLineSchema),
  totals: orderTotalsSchema,
  status: z.enum(ORDER_STATUSES),
  statusHistory: z.array(orderStatusHistorySchema),
  placedAt: z.string(),
  note: z.string().optional(),
  paymentMethod: z.enum(['cash', 'demo-card']),
});

export type Order = z.infer<typeof orderSchema>;
export type Fulfillment = Order['fulfillment'];

export const catalogStateSchema = z.object({
  site: siteContentSchema,
  locations: z.array(locationSchema),
  categories: z.array(categorySchema),
  items: z.array(menuItemSchema),
  biteOverrides: z.record(z.string(), z.string()),
});

export type CatalogState = z.infer<typeof catalogStateSchema>;

export const accountStateSchema = z.object({
  users: z.array(userSchema),
  currentUserId: z.string().nullable(),
  orders: z.array(orderSchema),
  newsletter: z.array(z.string()),
});

export type AccountState = z.infer<typeof accountStateSchema>;

export const cartStateSchema = z.object({
  lines: z.array(cartLineSchema),
});

export type CartState = z.infer<typeof cartStateSchema>;

export const sessionMetaSchema = z.object({
  schemaVersion: z.number().int(),
  seedVersion: z.number().int(),
  createdAt: z.string(),
  lastActiveAt: z.string(),
});

export type SessionMeta = z.infer<typeof sessionMetaSchema>;

/* ------------------------------------------------------------------ *
 * Constants
 * ------------------------------------------------------------------ */

export const RESTAURANT_TZ = 'America/Los_Angeles';
export const CURRENCY = 'USD';
export const SCHEMA_VERSION = 1;
export const SEED_VERSION = 2;

export const MAX_CART_QTY = 20;
export const MAX_CART_LINES = 50;
export const MAX_UPLOADS = 6;
export const MAX_UPLOAD_SOURCE_BYTES = 8 * 1024 * 1024;
export const IMAGE_FULL_MAX_BYTES = 350 * 1024;
export const IMAGE_THUMB_MAX_BYTES = 60 * 1024;
export const IMAGE_FULL_EDGE = 1400;
export const IMAGE_THUMB_EDGE = 480;
export const SESSION_BUDGET_BYTES = 4.2 * 1024 * 1024;
export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_COOLDOWN_MS = 60_000;
