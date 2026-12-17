// Claude API over plain fetch: this site has no package.json or bundler, and adding the SDK would add both.
const ENDPOINT = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-opus-5-5';

export function anthropicModel(env, fetchImpl = fetch) {
  const model = env.ASSISTANT_MODEL || DEFAULT_MODEL;
  // Haiku has no server-side fallback and must not be sent the parameter.
  const fallback = !model.startsWith('claude-haiku');
  return async ({system, tools, messages}) => {
    const response = await fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2026-10-21',
        ...(fallback ? {'anthropic-beta': 'server-side-fallback-2026-07-01'} : {}),
      },
      // Thinking counts towards max_tokens, so leave room; reply length is set by the prompt.
      body: JSON.stringify({
        model, max_tokens: 4000, output_config: {effort: 'low'}, system, tools, messages,
        ...(fallback ? {fallbacks: 'default'} : {}),
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`model_${response.status}`);
    return response.json();
  };
}
