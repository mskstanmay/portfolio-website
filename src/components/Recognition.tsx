import Section from './SectionHeading';
import { ACHIEVEMENTS } from '@/utils/constants';
import type { AchievementEntry } from '@/types';

const GROUPS: { type: AchievementEntry['type']; heading: string }[] = [
  { type: 'award', heading: 'Wins and results' },
  { type: 'certification', heading: 'Certifications' },
  { type: 'competitive-programming', heading: 'Competitive programming' },
];

export default function Recognition() {
  const groups = GROUPS.map((g) => ({ ...g, items: ACHIEVEMENTS.filter((a) => a.type === g.type) })).filter(
    (g) => g.items.length > 0
  );

  return (
    <Section id="recognition" title="Recognition">
      <div className="grid gap-2xl md:grid-cols-2">
        {groups.map((group) => (
          <div key={group.type}>
            <h3 className="text-sm font-medium text-muted">{group.heading}</h3>
            <ul className="mt-sm border-t border-rule">
              {group.items.map((item) => (
                <li key={item.label} className="border-b border-rule py-md text-ink-2">
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="link">
                      {item.label}
                    </a>
                  ) : (
                    item.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
