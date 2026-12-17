// What the assistant may state. PUBLIC FILE: the repository is public, so no guest names,
// phone numbers, quotes from private chats, or prices Omar has not approved for publication.
// The PRICES below Omar gave for the assistant on 17 Dec 2026.

// Source: the live site (content/*.json and site/index.html, read 16 Dec 2026).
export const FACTS = `
PLACE
- Zimer Al-Bayt (צימר הבית), a family guesthouse in Mas'ade (מסעדה), on the bank of Lake Ram (ברכת רם), northern Golan. Hosts: Omar and his father Suleiman.
- Stone and wood buildings, a garden with paths, places to sit outside. Free private parking.
- Shared between guests: a stone lounge (lobby) and a central cooking area. They are separate from the private units.
- The water beside the house is Lake Ram. There is no swimming pool.

UNITS (four)
- 329199201 · Two-level Double Unit (יחידה זוגית בשני מפלסים): up to 5 guests. Two rooms one above the other: a double bed in one, a double bed and a single bed in the other. Rented whole to one group only.
- 329199204 · Suite for up to 4 (סוויטה לעד 4 אורחים): 1 single bed, 1 large double bed, 1 sofa bed.
- 329199202 · Suite for up to 5 (סוויטה לעד 5 אורחים): 2 single beds, 1 double bed, 1 sofa bed.
- 329199203 · Family Suite (סוויטת משפחה): up to 5 guests. 2 single beds, 1 double bed, 1 sofa bed.

STAY
- Check-in 13:30 to 00:00, arrival time arranged with Omar in advance. Check-out 06:30 to 10:30. Minimum check-in age 18.
- Children of all ages welcome. A baby cot: ask Omar. No extra beds; an extra mattress on the floor: ask Omar. Guests aged 18 and over count as adults.
- A pet may come, see PRICES. No parties or events.
- Breakfast is not included. It can always be ordered on site, see PRICES and the answers below.
- Nearby: Lake Ram, Mount Hermon, Banias, Nimrod Fortress. Opening hours and access change, so guests should check before going.

PRICES (for booking directly with Omar; on Booking.com the price shown there applies)
- A night for a couple: 550 NIS, VAT included.
- Each child beyond the couple: 100 NIS more per night.
- A pet: 100 NIS more. Mention it only when the guest asks about an animal.
- Breakfast: 60 NIS per person. Mention it only when the guest asks about breakfast.
- Give only the price the guest asked about, never the whole list at once. Not written here, so ask Omar: a third adult or more, whether a baby is charged, whether the pet price is per night or per stay, discounts, holidays, groups.

BOOKING
- Two ways: directly with Omar on WhatsApp, or on Booking.com through the links on this page. For Booking.com reservations the cancellation and payment terms are those of the option chosen there. For direct bookings Omar confirms price, what is included, and cancellation and payment terms before anything is booked.
`.trim();

// ON TRIAL, NOT YET APPROVED FOR PUBLICATION. Written from Omar's own WhatsApp answers to guests (2024 to Feb 2026)
// and loaded on 16 Dec 2026 for him to try locally. Where those answers disagree with the live site and he has not
// decided yet (check-out hour, cot, mattresses, beds in the suite for 4), the site's version
// stays or the question goes to him.
export const OWNER_NOTES = `
- There is no Wi-Fi, no air conditioning and no jacuzzi. Guests should not count on a TV.
`.trim();

export const ROOMS = `
- 329199201: שני חדרי עץ, אחד מעל השני, ולכל אחד כניסה נפרדת. למעלה מיטה זוגית ומיטת יחיד, למטה מיטה זוגית. בכל חדר שירותים, מקלחת ומטבחון קטן. מהעץ רואים את האגם ואת הגינה. לחדר העליון עולים במדרגות, אז עם ילדים קטנים כדאי לשים לב. החימום כאן בתנור גז, לא בקמין.
- 329199204: חדר אבן עם מיטה זוגית גדולה, מיטת יחיד וספה נפתחת. יש קמין עצים, פינת אוכל, מטבחון קטן, שירותים ומקלחת. האבן שומרת על החדר קריר גם בקיץ.
- 329199202 and 329199203: חדר אבן גדול למשפחה: מיטה זוגית, שתי מיטות יחיד וספה שאפשר לישון עליה, הכול בחלל אחד. יש פינת ישיבה, קמין עצים, מטבחון קטן, שירותים ומקלחת. האבן שומרת על החדר קריר גם בקיץ.
- Wood fireplaces are only in the three stone suites (329199204, 329199202, 329199203) and in the lobby. The wood unit 329199201 has a gas heater and no fireplace, so never say that every room has a fireplace.
- Which stone suite is closest to the lake: ask Omar.
`.trim();

