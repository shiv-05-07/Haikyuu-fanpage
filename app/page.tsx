import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Story from '@/components/Story';
import CharacterArchive from '@/components/CharacterArchive';
import Rivalries from '@/components/Rivalries';
import Timeline from '@/components/Timeline';
import Gallery from '@/components/Gallery';
import FanQuiz from '@/components/FanQuiz';
import Footer from '@/components/Footer';
import AssetPreloader from '@/components/AssetPreloader';
import { EditorialMarquee } from '@/components/MotionSystem';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col paper-canvas text-[var(--text-primary)] selection:bg-[var(--accent-primary)] selection:text-[var(--accent-on-primary)] overflow-x-clip">
      <AssetPreloader />
      <Navbar />
      <Hero />
      <EditorialMarquee />
      <Story />
      <CharacterArchive />
      <Rivalries />
      <Timeline />
      <Gallery />
      <FanQuiz />
      <Footer />
    </main>
  );
}
