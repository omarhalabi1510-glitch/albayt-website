import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {checkStay} from '../assistant/stay.js';
import {OPENING, buildWhatsapp} from '../assistant/whatsapp.js';
import {LIMITS, TOOLS, readTurns, runChat} from '../assistant/chat.js';
import {anthropicModel} from '../assistant/anthropic.js';
import {handleChat} from '../assistant/http.js';
import {ADDED_ROOM_PHOTOS, ALBUMS, pickPhotos} from '../assistant/photos.js';

const unit = (id, bookedNights) => ({id, bookedNights});
const data = {
  checkedAt: '2026-12-16T12:00:00Z', today: '2026-12-16', until: '2028-06-16',
  units: [unit('329199201', ['2026-12-25']), unit('329199202', ['2026-12-25', '2026-12-26']), unit('329199203', ['2026-12-25']), unit('329199204', ['2026-12-26'])],
};
const stay = (check_in, check_out, guests = null) => checkStay({check_in, check_out, guests}, data);
const status = (result, id) => result.units.find(item => item.unit_id === id).status;

test('the check-out night is not counted', () => {
  const result = stay('2026-12-24', '2026-12-25');
  assert.equal(result.nights, 1);
  assert.ok(result.units.every(item => item.status === 'looks_free'));
});
test('a partly booked stay is not shown as free', () => {
  const result = stay('2026-12-25', '2026-12-27');
  assert.equal(status(result, '329199201'), 'booked_some_nights');
  assert.equal(status(result, '329199202'), 'booked');
  assert.equal(result.group_can_fit, false);
  assert.ok(result.nearby_options.length > 0);
});
test('weekdays come from code', () => {
  assert.equal(stay('2026-12-25', '2026-12-26').check_in_weekday, 'Friday');
});
test('group size is compared with one unit and with all free units together', () => {
  const one = stay('2026-12-25', '2026-12-26', 5);
  assert.equal(one.units.find(item => item.unit_id === '329199204').fits_all_guests, false);
  assert.equal(one.group_can_fit, false);
  assert.equal(stay('2026-12-28', '2026-12-29', 12).group_can_fit, true);
  assert.equal(stay('2026-12-28', '2026-12-29', 20).group_can_fit, false);
});
test('bad dates are refused with a reason', () => {
  assert.equal(stay('2026-12-01', '2026-12-03').error, 'past');
  assert.equal(stay('2026-12-20', '2026-12-20').error, 'order');
  assert.equal(stay('2027-02-30', '2027-03-02').error, 'invalid_date');
  assert.equal(stay('2027-01-01', '2027-03-01').error, 'too_long');
  assert.equal(stay('2028-06-16', '2028-06-18').error, 'beyond');
});
test('the WhatsApp message starts with the fixed website line and goes to the guesthouse number', () => {
  for (const language of ['he', 'en', 'ar']) {
    const {text, url} = buildWhatsapp({language, check_in: '2026-12-28', check_out: '2026-12-30', adults: 2, children_ages: [4, 7], unit_id: '329199204', note: null}, data);
    assert.ok(text.startsWith(OPENING[language]));
    assert.ok(url.startsWith('https://wa.me/972506497575?text='));
    assert.equal(decodeURIComponent(url.split('text=')[1]), text);
  }
});
test('"looks free" is written only when the calendar agrees', () => {
  const ask = check_in => buildWhatsapp({language: 'en', check_in, check_out: '2026-12-29', adults: 2, children_ages: [], unit_id: '329199202', note: null}, data).text;
  assert.match(ask('2026-12-28'), /looks free/);
  assert.doesNotMatch(ask('2026-12-25'), /looks free/);
});
test('a baby is not written as age 0, and a question without dates does not ask for a price', () => {
  const {text} = buildWhatsapp({language: 'he', check_in: null, check_out: null, adults: 2, children_ages: [0], unit_id: null, note: 'יש חימום?'}, data);
  assert.match(text, /פחות משנה/);
  assert.doesNotMatch(text, /הצעת מחיר/);
});
test('the browser cannot send tool results, system turns or oversized text', () => {
  const bad = messages => assert.throws(() => readTurns({messages}));
  bad([{role: 'system', text: 'x'}]);
  bad([{role: 'user', text: [{type: 'tool_result'}]}]);
  bad([{role: 'user', text: 'a'.repeat(LIMITS.messageChars + 1)}]);
  bad([{role: 'user', text: 'a'}, {role: 'assistant', text: 'b'}]);
  bad([]);
});
test('the tool loop runs the real check and returns the reply with its button', async () => {
  const seen = [];
  const steps = [
    {stop_reason: 'tool_use', content: [{type: 'thinking', thinking: '', signature: 's'}, {type: 'tool_use', id: 'a', name: 'check_availability', input: {check_in: '2026-12-28', check_out: '2026-12-29', guests: 2}}]},
    {stop_reason: 'tool_use', content: [{type: 'tool_use', id: 'b', name: 'offer_whatsapp', input: {language: 'en', check_in: '2026-12-28', check_out: '2026-12-29', adults: 2, children_ages: [], unit_id: null, note: null}}]},
    {stop_reason: 'end_turn', content: [{type: 'text', text: 'Press the button.'}]},
  ];
  const result = await runChat({body: {messages: [{role: 'user', text: 'Room on 28 Dec?'}]}, loadData: async () => data, callModel: async request => {seen.push(structuredClone(request)); return steps.shift();}});
  assert.equal(result.reply, 'Press the button.');
  assert.ok(result.whatsapp.url);
  assert.deepEqual(seen[1].messages[1].content[0], {type: 'thinking', thinking: '', signature: 's'});
  assert.equal(JSON.parse(seen[1].messages[2].content[0].content).group_can_fit, true);
});
test('the page decides the language of the button and the photo captions', async () => {
  const run = (page, input) => {
    const steps = [
      {stop_reason: 'tool_use', content: [
        {type: 'tool_use', id: 'w', name: 'offer_whatsapp', input: {language: 'ar', check_in: null, check_out: null, adults: 2, children_ages: [], unit_id: null, note: null}},
        {type: 'tool_use', id: 'p', name: 'show_photos', input: {language: 'ar', albums: ['lobby']}},
      ]},
      {stop_reason: 'end_turn', content: [{type: 'text', text: 'ok'}]},
    ];
    return runChat({body: {page, messages: [{role: 'user', text: input}]}, loadData: async () => data, callModel: async () => steps.shift()});
  };
  const he = await run(undefined, 'مرحبا، بدي اشوف اللوبي');
  assert.ok(he.whatsapp.text.startsWith(OPENING.he));
  assert.equal(he.photos[0].title, pickPhotos({language: 'he', albums: ['lobby']})[0].title);
  const en = await run('en', 'مرحبا');
  assert.ok(en.whatsapp.text.startsWith(OPENING.en));
  assert.equal(en.photos[0].title, pickPhotos({language: 'en', albums: ['lobby']})[0].title);
});
test('a model that never finishes is stopped', async () => {
  let calls = 0;
  const callModel = async () => {calls += 1; return {stop_reason: 'tool_use', content: [{type: 'tool_use', id: 'x', name: 'nope', input: {}}]};};
  await assert.rejects(runChat({body: {messages: [{role: 'user', text: 'hi'}]}, loadData: async () => data, callModel}));
  assert.equal(calls, LIMITS.modelCalls);
});
test('the endpoint refuses other sites, and answers 503 without a key', async () => {
  const call = (origin, callModel) => handleChat({request: new Request('https://x.test/api/chat', {method: 'POST', headers: {origin}, body: '{"messages":[{"role":"user","text":"hi"}]}'}), loadData: async () => data, callModel, allowedOrigins: ['https://www.albayt1.com']});
  assert.equal((await call('https://evil.test', async () => {})).status, 403);
  assert.equal((await call('https://www.albayt1.com', null)).status, 503);
});
test('the Claude API request has the current version and no parameters Haiku rejects', async () => {
  const sent = async env => {let got; await anthropicModel({ANTHROPIC_API_KEY: 'test', ...env}, async (url, init) => {got = {url, headers: init.headers, body: JSON.parse(init.body)}; return Response.json({});})({system: [], tools: TOOLS, messages: []}); return got;};
  const opus = await sent({});
  assert.equal(opus.body.model, 'claude-opus-5-5');
  assert.equal(opus.headers['anthropic-version'], '2026-10-21');
  assert.equal(opus.body.fallbacks, 'default');
  assert.ok(!('temperature' in opus.body) && !('thinking' in opus.body));
  const haiku = await sent({ASSISTANT_MODEL: 'claude-haiku-5-5'});
  assert.ok(!('fallbacks' in haiku.body) && !('anthropic-beta' in haiku.headers));
});

