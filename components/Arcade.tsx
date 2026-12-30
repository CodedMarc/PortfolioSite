import {useEffect,useRef,useState} from 'react';
import PixelChallenge from './PixelChallenge';
import Blackjack from './Blackjack';
import CasinoRoulette from './CasinoRoulette';
import WouldYouRather from './WouldYouRather';
import {Poll} from '../lib/content';
import styles from '../styles/Arcade.module.scss';
import world from '../styles/WorldRefresh.module.scss';
type Game='memory'|'blackjack'|'russian'|'roulette'|'would-you-rather';
const games:{id:Game;name:string;desc:string}[]=[{id:'would-you-rather',name:'Would You Rather',desc:'Two choices. Your call.'},{id:'memory',name:'Pixel Memory',desc:'Repeat the lights'},{id:'blackjack',name:'Blackjack',desc:'Beat the dealer'},{id:'roulette',name:'Roulette',desc:'Spin the casino wheel'},{id:'russian',name:'Russian Roulette',desc:'Western-themed game of chance'}];
const money=(v:number)=>'$'+v.toFixed(2);
function WesternGun(){return <div className={styles.westernGun} aria-hidden="true"><i/><b/><span/><em/><small/></div>;}
function RussianRoulette({balance,change,onBusy}:{balance:number;change:(d:number)=>boolean;onBusy:(b:boolean)=>void}){
 const [stake,setStake]=useState(10),[result,setResult]=useState(''),[busy,setBusy]=useState(false),[bust,setBust]=useState(false);const lock=useRef(false),timer=useRef<ReturnType<typeof setTimeout>>();
 useEffect(()=>()=>{clearTimeout(timer.current);onBusy(false);},[onBusy]);
 function spin(){if(lock.current||!change(-stake))return;lock.current=true;setBusy(true);onBusy(true);setResult('');setBust(false);const safe=Math.random()>=1/6;if(safe)change(stake*1.2);timer.current=setTimeout(()=>{setBust(!safe);setResult(safe?'Safe · +'+money(stake*.2):'Bust · Lost '+money(stake));setBusy(false);lock.current=false;onBusy(false);},950);}
 return <div className={styles.westernTable}><div className={styles.westernStage} data-spinning={busy} data-bust={bust}><div className={styles.westernSun}/><div className={styles.westernHills}/><WesternGun/>{bust&&<div className={styles.bustAnimation} aria-hidden="true"><span className={styles.bang}>BANG!</span><div className={styles.gameOver}><div className={styles.pixelSkull}>{['0111110','1111111','1101011','1101011','1111111','0111110','0101010'].join('').split('').map((v,i)=><i key={i} data-filled={v==='1'}/>)}</div><strong>GAME OVER</strong></div></div>}<div className={styles.westernResult} role="status">{busy?'Spinning…':result||'Take a chance'}</div></div><div className={styles.tableControls}><p>Five safe outcomes, one bust. Safe pays 20% of your cash stake.</p><div className={styles.actions}>{[5,10,20,50].map(n=><button key={n} className={styles.chip} aria-pressed={stake===n} disabled={busy||balance<n} onClick={()=>setStake(n)}>{money(n)}</button>)}<button className={styles.deal} disabled={busy||balance<stake} onClick={spin}>{busy?'Spinning…':'Spin '+money(stake)}</button></div></div></div>;
}
function Art({id}:{id:Game}){switch(id){case 'would-you-rather':return <div className={styles.versusArt}><span>A</span><b>OR</b><span>B</span></div>;case 'memory':return <div className={styles.miniTiles}><i/><i/><i/><i/></div>;case 'blackjack':return <div className={styles.cardArt}><span>A♠</span><b>K♥</b></div>;case 'roulette':return <div className={styles.miniRoulette}><i/></div>;default:return <WesternGun/>;}}
export default function Arcade({polls}:{polls:Poll[]}){
 const [game,setGame]=useState<Game|null>(null),[balance,setBalance]=useState(100),[busy,setBusy]=useState(false);const wallet=useRef(100),panel=useRef<HTMLDivElement>(null);
 useEffect(()=>{try{const saved=localStorage.getItem('codedmarc:arcade-balance');if(saved!==null){const value=Number(saved);if(Number.isFinite(value)&&value>=0){wallet.current=value;setBalance(value);}}}catch{}},[]);
 function change(delta:number){const value=Math.round((wallet.current+delta)*100)/100;if(value<0)return false;wallet.current=value;setBalance(value);try{localStorage.setItem('codedmarc:arcade-balance',String(value));}catch{}return true;}
 function open(id:Game){if(busy)return;setGame(id);}
 useEffect(()=>{if(game)panel.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});},[game]);
 return <section id="arcade" className={world.arcade+' '+styles.arcade} aria-labelledby="arcade-title"><div className={world.inner}><div className={styles.header}><h2 id="arcade-title" className={world.heading}>Arcade</h2><div className={styles.cash}><span>Cash</span><strong>{money(balance)}</strong><button disabled={busy} onClick={()=>{if(confirm('Reset arcade cash to $100?'))change(100-wallet.current);}}>Reset</button></div></div>
 <div className={styles.gameList}>{games.map(g=><button key={g.id} className={styles.gameCard} data-current={game===g.id} disabled={busy} onClick={()=>open(g.id)}><div className={styles.gameArt} data-game={g.id}><Art id={g.id}/></div><div><h3>{g.name}</h3><span>{g.desc}</span></div><strong>{game===g.id?'Playing':'Play →'}</strong></button>)}</div>
 {game&&<div className={styles.inlineGame} ref={panel} key={game}><div className={styles.gameHeader}><h3>{games.find(g=>g.id===game)?.name}</h3><span>Cash {money(balance)}</span><button type="button" disabled={busy} onClick={()=>{setGame(null);document.getElementById('arcade')?.scrollIntoView({behavior:'smooth'});}}>Close game ×</button></div>{game==='memory'?<PixelChallenge/>:game==='blackjack'?<Blackjack balance={balance} change={change} onBusy={setBusy}/>:game==='roulette'?<CasinoRoulette balance={balance} change={change} onBusy={setBusy}/>:game==='russian'?<RussianRoulette balance={balance} change={change} onBusy={setBusy}/>:<WouldYouRather polls={polls}/>}</div>}
 </div></section>;
}
