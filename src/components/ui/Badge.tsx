import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Allergen, DietTag } from '@/data/schema';

type BadgeTone = 'lime' | 'outline' | 'muted' | 'danger' | 'success' | 'ink';

const tones: Record<BadgeTone, string> = {
  lime: 'bg-lime text-ink',
  outline: 'border border-ink/20 text-ink',
  muted: 'bg-ink/5 text-moss',
  danger: 'bg-danger/10 text-danger',
  success: 'bg-success/10 text-success',
  ink: 'bg-ink text-cream',
};

export function Badge({
  children,
  tone = 'outline',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const dietLabels: Record<DietTag, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  'gluten-free': 'Gluten free',
  spicy: 'Spicy',
};

const allergenLabels: Record<Allergen, string> = {
  gluten: 'Gluten',
  dairy: 'Dairy',
  eggs: 'Eggs',
  fish: 'Fish',
  shellfish: 'Shellfish',
  'tree-nuts': 'Tree nuts',
  peanuts: 'Peanuts',
  soy: 'Soy',
  sesame: 'Sesame',
};

export function dietLabel(tag: DietTag): string {
  return dietLabels[tag];
}

export function allergenLabel(tag: Allergen): string {
  return allergenLabels[tag];
}

export function DietBadges({
  diet,
  className,
  tone = 'light',
}: {
  diet: DietTag[];
  className?: string;
  tone?: 'light' | 'dark';
}) {
  if (diet.length === 0) return null;
  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)} aria-label="Dietary information">
      {diet.map((tag) => (
        <li key={tag}>
          <Badge
            tone="muted"
            className={cn(
              tone === 'dark' && 'border border-white/15 bg-white/10 text-cream/85',
            )}
          >
            {dietLabels[tag]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
