// The WhatsApp hand-off. Code writes the message, so dates and the opening line never vary.
import {UNITS, checkStay, isDate, nightsBetween, weekday} from './stay.js';

const PHONE = '972506497575';
// First words of every hand-off. Omar can tell a website guest at a glance, and a later bot can match on it.
export const OPENING = {
  he: 'שלום, הגעתי מהאתר של צימר הבית.',
  en: 'Hello, I am writing from the Al-Bayt website.',
  ar: 'مرحبا، عم بكتب من موقع صيمر البيت.',
};
const TEXT = {
  he: {locale: 'he-IL', dates: 'תאריכים', nights: n => (n === 1 ? 'לילה אחד' : n === 2 ? '2 לילות' : `${n} לילות`), guests: 'אורחים',
    adults: n => (n === 1 ? 'מבוגר אחד' : `${n} מבוגרים`), children: n => (n === 1 ? 'ילד/ה' : `${n} ילדים`), ages: 'גילים', baby: 'פחות משנה', unit: 'יחידה', note: 'הערה',
    free: 'ביומן באתר זה נראה פנוי.', ask: 'אשמח לאישור ולהצעת מחיר.', answer: 'אשמח לתשובה. תודה!'},
  en: {locale: 'en-GB', dates: 'Dates', nights: n => (n === 1 ? '1 night' : `${n} nights`), guests: 'Guests',
    adults: n => (n === 1 ? '1 adult' : `${n} adults`), children: n => (n === 1 ? '1 child' : `${n} children`), ages: 'ages', baby: 'under 1', unit: 'Unit', note: 'Note',
    free: 'It looks free in the website calendar.', ask: 'Please confirm and send me a price.', answer: 'I would be glad to hear back. Thank you!'},
  ar: {locale: 'ar-u-nu-latn', dates: 'التواريخ', nights: n => (n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتين' : n <= 10 ? `${n} ليالي` : `${n} ليلة`), guests: 'الضيوف',
    adults: n => `بالغين: ${n}`, children: n => `أطفال: ${n}`, ages: 'الأعمار', baby: 'أقل من سنة', unit: 'الوحدة', note: 'ملاحظة',
    free: 'بالتقويم على الموقع ظاهرة فاضية.', ask: 'بتمنى تأكيد وسعر.', answer: 'بستنى ردكم، شكرا!'},
};
const count = (value, max) => (Number.isInteger(value) && value > 0 && value <= max ? value : null);

export function buildWhatsapp(input, data) {
  const lang = TEXT[input.language] ? input.language : 'he';
  const text = TEXT[lang];
  const day = iso => `${weekday(iso, text.locale)} ${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
  const lines = [OPENING[lang]];
  const dated = isDate(input.check_in) && isDate(input.check_out) && input.check_in < input.check_out;
  if (dated) lines.push(`${text.dates}: ${day(input.check_in)} – ${day(input.check_out)} (${text.nights(nightsBetween(input.check_in, input.check_out).length)})`);
  const adults = count(input.adults, 40);
  const ages = (Array.isArray(input.children_ages) ? input.children_ages : []).filter(age => Number.isInteger(age) && age >= 0 && age < 18).slice(0, 20);
  const people = [adults && text.adults(adults), ages.length && `${text.children(ages.length)} (${text.ages}: ${ages.map(age => age || text.baby).join(', ')})`].filter(Boolean);
  if (people.length) lines.push(`${text.guests}: ${people.join(lang === 'ar' ? '، ' : ', ')}`);
  const unit = UNITS.find(item => item.id === input.unit_id);
  if (unit) lines.push(`${text.unit}: ${unit[lang]}`);
  // Say "looks free" only when the calendar itself says so, whatever the model wrote.
  if (dated && unit && data) {
    const stay = checkStay(input, data);
    if (stay.ok && stay.units.find(item => item.unit_id === unit.id)?.status === 'looks_free') lines.push(text.free);
  }
  const note = typeof input.note === 'string' ? input.note.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
  if (note) lines.push(`${text.note}: ${note}`);
  lines.push(dated ? text.ask : text.answer);
  const message = lines.join('\n');
  return {text: message, url: `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`};
}
