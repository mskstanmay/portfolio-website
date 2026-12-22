import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  title: string;
  /** One line under the head, only where the content doesn't already say it. */
  note?: ReactNode;
  children: ReactNode;
  /** A band of paper-2 behind the section; two a page at most. */
  band?: boolean;
}

/** A section on the ground: an expanded head, then its content. No reveal. */
export default function Section({ id, title, note, children, band = false }: SectionProps) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={band ? 'bg-paper-2' : undefined}>
      <div className="container py-section-s">
        <div className="mb-2xl grid gap-md lg:grid-cols-12 lg:items-end">
          <h2 id={headingId} className="lg:col-span-7">
            {title}
          </h2>
          {note && <p className="text-muted lg:col-span-4 lg:col-start-9">{note}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
