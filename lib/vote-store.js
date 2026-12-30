const { randomUUID } = require('crypto');

const COOKIE = 'cmd_voter';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// One hash per poll. A single atomic Redis script handles duplicate votes,
// increments the chosen counter, and returns an internally consistent result.
const VOTE_SCRIPT = `
local field = 'voter:' .. ARGV[1]
local selected = redis.call('HGET', KEYS[1], field)
if not selected and ARGV[2] ~= '' then
  selected = ARGV[2]
  redis.call('HSET', KEYS[1], field, selected)
  redis.call('HINCRBY', KEYS[1], 'count:' .. selected, 1)
end
if not selected then return {'', 0, 0} end
return {selected, tonumber(redis.call('HGET', KEYS[1], 'count:0') or '0'), tonumber(redis.call('HGET', KEYS[1], 'count:1') or '0')}
`;

function voterId(value) {
  return typeof value === 'string' && UUID.test(value) ? value : null;
}

function createVoterCookie(secure = process.env.NODE_ENV === 'production') {
  const id = randomUUID();
  return { id, header: COOKIE + '=' + id + '; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : '') };
}

function configured(env = process.env) {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}

async function vote(pollId, voter, choice, { env = process.env, fetcher = globalThis.fetch } = {}) {
  if (!configured(env)) throw new Error('Vote store is not configured');
  const namespace = env.POLL_REDIS_PREFIX || 'codedmarc:polls:v1';
  const response = await fetcher(env.UPSTASH_REDIS_REST_URL.replace(/\/$/, ''), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.UPSTASH_REDIS_REST_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', VOTE_SCRIPT, 1, namespace + ':' + pollId, voter, choice === null ? '' : String(choice)]),
  });
  if (!response.ok) throw new Error('Vote store request failed');
  const payload = await response.json();
  if (payload.error || !Array.isArray(payload.result)) throw new Error('Invalid vote store response');
  const [selected, a, b] = payload.result;
  if (selected === '' || selected === null) return { selected: null, counts: null };
  if (!['0', '1'].includes(String(selected)) || ![a, b].every(n => Number.isSafeInteger(Number(n)) && Number(n) >= 0)) throw new Error('Invalid vote count');
  return { selected: Number(selected), counts: [Number(a), Number(b)] };
}

module.exports = { COOKIE, voterId, createVoterCookie, configured, vote, VOTE_SCRIPT };
