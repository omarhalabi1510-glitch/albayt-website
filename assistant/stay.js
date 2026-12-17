// Deterministic stay check. The model never counts nights or reads the calendar itself.
import {addDays} from '../js/availability.js';

export const UNITS = [
  {id: '329199201', capacity: 5, he: 'יחידה זוגית בשני מפלסים', en: 'Two-level Double Unit', ar: 'وحدة مزدوجة بطابقين'},
  {id: '329199204', capacity: 4, he: 'סוויטה לעד 4 אורחים', en: 'Suite for up to 4', ar: 'سويت حتى 4 ضيوف'},
  {id: '329199202', capacity: 5, he: 'סוויטה לעד 5 אורחים', en: 'Suite for up to 5', ar: 'سويت حتى 5 ضيوف'},
  {id: '329199203', capacity: 5, he: 'סוויטת משפחה', en: 'Family Suite', ar: 'سويت العائلة'},
];
const MAX_NIGHTS = 21;

export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function weekday(iso, locale = 'en-GB') {
  return new Intl.DateTimeFormat(locale, {weekday: 'long', timeZone: 'UTC'}).format(new Date(`${iso}T00:00:00Z`));
}

export function nightsBetween(checkIn, checkOut) {
  const nights = [];
  for (let day = checkIn; day < checkOut && nights.length <= MAX_NIGHTS; day = addDays(day, 1)) nights.push(day);
  return nights;
}

function unitStates(nights, guests, data) {
  return UNITS.map(unit => {
    const booked = new Set(data.units.find(item => item.id === unit.id)?.bookedNights);
    const taken = nights.filter(night => booked.has(night));
    return {
      unit_id: unit.id, name_he: unit.he, name_en: unit.en, capacity: unit.capacity,
      status: taken.length === 0 ? 'looks_free' : taken.length === nights.length ? 'booked' : 'booked_some_nights',
      ...(taken.length && taken.length < nights.length ? {booked_nights: taken} : {}),
      ...(guests ? {fits_all_guests: unit.capacity >= guests} : {}),
    };
  });
}

// Is the whole group covered by the units that look free (one unit, or several together)?
function groupFits(units, guests) {
  const free = units.filter(unit => unit.status === 'looks_free');
  if (!free.length) return false;
  return !guests || free.reduce((sum, unit) => sum + unit.capacity, 0) >= guests;
}

export function checkStay({check_in: checkIn, check_out: checkOut, guests = null}, data) {
  const fail = (error, detail) => ({ok: false, error, detail});
  if (!isDate(checkIn) || !isDate(checkOut)) return fail('invalid_date', 'Dates must be real dates in YYYY-MM-DD.');
  if (checkIn < data.today) return fail('past', `Today is ${data.today}. Ask the guest which dates they mean.`);
  if (checkOut <= checkIn) return fail('order', 'Check-out must be after check-in.');
  const nights = nightsBetween(checkIn, checkOut);
  if (nights.length > MAX_NIGHTS) return fail('too_long', `Stays over ${MAX_NIGHTS} nights go to Omar on WhatsApp.`);
  if (nights.at(-1) > data.until) return fail('beyond', `The calendar ends on ${data.until}. Later dates go to Omar on WhatsApp.`);
  const size = Number.isInteger(guests) && guests > 0 ? guests : null;
  const units = unitStates(nights, size, data);
  const result = {
    ok: true,
    check_in: checkIn, check_in_weekday: weekday(checkIn),
    check_out: checkOut, check_out_weekday: weekday(checkOut),
    nights: nights.length, guests: size, units,
    group_can_fit: groupFits(units, size),
    calendar_checked_at: data.checkedAt,
  };
  if (!result.group_can_fit) result.nearby_options = nearby(checkIn, nights.length, size, data);
  return result;
}

// Same length of stay, closest start dates first, at most three.
function nearby(checkIn, length, guests, data) {
  const options = [];
  for (let step = 1; step <= 14 && options.length < 3; step += 1) {
    for (const start of [addDays(checkIn, -step), addDays(checkIn, step)]) {
      const end = addDays(start, length);
      if (start < data.today || addDays(end, -1) > data.until || options.length >= 3) continue;
      const units = unitStates(nightsBetween(start, end), guests, data);
      if (!groupFits(units, guests)) continue;
      options.push({
        check_in: start, check_in_weekday: weekday(start), check_out: end, check_out_weekday: weekday(end),
        units: units.filter(unit => unit.status === 'looks_free').map(unit => unit.name_en),
      });
    }
  }
  return options;
}
