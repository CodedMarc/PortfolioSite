import {createPortal} from 'react-dom';
import {useState} from 'react';
import {Story} from '../lib/content';
import Scenery from './Scenery';
import base from '../styles/Playground.module.scss';
import styles from '../styles/WorldRefresh.module.scss';
export default function StoryMode({stories}:{stories:Story[]}){
 const [selected,setSelected]=useState<number|null>(null);
 const s=selected===null?null:stories[selected];
 return <section id="story" className={base.world+' '+styles.story} aria-labelledby="story-title"><Scenery scene="cave"/>
 <div className={styles.inner}><h2 id="story-title" className={styles.heading}>Story Mode</h2>
 <div className={styles.route}>
 {stories.map((memory,i)=><article key={i} className={styles.stop}>
 <div className={styles.routeMark} aria-hidden="true"><span/></div>
 <button type="button" className={styles.memoryStop} onClick={()=>setSelected(i)} aria-label={'Open memory: '+memory.title}>
 {memory.image&&<img src={memory.image} alt="" className={styles.memoryPhoto}/>}
 <div className={styles.memoryCaption}><span>{memory.year}</span><h3>{memory.title}</h3><span className={styles.readMemory}>View memory ↗</span></div>
 </button></article>)}
 </div></div>
 {s&&createPortal(<div className={styles.overlay} onClick={()=>setSelected(null)}><div role="dialog" aria-modal="true" aria-label={s.title} className={styles.memoryDetail} onClick={e=>e.stopPropagation()}>
 <button className={styles.x} aria-label="Close memory" onClick={()=>setSelected(null)}>×</button>
 {s.image&&<img src={s.image} alt={s.title}/>}<div><span>{s.year}</span><h3>{s.title}</h3><p>{s.text}</p></div>
 </div></div>,document.body)}
 </section>;
}
