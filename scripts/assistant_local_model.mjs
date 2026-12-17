// LOCAL PREVIEW ONLY. Answers through the Claude Code program on this Mac (Omar's own sign-in),
// so the prototype can be tried without an API key. All of its tools, settings and MCP servers are off.
// The published site uses assistant/anthropic.js instead.
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

export function localModel({model = 'opus', onUsage = () => {}} = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'albayt-assistant-'));
  let serial = 0;
  return async ({system, tools, messages}) => {
    const schema = {
      type: 'object', additionalProperties: false, required: ['text', 'tool'],
      properties: {
        text: {type: 'string', description: 'Your reply to the guest. Empty when you use a tool.'},
        tool: {anyOf: [{type: 'null'}, ...tools.map(tool => ({
          type: 'object', additionalProperties: false, required: ['name', 'input'],
          properties: {name: {type: 'string', enum: [tool.name]}, input: tool.input_schema},
        }))]},
      },
    };
    const guide = tools.map(tool => `- ${tool.name}: ${tool.description}`).join('\n');
    const prompt = `${system.map(block => block.text).join('\n\n')}\n\n<tools>\nEither use one tool (set "tool", leave "text" empty) and you will get its result, or reply to the guest (set "text", "tool" null).\n${guide}\n</tools>`;
    const output = await run(['-p', '--model', model, '--effort', 'low', '--tools', '', '--setting-sources', '', '--strict-mcp-config',
      '--no-session-persistence', '--system-prompt', prompt, '--json-schema', JSON.stringify(schema), '--output-format', 'json'], transcript(messages), cwd);
    onUsage(output);
    const answer = output.structured_output;
    if (output.is_error || !answer) throw new Error(`local_model_${output.subtype || 'failed'}`);
    if (answer.tool) return {stop_reason: 'tool_use', content: [{type: 'tool_use', id: `local_${serial += 1}`, ...answer.tool}]};
    return {stop_reason: 'end_turn', content: [{type: 'text', text: answer.text}]};
  };
}

function transcript(messages) {
  const lines = messages.map(({role, content}) => {
    if (typeof content === 'string') return `${role === 'user' ? 'GUEST' : 'YOU'}: ${JSON.stringify(content)}`;
    return content.map(block => (block.type === 'tool_use'
      ? `YOU used ${block.name}: ${JSON.stringify(block.input)}` : `TOOL RESULT: ${block.content}`)).join('\n');
  });
  return `The conversation so far:\n${lines.join('\n')}\n\nGive your next step.`;
}

function run(args, input, cwd) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(CLAUDECODE|CLAUDE_CODE_|ANTHROPIC_)/.test(key)));
  return new Promise((resolve, reject) => {
    const child = spawn('claude', args, {cwd, env, timeout: 55000});
    let out = '';
    child.stdout.on('data', chunk => {out += chunk;});
    child.on('error', () => reject(new Error('local_model_missing')));
    child.on('close', () => {try {resolve(JSON.parse(out));} catch {reject(new Error('local_model_unreadable'));}});
    child.stdin.end(input);
  });
}
