import {ALBUMS, pickPhotos} from './photos.js';
import {SYSTEM, today} from './prompt.js';
import {UNITS, checkStay} from './stay.js';
import {buildWhatsapp} from './whatsapp.js';

export const LIMITS = {messageChars: 600, replyChars: 2000, messages: 30, modelCalls: 5};
const nullable = schema => ({anyOf: [schema, {type: 'null'}]});

export const TOOLS = [
  {
    name: 'check_availability',
    description: 'Look up which units look free for a stay. Nights run from check_in up to, but not including, check_out. Returns each unit with its status, whether it fits the group, and nearby dates when the group does not fit.',
    strict: true,
    input_schema: {
      type: 'object', additionalProperties: false, required: ['check_in', 'check_out', 'guests'],
      properties: {
        check_in: {type: 'string', description: 'YYYY-MM-DD'},
        check_out: {type: 'string', description: 'YYYY-MM-DD'},
        guests: {...nullable({type: 'integer'}), description: 'Adults and children together, or null if not known'},
      },
    },
  },
  {
    name: 'offer_whatsapp',
    description: 'Fill the always-visible WhatsApp button with a ready message to Omar. Use null or an empty list for anything the guest did not say.',
    strict: true,
    input_schema: {
      type: 'object', additionalProperties: false,
      required: ['language', 'check_in', 'check_out', 'adults', 'children_ages', 'unit_id', 'note'],
      properties: {
        language: {type: 'string', enum: ['he', 'en', 'ar'], description: 'The language the guest writes in'},
        check_in: {...nullable({type: 'string'}), description: 'YYYY-MM-DD'},
        check_out: {...nullable({type: 'string'}), description: 'YYYY-MM-DD'},
        adults: nullable({type: 'integer'}),
        children_ages: {type: 'array', items: {type: 'integer'}},
        unit_id: nullable({type: 'string', enum: UNITS.map(unit => unit.id)}),
        note: {...nullable({type: 'string'}), description: 'An open question or special request, in the guest\'s own words. Null when they only want a price or to book: the message already asks for that, and already has the dates, people and unit.'},
      },
    },
  },
  {
    name: 'show_photos',
    description: 'Show real photos of the place inside the chat, under your reply. Name up to four albums. Returns what each photo shows.',
    strict: true,
    input_schema: {
      type: 'object', additionalProperties: false, required: ['language', 'albums'],
      properties: {
        language: {type: 'string', enum: ['he', 'en', 'ar'], description: 'The language the guest writes in'},
        albums: {type: 'array', items: {type: 'string', enum: Object.keys(ALBUMS)}},
      },
    },
  },
];

export class ChatError extends Error {
  constructor(code, status) { super(code); this.code = code; this.status = status; }
}

// The browser sends plain text turns only. Tool calls and results never come from the client.
export function readTurns(body) {
  const turns = body?.messages;
  if (!Array.isArray(turns) || !turns.length) throw new ChatError('bad_request', 400);
  if (turns.length > LIMITS.messages) throw new ChatError('too_long', 413);
  const clean = turns.map((turn, index) => {
    const role = index % 2 ? 'assistant' : 'user';
    const max = role === 'user' ? LIMITS.messageChars : LIMITS.replyChars;
    if (turn?.role !== role || typeof turn.text !== 'string' || !turn.text.trim()) throw new ChatError('bad_request', 400);
    if (turn.text.length > max) throw new ChatError('too_long', 413);
    return {role, content: turn.text.trim()};
  });
  if (clean.at(-1).role !== 'user') throw new ChatError('bad_request', 400);
  return clean;
}

export async function runChat({body, loadData, callModel}) {
  const messages = readTurns(body);
  const data = await loadData();
  const system = [
    {type: 'text', text: SYSTEM, cache_control: {type: 'ephemeral'}},
    {type: 'text', text: today(data, body.page === 'en' ? 'en' : 'he')},
  ];
  let whatsapp = null;
  let photos = [];
  for (let call = 0; call < LIMITS.modelCalls; call += 1) {
    const response = await callModel({system, tools: TOOLS, messages});
    if (response.stop_reason === 'refusal') throw new ChatError('refused', 502);
    if (response.stop_reason === 'tool_use') {
      const results = response.content.filter(block => block.type === 'tool_use').map(block => {
        const output = runTool(block, data);
        if (output.whatsapp) whatsapp = output.whatsapp;
        if (output.photos) photos = output.photos;
        return {type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(output.result), ...(output.error ? {is_error: true} : {})};
      });
      messages.push({role: 'assistant', content: response.content}, {role: 'user', content: results});
      continue;
    }
    const reply = response.content.filter(block => block.type === 'text').map(block => block.text).join('').trim();
    if (!reply || response.stop_reason === 'max_tokens') throw new ChatError('incomplete', 502);
    return {reply: reply.slice(0, LIMITS.replyChars), whatsapp, photos};
  }
  throw new ChatError('incomplete', 502);
}

function runTool({name, input}, data) {
  if (name === 'check_availability') {
    const result = checkStay(input ?? {}, data);
    return {result, error: !result.ok};
  }
  if (name === 'offer_whatsapp') {
    const whatsapp = buildWhatsapp(input ?? {}, data);
    return {whatsapp, result: {shown: true, message: whatsapp.text}};
  }
  if (name === 'show_photos') {
    const photos = pickPhotos(input ?? {});
    if (!photos.length) return {result: {error: 'no_such_album'}, error: true};
    return {photos, result: {shown: photos.map(album => ({album: album.title, photos: album.photos.map(item => item.alt)}))}};
  }
  return {result: {error: 'unknown_tool'}, error: true};
}
