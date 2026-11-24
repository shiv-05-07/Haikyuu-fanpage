import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Story from '@/components/Story';
import CharacterArchive from '@/components/CharacterArchive';
import Rivalries from '@/components/Rivalries';
import Timeline from '@/components/Timeline';
import Gallery from '@/components/Gallery';
import FanQuiz from '@/components/FanQuiz';
import Footer from '@/components/Footer';
import ParallaxSection from '@/components/ParallaxSection';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F5F2EA] dark:bg-[#101010] text-neutral-900 dark:text-neutral-100 selection:bg-[#F26A21] selection:text-white overflow-x-hidden">
      <Navbar />
      <Hero />
      <ParallaxSection>
        <Story />
      </ParallaxSection>
      <ParallaxSection>
        <CharacterArchive />
      </ParallaxSection>
      <ParallaxSection>
        <Rivalries />
      </ParallaxSection>
      <ParallaxSection>
        <Timeline />
      </ParallaxSection>
      <ParallaxSection>
        <Gallery />
      </ParallaxSection>
      <ParallaxSection>
        <FanQuiz />
      </ParallaxSection>
      <Footer />
    </main>
  );
}
