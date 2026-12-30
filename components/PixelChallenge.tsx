import {useEffect,useRef,useState} from 'react';
import styles from '../styles/WorldRefresh.module.scss';
import {acceptTap,Phase} from '../lib/memory';
const colors=['Pink','Blue','Yellow','Green'];
export default function PixelChallenge(){
 const [phase,setPhase]=useState<Phase>('idle'),[round,setRound]=useState(1),[step,setStep]=useState(0),[lit,setLit]=useState(-1),[best,setBest]=useState(0);
 const game=useRef({phase:'idle' as Phase,sequence:[] as number[],step:0,round:1,last:-1,lastAt:0});const timers=useRef<ReturnType<typeof setTimeout>[]>([]),flash=useRef<ReturnType<typeof setTimeout>>();
 function clear(){timers.current.forEach(clearTimeout);timers.current=[];clearTimeout(flash.current);}
 useEffect(()=>{try{setBest(Number(localStorage.getItem('codedmarc:memory-best'))||0);}catch{}return clear;},[]);
 function transition(p:Phase){game.current.phase=p;setPhase(p);}
 function show(r:number){clear();game.current.round=r;game.current.step=0;game.current.last=-1;game.current.lastAt=0;setRound(r);setStep(0);setLit(-1);transition('show');for(let i=0;i<r;i++){timers.current.push(setTimeout(()=>setLit(game.current.sequence[i]),350+i*700),setTimeout(()=>setLit(-1),820+i*700));}timers.current.push(setTimeout(()=>{setLit(-1);transition('play');},350+r*700));}
 function start(){game.current.sequence=Array.from({length:12},()=>Math.floor(Math.random()*4));show(1);}
 function hit(i:number){const g=game.current;const outcome=acceptTap(g,i,performance.now());if(outcome==='ignored')return;clearTimeout(flash.current);setLit(i);flash.current=setTimeout(()=>setLit(-1),150);if(outcome==='wrong'){transition('lost');return;}setStep(g.step);if(outcome==='complete'){const score=g.round;setBest(b=>{const n=Math.max(b,score);try{localStorage.setItem('codedmarc:memory-best',String(n));}catch{}return n;});if(score===12)transition('won');else{transition('correct');timers.current.push(setTimeout(()=>show(score+1),650));}}}
 return <div className={styles.memoryGame}><div className={styles.memoryHeader}><span>Round {round} / 12</span><span>Best {best}</span></div><p role="status">{phase==='idle'?'Watch the lights, then repeat the sequence.':phase==='show'?'Watch the pattern…':phase==='play'?'Your turn · '+step+'/'+round:phase==='correct'?'Nice! Next round…':phase==='won'?'All rounds cleared!':'Game over · '+(round-1)+' rounds cleared'}</p><div className={styles.memoryTiles}>{colors.map((color,i)=><button key={color} type="button" aria-label={color} data-lit={lit===i} className={styles.memoryTile} disabled={phase!=='play'} onPointerDown={e=>{if(e.button===0){e.preventDefault();hit(i);}}} onClick={e=>{if(e.detail===0)hit(i);}}><span/></button>)}</div><button className={styles.gameButton} onClick={start}>{phase==='idle'?'Start game':'Restart'}</button></div>;
}
