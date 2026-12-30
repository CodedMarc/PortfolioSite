import type { NextPage } from 'next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import StoryMode from '../components/StoryMode';
import WouldYouRather from '../components/WouldYouRather';
import PixelChallenge from '../components/PixelChallenge';
import styles from '../styles/Playground.module.scss';

const Home: NextPage = () => (
  <div id="index">
    <Navbar />
    <main>
      <Hero />
      <StoryMode />
      <WouldYouRather />
      <PixelChallenge />
    </main>
    <footer className={styles.footer}>
      <span>CodedMarc © {new Date().getFullYear()}</span>
      <a href="https://github.com/CodedMarc">GitHub ↗</a>
      <a href="#Hero">Back to top ↑</a>
    </footer>
  </div>
);
export default Home;
