import { useCallback, useEffect, useRef, useState } from 'react';
import { Choice, PollResult } from '../lib/polls';
import {Poll} from '../lib/content';


import styles from '../styles/Arcade.module.scss';

const key = (id: string) => 'codedmarc:poll:' + id;
function read(id:string): Choice | null {
  try { const value=localStorage.getItem(key(id)); return value==='0'?0:value==='1'?1:null; } catch { return null; }
}
function persist(id:string,choice:Choice) { try { localStorage.setItem(key(id),String(choice)); } catch {} }
function valid(data:PollResult) { return (data.choice===0||data.choice===1) && Array.isArray(data.counts) && data.counts.length===2 && data.counts.every(n=>Number.isSafeInteger(n)&&n>=0) && data.counts[data.choice]>0; }

export default function WouldYouRather({polls}:{polls:Poll[]}) {
  const [index,setIndex]=useState(0);
  const [choices,setChoices]=useState<Record<string,Choice>>({});
  const [results,setResults]=useState<Record<string,PollResult>>({});
  const pending=useRef(new Set<string>());
  const currentChoices=useRef<Record<string,Choice>>({});
  const poll=polls[Math.min(index,polls.length-1)];
  const remember=useCallback((id:string,choice:Choice)=>{
    currentChoices.current[id]=choice;persist(id,choice);setChoices(previous=>({...previous,[id]:choice}));
  },[]);
  const accept=useCallback((id:string,data:PollResult)=>{
    if(valid(data)){remember(id,data.choice as Choice);setResults(previous=>({...previous,[id]:data}));}
  },[remember]);
  const sync=useCallback(async (id:string,choice:Choice)=>{
    if(pending.current.has(id)) return;
    pending.current.add(id);
    try {
      const response=await fetch('/api/poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,choice})});
      if(response.ok) accept(id,await response.json());
    } catch {} finally { pending.current.delete(id); }
  },[accept]);
  useEffect(()=>{
    const id=poll.id;
    const saved=read(id);
    if(saved!==null && currentChoices.current[id]===undefined) remember(id,saved);
    const controller=new AbortController();
    fetch('/api/poll?id='+encodeURIComponent(id),{signal:controller.signal,cache:'no-store'})
      .then(async response=>{if(!response.ok) return;const data:PollResult=await response.json();if(controller.signal.aborted)return;if(valid(data))accept(id,data);else if(currentChoices.current[id]!==undefined)void sync(id,currentChoices.current[id]);})
      .catch(()=>{});
    return()=>controller.abort();
  },[poll.id,remember,accept,sync]);
  function vote(choice:Choice) {
    if(currentChoices.current[poll.id]!==undefined) return;
    remember(poll.id,choice);void sync(poll.id,choice);
  }
  const selected=choices[poll.id];
  const result=results[poll.id];
  const total=result?.counts?result.counts[0]+result.counts[1]:0;
  const first=total&&result?.counts?Math.round(result.counts[0]*100/total):0;
  const voted=selected!==undefined;
  return <div className={styles.versus}>
    <div className={styles.versusTop}><span>Question {index+1} of {polls.length}</span><div>{polls.map((p,i)=><button key={p.id} aria-label={'Question '+(i+1)} aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}/>)}</div></div>
    <div className={styles.versusBoard} key={poll.id}>
      {poll.choices.map((label,i)=>{const percent=i===0?first:100-first;return <button type="button" key={i} aria-pressed={selected===i} disabled={voted} className={styles.versusChoice} data-selected={selected===i} onClick={()=>vote(i as Choice)}>
       <span className={styles.choiceLetter}>{i===0?'A':'B'}</span><strong>{label}</strong>{total>0&&<div className={styles.voteResult}><span>{percent}%</span><i style={{width:percent+'%'}}/></div>}{voted&&selected===i&&<small>Your choice ✓</small>}
      </button>;})}
      <span className={styles.or}>OR</span>
    </div>
    <div className={styles.versusBottom}><button type="button" disabled={index===0} onClick={()=>setIndex(index-1)}>← Previous</button><span role="status">{voted?(total>0?total+' '+(total===1?'vote':'votes'):'Choice saved on this device'):''}</span><button type="button" onClick={()=>setIndex((index+1)%polls.length)}>{index===polls.length-1?'Start again ↻':'Next →'}</button></div>
  </div>;
}
