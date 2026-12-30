import {useState} from 'react';
import {Story} from '../lib/content';
import Scenery from './Scenery';
import styles from '../styles/Playground.module.scss';
export default function StoryMode({stories}:{stories:Story[]}){
 const [index,setIndex]=useState(0), n=Math.min(index,stories.length-1),s=stories[n];
 return <section id="story" className={styles.world+' '+styles.cave} aria-labelledby="story-title"><Scenery scene="cave"/><div className={styles.section}>
 <h2 id="story-title" className={styles.heading}>Story Mode</h2><div className={styles.memoryJournal}>
 <div className={styles.photoFrame}>{s.image?<img src={s.image} alt={s.title}/>:<div className={styles.photoPlaceholder}><span>▧</span><p>Photos coming soon</p></div>}</div>
 <div className={styles.dialogue}><div className={styles.dialogueTop}><span>{s.year}</span><span>{n+1} / {stories.length}</span></div><h3>{s.title}</h3><p className={styles.storyText}>{s.text}</p>
 <div className={styles.controls}><button disabled={n===0} onClick={()=>setIndex(n-1)}>← Back</button><button className={styles.primary} onClick={()=>setIndex((n+1)%stories.length)}>Next memory →</button></div></div></div>
 <div className={styles.chapters}>{stories.map((x,i)=><button key={i} aria-label={x.title} aria-current={i===n?'step':undefined} className={i===n?styles.activeChapter:''} onClick={()=>setIndex(i)}/>)}</div>
 </div></section>;
}
