export type Story={year:string,title:string,text:string,image?:string};
export type Interest={label:string,title:string,quip:string,detail?:string,image?:string};
export type Poll={id:string,choices:[string,string]};
export type Content={stories:Story[],room:Interest[],polls:Poll[]};
export const defaults:Content={
 stories:[
 {year:'Travel',title:'Japan',text:'A chapter from my life outside of code. Photos from my trip are coming soon.'},
 {year:'2014',title:'It started with Minecraft',text:'I started building server plugins for fun and discovered how much I loved making things.'},
 {year:'2019',title:'Choosing my path',text:'I taught myself to code and pursued full stack software engineering.'},
 {year:'Today',title:'Still leveling up',text:'Building software, exploring new places, and looking for the next interesting problem.'}],
 room:[
 {label:'Last movie watched',title:'Dune 3',quip:'Mentally still on Arrakis.'},
 {label:'Currently playing',title:'GTA VI',quip:'The side missions are becoming the main missions.'},
 {label:'My teams',title:'Warriors · Spurs',detail:'NFL: Dallas Cowboys · Buffalo Bills',quip:'I have chosen suffering in multiple time zones.'},
 {label:'Favorite anime',title:'Death Note · Tokyo Ghoul · Solo Leveling',quip:'A perfectly normal collection of protagonists.',image:'/assets/kaneki.jpg'},
 {label:'In rotation',title:'She Knows About Me — Roy Woods',quip:'The track belongs on the late-night playlist.'}],
 polls:[
 {id:'million-v2',choices:['Get $1 million, but a random stranger dies','Get $0 and watch a stranger become a millionaire']},
 {id:'pigeon-v2',choices:['Be followed by a pigeon that knows your secrets','Have a goose as your legal representative']},
 {id:'time-v2',choices:['Know the exact date the universe ends','Know the exact date everyone forgets you']},
 {id:'immortal-v2',choices:['Live forever, but never sleep','Sleep for 100 years and wake up with $10']},
 {id:'party-v2',choices:['Every thought appears on a billboard','Your entire search history plays at your wedding']},
 {id:'snail-v2',choices:['Get $10 million, but an immortal snail is hunting you','Be broke, but the snail pays your rent forever']}]
};
export function validContent(v:any):v is Content {
 const str=(x:unknown,n:number)=>typeof x==='string'&&x.length<=n;
 const img=(x:unknown)=>x===undefined||x===''||(typeof x==='string'&&(x==='/assets/kaneki.jpg'||/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x))&&x.length<=900000);
 return !!v&&Array.isArray(v.stories)&&v.stories.length>0&&v.stories.length<=25&&v.stories.every((s:any)=>s&&str(s.year,60)&&str(s.title,120)&&str(s.text,1500)&&img(s.image))&&Array.isArray(v.room)&&v.room.length===5&&v.room.every((s:any)=>s&&str(s.label,80)&&str(s.title,180)&&str(s.quip,300)&&(s.detail===undefined||str(s.detail,300))&&img(s.image))&&Array.isArray(v.polls)&&v.polls.length>0&&v.polls.length<=25&&new Set(v.polls.map((p:any)=>p?.id)).size===v.polls.length&&v.polls.every((p:any)=>p&&/^[a-z0-9-]{1,70}$/.test(p.id)&&Array.isArray(p.choices)&&p.choices.length===2&&p.choices.every((x:any)=>str(x,250)&&x.trim()));
}
