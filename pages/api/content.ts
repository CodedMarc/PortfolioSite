import type {NextApiRequest,NextApiResponse} from 'next';
import {communityRpc} from '../../lib/community';
import {defaults,validContent} from '../../lib/content';
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 if(req.method!=='GET')return res.status(405).end();
 res.setHeader('Cache-Control','no-store');
 try{const data=await communityRpc<unknown>('portfolio_content',{});return res.json(validContent(data)?data:defaults);}catch{return res.json(defaults);}
}
