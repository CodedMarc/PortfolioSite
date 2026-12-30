import Scenery from './Scenery';
import styles from '../styles/Playground.module.scss';

export default function Projects() {
  return <section className={styles.world+' '+styles.workshop} id="projects" aria-labelledby="projects-title">
    <Scenery scene="workshop"/>
    <div className={styles.section}>
      <h2 id="projects-title" className={styles.heading}>Projects</h2>
      <div className={styles.workbench}>
        <div className={styles.monitor} aria-hidden="true"><i/><i/><i/><b>_</b></div>
        <div><p>Projects are being updated.</p><p>Check back soon.</p></div>
      </div>
    </div>
  </section>;
}
