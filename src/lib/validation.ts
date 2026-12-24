import { z } from 'zod';
import { ALLERGENS, DIET_TAGS, isHttpsUrl, isLinkHref } from '@/data/schema';
import { parsePriceToCents } from './money';

const optionalHttpsUrlField = z
  .string()
  .trim()
  .max(200, 'Keep the URL under 200 characters.')
  .refine((value) => value === '' || isHttpsUrl(value), 'Use a full https:// URL.')
  .optional();

const optionalLinkHrefField = z
  .string()
  .trim()
  .max(200, 'Keep the link under 200 characters.')
  .refine(
    (value) => value === '' || isLinkHref(value),
    'Use a path like /menu or a full https:// URL.',
  )
  .optional();

const emailField = z
  .string()
  .trim()
  .min(1, 'Enter your email.')
  .max(254, 'Enter a valid email.')
  .email('Enter a valid email.');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
});

export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Enter your name.')
      .max(80, 'Keep your name under 80 characters.'),
    email: emailField,
    password: z
      .string()
      .min(8, 'Use at least 8 characters with a letter and a number.')
      .max(72, 'Use 72 characters or fewer.')
      .regex(/[A-Za-z]/, 'Use at least 8 characters with a letter and a number.')
      .regex(/\d/, 'Use at least 8 characters with a letter and a number.'),
    confirm: z.string().min(1, 'Confirm your password.'),
  })
  .refine((data) => data.password === data.confirm, {
    path: ['confirm'],
    message: "Passwords don't match.",
  });

export type RegisterForm = z.infer<typeof registerSchema>;

export function luhnValid(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export function expiryValid(value: string): boolean {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const expiry = new Date(year, month, 1).getTime();
  return expiry > Date.now();
}

const optionalText = z.string().trim().optional();

export const checkoutSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Enter the name for the order.')
      .max(80, 'Keep the name under 80 characters.'),
    email: emailField,
    phone: z
      .string()
      .trim()
      .min(1, 'Enter a phone number we can reach you on.')
      .refine((value) => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
      }, 'Enter a phone number we can reach you on.'),
    fulfillment: z.enum(['delivery', 'pickup']),
    line1: optionalText,
    line2: optionalText,
    city: optionalText,
    state: optionalText,
    zip: optionalText,
    locationId: z.string().min(1, 'Choose a location.'),
    slotType: z.enum(['asap', 'scheduled']),
    slotAt: optionalText,
    tipCents: z
      .number()
      .int()
      .min(0, 'Enter a tip up to $100.')
      .max(10_000, 'Enter a tip up to $100.'),
    paymentMethod: z.enum(['cash', 'demo-card']),
    cardNumber: optionalText,
    cardExpiry: optionalText,
    cardCvc: optionalText,
    note: z.string().trim().max(300, 'Keep notes under 300 characters.').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillment === 'delivery') {
      if (!data.line1 || data.line1.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['line1'],
          message: 'Enter a street address.',
        });
      }
      if (!data.city || data.city.length < 2) {
        ctx.addIssue({ code: 'custom', path: ['city'], message: 'Enter a city.' });
      }
      if (!data.state || !/^[A-Za-z]{2}$/.test(data.state)) {
        ctx.addIssue({
          code: 'custom',
          path: ['state'],
          message: 'Use a 2-letter state.',
        });
      }
      if (!data.zip) {
        ctx.addIssue({ code: 'custom', path: ['zip'], message: 'Enter a ZIP code.' });
      } else if (!/^\d{5}(-\d{4})?$/.test(data.zip)) {
        ctx.addIssue({
          code: 'custom',
          path: ['zip'],
          message: 'Enter a 5-digit ZIP code.',
        });
      }
    }

    if (data.slotType === 'scheduled' && !data.slotAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['slotAt'],
        message: 'Choose a time in the future.',
      });
    }

    if (data.paymentMethod === 'demo-card') {
      if (!data.cardNumber || !luhnValid(data.cardNumber)) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardNumber'],
          message: 'Check your card details.',
        });
      }
      if (!data.cardExpiry || !expiryValid(data.cardExpiry)) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardExpiry'],
          message: 'Check your card details.',
        });
      }
      if (!data.cardCvc || !/^\d{3,4}$/.test(data.cardCvc.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['cardCvc'],
          message: 'Check your card details.',
        });
      }
    }
  });