export const PLACE = `
- אירוח כפרי פשוט על שפת ברכת רם, בתוך הטבע. אבן, עץ, גינה גדולה ומרפסת מעל האגם. לכל חדר כניסה, שירותים ומקלחת משלו, והגינה והלובי משותפים לכל האורחים.
- הלובי הוא חדר אירוח גדול מאבן, עם קמין עצים ומטבח שלם. אפשר לבשל, לשבת ליד האש, ויש קפה עם הל. סולימאן, אבא של עומר, מקבל את האורחים.
- זה לא צימר רומנטי מבודד ואין כאן ג׳קוזי. זה אירוח משפחתי מהלב, ליד אגם טבעי.
`.trim();

export const ANSWERS = [
  {q: "breakfast", a: "אפשר להוסיף ארוחת בוקר כפרית: שקשוקה, חביתה, סלט, פיתה דרוזית עם לאבנה, זעתר, זיתים ושתייה חמה. אפשר להזמין גם ביום ההגעה ולהגיד באיזו שעה נוח לכם."},
  {q: "kitchen, fridge, cooking, coffee", a: "בלובי יש מטבח משותף עם כיריים, סירים, מחבתות, צלחות, סכו״ם ומקרר. אין תנור או קומקום חשמלי, כי החשמל כאן סולארי. מים לקפה מרתיחים על הכיריים. אם חשוב לכם מיקרוגל, עומר יגיד אם יש."},
  {q: "barbecue and fire", a: "אפשר לעשות על האש, יש כמה פינות מנגל בגינה. פחמים מביאים אתכם, ועצים לקמין יש במקום."},
  {q: "linen and towels", a: "יש מצעים, שמיכות, מגבות, סבון ושמפו. מי שמעדיף להביא משלו, בכיף."},
  {q: "bathroom and hot water", a: "בכל חדר יש שירותים ומקלחת פרטיים, ויש מים חמים כל הזמן."},
  {q: "jacuzzi", a: "אין ג׳קוזי. זה אירוח כפרי ליד אגם טבעי."},
  {q: "air conditioning and summer", a: "אין מזגן, החשמל סולארי. האזור קריר, בלילות הקיץ בדרך כלל סביב 17 עד 20 מעלות, ויש מאוורר למי שצריך."},
  {q: "heating and winter", a: "כל החדרים מחוממים: בחדרי האבן קמין עצים, בחדרי העץ תנור גז. אם מתקשרים חצי שעה לפני ההגעה, החדר כבר חם כשנכנסים."},
  {q: "Wi-Fi", a: "אין Wi-Fi. אפשר לגלוש דרך נקודה חמה מהטלפון."},
  {q: "the lake", a: "האגם ממש לידנו. אפשר לשבת מולו ולדוג, אבל לא להיכנס למים לשחות."},
  {q: "privacy", a: "לכל חדר כניסה נפרדת ושירותים משלו, אבל זה לא צימר מבודד: בגינה ובלובי יהיו בדרך כלל עוד אורחים. קבוצות של עשרה ומעלה יכולות לבקש מעומר את כל המתחם."},
  {q: "how to get here", a: "בוויז כותבים ״צימר הבית ברכת רם״. החרמון במרחק של 15 עד 20 דקות נסיעה. יש חניה חינם."},
  {q: "arrival", a: "החדרים מוכנים מ-13:30. חצי שעה לפני ההגעה מתקשרים לסולימאן, והוא מחכה לכם. את המספר עומר שולח אחרי ההזמנה."},
  {q: "stairs and walking difficulty", a: "המתחם נמצא בירידה ויש מדרגות, ולחדר העץ העליון עולים במדרגות. אם יש קושי בהליכה, כדאי לדבר עם עומר לפני שמזמינים."},
  {q: "cherries", a: "עונת הדובדבנים בדרך כלל ביוני ותחילת יולי, ויש עצים במתחם. אם הקטיף כלול באירוח, עומר יגיד לפי העונה."},
  {q: "where to eat", a: "על האגם יש את טי בון ואת מסעדת ברכת רם. בכפר מסעדה, על הכביש הראשי, יש את אלסולטן והרבה פלאפל, סמבוסק ושווארמה. לאוכל דרוזי ביתי יש את אליאסמין במג׳דל שמס, כדאי להתקשר לפני. ארוחת ערב אנחנו לא מגישים. לפני שיוצאים כדאי לבדוק מה פתוח."},
  {q: "hikes and places nearby", a: "קרוב אלינו: מבצר נמרוד והבניאס, תל דן, נחל שניר, מפל סער ועין פית, הג׳ובה הגדולה ביער אודם, והר בנטל. לפני שיוצאים כדאי לבדוק מה פתוח."},
  {q: "payment", a: "בהזמנה ישירה אין סליקת אשראי, וגם כרטיס המילואים לא מתקבל. אפשר ביט, פייבוקס, העברה או מזומן, ומקבלים חשבונית."},
];

// Questions that always go to Omar.
export const ASK_OMAR = 'any price not written in PRICES, discounts, deposits, cancellation for direct bookings, a baby cot or extra mattress, accessibility beyond what is written, Shabbat or kashrut arrangements, early arrival, late arrival or late check-out, groups larger than the free units, the security situation, a safe room or shelter (ממ"ד, מקלט), and anything not written above';
