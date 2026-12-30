import { useState } from 'react';
import Scenery from './Scenery';
import styles from '../styles/Playground.module.scss';

const objects = [
 {id:'film',label:'Movie',title:'Dune 3',caption:'Last movie watched',quip:'Mentally still on Arrakis.',symbol:'◐'},
 {id:'game',label:'Game',title:'GTA VI',caption:'Currently playing',quip:'The side missions are becoming the main missions.',symbol:'▣'},
 {id:'sports',label:'Sports',title:'My teams',caption:'The sports corner',quip:'I have chosen suffering in multiple time zones.',symbol:'★'},
 {id:'anime',label:'Anime',title:'Death Note · Tokyo Ghoul · Solo Leveling',caption:'Favorite anime',quip:'A perfectly normal collection of protagonists.',symbol:'✦'},
 {id:'record',label:'Music',title:'Knows About Me — Roy Woods',caption:'In rotation',quip:'The track belongs on the late-night playlist.',symbol:'♫'},
] as const;
export default function SideQuests(){
 const [selected,setSelected]=useState(0);
 const item=objects[selected];
 return <section className={styles.world+' '+styles.lounge} id="sidequests" aria-labelledby="side-title">
   <Scenery scene="lounge"/>
   <div className={styles.section}>
    <h2 id="side-title" className={styles.heading}>My room</h2>
    <p className={styles.roomHint}>Poke around. Make yourself at home.</p>
    <div className={styles.room}>
      <div className={styles.roomObjects} aria-label="Explore Marc's room">
        {objects.map((o,i)=><button key={o.id} type="button" className={styles.roomObject+' '+styles[o.id]} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span className={styles.objectArt} aria-hidden="true"><i/><b/><em>{o.symbol}</em></span><span>{o.label}</span></button>)}
      </div>
      <div className={styles.inspect} aria-live="polite">
        <span>{item.caption}</span><h3>{item.title}</h3>
        {item.id==='sports'&&<div className={styles.teamLines}><p>NBA / Golden State Warriors & San Antonio Spurs</p><p>NFL / Dallas Cowboys & Buffalo Bills</p></div>}
        {item.id==='anime'&&<a href="#notebook">Enter the next room →</a>}
        {item.id==='record'&&<a href="https://open.spotify.com/search/Knows%20About%20Me%20Roy%20Woods" target="_blank" rel="noreferrer">Find the track on Spotify ↗</a>}
        <p>{item.quip}</p>
      </div>
    </div>
   </div>
 </section>;
}
