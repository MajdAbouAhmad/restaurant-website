import { useNavigate } from 'react-router';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { AssetImage } from '@/components/ui/AssetImage';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { formatMoney } from '@/lib/money';
import { MESSAGES } from '@/lib/messages';
import { useCartStore } from '@/store/cart';
import { useCartDetails, useSite } from '@/store/selectors';
import { useUIStore } from '@/store/ui';

export function CartDrawer() {
  const open = useUIStore((state) => state.cartOpen);
  const close = useUIStore((state) => state.closeCart);
  const pushToast = useUIStore((state) => state.pushToast);
  const navigate = useNavigate();
  const details = useCartDetails();
  const setQty = useCartStore((state) => state.setQty);
  const remove = useCartStore((state) => state.remove);
  const site = useSite();
  const subtotal = details.reduce((sum, entry) => sum + entry.lineTotalCents, 0);
  const unavailable = details.filter((entry) => !entry.item.available);

  const goCheckout = () => {
    close();
    navigate('/order');
  };

  return (
    <Dialog open={open} onClose={close} title="Your order" size="md">
      {details.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag aria-hidden="true" className="size-6" />}
          title="Your bag is empty"
          message="Start with a small plate, or go straight for the ribeye. We won’t judge."
          action={
            <Button
              onClick={() => {
                close();
                navigate('/menu');
              }}
            >
              Browse the menu
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {unavailable.length > 0 ? (
            <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
              {unavailable.length === 1
                ? `${unavailable[0].item.name} just sold out. Remove it to continue.`
                : 'Some dishes in your bag just sold out. Remove them to continue.'}
            </p>
          ) : null}

          <ul className="divide-y divide-ink/10">
            {details.map(({ line, item, lineTotalCents }) => (
              <li key={line.itemId} className="flex gap-4 py-4 first:pt-0">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-forest-800">
                  <AssetImage asset={item.image} variant="thumb" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg leading-tight">{item.name}</p>
                      <p className="mt-1 text-xs text-moss">{formatMoney(item.priceCents)} each</p>
                      {!item.available ? (
                        <p className="mt-1 text-xs font-bold uppercase tracking-[.12em] text-danger">
                          Sold out
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-sm font-bold">{formatMoney(lineTotalCents)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <QtyStepper
                      compact
                      value={line.qty}
                      onChange={(value) => setQty(line.itemId, value)}
                      label={item.name}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        remove(line.itemId);
                        pushToast(MESSAGES.cartRemoved(item.name));
                      }}
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-moss transition hover:text-danger"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 rounded-2xl bg-ink/5 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-moss">Subtotal</span>
              <span className="font-bold">{formatMoney(subtotal)}</span>
            </div>
            <p className="text-xs leading-5 text-moss">
              Delivery {formatMoney(site.delivery.feeCents)} — free over{' '}
              {formatMoney(site.delivery.freeOverCents)}. Pickup has no minimum.
            </p>
            {subtotal < site.delivery.minOrderCents ? (
              <p className="text-xs font-semibold text-warning">
                {MESSAGES.minOrder(
                  formatMoney(site.delivery.minOrderCents - subtotal),
                )}
              </p>
            ) : null}
          </div>

          <div className="grid gap-3">
            <Button onClick={goCheckout} size="lg" disabled={unavailable.length > 0}>
              Checkout · {formatMoney(subtotal)}
            </Button>
            <button
              type="button"
              onClick={() => {
                close();
                navigate('/menu');
              }}
              className="text-[10px] font-bold uppercase tracking-[.16em] text-moss underline underline-offset-4 hover:text-ink"
            >
              Add something else
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
