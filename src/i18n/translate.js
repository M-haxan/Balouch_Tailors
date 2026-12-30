// Translates the English text of the app to Urdu.
//
// Screens are written in plain English. When Urdu is selected, src/i18n/jsx sends every
// piece of text on the screen through tr(), which looks it up in locales/ui.ur.json.
// - New text on a screen only needs a new line in ui.ur.json. Without one it stays English.
// - {0}, {1} stand for changing parts: "Order #{0}" matches "Order #25".
// - Names, notes and other saved data stay as typed, because they are not in the file.
import i18n from './i18n';

export const isUrdu = () => i18n.language === 'ur';

const LATIN = /[A-Za-z]{2}/;
const DATE_WORDS = {
  january: 'جنوری', february: 'فروری', march: 'مارچ', april: 'اپریل', may: 'مئی', june: 'جون',
  july: 'جولائی', august: 'اگست', september: 'ستمبر', october: 'اکتوبر', november: 'نومبر', december: 'دسمبر',
  jan: 'جنوری', feb: 'فروری', mar: 'مارچ', apr: 'اپریل', jun: 'جون', jul: 'جولائی', aug: 'اگست',
  sep: 'ستمبر', sept: 'ستمبر', oct: 'اکتوبر', nov: 'نومبر', dec: 'دسمبر',
  sunday: 'اتوار', monday: 'پیر', tuesday: 'منگل', wednesday: 'بدھ', thursday: 'جمعرات', friday: 'جمعہ', saturday: 'ہفتہ',
  sun: 'اتوار', mon: 'پیر', tue: 'منگل', wed: 'بدھ', thu: 'جمعرات', fri: 'جمعہ', sat: 'ہفتہ'
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Very short patterns ("{0} to {1}") could match normal sentences, so their parts must be numbers or dates
const isLoose = (key) => /^(From |Until |Due )?\{0\}( (to|of) \{1\}| free| due)?$/.test(key);

let dictionary = {};
let patterns = [];

const buildPatterns = () => Object.keys(dictionary)
  .filter((key) => key.includes('{0}'))
  .map((key) => {
    const literals = key.split(/\{\d+\}/);
    const order = (key.match(/\{\d+\}/g) || []).map((p) => p.slice(1, -1));
    const source = literals
      .map((part) => escapeRegex(part).replace(/^ | $/g, '\\s*').replace(/ /g, '\\s+'))
      .join('(.*?)');
    return {
      regex: new RegExp(`^${source}$`, 's'),
      hint: literals.map((p) => p.trim()).sort((a, b) => b.length - a.length)[0],
      weight: literals.join('').length,
      loose: isLoose(key),
      order,
      urdu: dictionary[key]
    };
  })
  .sort((a, b) => b.weight - a.weight);

const translateDate = (text) => {
  if (!/\d/.test(text)) return null;
  const words = text.match(/[A-Za-z]+/g) || [];
  if (!words.length || !words.every((w) => DATE_WORDS[w.toLowerCase()] || /^(am|pm)$/i.test(w))) return null;
  return text.replace(/[A-Za-z]+/g, (w) => DATE_WORDS[w.toLowerCase()] || w.toUpperCase());
};

const cache = new Map();

// The Urdu words are a large file: they are downloaded only for people who use Urdu
export const loadUrdu = async () => {
  if (patterns.length) return;
  dictionary = (await import('./locales/ui.ur.json')).default;
  patterns = buildPatterns();
  cache.clear();
};

// Returns null when there is no translation. `text` is trimmed and has single spaces.
const lookup = (text) => {
  if (Object.hasOwn(dictionary, text)) return dictionary[text];
  const date = translateDate(text);
  if (date) return date;

  for (const p of patterns) {
    if (!text.includes(p.hint)) continue;
    const match = p.regex.exec(text);
    if (!match) continue;
    const parts = match.slice(1);
    if (p.loose && parts.some((v) => LATIN.test(v) && !translateDate(v.trim()))) continue;
    return p.urdu.replace(/\{(\d+)\}/g, (_, n) => translatePart(parts[p.order.indexOf(n)] || ''));
  }

  // A list: "Half Bain • Collar", "Kurta, Waistcoat"
  for (const mark of [' • ', ', ']) {
    if (!text.includes(mark)) continue;
    const items = text.split(mark).map((item) => findUrdu(item));
    if (items.every((item) => item !== null)) return items.join(mark === ', ' ? '، ' : mark);
  }

  // Same words with other signs around them: "• Ready", "(Optional)", "Phone:"
  const [, before, core, after] = /^([^\p{L}\p{N}\uE000-\uF8FF]*)(.*?)([^\p{L}\p{N}\uE000-\uF8FF]*)$/su.exec(text);
  if ((before || after) && core) {
    const inner = lookup(core);
    if (inner !== null) return before + inner + after;
  }
  return null;
};

export const findUrdu = (text) => {
  if (!LATIN.test(text)) return null;
  if (cache.has(text)) return cache.get(text);
  const clean = text.replace(/\s+/g, ' ').trim();
  const urdu = lookup(clean);
  // A sentence that starts with an English name ("Ahmed کی فیملی") must still read right-to-left
  const mark = urdu && /^[^\p{L}]*[A-Za-z]/u.test(urdu) && /[\u0600-\u06FF]/.test(urdu) ? '\u200F' : '';
  const result = urdu === null ? null : text.match(/^\s*/)[0] + mark + urdu + text.match(/\s*$/)[0];
  if (cache.size > 5000) cache.clear();
  cache.set(text, result);
  return result;
};

const translateText = (text) => findUrdu(text) ?? text;

// The changing part of a sentence can itself be mixed: "Ahmed (Kurta, Waistcoat)"
const translatePart = (text) => findUrdu(text) ?? text.split(/( — | • |, |[()])/).map(translateText).join('');

// For text that is not JSX: toast messages, confirm() and alert()
export const tr = (text) => (typeof text === 'string' && isUrdu() ? translateText(text) : text);
