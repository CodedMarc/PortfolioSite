import type { NextPage } from 'next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import StoryMode from '../components/StoryMode';
import WouldYouRather from '../components/WouldYouRather';
import CaveBugs from '../components/CaveBugs';
import styles from '../styles/Playground.module.scss';

const Home: NextPage = () => (
  <div id="index">
    <Navbar />
    <main>
      <Hero />
      <div className={styles.underground}>
        <div className={styles.surfaceEdge} aria-hidden="true" />
        <StoryMode />
        <div className={styles.deepCave}>
          <CaveBugs />
          <WouldYouRather />
        </div>
      </div>
    </main>
    <footer className={styles.footer}>CodedMarc</footer>
  </div>
);
export default Home;