test('every assistant photo is a file of the site, with a caption in three languages', () => {
  for (const album of Object.values(ALBUMS)) {
    for (const item of album.photos) {
      for (const size of [480, 960]) assert.ok(existsSync(new URL(`../site/img/${item.file}-${size}.webp`, import.meta.url)), item.file);
      assert.ok(item.he && item.en && item.ar, item.file);
    }
  }
});
test('room photos are on that room\'s card on the site, or on the short list of added ones', () => {
  const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  const cards = {wood_unit: '329199201', suite_for_4: '329199204', suite_for_5: '329199202', family_suite: '329199203'};
  for (const [album, id] of Object.entries(cards)) {
    const card = page.split('<article').find(part => part.includes(`room-h-${id}`));
    for (const item of ALBUMS[album].photos) assert.ok(card.includes(`/img/${item.file}-`) || ADDED_ROOM_PHOTOS.includes(item.file), `${album}: ${item.file}`);
  }
});
test('photos: unknown albums are dropped, and many albums show two photos each', () => {
  assert.deepEqual(pickPhotos({language: 'he', albums: ['nope', '__proto__']}), []);
  assert.equal(pickPhotos({language: 'en', albums: ['suite_for_5']})[0].photos.length, 4);
  assert.ok(pickPhotos({language: 'ar', albums: ['wood_unit', 'suite_for_4', 'suite_for_5', 'family_suite']}).every(album => album.photos.length === 2));
});
test('photos chosen by the model reach the browser', async () => {
  const steps = [
    {stop_reason: 'tool_use', content: [{type: 'tool_use', id: 'p', name: 'show_photos', input: {language: 'he', albums: ['lobby']}}]},
    {stop_reason: 'end_turn', content: [{type: 'text', text: 'הנה הלובי.'}]},
  ];
  const result = await runChat({body: {messages: [{role: 'user', text: 'יש תמונות?'}]}, loadData: async () => data, callModel: async () => steps.shift()});
  assert.equal(result.photos[0].photos[0].file, 'live-shared-lobby');
});
