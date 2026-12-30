import {Interest} from '../lib/content';
import {useEffect,useRef} from 'react';
import styles from '../styles/WorldRefresh.module.scss';
function SpiderLilies(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const canvas=ref.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;let frame=0,last=0,phase=0,gust=0,pointerX=-1000;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const noise=(n:number)=>Math.abs(Math.sin(n*81.928+11)*43758.5453)%1;
 function draw(t:number){const c=ctx!;const w=canvas!.width,h=canvas!.height;c.clearRect(0,0,w,h);for(let i=0;i<34;i++){const x=(i+.5)*w/34+(noise(i+41)-.5)*22,stem=42+noise(i+12)*105,sy=h-stem,sw=Math.sin(t+i*1.6)*(4+gust*16*Math.exp(-Math.abs(x-pointerX)/230)),scale=.55+noise(i+6)*.85;c.strokeStyle=i%3===0?'#766250':'#6c463d';c.lineWidth=1.7;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x-5,sy+stem*.4,x+sw,sy);c.stroke();c.save();c.translate(x+sw,sy);c.scale(scale,scale);for(let j=0;j<7;j++){c.save();c.rotate(j*Math.PI*2/7);c.strokeStyle=['#c52b40','#f74c63','#e3414b'][i%3];c.lineWidth=1.4;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(7,-14,25,-20,32,-7);c.bezierCurveTo(25,-12,14,-6,12,1);c.stroke();c.strokeStyle='#f4938a';c.lineWidth=.65;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(16,-13,31,-19);c.stroke();c.fillStyle='#ffc4a1';c.fillRect(30,-20,2,2);c.restore();}c.fillStyle='#f66b5b';c.beginPath();c.arc(0,0,2.5,0,Math.PI*2);c.fill();c.restore();} }
 function breeze(clientX:number){const bounds=canvas!.getBoundingClientRect();pointerX=(clientX-bounds.left)/bounds.width*canvas!.width;gust=1;}
 const pointer=(e:PointerEvent)=>breeze(e.clientX);
 const touch=(e:TouchEvent)=>{if(e.touches[0])breeze(e.touches[0].clientX);};
 function loop(t:number){if(t-last>25){const dt=last?Math.min(t-last,60):30;phase+=dt*.001*(1+gust*5);gust*=Math.exp(-dt/650);draw(phase);last=t;}frame=requestAnimationFrame(loop);}
 draw(0);if(!reduced){canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerdown',pointer);canvas.addEventListener('touchmove',touch,{passive:true});frame=requestAnimationFrame(loop);}return()=>{cancelAnimationFrame(frame);canvas.removeEventListener('pointermove',pointer);canvas.removeEventListener('pointerdown',pointer);canvas.removeEventListener('touchmove',touch);};
 },[]);
 return <canvas className={styles.lilyCanvas} ref={ref} width={1100} height={190} aria-hidden="true"/>;
}
export default function SideQuests({room}:{room:Interest[]}){
 const anime=room.find(x=>x.label.toLowerCase().includes('anime'))||room.find(x=>x.image==='/assets/kaneki.jpg');
 const items=[...(anime?[anime]:[]),...room.filter(x=>x!==anime&&!x.label.toLowerCase().includes('team'))];
 return <section className={styles.interestsUnified} id="sidequests" aria-label="Interests">
 <div className={styles.interestBackdrop} aria-hidden="true">{anime?.image&&<div className={styles.interestArtwork} aria-hidden="true" style={{backgroundImage:'url("'+anime.image+'")'}}/>}</div>
 <div className={styles.unifiedTrail}>{items.map(item=><article key={item.label} className={styles.interestEntry}>
 <span>{item.label}</span><h3>{item.title.replace(' — Roy Woods',' by Roy Woods')}</h3>
 {item.quip&&<p>{item.quip}</p>}
 {item!==anime&&item.image&&<img src={item.image} alt={item.title}/>}
 {item.title.includes('Roy Woods')&&<a href="https://open.spotify.com/album/5rvBOTHohJZk2aQHPJi6eU" target="_blank" rel="noreferrer">Listen on Spotify ↗</a>}
 </article>)}</div><SpiderLilies/></section>;
}
