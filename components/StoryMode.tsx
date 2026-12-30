import {createPortal} from 'react-dom';
import {useState} from 'react';
import {Story,StoryCategory,storyCategories,storyCategory} from '../lib/content';
import Scenery from './Scenery';
import base from '../styles/Playground.module.scss';
import styles from '../styles/WorldRefresh.module.scss';
export default function StoryMode({stories}:{stories:Story[]}){
 const [category,setCategory]=useState<StoryCategory|null>(null);
 const [selected,setSelected]=useState<number|null>(null);
 const s=selected===null?null:stories[selected];
 const memories=stories.map((memory,index)=>({memory,index})).filter(({memory})=>category!==null&&storyCategory(memory)===category);
 return <section id="story" className={base.world+' '+styles.story} aria-labelledby="story-title"><Scenery scene="cave"/>
 <div className={styles.inner}><h2 id="story-title" className={styles.heading}>Story Mode</h2>
 {category===null?<div className={styles.route+' '+styles.categoryRoute}>
 {storyCategories.map(name=><article className={styles.stop} key={name}>
 <div className={styles.routeMark} aria-hidden="true"><span/></div>
 <button type="button" className={styles.memoryStop} aria-label={'Open '+name+' category'} onClick={()=>setCategory(name)}>
 <div className={styles.memoryCaption}><span>{stories.filter(s=>storyCategory(s)===name).length} {stories.filter(s=>storyCategory(s)===name).length===1?'memory':'memories'}</span><h3>{name}</h3><span className={styles.readMemory}>View memories ↗</span></div>
 </button></article>)}
 </div>:<>
 <div className={styles.chapterBar}><button type="button" onClick={()=>setCategory(null)}>◀ Categories</button><h3>{category}</h3></div>
 {memories.length===0?<p>No memories yet.</p>:<div className={styles.route} data-single={memories.length===1}>
 {memories.map(({memory,index})=><article className={styles.stop} key={index}>
 <div className={styles.routeMark} aria-hidden="true"><span/></div>
 <button type="button" className={styles.memoryStop} onClick={()=>setSelected(index)} aria-label={'Open memory: '+memory.title}>
 {memory.image&&<img src={memory.image} alt="" className={styles.memoryPhoto}/>}
 <div className={styles.memoryCaption}>{memory.year&&memory.year!==category&&<span>{memory.year}</span>}<h3>{memory.title}</h3><span className={styles.readMemory}>View memory ↗</span></div>
 </button></article>)}
 </div>}</>}</div>
 {s&&createPortal(<div className={styles.overlay} onClick={()=>setSelected(null)}><div role="dialog" aria-modal="true" aria-label={s.title} className={styles.memoryDetail} onClick={e=>e.stopPropagation()}>
 <button className={styles.x} aria-label="Close memory" onClick={()=>setSelected(null)}>×</button>
 {s.image&&<img src={s.image} alt={s.title}/>}<div><span>{s.year}</span><h3>{s.title}</h3><p>{s.text}</p></div>
 </div></div>,document.body)}
 </section>;
}