export type CheckoutForm = z.infer<typeof checkoutSchema>;

const priceField = z
  .string()
  .trim()
  .min(1, 'Enter a price.')
  .refine((value) => {
    const cents = parsePriceToCents(value);
    return cents !== null && cents <= 100_000;
  }, 'Enter a price between $0.01 and $1,000.');

export const dishFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter a dish name.')
    .max(80, 'Keep the name under 80 characters.'),
  slug: z.string().trim().optional(),
  categoryId: z.string().min(1, 'Choose a category.'),
  price: priceField,
  description: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters.')
    .max(240, 'Keep the description under 240 characters.'),
  calories: z
    .string()
    .trim()
    .optional()
    .refine((value) => {
      if (!value) return true;
      return /^\d+$/.test(value) && Number(value) <= 5000;
    }, 'Use a whole number up to 5000, or leave it empty.'),
  diet: z.array(z.enum(DIET_TAGS)),
  allergens: z.array(z.enum(ALLERGENS)),
  available: z.boolean(),
  featured: z.boolean(),
  ageRestricted: z.boolean(),
  imageAlt: z.string().trim().max(120, 'Keep alt text under 120 characters.').optional(),
});

export type DishForm = z.infer<typeof dishFormSchema>;

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter a category name.')
    .max(40, 'Keep the name under 40 characters.'),
  description: z.string().trim().max(200, 'Keep it under 200 characters.').optional(),
  active: z.boolean(),
});

export type CategoryForm = z.infer<typeof categoryFormSchema>;

export const deliveryFormSchema = z.object({
  fee: z.number().min(0, 'Enter a fee of $0 or more.').max(100, 'Keep the fee under $100.'),
  freeOver: z.number().min(0).max(1000),
  minOrder: z.number().min(0).max(1000),
  taxRate: z.number().min(0, 'Enter 0–30.').max(30, 'Enter 0–30.'),
  prepMinutes: z.number().int().min(0).max(240),
  deliveryMinutes: z.number().int().min(0).max(240),
  radiusZips: z.string().trim().min(1, 'Add at least one ZIP code.'),
  enforceHours: z.boolean(),
});

export type DeliveryForm = z.infer<typeof deliveryFormSchema>;

export const contentFormSchema = z.object({
  heroEyebrow: z.string().trim().min(2, 'Add an eyebrow.').max(80),
  heroTitle: z.string().trim().min(2, 'Add a title.').max(80),
  heroAccent: z.string().trim().min(2, 'Add an accent line.').max(80),
  heroSubtitle: z.string().trim().min(10, 'Add a subtitle.').max(240),
  announcementEnabled: z.boolean(),
  announcementText: z.string().trim().max(160).optional(),
  announcementHref: optionalLinkHrefField,
  storyTitle: z.string().trim().min(2).max(80),
  storyAccent: z.string().trim().min(2).max(80),
  storyBody: z.string().trim().min(20, 'Write at least 20 characters.').max(1200),
  chefName: z.string().trim().min(2, 'Add the chef name.').max(80),
  chefTitle: z.string().trim().min(2).max(80),
  chefBio: z.string().trim().max(600).optional(),
  contactEmail: emailField,
  contactPhone: z.string().trim().min(7, 'Add a phone number.').max(30),
  instagram: optionalHttpsUrlField,
  facebook: optionalHttpsUrlField,
  newsletterHeading: z.string().trim().min(4, 'Add a heading.').max(160),
  newsletterBlurb: z.string().trim().max(240).optional(),
});

export type ContentForm = z.infer<typeof contentFormSchema>;

export const newsletterSchema = z.object({
  email: emailField,
});

export type NewsletterForm = z.infer<typeof newsletterSchema>;

export const addressFormSchema = z.object({
  label: z.string().trim().min(1, 'Add a label such as Home.').max(20),
  line1: z.string().trim().min(3, 'Enter a street address.').max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2, 'Enter a city.').max(80),
  state: z.string().trim().regex(/^[A-Za-z]{2}$/, 'Use a 2-letter state.'),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, 'Enter a 5-digit ZIP code.'),
  isDefault: z.boolean(),
});

export type AddressForm = z.infer<typeof addressFormSchema>;

export const profileFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  email: emailField,
});

export type ProfileForm = z.infer<typeof profileFormSchema>;
