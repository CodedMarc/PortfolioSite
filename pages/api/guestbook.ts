import type { NextApiRequest, NextApiResponse } from 'next';
import { database, visitorId, rejectCrossSite } from '../../lib/community';

export default async function handler(req:NextApiRequest,res:NextApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET'&&req.method!=='POST') {res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
  if(rejectCrossSite(req,res))return;
  const visitor=visitorId(req,res);
  try {
    const {sql}=database();
    if(req.method==='POST'){
      const name=typeof req.body?.name==='string'?req.body.name.trim():'';
      const message=typeof req.body?.message==='string'?req.body.message.trim():'';
      if(!name||name.length>40||!message||message.length>280||/https?:\/\/|www\./i.test(name+' '+message))return res.status(400).json({error:'Use a nickname and a short message without links.'});
      const bucket=Math.floor(Date.now()/300000);
      const inserted=await sql`INSERT INTO portfolio_guestbook (visitor,name,message,rate_bucket) VALUES (${visitor}::uuid,${name},${message},${bucket}) ON CONFLICT DO NOTHING RETURNING id`;
      if(!inserted.length)return res.status(429).json({error:'Give the notebook a few minutes before writing again.'});
    }
    const before=typeof req.query.before==='string'&&/^\d{1,18}$/.test(req.query.before)?req.query.before:null;
    const rows=before?await sql`SELECT id::text,name,message,created_at FROM portfolio_guestbook WHERE id < ${before}::bigint ORDER BY id DESC LIMIT 20`:await sql`SELECT id::text,name,message,created_at FROM portfolio_guestbook ORDER BY id DESC LIMIT 20`;
    return res.status(req.method==='POST'?201:200).json({entries:rows});
  } catch(error){console.error('Guestbook storage failed',error instanceof Error?error.name:'unknown');return res.status(503).json({error:'The notebook could not be reached. Please try again.'});}
}
