import {Interest} from '../lib/content';
import styles from '../styles/Playground.module.scss';
export default function SideQuests({room}:{room:Interest[]}){
 return <section className={styles.world+' '+styles.lounge+' '+styles.newRoom} id="sidequests" aria-labelledby="side-title">
 <div className={styles.section}><h2 id="side-title" className={styles.heading}>My Room</h2>
 <div className={styles.roomLayout}>{room.map((item,i)=><article className={styles.roomItem+' '+(i===3?styles.animeFeature:'')} key={i}>
 {item.image&&<img className={styles.interestImage} src={item.image} alt={i===3?'Ken Kaneki from Tokyo Ghoul':item.title}/>}
 {i===3&&<div className={styles.lilies} aria-hidden="true">{Array.from({length:12},(_,n)=><div key={n} className={styles.lily} style={{left:((n*17+4)%100)+'%',height:(35+n%4*15)+'px',animationDelay:(-n*.7)+'s'}}><span>{[0,1,2,3,4,5].map(j=><i key={j} style={{transform:'rotate('+j*60+'deg)'}}/>)}</span></div>)}</div>}
 <div className={styles.interestText}><span>{item.label}</span><h3>{item.title}</h3>{item.detail&&<p>{item.detail}</p>}<p>{item.quip}</p>{i===4&&<a className={styles.spotifyLink} href="https://open.spotify.com/album/5rvBOTHohJZk2aQHPJi6eU" target="_blank" rel="noreferrer">Listen on Spotify ↗</a>}</div></article>)}</div>
 </div></section>;
}
