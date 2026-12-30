import { useRef, useState } from 'react';
import styles from '../styles/Playground.module.scss';
export default function Radio(){
 const audio=useRef<HTMLAudioElement>(null);
 const [playing,setPlaying]=useState(false);
 const [failed,setFailed]=useState(false);
 const [volume,setVolume]=useState(.45);
 async function toggle(){
  const player=audio.current;if(!player)return;
  if(!player.paused){player.pause();return;}
  try{setFailed(false);player.volume=volume;await player.play();}catch{setFailed(true);}
 }
 return <div className={styles.radio}>
  <audio ref={audio} src="/assets/night-radio.mp3" preload="none" loop onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}/>
  <button type="button" onClick={toggle} aria-label={playing?'Pause site music':'Play site music'} aria-pressed={playing}><span aria-hidden="true">{playing?'Ⅱ':'▶'}</span><span>{playing?'Radio on':'Play music'}</span></button>
  {playing&&<label className={styles.volume}><span className={styles.srOnly}>Music volume</span><input type="range" min="0" max="1" step=".05" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);if(audio.current)audio.current.volume=v;}}/></label>}
  {failed&&<span role="status">Audio unavailable</span>}
 </div>;
}
