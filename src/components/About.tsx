import Section from './SectionHeading';
import { EDUCATION, PERSONAL_INFO } from '@/utils/constants';

export default function About() {
  const education = EDUCATION[0];

  return (
    <Section id="about" title="About me" band>
      <div className="grid gap-2xl lg:grid-cols-12">
        {/* The owner's portrait in the theme's duotone (base.css data-slot rules). */}
        <figure className="lg:col-span-4">
          <div data-slot="portrait" data-alt={`Portrait of ${PERSONAL_INFO.fullName}`} className="aspect-square w-full max-w-[22rem]">
            <img
              src={PERSONAL_INFO.profileImage}
              alt={`Portrait of ${PERSONAL_INFO.fullName}`}
              width={352}
              height={352}
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>

        <div className="lg:col-span-7 lg:col-start-6">
          <p className="lead text-ink">{PERSONAL_INFO.bio}</p>

          {education && (
            <dl className="mt-2xl border-t border-rule">
              {[
                ['Studying', education.degree],
                ['At', education.institution],
                ['Years', education.duration],
                ...(education.score ? [['Standing', education.score]] : []),
              ].map(([term, value]) => (
                <div key={term} className="grid gap-x-columns border-b border-rule py-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <dt className="text-sm font-medium text-muted">{term}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </Section>
  );
}
