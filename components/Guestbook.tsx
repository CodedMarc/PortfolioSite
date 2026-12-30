import { FormEvent, useEffect, useRef, useState } from 'react';
import styles from '../styles/Playground.module.scss';
type Entry={id:string;name:string;message:string;created_at:string};
const flowers=Array.from({length:12},(_,i)=>i);
export default function Guestbook(){
 const [open,setOpen]=useState(false);
 const [entries,setEntries]=useState<Entry[]>([]);
 const [name,setName]=useState('');
 const [message,setMessage]=useState('');
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(false);
 const [more,setMore]=useState(false);
 const [loading,setLoading]=useState(false);
 const busyRef=useRef(false);
 async function load(before?:string){
  setLoading(true);setStatus('');
  try{
   const reply=await fetch('/api/guestbook'+(before?'?before='+encodeURIComponent(before):''),{cache:'no-store'});
   if(!reply.ok)throw new Error('Could not open the notebook.');
   const {entries:rows}=await reply.json() as {entries:Entry[]};
   setEntries(previous=>before?[...previous,...rows]:rows);setMore(rows.length===20);
  }catch{setStatus('Could not load messages. Try again.');}finally{setLoading(false);}
 }
 useEffect(()=>{if(open)void load();},[open]);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busyRef.current)return;busyRef.current=true;setBusy(true);setStatus('');
  try{
   const reply=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,message})});
   const data=await reply.json();
   if(!reply.ok)throw new Error(data.error||'Message could not be saved.');
   setEntries(data.entries);setMore(data.entries.length===20);setName('');setMessage('');setStatus('Your message is written in the notebook.');
  }catch(error){setStatus(error instanceof Error?error.message:'Try again.');}finally{busyRef.current=false;setBusy(false);}
 }
 return <section className={styles.world+' '+styles.ghoulWorld} id="notebook" aria-labelledby="notebook-title">
  <div className={styles.ghoulPortrait}><img src="/assets/kaneki.jpg" alt="White-haired Ken Kaneki in the Tokyo Ghoul season one finale"/><a href="https://www.pinterest.com/pin/tokyo-ghoul-episode-12-screencaps--602849100111702406/" target="_blank" rel="noreferrer">Tokyo Ghoul · episode 12 still</a></div>
  <div className={styles.lilies} aria-hidden="true">{flowers.map(i=><div key={i} className={styles.lily} style={{left:((i*17+4)%100)+'%',height:(55+i%4*18)+'px',animationDelay:(-i*.7)+'s'}}><span>{[0,1,2,3,4,5].map(j=><i key={j} style={{transform:'rotate('+j*60+'deg)'}}/>)}</span></div>)}</div>
  <div className={styles.section}>
   <h2 id="notebook-title" className={styles.heading}>Death Note</h2>
   <p className={styles.noteIntro}>No supernatural consequences. Just leave me a note.</p>
   {!open?<button type="button" className={styles.bookCover} onClick={()=>setOpen(true)}><span>DEATH<br/>NOTE</span><small>Open the notebook ▸</small></button>:<div className={styles.book}>
     <form onSubmit={submit} className={styles.bookPage}><h3>Write a message</h3><label>Your nickname<input required maxLength={40} value={name} onChange={e=>setName(e.target.value)} placeholder="Anonymous-ish"/></label><label>Message<textarea required rows={4} maxLength={280} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Say something nice. Or weird."/></label><small>{message.length}/280 · Public messages. No personal information or links.</small><button type="submit" disabled={busy} className={styles.inkButton}>{busy?'Writing…':'Leave a note'}</button><p role="status">{status}</p></form>
     <div className={styles.bookPage}><h3>Previous entries</h3>{loading&&!entries.length?<p>Turning the pages…</p>:entries.length===0?<p>No entries yet. Be the first.</p>:<div className={styles.entries}>{entries.map(entry=><article key={entry.id}><strong>{entry.name}</strong><time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time><p>{entry.message}</p></article>)}</div>}{more&&<button type="button" disabled={loading} className={styles.inkButton} onClick={()=>load(entries[entries.length-1].id)}>Older entries</button>}<button type="button" className={styles.closeBook} onClick={()=>setOpen(false)}>Close notebook</button><button type="button" className={styles.closeBook} disabled={loading} onClick={()=>load()}>Refresh</button></div>
   </div>}
  </div>
 </section>;
}
