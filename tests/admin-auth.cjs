const assert=require('node:assert/strict');
const ts=require('typescript'),fs=require('node:fs');
const exportsObject={};let calls=0;
const community={communityRpc:async()=>{throw Error('Unexpected RPC call');}};
new Function('exports','require',ts.transpile(fs.readFileSync('pages/api/admin.ts','utf8'),{module:ts.ModuleKind.CommonJS}))(exportsObject,(name)=>name.includes('community')?community:{validContent:()=>true,defaults:{}});
process.env.PORTFOLIO_ADMIN_EMAIL='owner@example.com';
process.env.SUPABASE_URL='https://example.invalid';
process.env.SUPABASE_PUBLISHABLE_KEY='test-key';
global.fetch=async()=>{calls++;throw Error('Unexpected network call');};
async function invoke(method,body){const req={method,body,headers:{},cookies:{}};const res={code:200,body:null,setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;return this;},end(){return this;}};await exportsObject.default(req,res);return res;}
(async()=>{
 for(const email of ['owner@example.com','other@example.com'])assert.equal((await invoke('POST',{action:'signup',email,password:'password1234'})).code,403);
 assert.equal((await invoke('POST',{action:'login',email:'other@example.com',password:'password1234'})).code,401);
 assert.equal((await invoke('GET',{})).code,401);
 for(const action of ['save','delete_note'])assert.equal((await invoke('POST',{action})).code,401);
 assert.equal(calls,0);
 console.log('PASS: registration disabled; other emails and unauthenticated reads/writes rejected before network requests.');
})().catch(e=>{console.error(e);process.exitCode=1;});
