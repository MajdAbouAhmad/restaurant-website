import type { Order } from '@/data/schema';
import { formatDateTime } from '@/lib/hours';
import { formatMoney } from '@/lib/money';
import { useLocations } from '@/store/selectors';

export function OrderReceipt({ order }: { order: Order }) {
  const locations = useLocations();
  const location = locations.find((entry) => entry.id === order.locationId);

  return (
    <div className="space-y-5">
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">
            {order.fulfillment === 'delivery' ? 'Delivering to' : 'Pickup at'}
          </dt>
          <dd className="mt-1 leading-6">
            {order.fulfillment === 'delivery' && order.address ? (
              <>
                {order.address.line1}
                {order.address.line2 ? (
                  <>
                    <br />
                    {order.address.line2}
                  </>
                ) : null}
                <br />
                {order.address.city}, {order.address.state} {order.address.zip}
              </>
            ) : (
              <>
                {location?.name ?? 'One More Bite'}
                <br />
                {location ? (
                  <>
                    {location.address.line1}
                    <br />
                    {location.address.city}, {location.address.state}{' '}
                    {location.address.zip}
                  </>
                ) : null}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">When</dt>
          <dd className="mt-1 leading-6">
            {order.slot.type === 'scheduled' && order.slot.at
              ? formatDateTime(order.slot.at)
              : 'As soon as possible'}
            <br />
            Placed {formatDateTime(order.placedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">Contact</dt>
          <dd className="mt-1 leading-6">
            {order.customer.name}
            <br />
            {order.customer.phone}
            <br />
            {order.customer.email}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">Payment</dt>
          <dd className="mt-1 leading-6">
            {order.paymentMethod === 'demo-card' ? 'Demo card' : 'Pay at the door'}
            <br />
            No real charge
          </dd>
        </div>
      </dl>

      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        {order.lines.map((line) => (
          <li key={line.itemId} className="flex justify-between gap-4 py-3 text-sm">
            <span>
              <span className="font-semibold">
                {line.qty} × {line.name}
              </span>
              <span className="mt-0.5 block text-xs text-moss">
                {formatMoney(line.unitPriceCents)} each
              </span>
            </span>
            <span className="shrink-0 font-semibold">
              {formatMoney(line.unitPriceCents * line.qty)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-moss">Subtotal</dt>
          <dd>{formatMoney(order.totals.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-moss">
            {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
          </dt>
          <dd>
            {order.totals.deliveryFeeCents === 0
              ? 'Free'
              : formatMoney(order.totals.deliveryFeeCents)}
          </dd>
        </div>
        {order.totals.taxCents > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-moss">Tax</dt>
            <dd>{formatMoney(order.totals.taxCents)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-moss">Tip</dt>
          <dd>{formatMoney(order.totals.tipCents)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-ink/10 pt-3 text-lg font-bold">
          <dt>Total</dt>
          <dd>{formatMoney(order.totals.totalCents)}</dd>
        </div>
      </dl>

      {order.note ? (
        <div className="rounded-2xl bg-ink/5 p-4 text-sm leading-6">
          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-moss">Note</p>
          <p className="mt-1">{order.note}</p>
        </div>
      ) : null}
    </div>
  );
}
