import type { NextPage } from 'next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import WouldYouRather from '../components/WouldYouRather';
import Footer from '../components/Footer';

const Home: NextPage = () => (
  <div id="index">
    <Navbar />
    <main>
      <Hero />
      <About />
      <WouldYouRather />
    </main>
    <Footer />
  </div>
);

export default Home;
