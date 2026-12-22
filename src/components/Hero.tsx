import { PERSONAL_INFO } from '@/utils/constants';

/**
 * Banner hero: the head leads with the first line of the argument, taken
 * from the owner's own copy; the network scene sits behind on the right.
 */
export default function Hero() {
  return (
    <section id="home" aria-labelledby="home-title" className="relative">
      <div className="container flex min-h-[60svh] flex-col justify-center pb-3xl pt-[calc(72px+var(--space-4xl))]">
        <div className="settle max-w-[44rem]">
          <h1 id="home-title" className="max-w-[14ch]">
            Software that keeps working after the demo.
          </h1>
          <p className="lead mt-lg text-ink-2">
            {PERSONAL_INFO.fullName}, {PERSONAL_INFO.tagline.charAt(0).toLowerCase() + PERSONAL_INFO.tagline.slice(1)}.
          </p>
          <div className="mt-xl flex flex-wrap gap-sm">
            <a href="#projects" className="btn btn--primary">
              See the work
            </a>
            <a href={PERSONAL_INFO.resumeUrl} target="_blank" rel="noreferrer" className="btn btn--secondary">
              Download résumé
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
