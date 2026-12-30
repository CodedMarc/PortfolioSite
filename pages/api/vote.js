import { getPoll } from '../../lib/polls';
import { COOKIE, voterId, createVoterCookie, configured, vote } from '../../lib/vote-store';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const poll = getPoll(req.method === 'GET' ? req.query.poll : req.body?.poll);
  if (!poll) return res.status(400).json({ error: 'Unknown question.' });
  const choice = req.method === 'POST' ? req.body?.choice : null;
  if (req.method === 'POST' && (!req.headers['content-type']?.startsWith('application/json') || (choice !== 0 && choice !== 1))) {
    return res.status(400).json({ error: 'Invalid answer.' });
  }
  if (!configured()) return res.status(503).json({ error: 'Voting is not connected yet.' });
  let id = voterId(req.cookies[COOKIE]);
  if (!id) {
    const cookie = createVoterCookie();
    id = cookie.id;
    res.setHeader('Set-Cookie', cookie.header);
    if (req.method === 'POST') return res.status(409).json({ error: 'Please enable cookies and try again.' });
  }
  try {
    return res.status(200).json(await vote(poll.id, id, choice));
  } catch {
    return res.status(503).json({ error: 'Voting is temporarily unavailable. Please try again.' });
  }
}
