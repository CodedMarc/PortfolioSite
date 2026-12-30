import type { NextApiRequest, NextApiResponse } from 'next';
import { randomUUID } from 'crypto';
// Use Supabase's HTTPS Data API from Netlify's serverless runtime. The
// publishable key grants narrowly scoped anonymous RPCs. Admin mutations
// additionally require a verified Supabase Auth access token.
export async function communityRpc<T>(name: 'portfolio_poll' | 'portfolio_guestbook' | 'portfolio_content' | 'portfolio_admin', args: Record<string, unknown>, accessToken?:string): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Community storage not configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url.replace(/\/$/, '')+'/rest/v1/rpc/'+name, {
      method: 'POST', headers: {'Content-Type':'application/json', apikey:key,...(accessToken?{Authorization:'Bearer '+accessToken}:{})},
      body: JSON.stringify({...args, p_token:null}), signal:controller.signal
    });
    if (!response.ok) throw new Error('Community storage request failed: '+response.status);
    return await response.json() as T;
  } finally { clearTimeout(timer); }
}
export function visitorId(req: NextApiRequest, res: NextApiResponse) {
  const existing = req.cookies.portfolio_voter;
  if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) return existing;
  const id = randomUUID();
  res.setHeader('Set-Cookie', 'portfolio_voter='+id+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000'+(process.env.NODE_ENV==='production' ? '; Secure':''));
  return id;
}
export function rejectCrossSite(req: NextApiRequest, res: NextApiResponse) {
  if(req.method==='POST' && req.headers['sec-fetch-site']==='cross-site') { res.status(403).json({error:'Cross-site request denied'}); return true; }
  return false;
}
