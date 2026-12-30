import type { NextApiRequest, NextApiResponse } from 'next';
import { polls } from '../../lib/polls';
import { communityRpc, visitorId, rejectCrossSite } from '../../lib/community';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET' && req.method !== 'POST') { res.setHeader('Allow','GET, POST'); return res.status(405).json({error:'Method not allowed'}); }
  if (rejectCrossSite(req,res)) return;
  const id = req.method === 'GET' ? req.query.id : req.body?.id;
  const choice = req.body?.choice;
  if(typeof id!=='string'||!(/^[a-z0-9-]{1,70}$/.test(id))||(req.method==='POST'&&choice!==0&&choice!==1)) return res.status(400).json({error:'Invalid poll or choice'});
  const visitor=visitorId(req,res);
  try {
    const result=await communityRpc<{choice:0|1|null;counts:[number,number]|null}>('portfolio_poll',{p_id:id,p_visitor:visitor,p_choice:req.method==='POST'?choice:null});
    return res.status(200).json(result);
  } catch(error) { console.error('Poll storage failed',error instanceof Error?error.name:'unknown');return res.status(503).json({error:'Vote storage unavailable'}); }
}
