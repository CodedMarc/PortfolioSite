export const storyCategories=['Travel','Career','Life'] as const;
export type StoryCategory=typeof storyCategories[number];
export type Story={category?:StoryCategory,year:string,title:string,text:string,image?:string};
export function storyCategory(s:Story):StoryCategory {
 if(s.category && storyCategories.includes(s.category))return s.category;
 if(s.year.toLowerCase()==='travel'||s.title==='Japan')return 'Travel';
 if(['It started with Minecraft','Choosing my path'].includes(s.title))return 'Career';
 return 'Life';
}
export type Interest={label:string,title:string,quip:string,detail?:string,image?:string};
export type Poll={id:string,choices:[string,string]};
export type Content={stories:Story[],room:Interest[],polls:Poll[]};
export const defaults:Content={
 stories:[
 {category:'Travel',year:'Travel',title:'Japan',text:'A chapter from my life outside of code.'},
 {category:'Career',year:'2014',title:'It started with Minecraft',text:'I started building server plugins for fun and discovered how much I loved making things.'},
 {category:'Career',year:'2019',title:'Choosing my path',text:'I taught myself to code and pursued full stack software engineering.'},
 {category:'Life',year:'Today',title:'Still leveling up',text:'Building software, exploring new places, and looking for the next interesting problem.'}],
 room:[
 {label:'Favorite anime',title:'Death Note · Tokyo Ghoul · Solo Leveling · Attack on Titan',quip:'A perfectly normal collection of protagonists.',image:'/assets/kaneki.jpg'},
 {label:'Last movie watched',title:'Dune 3',quip:'Mentally still on Arrakis.'},
 {label:'Currently playing',title:'GTA VI',quip:'Locked in with Lucia'},
 {label:'In rotation',title:'She Knows About Me by Roy Woods',quip:'A 2016 throwback.'}],
 polls:[
 {id:'song-movies-v3',choices:['One song for the rest of your life','Ten movies for the rest of your life']},
 {id:'million-v3',choices:['Get $1 million, but a random stranger dies','Walk away with nothing']},
 {id:'party-v3',choices:['Host the perfect house party','Go on a spontaneous trip with your friends']},
 {id:'search-v3',choices:['Your search history appears on a billboard','Your group chat is read aloud at a family dinner']},
 {id:'memory-v3',choices:['Relive your favorite day exactly once','See a random day from your future']},
 {id:'snail-v3',choices:['Get $10 million, but an immortal snail follows you forever','Live normally, but every snail you meet knows your name']},
 {id:'food-v3',choices:['Never eat your favorite food again','Eat only your favorite food for a year']},
 {id:'truth-v3',choices:['Hear every thought people have about you','Never know what anyone thinks of you']},
 {id:'travel-v3',choices:['Free flights for life','Free meals for life']},
 {id:'ghost-v3',choices:['Have a ghost that narrates your life','Have a pigeon that loudly announces your bad decisions']}]

};
export function validContent(v:any):v is Content {
 const str=(x:unknown,n:number)=>typeof x==='string'&&x.length<=n;
 const img=(x:unknown)=>x===undefined||x===''||(typeof x==='string'&&(x==='/assets/kaneki.jpg'||/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x))&&x.length<=900000);
 return !!v&&Array.isArray(v.stories)&&v.stories.length>0&&v.stories.length<=25&&v.stories.every((s:any)=>s&&(s.category===undefined||storyCategories.includes(s.category))&&str(s.year,60)&&str(s.title,120)&&str(s.text,1500)&&img(s.image))&&Array.isArray(v.room)&&(v.room.length===4||v.room.length===5)&&v.room.every((s:any)=>s&&str(s.label,80)&&str(s.title,180)&&str(s.quip,300)&&(s.detail===undefined||str(s.detail,300))&&img(s.image))&&Array.isArray(v.polls)&&v.polls.length>0&&v.polls.length<=25&&new Set(v.polls.map((p:any)=>p?.id)).size===v.polls.length&&v.polls.every((p:any)=>p&&/^[a-z0-9-]{1,70}$/.test(p.id)&&Array.isArray(p.choices)&&p.choices.length===2&&p.choices.every((x:any)=>str(x,250)&&x.trim()));
}
