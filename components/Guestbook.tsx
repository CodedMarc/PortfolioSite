import {createPortal} from 'react-dom';
import {FormEvent,useEffect,useRef,useState} from 'react';
import styles from '../styles/WorldRefresh.module.scss';
type Entry={id:string;name:string;message:string;created_at:string};
export default function Guestbook(){
 const [open,setOpen]=useState(false),[compose,setCompose]=useState(false),[entries,setEntries]=useState<Entry[]>([]),[page,setPage]=useState(0),[name,setName]=useState(''),[message,setMessage]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[more,setMore]=useState(false),[loading,setLoading]=useState(false);
 const pending=useRef(false);
 async function load(before?:string){setLoading(true);setStatus('');try{const r=await fetch('/api/guestbook'+(before?'?before='+encodeURIComponent(before):''),{cache:'no-store'});if(!r.ok)throw Error();const rows=(await r.json()).entries as Entry[];setEntries(old=>before?[...old,...rows]:rows);setMore(rows.length===20);}catch{setStatus('Could not load the notebook.');}finally{setLoading(false);}}
 function close(){setOpen(false);setCompose(false);setPage(0);setStatus('');}
 useEffect(()=>{if(open){void load();const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);}},[open]);
 async function submit(e:FormEvent){e.preventDefault();if(pending.current)return;pending.current=true;setBusy(true);setStatus('');try{const r=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,message})});const data=await r.json();if(!r.ok)throw Error(data.error||'Message could not be saved.');setEntries(data.entries);setMore(data.entries.length===20);setName('');setMessage('');setPage(0);setCompose(false);}catch(e){setStatus((e as Error).message);}finally{pending.current=false;setBusy(false);}}
 const pageCount=Math.max(1,Math.ceil(entries.length/4));
 function notes(side:number){return entries.slice(page*4+side*2,page*4+side*2+2).map(n=><article key={n.id} className={styles.handwritten}><strong>{n.name}</strong><time>{new Date(n.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</time><p>{n.message}</p></article>);}
 return <section className={styles.noteSection} id="notebook" aria-labelledby="notebook-title"><div className={styles.noteArt}/><div className={styles.inner}><h2 className={styles.heading} id="notebook-title">Death Note</h2><button className={styles.closedBook} onClick={()=>{setOpen(true);setCompose(false);}} aria-label="Open the notebook"><span>DEATH<br/>NOTE</span><small>Open notebook ↗</small></button></div>
 {open&&createPortal(<div className={styles.overlay} onClick={close}><div className={styles.bookDialog} role="dialog" aria-modal="true" aria-label="Death Note guestbook" onClick={e=>e.stopPropagation()}>
 <button className={styles.x} aria-label="Close notebook" onClick={close}>×</button>
 <div className={styles.openBook} data-compose={compose}>
 <div className={styles.paper}><h3>Death Note</h3>{loading&&!entries.length?<p>Turning the pages…</p>:entries.length===0?<p>Nothing written yet.</p>:notes(0)}</div>
 <div className={styles.paper}>{compose?<form className={styles.noteForm} onSubmit={submit}><h3>Leave a note</h3><label>Name<input required value={name} maxLength={40} onChange={e=>setName(e.target.value)}/></label><label>Message<textarea required value={message} maxLength={280} rows={4} onChange={e=>setMessage(e.target.value)}/></label><div><button type="button" onClick={()=>{setCompose(false);setStatus('');}}>Cancel</button><button type="submit" disabled={busy}>{busy?'Writing…':'Write note'}</button></div></form>:notes(1)}</div>
 </div><div className={styles.bookTools}>{!compose&&<><button aria-label="Previous page" disabled={page===0} onClick={()=>setPage(p=>p-1)}>←</button><span>{page+1} / {pageCount}</span><button aria-label="Next page" disabled={page+1>=pageCount&&!more||loading} onClick={async()=>{if(page+1<pageCount)setPage(p=>p+1);else if(more){await load(entries[entries.length-1].id);setPage(p=>p+1);}}}>→</button><button className={styles.leaveNote} onClick={()=>setCompose(true)}>Leave a note</button></>}</div>{status&&<p role="status" className={styles.noteStatus}>{status}</p>}
 </div></div>,document.body)}
 </section>;
}
