// Dates are plain "YYYY-MM-DD" text, so no time zone can move them to another day
export const showDate = (key, options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });

export const shiftMonth = (month, by) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};

export const monthRange = (month) => {
  const [y, m] = month.split('-').map(Number);
  return { from: `${month}-01`, to: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) };
};

export const thisMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

// How much stitching work the suits are: a Sherwani can count as several normal suits
export const unitsOf = (suits, services) =>
  suits
    .filter((s) => !s.deliveredAt && s.stitchingStatus !== 'Stitched')
    .reduce((sum, s) => sum + (services.find((x) => x.itemType !== 'customization' && x.serviceName === s.serviceType)?.capacityUnits ?? 1), 0);
