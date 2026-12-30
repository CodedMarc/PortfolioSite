import { useEffect, useRef, useState } from 'react';
import styles from '../styles/Playground.module.scss';
const symbols=['◆','✚','✦','●'];
const names=['Diamond','Cross','Star','Circle'];
type Phase='idle'|'show'|'play'|'correct'|'lost'|'won';
export default function PixelChallenge(){
  const [sequence,setSequence]=useState<number[]>([]);
  const [phase,setPhase]=useState<Phase>('idle');
  const [round,setRound]=useState(1);
  const [step,setStep]=useState(0);
  const [lit,setLit]=useState(-1);
  const [best,setBest]=useState(0);
  const live=useRef({phase,step,round});
  const flash=useRef<number>();
  useEffect(()=>{try{setBest(Number(localStorage.getItem('codedmarc:memory-best'))||0);}catch{}return()=>window.clearTimeout(flash.current);},[]);
  function transition(next:Phase){live.current.phase=next;setPhase(next);}
  useEffect(()=>{
    if(phase!=='show')return;
    const timers:number[]=[];
    for(let i=0;i<round;i++){
      timers.push(window.setTimeout(()=>setLit(sequence[i]),350+i*760));
      timers.push(window.setTimeout(()=>setLit(-1),870+i*760));
    }
    timers.push(window.setTimeout(()=>{live.current.step=0;setStep(0);setLit(-1);transition('play');},350+round*760));
    return()=>timers.forEach(t=>window.clearTimeout(t));
  },[phase,round,sequence]);
  useEffect(()=>{
    if(phase!=='correct')return;
    const timer=window.setTimeout(()=>{setLit(-1);live.current.round=round+1;setRound(round+1);transition('show');},650);
    return()=>window.clearTimeout(timer);
  },[phase,round]);
  function start(){
    window.clearTimeout(flash.current);setSequence(Array.from({length:12},()=>Math.floor(Math.random()*4)));live.current={phase:'show',step:0,round:1};setRound(1);setStep(0);setLit(-1);setPhase('show');
  }
  function choose(i:number){
    const game=live.current;
    if(game.phase!=='play')return;
    window.clearTimeout(flash.current);setLit(i);
    flash.current=window.setTimeout(()=>setLit(-1),220);
    if(i!==sequence[game.step]){transition('lost');return;}
    game.step+=1;setStep(game.step);
    if(game.step===game.round){
      const score=game.round;
      setBest(previous=>{const next=Math.max(previous,score);try{localStorage.setItem('codedmarc:memory-best',String(next));}catch{}return next;});
      transition(score===12?'won':'correct');
    }
  }
  return <div id="challenge" className={styles.memory} aria-labelledby="challenge-title">
    <div><h3 id="challenge-title">Pixel Memory</h3><p className={styles.gameIntro}>Watch the pattern, then tap it back.</p>
    <p role="status" className={styles.gameStatus}>{phase==='idle'?'Ready to play?':phase==='show'?'Watch closely!':phase==='play'?'Your turn · '+step+'/'+round:phase==='correct'?'Nice! Next round…':phase==='won'?'All 12 rounds cleared!':'Game over · '+(round-1)+' rounds cleared'}</p>
    <p className={styles.highScore}>Personal best: {best}/12</p>
    <button type="button" className={styles.primary} onClick={start}>{phase==='idle'?'Start game ▸':'Restart ↻'}</button></div>
    <div className={styles.tiles} aria-label="Memory game tiles">{symbols.map((symbol,i)=><button type="button" key={i} aria-label={names[i]} data-lit={lit===i} disabled={phase!=='play'} onClick={()=>choose(i)} className={styles.tile+' '+(lit===i?styles.lit:'')}>{symbol}</button>)}</div>
  </div>;
}
