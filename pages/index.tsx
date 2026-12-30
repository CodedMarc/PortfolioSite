import type { NextPage } from 'next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import StoryMode from '../components/StoryMode';
import WouldYouRather from '../components/WouldYouRather';
import Projects from '../components/Projects';
import SideQuests from '../components/SideQuests';
import Bugs from '../components/Bugs';
import PixelChallenge from '../components/PixelChallenge';
import styles from '../styles/Playground.module.scss';

const Home: NextPage = () => (
  <div id="index">
    <Navbar />
    <main>
      <Hero />
      <StoryMode />
      <Projects />
      <WouldYouRather />
      <PixelChallenge />
      <SideQuests />
    </main>
    <Bugs />
    <footer className={styles.footer}>
      <span>© {new Date().getFullYear()} CodedMarc</span>
    </footer>
  </div>
);
export default Home;

