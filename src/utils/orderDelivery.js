// Suit-by-suit delivery. The amounts must match BT_backend/utils/orderDelivery.js.
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const CLOSED = ['Delivered', 'Cancelled'];

export const orderItems = (order) => [
  ...(order.suits || []).map((s) => ({ ...s, itemType: 'suit', label: s.serviceType || 'Suit' })),
  ...(order.alterations || []).map((a) => ({ ...a, itemType: 'alteration', label: a.description || 'Alteration' }))
];

export const pendingItems = (order) => orderItems(order).filter((i) => !i.deliveredAt);

export const deliveredValue = (order) =>
  round2((order.deliveries || []).reduce((sum, d) => sum + (Number(d.amount) || 0), 0));

export const isPartlyDelivered = (order) =>
  Boolean(order.deliveries?.length) && !CLOSED.includes(order.orderStatus);

// Finished suits are ticked first. When stitching is not tracked on this order, everything is ticked.
export const defaultSelection = (order) => {
  const pending = pendingItems(order);
  const ready = pending.filter((i) => i.itemType === 'alteration' || i.stitchingStatus === 'Stitched');
  const anyStitched = pending.some((i) => i.stitchingStatus === 'Stitched');
  return (anyStitched ? ready : pending).map((i) => i._id);
};

export const summarizeDelivery = (order, selectedIds) => {
  const net = Number(order.netAmount ?? order.totalAmount ?? 0);
  const paid = Number(order.paidAmount ?? order.advancePaid ?? 0);
  const before = deliveredValue(order);
  const pending = pendingItems(order);
  const selected = pending.filter((i) => selectedIds.includes(i._id));
  const remainingValue = round2(net - before);
  const isFinal = selected.length === pending.length;
  const hasDiscount = Number(order.discountAmount) > 0 && Number(order.subtotal) > 0;
  const share = (price) => (hasDiscount ? Math.round((price * net) / order.subtotal) : round2(price));

  const total = round2(selected.reduce((sum, i) => sum + share(Number(i.price) || 0), 0));
  const amount = isFinal ? remainingValue : Math.min(total, remainingValue);
  const due = Math.max(0, round2(before + amount - paid));
  return {
    amount,
    due, // payable once these items are handed over
    laterBalance: Math.max(0, round2(net - paid - due)), // still open on the order after that
    remainingCount: pending.length - selected.length,
    suitIds: selected.filter((i) => i.itemType === 'suit').map((i) => i._id),
    alterationIds: selected.filter((i) => i.itemType === 'alteration').map((i) => i._id)
  };
};
