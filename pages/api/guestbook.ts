import type { NextApiRequest, NextApiResponse } from 'next';
import { communityRpc, visitorId, rejectCrossSite } from '../../lib/community';

export default async function handler(req:NextApiRequest,res:NextApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET'&&req.method!=='POST') {res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
  if(rejectCrossSite(req,res))return;
  const visitor=visitorId(req,res);
  try {
    let name:string|null=null, message:string|null=null;
    if(req.method==='POST'){
      name=typeof req.body?.name==='string'?req.body.name.trim():'';
      message=typeof req.body?.message==='string'?req.body.message.trim():'';
      if(!name||name.length>40||!message||message.length>280||/https?:\/\/|www\./i.test(name+' '+message))return res.status(400).json({error:'Use a nickname and a short message without links.'});
    }
    const before=typeof req.query.before==='string'&&/^\d{1,18}$/.test(req.query.before)?req.query.before:null;
    const result=await communityRpc<{entries?:unknown[];error?:string;status?:number}>('portfolio_guestbook',{p_visitor:visitor,p_name:name,p_message:message,p_before:before});
    if(result.error)return res.status(result.status===429?429:400).json({error:result.error});
    return res.status(req.method==='POST'?201:200).json({entries:result.entries});
  } catch(error){console.error('Guestbook storage failed',error instanceof Error?error.name:'unknown');return res.status(503).json({error:'The notebook could not be reached. Please try again.'});}
}
