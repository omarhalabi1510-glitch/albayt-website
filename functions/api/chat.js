import {loadAvailability} from '../../js/availability.js';
import {anthropicModel} from '../../assistant/anthropic.js';
import {handleChat} from '../../assistant/http.js';

// Without ANTHROPIC_API_KEY this answers 503, and the page offers WhatsApp instead. The key is set for
// preview deployments only until Omar decides. Before production: a rate-limiting rule on /api/chat.
export async function onRequestPost({request, env}) {
  return handleChat({
    request,
    loadData: () => loadAvailability(env),
    callModel: env.ANTHROPIC_API_KEY ? anthropicModel(env) : null,
    // Only pages of this same deployment may call it: www.albayt1.com, or a preview link while testing.
    allowedOrigins: [new URL(request.url).origin],
  });
}
