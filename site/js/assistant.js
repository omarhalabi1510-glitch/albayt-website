const en = document.documentElement.lang === 'en';
const T = en ? {
  chat: 'Chat', chatMore: ' with the website assistant', title: 'Ask about your stay', close: 'Close',
  about: 'Automatic assistant. Omar confirms every stay and price himself.',
  hello: 'Hello! Which dates are you thinking of, and how many of you are coming? I can check what looks free.',
  chips: ['Is there room this weekend?', 'Which unit suits a couple with two children?', 'How much is a night?'],
  label: 'Your message', placeholder: 'Write here', send: 'Send', busy: 'Checking', whatsapp: 'Talk to Omar on WhatsApp', filled: 'Send the details to Omar on WhatsApp',
  privacy: 'Messages are processed by an AI service. Please do not send personal or payment details.',
  failed: 'I could not answer just now. You can try again, or write to Omar on WhatsApp.',
  long: 'This chat has become long. Please continue with Omar on WhatsApp.',
  fallback: 'Hello, I am writing from the Al-Bayt website. I would like to ask about a stay.', you: 'You', bot: 'Assistant',
  photos: 'Photos', enlarge: 'Enlarge photo', previous: 'Previous photo', next: 'Next photo',
} : {
  chat: 'צ׳אט', chatMore: ' עם העוזר של האתר', title: 'שואלים על השהייה', close: 'סגירה',
  about: 'עוזר אוטומטי. כל הזמנה וכל מחיר מאושרים על ידי עומר.',
  hello: 'שלום! על אילו תאריכים חשבתם, וכמה תהיו? אפשר לבדוק כאן מה נראה פנוי.',
  chips: ['יש מקום בסוף השבוע הקרוב?', 'מה מתאים לזוג עם שני ילדים?', 'כמה עולה לילה?'],
  label: 'ההודעה שלכם', placeholder: 'כותבים כאן', send: 'שליחה', busy: 'בודק', whatsapp: 'לדבר עם עומר בוואטסאפ', filled: 'לשלוח לעומר את הפרטים בוואטסאפ',
  privacy: 'ההודעות מעובדות בשירות בינה מלאכותית. נא לא לשלוח פרטים אישיים או פרטי תשלום.',
  failed: 'לא הצלחתי לענות כרגע. אפשר לנסות שוב, או לכתוב לעומר בוואטסאפ.',
  long: 'השיחה כבר ארוכה. אפשר להמשיך עם עומר בוואטסאפ.',
  fallback: 'שלום, הגעתי מהאתר של צימר הבית. אשמח לשאול על שהייה.', you: 'אתם', bot: 'העוזר',
  photos: 'תמונות', enlarge: 'הגדלת התמונה', previous: 'התמונה הקודמת', next: 'התמונה הבאה',
};
const WA = 'https://wa.me/972506497575?text=';
const turns = [];
let busy = false;

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) key in node ? (node[key] = value) : node.setAttribute(key, value);
  node.append(...children);
  return node;
};

const log = el('div', {className: 'as-log', role: 'log', tabIndex: 0, 'aria-label': T.title});
const input = el('textarea', {id: 'as-input', rows: 1, maxLength: 600, placeholder: T.placeholder, dir: 'auto', enterKeyHint: 'send', autocomplete: 'off'});
const send = el('button', {type: 'submit', className: 'as-send', textContent: T.send});
const form = el('form', {className: 'as-form'}, el('label', {htmlFor: 'as-input', className: 'as-hidden', textContent: T.label}), input, send);
const whatsapp = el('a', {className: 'btn btn-wa as-wa', href: WA + encodeURIComponent(T.fallback), target: '_blank', rel: 'noopener noreferrer', textContent: T.whatsapp});
const closeButton = el('button', {type: 'button', className: 'as-close', 'aria-label': T.close, textContent: '×'});
const panel = el('dialog', {className: 'as-panel', 'aria-labelledby': 'as-title', 'aria-describedby': 'as-about'},
  el('header', {className: 'as-head'}, el('div', {}, el('h2', {id: 'as-title', textContent: T.title}), el('p', {id: 'as-about', textContent: T.about})), closeButton),
  log, whatsapp, form);
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M4 5h16v11H11l-4.5 4v-4H4z"/><path stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M8 9h8M8 12h5"/></svg>';
// One bar only, at the top: the chat button sits in the header beside the WhatsApp button (Omar, 17 Dec 2026).
// The visible word starts the button's name, so voice control finds it by what it shows.
const launcher = el('button', {type: 'button', className: 'as-top', 'aria-haspopup': 'dialog'});
launcher.innerHTML = ICON;
launcher.append(el('span', {textContent: T.chat}), el('span', {className: 'as-hidden', textContent: T.chatMore}));

document.body.append(panel);
const actions = document.querySelector('.mast-actions');
actions?.insertBefore(launcher, actions.querySelector('.mast-wa'));

const narrow = matchMedia('(max-width: 899px)');
function open() {
  if (panel.open) return;
  // Phones: full-screen modal. Larger screens: a side panel that leaves the page usable.
  if (narrow.matches) panel.showModal(); else panel.show();
  if (!log.childElementCount) start();
  fit();
  input.focus();
}
launcher.addEventListener('click', open);
closeButton.addEventListener('click', () => panel.close());
// A modal closes on Esc by itself; a panel opened with show() does not.
panel.addEventListener('keydown', event => {if (event.key === 'Escape' && !panel.matches(':modal')) panel.close();});
narrow.addEventListener('change', () => {if (panel.open) {panel.close(); open();}});

