import {ChatError, runChat} from './chat.js';

const MAX_BODY = 40000;

// Shared by the Pages Function and the local preview server.
export async function handleChat({request, loadData, callModel, allowedOrigins}) {
  try {
    if (!allowedOrigins.includes(request.headers.get('origin'))) throw new ChatError('forbidden', 403);
    if (!callModel) throw new ChatError('unavailable', 503);
    const raw = await request.text();
    if (raw.length > MAX_BODY) throw new ChatError('too_long', 413);
    let body;
    try {body = JSON.parse(raw);} catch {throw new ChatError('bad_request', 400);}
    return json(await runChat({body, loadData, callModel}), 200);
  } catch (error) {
    // Codes only: guest text never goes to logs.
    if (!(error instanceof ChatError)) console.error('assistant:', error.message?.slice(0, 120));
    return json({error: error instanceof ChatError ? error.code : 'unavailable'}, error instanceof ChatError ? error.status : 503);
  }
}

function json(value, status) {
  return new Response(JSON.stringify(value), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}});
}
