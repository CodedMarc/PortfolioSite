import type { NextApiRequest, NextApiResponse } from 'next';
import { polls } from '../../lib/polls';
import { database, visitorId, rejectCrossSite } from '../../lib/community';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET' && req.method !== 'POST') { res.setHeader('Allow','GET, POST'); return res.status(405).json({error:'Method not allowed'}); }
  if (rejectCrossSite(req,res)) return;
  const id = req.method === 'GET' ? req.query.id : req.body?.id;
  const choice = req.body?.choice;
  if(typeof id!=='string'||!polls.some(p=>p.id===id)||(req.method==='POST'&&choice!==0&&choice!==1)) return res.status(400).json({error:'Invalid poll or choice'});
  const visitor=visitorId(req,res);
  try {
    const {sql}=database();
    if(req.method==='POST') await sql`INSERT INTO portfolio_votes (poll_id,visitor,choice) VALUES (${id},${visitor}::uuid,${choice}) ON CONFLICT DO NOTHING`;
    const rows=await sql`SELECT count(*) FILTER (WHERE choice=0)::int AS a, count(*) FILTER (WHERE choice=1)::int AS b, max(choice) FILTER (WHERE visitor=${visitor}::uuid)::int AS selected FROM portfolio_votes WHERE poll_id=${id}`;
    const row=rows[0];
    return res.status(200).json({choice:row.selected,counts:row.selected===null?null:[row.a,row.b]});
  } catch(error) { console.error('Poll storage failed',error instanceof Error?error.name:'unknown');return res.status(503).json({error:'Vote storage unavailable'}); }
}
