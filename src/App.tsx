import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Submissions from '@/components/Submissions';
import Experience from '@/components/Experience';
import About from '@/components/About';
import Skills from '@/components/Skills';
import LeetCode from '@/components/LeetCode';
import Recognition from '@/components/Recognition';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { useLeetCode } from '@/hooks/useLeetCode';

// three.js is the heaviest dependency; load it after the text has painted.
const NetworkScene = lazy(() => import('@/components/NetworkScene'));

/** Weighted smooth scrolling. Skipped entirely under reduced motion. */
function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -88 }, lerp: 0.1 });
    return () => lenis.destroy();
  }, []);
}

// The work leads; About follows once that credibility is established.
function HomePage() {
  const leetcode = useLeetCode();

  return (
    <>
      <Hero />
      <Submissions />
      <Experience />
      <Skills />
      <About />
      <LeetCode stats={leetcode.stats} loading={leetcode.loading} error={leetcode.error} />
      <Recognition />
      <Contact />
    </>
  );
}

export default function App() {
  useSmoothScroll();

  return (
    <>
      <Suspense fallback={null}>
        <NetworkScene />
      </Suspense>
      <a
        href="#projects"
        className="btn btn--primary visually-hidden focus:fixed focus:left-md focus:top-md focus:z-nav focus:h-auto focus:w-auto focus:[clip-path:none]"
      >
        Skip to the work
      </a>
      <Navbar />
      <main>
        <Routes>
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