// Keep the input above the on-screen keyboard.
function fit() {
  const view = window.visualViewport;
  if (view && panel.matches(':modal')) {
    panel.style.setProperty('--as-height', `${view.height}px`);
    panel.style.setProperty('--as-top', `${view.offsetTop}px`);
  } else panel.removeAttribute('style');
  log.scrollTop = log.scrollHeight;
}
window.visualViewport?.addEventListener('resize', fit);
window.visualViewport?.addEventListener('scroll', fit);

function start() {
  add('assistant', T.hello);
  const chips = el('div', {className: 'as-chips'});
  for (const text of T.chips) {
    const chip = el('button', {type: 'button', textContent: text});
    chip.addEventListener('click', () => ask(text));
    chips.append(chip);
  }
  log.append(chips, el('p', {className: 'as-privacy', textContent: T.privacy}));
}

function add(role, text) {
  // textContent only: replies are never treated as HTML.
  const item = el('div', {className: `as-msg as-${role}`}, el('span', {className: 'as-hidden', textContent: `${role === 'user' ? T.you : T.bot}: `}), el('p', {dir: 'auto', textContent: text}));
  log.append(item);
  log.scrollTop = log.scrollHeight;
  return item;
}

// Photos come as file names from the server's fixed list; only the site's own /img/ folder is ever loaded.
function addPhotos(albums) {
  const all = [];
  const box = el('div', {className: 'as-photos'});
  for (const album of Array.isArray(albums) ? albums : []) {
    const photos = (album.photos ?? []).filter(item => /^[a-z0-9-]+$/.test(item.file));
    if (!photos.length) continue;
    const grid = el('div', {className: 'as-grid'});
    for (const item of photos) {
      const index = all.push(item) - 1;
      const thumb = el('img', {src: `/img/${item.file}-480.webp`, alt: '', decoding: 'async'});
      thumb.style.objectPosition = item.focus ?? '';
      const button = el('button', {type: 'button', 'aria-label': `${T.enlarge}: ${item.alt}`}, thumb);
      button.addEventListener('click', () => view(all, index));
      grid.append(button);
    }
    box.append(el('figure', {}, el('figcaption', {dir: 'auto', textContent: album.title}), grid));
  }
  if (all.length) log.append(box);
}

// The large view uses the look of the site's own photo viewer (.lightbox), with its own state.
const large = el('img', {alt: ''});
const largeCaption = el('figcaption', {dir: 'auto', 'aria-live': 'polite'});
const step = (label, by) => {const button = el('button', {type: 'button', textContent: label}); button.addEventListener('click', () => show(at + by)); return button;};
const steps = [step(T.previous, -1), step(T.next, 1)];
const viewerClose = el('button', {type: 'button', textContent: T.close});
const viewer = el('dialog', {className: 'lightbox as-viewer', 'aria-label': T.photos}, el('figure', {}, large, largeCaption), el('div', {className: 'lb-bar'}, ...steps, viewerClose));
document.body.append(viewer);
let shown = [], at = 0;
function show(index) {
  at = (index + shown.length) % shown.length;
  large.src = `/img/${shown[at].file}-960.webp`;
  large.alt = shown[at].alt;
  largeCaption.textContent = shown[at].alt;
}
function view(photos, index) {
  shown = photos;
  steps.forEach(button => {button.hidden = photos.length < 2;});
  show(index);
  viewer.showModal();
}
viewerClose.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {if (event.target === viewer) viewer.close();});
viewer.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  show(at + ((event.key === 'ArrowLeft') === (document.dir === 'rtl') ? 1 : -1));
});

// The WhatsApp button is there from the start. Once the guest gave details, its message carries them.
function fillWhatsapp(url) {
  whatsapp.href = url;
  whatsapp.textContent = T.filled;
}

async function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  send.disabled = true;
  log.querySelector('.as-chips')?.remove();
  const mine = add('user', text);
  const waiting = el('p', {className: 'as-wait', textContent: T.busy});
  log.append(waiting);
  log.scrollTop = log.scrollHeight;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST', headers: {'content-type': 'application/json'},
      body: JSON.stringify({page: en ? 'en' : 'he', messages: [...turns, {role: 'user', text}]}),
      signal: AbortSignal.timeout(60000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'unavailable');
    turns.push({role: 'user', text}, {role: 'assistant', text: result.reply});
    waiting.remove();
    const answer = add('assistant', result.reply);
    addPhotos(result.photos);
    // With photos the answer can be taller than the panel: keep its first line in view.
    log.scrollTop = Math.min(log.scrollHeight, answer.offsetTop - log.offsetTop - 12);
    if (result.whatsapp?.url?.startsWith(WA)) fillWhatsapp(result.whatsapp.url);
  } catch (error) {
    waiting.remove();
    const long = error.message === 'too_long';
    if (!long) {mine.remove(); input.value ||= text;}
    add('assistant', long ? T.long : T.failed).classList.add('as-error');
  } finally {
    busy = false;
    send.disabled = false;
    grow();
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (busy) return;
  const text = input.value;
  input.value = '';
  ask(text);
});
input.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.shiftKey) return;
  event.preventDefault();
  if (event.isComposing || event.keyCode === 229) return;
  form.requestSubmit();
});
function grow() {
  input.style.blockSize = 'auto';
  input.style.blockSize = `${Math.min(input.scrollHeight + 2, 132)}px`;
}
input.addEventListener('input', grow);
