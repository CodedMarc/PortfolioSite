import {Interest} from '../lib/content';
import base from '../styles/Playground.module.scss';
import styles from '../styles/WorldRefresh.module.scss';

export default function SideQuests({room}:{room:Interest[]}){
 const anime=room[3];
 return <section className={styles.room} id="sidequests" aria-labelledby="side-title">
 <div className={styles.roomArt} style={{backgroundImage:anime.image?'url("'+anime.image+'")':undefined}} aria-hidden="true"/>
 <div className={styles.roomTint}/>
 <div className={base.lilies+' '+styles.roomFlowers} aria-hidden="true">{Array.from({length:30},(_,n)=><div key={n} className={base.lily} style={{left:((n*17+4)%100)+'%',height:(35+n%5*18)+'px',animationDelay:(-n*.7)+'s'}}><span>{[0,1,2,3,4,5].map(j=><i key={j} style={{transform:'rotate('+j*60+'deg)'}}/>)}</span></div>)}</div>
 <div className={styles.inner}><h2 className={styles.heading} id="side-title">My Room</h2>
 <div className={styles.roomList}>{room.map((item,i)=><article className={styles.roomRow} key={i}>
 <span className={styles.roomLabel}>{item.label}</span><div>
 {i===2?<><h3>NBA <span>{item.title}</span></h3>{item.detail&&<h3>NFL <span>{item.detail.replace(/^NFL:\s*/,'')}</span></h3>}</>:<h3>{item.title}</h3>}
 {i!==2&&item.detail&&<p>{item.detail}</p>}{item.quip&&<p>{item.quip}</p>}
 {i===4&&<a className={styles.listen} href="https://open.spotify.com/album/5rvBOTHohJZk2aQHPJi6eU" target="_blank" rel="noreferrer">Listen on Spotify ↗</a>}
 {i!==3&&item.image&&<img className={styles.roomPhoto} src={item.image} alt={item.title}/>}
 </div></article>)}</div></div></section>;
}
