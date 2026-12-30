// Urdu labels of the measurements, as printed on the job parchi
const MEASUREMENT_URDU_MAP = {
  length: 'لمبائی',
  lambai: 'لمبائی',
  kameezLength: 'قمیض لمبائی',
  kameez_length: 'قمیض لمبائی',
  sleeves: 'بازو',
  bazu: 'بازو',
  collar: 'گلہ / بین',
  neck: 'گلہ',
  gala: 'گلہ',
  chest: 'چھاتی',
  chati: 'چھاتی',
  ghera: 'گھیرا',
  daman: 'دامن / گھیرا',
  shoulder: 'تیرا',
  tera: 'تیرا',
  teera: 'تیرا',
  shalwar: 'شلوار',
  shalwarLength: 'شلوار لمبائی',
  trouser: 'شلوار',
  paincha: 'پانچہ',
  paicha: 'پانچہ',
  bottom: 'پانچہ',
  waist: 'کمر',
  kamar: 'کمر',
  hip: 'کولہے',
  thigh: 'تھائی / ران',
  frontPatti: 'سامنے پٹی',
  cuff: 'کف',
  armhole: 'موڈھا',
  modha: 'موڈھا'
};

// Rows of the measurement table on the job parchi
export const formatMeasurementsForParchi = (measurements) => {
  if (!measurements || measurements.length === 0) return [];
  
  const merged = {};
  measurements.forEach(m => {
    const dataObj = m.data instanceof Map ? Object.fromEntries(m.data) : (m.data || {});
    Object.entries(dataObj).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        merged[k] = v;
      }
    });
  });

  const standardKeys = [
    { keys: ['length', 'lambai', 'kameezLength', 'kameez_length', 'لمبائی'], label: 'لمبائی' },
    { keys: ['sleeves', 'bazu', 'بازو'], label: 'بازو' },
    { keys: ['collar', 'neck', 'gala', 'گلہ', 'بین', 'گلہ / بین'], label: 'گلہ' },
    { keys: ['chest', 'chati', 'چھاتی'], label: 'چھاتی' },
    { keys: ['ghera', 'daman', 'گھیرا', 'دامن'], label: 'گھیرا' },
    { keys: ['shoulder', 'tera', 'teera', 'تیرا'], label: 'تیرا' },
    { keys: ['shalwar', 'shalwarLength', 'trouser', 'شلوار', 'شلوار لمبائی'], label: 'شلوار' },
    { keys: ['paincha', 'paicha', 'bottom', 'پانچہ'], label: 'پانچہ' },
  ];

  const rows = [];
  const handledKeys = new Set();

  standardKeys.forEach(std => {
    for (const k of std.keys) {
      if (merged[k] !== undefined) {
        rows.push({ label: std.label, val: merged[k] });
        handledKeys.add(k);
        break;
      }
    }
  });

  Object.entries(merged).forEach(([k, v]) => {
    if (!handledKeys.has(k)) {
      const urduLabel = MEASUREMENT_URDU_MAP[k] || k;
      rows.push({ label: urduLabel, val: v });
    }
  });

  return rows;
};

// Style choices of a suit (collar, pockets, tags...) as one list without repeats
export const getStyleTags = (prefs = {}, suit = {}) => {
  const choices = [
    prefs.collar,
    prefs.sleeves,
    prefs.daman,
    prefs.frontPocket,
    prefs.sidePockets,
    prefs.shalwarPocket,
    prefs.patti,
    prefs.stitchingStyle,
    prefs.otherPreferences,
    ...(Array.isArray(prefs.tags) ? prefs.tags : []),
    ...(Array.isArray(suit.staticTags) ? suit.staticTags : [])
  ];
  return [...new Set(choices.filter(Boolean))];
};
