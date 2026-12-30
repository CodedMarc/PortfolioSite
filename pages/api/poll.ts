import type { NextApiRequest, NextApiResponse } from 'next';
import { randomUUID } from 'crypto';
import { Choice, polls } from '../../lib/polls';

// All reads and writes for a poll share a Redis hash. The script accepts
// at most one vote per browser ID and atomically increments its count.
const script = `
local field = 'v:' .. ARGV[1]
local choice = redis.call('HGET', KEYS[1], field)
if not choice and ARGV[2] ~= '' then
  choice = ARGV[2]
  redis.call('HSET', KEYS[1], field, choice)
  redis.call('HINCRBY', KEYS[1], 'count:' .. choice, 1)
end
if not choice then return {-1, 0, 0} end
return {tonumber(choice), tonumber(redis.call('HGET', KEYS[1], 'count:0') or '0'), tonumber(redis.call('HGET', KEYS[1], 'count:1') or '0')}
`;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' });
  }
  const id = req.method === 'GET' ? req.query.id : req.body?.id;
  const choice = req.method === 'POST' ? req.body?.choice : null;
  if (typeof id !== 'string' || !polls.some(p => p.id === id) || (req.method === 'POST' && choice !== 0 && choice !== 1)) return res.status(400).json({ error: 'Invalid poll or choice' });
  if (req.method === 'POST' && req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).json({ error: 'Cross-site vote denied' });
  const endpoint = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!endpoint || !token) return res.status(503).json({ error: 'Voting not configured' });
  let visitor = req.cookies.portfolio_voter;
  if (typeof visitor !== 'string' || !/^[0-9a-f-]{36}$/.test(visitor)) {
    visitor = randomUUID();
    res.setHeader('Set-Cookie', 'portfolio_voter=' + visitor + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (process.env.NODE_ENV === 'production' ? '; Secure' : ''));
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', script, '1', 'portfolio:poll:' + id, visitor, choice === null ? '' : String(choice)]),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Store unavailable');
    const payload = await response.json();
    if (!Array.isArray(payload.result) || payload.result.length !== 3) throw new Error('Unexpected store response');
    const [selected, a, b] = payload.result;
    if (selected === -1) return res.status(200).json({ choice: null, counts: null });
    if ((selected !== 0 && selected !== 1) || !Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a < 0 || b < 0 || a + b < 1) throw new Error('Unexpected vote totals');
    return res.status(200).json({ choice: selected as Choice, counts: [a, b] });
  } catch { return res.status(503).json({ error: 'Voting temporarily unavailable' }); }
  finally { clearTimeout(timeout); }
}
