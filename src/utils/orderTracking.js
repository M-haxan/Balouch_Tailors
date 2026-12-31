// Stage of an order on the public tracking page:
// 1 booked, 2 with the karigar, 3 stitching and QC, 4 pressing, 5 ready, 6 everything handed over
const SUIT_STAGE = {
  'Pending': 1,
  'Assigned': 2,
  'Submitted for Inspection': 3,
  'Rework Required': 3,
  'Stitched': 4
};

export const DELIVERED_STAGE = 6;

export const getTrackingStage = (order) => {
  if (order.orderStatus === 'Delivered') return DELIVERED_STAGE;

  const suits = order.suits || [];
  const waiting = suits.filter((suit) => !suit.deliveredAt);
  const hasRework = waiting.some((suit) => suit.stitchingStatus === 'Rework Required');
  if (order.orderStatus === 'Completed' && !hasRework) return 5;

  // Only alterations left: there is no suit to look at, so the order status decides
  if (waiting.length === 0) return order.orderStatus === 'In Progress' ? 4 : 1;

  // The order is only as far as its slowest suit, but once any suit has started it is past booking
  const slowest = Math.min(...waiting.map((suit) => SUIT_STAGE[suit.stitchingStatus] || 1));
  const hasStarted = suits.some((suit) => suit.deliveredAt || suit.stitchingStatus !== 'Pending');
  return hasStarted ? Math.max(2, slowest) : slowest;
};
