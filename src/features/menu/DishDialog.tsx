import { useEffect, useState } from 'react';
import type { MenuItem } from '@/data/schema';
import { AssetImage } from '@/components/ui/AssetImage';
import { DietBadges, allergenLabel } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { formatMoney } from '@/lib/money';
import { useAddToCart } from '@/features/cart/useAddToCart';

interface DishDialogProps {
  item: MenuItem | null;
  open: boolean;
  onClose: () => void;
}

export function DishDialog({ item, open, onClose }: DishDialogProps) {
  const [qty, setQty] = useState(1);
  const addToCart = useAddToCart();

  useEffect(() => {
    setQty(1);
  }, [item?.id]);

  if (!item) return null;

  const total = item.priceCents * qty;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={item.name}
      size="lg"
      footer={
        <>
          <QtyStepper value={qty} onChange={setQty} label={item.name} />
          <Button
            onClick={() => {
              if (addToCart(item, qty)) onClose();
            }}
            disabled={!item.available}
          >
            {item.available ? `Add to order · ${formatMoney(total)}` : 'Sold out'}
          </Button>
        </>
      }
    >
      <div className="grid gap-7 md:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-2xl bg-forest-800">
          <AssetImage asset={item.image} className="aspect-[4/3] w-full md:aspect-[4/5]" />
        </div>
        <div>
          <p className="font-display text-2xl italic text-olive">{formatMoney(item.priceCents)}</p>
          <p className="mt-4 text-sm leading-7 text-moss">{item.description}</p>

          <DietBadges diet={item.diet} className="mt-5" />

          <dl className="mt-6 space-y-3 border-t border-ink/10 pt-5 text-sm">
            {item.calories ? (
              <div className="flex justify-between gap-4">
                <dt className="text-moss">Calories</dt>
                <dd className="font-semibold">{item.calories}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <dt className="text-moss">Allergens</dt>
              <dd className="max-w-[60%] text-right font-semibold">
                {item.allergens.length > 0
                  ? item.allergens.map((tag) => allergenLabel(tag)).join(', ')
                  : 'None listed'}
              </dd>
            </div>
            {item.ageRestricted ? (
              <div className="flex justify-between gap-4">
                <dt className="text-moss">Age</dt>
                <dd className="font-semibold">21+ · ID required</dd>
              </div>
            ) : null}
          </dl>

          <p className="mt-6 rounded-xl bg-ink/5 px-4 py-3 text-xs leading-5 text-moss">
            Questions about an allergy? Call the restaurant before ordering — this demo menu is
            not medical advice.
          </p>
        </div>
      </div>
    </Dialog>
  );
}
