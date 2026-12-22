import Section from './SectionHeading';
import { SKILLS } from '@/utils/constants';

/** What I work with, as a short list: rows on the ground. */
export default function Skills() {
  return (
    <Section id="skills" title="What I work with">
      <dl className="border-t border-rule">
        {SKILLS.map((row) => (
          <div key={row.category} className="grid gap-x-columns gap-y-xs border-b border-rule py-lg md:grid-cols-12">
            <dt className="wide text-xl md:col-span-4">{row.category.replace('/', ' and ')}</dt>
            <dd className="text-ink-2 md:col-span-8">{row.skills.map((s) => s.name).join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
