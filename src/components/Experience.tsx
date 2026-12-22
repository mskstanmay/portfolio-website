import { useEffect, useRef } from 'react';
import Section from './SectionHeading';
import { EXPERIENCE } from '@/utils/constants';

/**
 * Midnight's one moving line: a 2px meter beside the roles that fills in
 * step with scrolling. Transform only.
 */
function useScrollMeter() {
  const trackRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!track || !fill) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = track.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return { trackRef, fillRef };
}

export default function Experience() {
  const { trackRef, fillRef } = useScrollMeter();

  return (
    <Section id="experience" title="Where I've worked">
      <div className="relative pl-lg md:pl-xl">
        <span className="absolute bottom-0 left-0 top-0 w-[2px] bg-rule-2" aria-hidden="true" />
        <span ref={fillRef} className="absolute bottom-0 left-0 top-0 w-[2px] origin-top scale-y-0 bg-accent" aria-hidden="true" />
        <ol ref={trackRef} className="border-t border-rule">
        {EXPERIENCE.map((entry) => (
          <li key={`${entry.company}-${entry.period}`} className="grid gap-x-columns gap-y-md border-b border-rule py-2xl md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-sm font-medium text-muted">{entry.period}</p>
              <h3 className="wide mt-xs text-2xl">{entry.role}</h3>
              <p className="mt-xs text-ink-2">
                {entry.company}
                {entry.project && <span className="text-muted">, on {entry.project.replace(' (Live)', '')}</span>}
              </p>
            </div>
            <ul className="space-y-sm text-muted md:col-span-6 md:col-start-7">
              {entry.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </li>
        ))}
        </ol>
      </div>
    </Section>
  );
}
