import { useState } from 'react';
import styles from '../styles/Playground.module.scss';
export default function Bugs(){
  const [squashed,setSquashed]=useState<number[]>([]);
  return <div className={styles.bugField}>
    {[0,1,2].map(i=><button key={i} type="button" aria-label={squashed.includes(i)?'Bug fixed':'Squash flying bug '+(i+1)} disabled={squashed.includes(i)} className={styles.bug+' '+(squashed.includes(i)?styles.splatted:'')} style={{top:(15+i*29)+'%',animationDelay:(-i*8)+'s'}} onClick={()=>setSquashed(old=>old.includes(i)?old:[...old,i])}><i/><b>{squashed.includes(i)?'SPLAT!':''}</b></button>)}
    <span className={styles.srOnly} role="status">{squashed.length} of 3 bugs fixed.</span>
  </div>;
}
