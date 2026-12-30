import Scenery from './Scenery';
import styles from '../styles/Playground.module.scss';

export default function SideQuests() {
  return <section className={styles.world+' '+styles.lounge} id="sidequests" aria-labelledby="side-title">
    <Scenery scene="lounge" />
    <div className={styles.section}>
      <h2 id="side-title" className={styles.heading}>Side Quests</h2>
      <div className={styles.shelf}>
        <div className={styles.mediaRow}>
          <div className={styles.movieArt} aria-hidden="true"><i/><b/></div>
          <div><span>Last movie watched</span><h3>Dune 3</h3></div>
        </div>
        <div className={styles.mediaRow}>
          <div className={styles.recordArt} aria-hidden="true"><i/><b/><span className={styles.equalizer}>{[0,1,2,3].map(n=><em key={n}/>)}</span></div>
          <div><span>Currently in rotation</span><h3>Knows About Me</h3><p>Roy Woods</p></div>
        </div>
        <div className={styles.mediaRow}>
          <div className={styles.gameArt} aria-hidden="true"><i/><b/></div>
          <div><span>Currently playing</span><h3>GTA VI</h3></div>
        </div>
        <div className={styles.sportsRow}>
          <div><span>NBA</span><h3 className={styles.warriors}>Golden State Warriors</h3><h3 className={styles.spurs}>San Antonio Spurs</h3></div>
          <div><span>NFL</span><h3 className={styles.cowboys}>Dallas Cowboys</h3><h3 className={styles.bills}>Buffalo Bills</h3></div>
        </div>
        <div className={styles.animeRow}><span>Favorite anime</span><ul><li>Death Note</li><li>Tokyo Ghoul</li><li>Solo Leveling</li></ul></div>
      </div>
    </div>
  </section>;
}
