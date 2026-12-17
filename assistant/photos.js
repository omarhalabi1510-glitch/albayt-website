// Photos the assistant can show, nicest and newest first: with three or four albums only the first two of each are shown.
// Each photo is site/img/<file>-480.webp and -960.webp. Room photos come from that room's own card on the site, except
// the ones in ADDED_ROOM_PHOTOS. `focus` is the part of a tall photo its thumbnail keeps (CSS object-position).
const photo = (file, he, en, ar, focus) => ({file, he, en, ar, ...(focus && {focus})});

// Not on the site's room cards: placed by comparing floor, furniture and windows. Waiting for Omar's yes.
// suite4-window-corner (a seating corner by the windows) is left out until Omar confirms it is the suite for 4.
export const ADDED_ROOM_PHOTOS = [];

export const ALBUMS = {
  wood_unit: {
    he: 'יחידת העץ בשני מפלסים', en: 'Two-level wood unit', ar: 'وحدة الخشب بطابقين',
    photos: [
      photo('guest-room', 'חדר העץ עם מיטה זוגית, ספה אדומה ותקרת עץ', 'The wood room with a double bed, a red sofa and a timber ceiling', 'غرفة الخشب مع سرير مزدوج وكنبة حمرا وسقف خشب', '50% 80%'),
      photo('live-wood-bedroom', 'חדר שינה עם קירות עץ', 'Bedroom with wood walls', 'غرفة نوم بحيطان خشب'),
      photo('live-wood-room-interior', 'חדר העץ עם פינת ישיבה ותנור חימום', 'The wood room with a seating corner and a heater', 'غرفة الخشب مع قعدة وصوبة'),
    ],
  },
  suite_for_4: {
    he: 'סוויטה לעד 4', en: 'Suite for up to 4', ar: 'سويت لحد 4',
    photos: [
      photo('live-room-204-beds', 'מיטה זוגית ומיטת יחיד, קירות אבן ורצפת אריחים', 'Double bed and single bed, stone walls and tiled floor', 'سرير مزدوج وسرير مفرد، حيطان حجر'),
      photo('live-stone-room-interior', 'חדר האבן עם המיטות ופינת הישיבה', 'The stone room with its beds and seating', 'غرفة الحجر مع التخوت والقعدة'),
      photo('live-room-204-nook', 'פינת האוכל בחדר', 'The dining corner in the room', 'زاوية الأكل بالغرفة'),
    ],
  },
  suite_for_5: {
    he: 'סוויטה לעד 5', en: 'Suite for up to 5', ar: 'سويت لحد 5',
    photos: [
      photo('live-room-202-beds-sofa', 'שתי מיטות יחיד וספה, ומטבחון ברקע', 'Two single beds and a sofa, kitchenette behind', 'سريرين مفردين وكنبة، والمطبخ الصغير ورا'),
      photo('live-room-202-sitting', 'פינת ישיבה עם ספה ושולחן קפה', 'Sitting area with a sofa and coffee table', 'قعدة مع كنبة وطاولة قهوة', '50% 70%'),
      photo('live-room-202-beds', 'מיטה זוגית ושתי מיטות יחיד, ספה וחלונות', 'Double bed and two single beds, sofa and windows', 'سرير مزدوج وسريرين مفردين وكنبة وشبابيك'),
      photo('live-room-202-window', 'חלון גבוה עם וילונות ונוף לגינה', 'Tall window with curtains and a garden view', 'شباك عالي بيطل عالجنينة'),
    ],
  },
  family_suite: {
    he: 'סוויטת משפחה', en: 'Family Suite', ar: 'سويت العائلة',
    photos: [
      photo('live-room-203-sitting', 'פינת ישיבה עם ספה ושטיח כתום', 'Sitting area with a sofa and an orange rug', 'قعدة مع كنبة وسجادة برتقالية'),
      photo('live-room-203-beds', 'מיטה זוגית ומיטת יחיד, קירות אבן', 'Double bed and single bed, stone walls', 'سرير مزدوج وسرير مفرد، حيطان حجر'),
    ],
  },
  lobby: {
    he: 'הלובי המשותף', en: 'The shared lobby', ar: 'اللوبي المشترك',
    photos: [
      photo('live-shared-lobby', 'הלובי המשותף', 'The shared lobby', 'اللوبي المشترك'),
      photo('lobby-armchairs', 'פינת כורסאות ליד קיר האבן', 'Armchairs by the stone wall', 'كنبايات حد حيط الحجر'),
      photo('wood-stove', 'תנור העצים בלובי', 'The wood stove in the lobby', 'صوبة الحطب باللوبي'),
      photo('lobby-evening', 'פינת הספות בלובי בערב', 'The sofas in the lobby in the evening', 'قعدة الكنبايات باللوبي بالليل'),
    ],
  },
  breakfast: {
    he: 'ארוחת בוקר', en: 'Breakfast', ar: 'الفطور',
    photos: [
      photo('live-breakfast-table', 'שולחן ארוחת בוקר בגינה', 'A breakfast table in the garden', 'طاولة فطور بالجنينة'),
      photo('breakfast-by-lake', 'ארוחת בוקר מול האגם', 'Breakfast facing the lake', 'فطور قبال البحيرة', '50% 60%'),
      photo('breakfast-shakshuka', 'שקשוקה, לחם וסלטים', 'Shakshuka, bread and salads', 'شكشوكة وخبز وسلطات'),
      photo('tea-by-lake', 'תה מול האגם', 'Tea by the lake', 'شاي قبال البحيرة'),
    ],
  },
  lake: {
    he: 'האגם', en: 'The lake', ar: 'البحيرة',
    photos: [
      photo('lake-deck', 'המרפסת מעל ברכת רם', 'The deck above Lake Ram', 'التراس فوق بركة رام', '50% 70%'),
      photo('lake-sunset-autumn', 'שקיעה על האגם בסתיו', 'An autumn sunset over the lake', 'غروب بالخريف عالبحيرة'),
      photo('summer-lake', 'האגם בקיץ', 'The lake in summer', 'البحيرة بالصيف'),
      photo('lake-hibiscus', 'פרח היביסקוס על המרפסת, והאגם מאחור', 'A hibiscus flower on the terrace, the lake behind', 'وردة كركديه عالتراس والبحيرة وراها'),
    ],
  },
  house_and_garden: {
    he: 'הבית והגינה', en: 'The house and garden', ar: 'البيت والجنينة',
    photos: [
      photo('wood-house-walkway', 'השביל לאורך בית העץ', 'The walkway along the wooden house', 'الممر حد بيت الخشب'),
      photo('facade-shutters', 'חזית האבן עם התריסים האדומים', 'The stone facade with red shutters', 'واجهة الحجر مع الشبابيك الحمر'),
      photo('garden-pergola', 'שביל הגינה אל האגם', 'The garden path towards the lake', 'ممر الجنينة لعند البحيرة', '50% 60%'),
      photo('live-garden-path', 'שביל מוצל בגינה', 'A shaded garden path', 'ممر مفيّ بالجنينة'),
    ],
  },
  spring_and_cherries: {
    he: 'פריחה ודובדבנים', en: 'Blossom and cherries', ar: 'الزهر والكرز',
    photos: [
      photo('blossom-steps', 'עצים בפריחה ליד הבית', 'Trees in blossom by the house', 'شجر مزهر حد البيت', '50% 12%'),
      photo('cherries', 'דובדבנים בעונה', 'Cherries in season', 'كرز بموسمه'),
      photo('blossom-sunset', 'שקיעה על האגם בעונת הפריחה', 'Sunset over the lake in blossom season', 'الغروب عالبحيرة بموسم الزهر'),
      photo('blossom-orchard', 'המטע בפריחה', 'The orchard in blossom', 'البستان مزهر'),
    ],
  },
  winter: {
    he: 'חורף ושלג', en: 'Winter and snow', ar: 'الشتا والثلج',
    photos: [
      photo('snow-terrace', 'המרפסת בשלג, מול האגם', 'The terrace under snow, by the lake', 'التراس بالثلج قبال البحيرة'),
      photo('snow-cabin', 'גג בית העץ מכוסה שלג', 'The wooden house roof under snow', 'سقف بيت الخشب مغطى ثلج'),
      photo('firewood', 'עצים להסקה לחורף', 'Firewood for the winter', 'حطب للشتا'),
      photo('snow-steps', 'מדרגות אבן בשלג', 'Stone steps under snow', 'درج حجر بالثلج'),
    ],
  },
};

const MAX_ALBUMS = 4;

// One or two albums are shown whole; more than that, two photos from each, so the chat stays short.
export function pickPhotos({language, albums}) {
  const lang = ['he', 'en', 'ar'].includes(language) ? language : 'he';
  const names = [...new Set(Array.isArray(albums) ? albums : [])].filter(name => Object.hasOwn(ALBUMS, name)).slice(0, MAX_ALBUMS);
  return names.map(name => ({
    title: ALBUMS[name][lang],
    photos: ALBUMS[name].photos.slice(0, names.length > 2 ? 2 : 4).map(item => ({file: item.file, alt: item[lang], ...(item.focus && {focus: item.focus})})),
  }));
}
