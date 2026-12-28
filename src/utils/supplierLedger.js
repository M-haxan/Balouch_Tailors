// How much of a purchase was paid on the spot (not later through a settlement payment).
// Old entries have no paidAtPurchase. Settling a credit purchase re-saves it, so a "Paid"
// purchase that was never updated after creation must have been paid at purchase time.
export const paidAtPurchaseOf = (entry) => {
  if (entry.type !== 'purchase') return 0;
  if (entry.paidAtPurchase != null) return Number(entry.paidAtPurchase) || 0;
  const neverUpdated = new Date(entry.updatedAt).getTime() === new Date(entry.createdAt).getTime();
  return entry.paymentStatus === 'Paid' && neverUpdated ? Number(entry.amount) || 0 : 0;
};

// Money actually given to the supplier by this entry
export const paidByEntry = (entry) =>
  entry.type === 'payment' ? Number(entry.amount) || 0 : paidAtPurchaseOf(entry);

// Adds runningBalance (payable after each entry). Returns newest entry first.
export const withRunningBalance = (entries) => {
  const time = (value) => new Date(value).getTime();
  const oldestFirst = [...entries].sort((a, b) =>
    time(a.date || a.createdAt) - time(b.date || b.createdAt) || time(a.createdAt) - time(b.createdAt));

  let running = 0;
  const result = [];
  for (const entry of oldestFirst) {
    const billed = entry.type === 'purchase' ? Number(entry.amount) || 0 : 0;
    running += billed - paidByEntry(entry);
    result.push({ ...entry, runningBalance: running });
  }
  return result.reverse();
};
