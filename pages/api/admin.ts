import type {NextApiRequest,NextApiResponse} from 'next';
import {communityRpc} from '../../lib/community';
import {defaults,validContent} from '../../lib/content';
export const config={api:{bodyParser:{sizeLimit:'8mb'}}};
const cookie='portfolio_admin_session';
const secure=()=>process.env.NODE_ENV==='production'?'; Secure':'';
function session(res:NextApiResponse,token:string,age:number){res.setHeader('Set-Cookie',cookie+'='+encodeURIComponent(token)+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+secure());}
const email=()=>process.env.PORTFOLIO_ADMIN_EMAIL?.toLowerCase();
async function auth(path:string,body?:unknown,token?:string){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)throw new Error('Auth not configured');
 return fetch(url.replace(/\/$/,'')+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
}
async function isAdmin(req:NextApiRequest){
 const token=req.cookies[cookie];if(!token||!email())return false;
 const r=await auth('user',undefined,token);if(!r.ok)return false;const user=await r.json();return user.email?.toLowerCase()===email()&&!!user.email_confirmed_at;
}
export default async function handler(req:NextApiRequest,res:NextApiResponse){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'&&req.method!=='GET')return res.status(405).end();
 if(req.method==='POST'&&(req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin && req.headers.origin!=='https://codedmarc.com' && req.headers.origin!=='https://www.codedmarc.com' && process.env.NODE_ENV==='production')))return res.status(403).end();
 const action=req.method==='GET'?'read':req.body?.action;
 try{
 if(action==='logout'){session(res,'',0);return res.json({ok:true});}
 if(action==='login'||action==='signup'){
  const address=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
  const password=req.body?.password;
  if(!email()||address!==email()||typeof password!=='string'||password.length<12||password.length>128)return res.status(401).json({error:'Invalid credentials or password must be 12+ characters.'});
  const response=await auth(action==='login'?'token?grant_type=password':'signup',{email:address,password});
  const data=await response.json();
  if(!response.ok)return res.status(401).json({error:'Could not authenticate. Confirm your email or check your password.'});
  if(action==='signup'&&!data.access_token)return res.json({confirm:true});
  const user=data.user;if(user?.email?.toLowerCase()!==email()||!user.email_confirmed_at||!data.access_token)return res.status(401).json({error:'Confirm the admin email first.'});
  session(res,data.access_token,Math.min(data.expires_in||3600,3600));return res.json({ok:true});
 }
 if(!await isAdmin(req))return res.status(401).json({error:'Sign in first.'});
 if(action==='save'&&!validContent(req.body?.content))return res.status(400).json({error:'Invalid content or image size.'});
 if(action==='delete_note'&&!/^\d{1,18}$/.test(req.body?.id||''))return res.status(400).json({error:'Invalid note.'});
 if(!['read','save','delete_note'].includes(action))return res.status(400).end();
 const result=await communityRpc<any>('portfolio_admin',{p_action:action,p_document:action==='save'?req.body.content:null,p_id:action==='delete_note'?req.body.id:null},req.cookies[cookie]);
 return res.json({...result,content:validContent(result.content)?result.content:defaults});
 }catch{return res.status(503).json({error:'Admin service unavailable. Try again.'});}
}
