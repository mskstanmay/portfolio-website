import Section from './SectionHeading';
import GitHub from './GitHub';
import { LEETCODE_PEAK_CONTEST_RATING, LEETCODE_PROFILE_URL } from '@/utils/constants';
import type { LeetCodeStats } from '@/types';

interface LeetCodeProps {
  stats: LeetCodeStats | null;
  loading: boolean;
  error: string | null;
}

// Literal class names so Tailwind keeps them.
const FIGURES = [
  { key: 'totalSolved', label: 'Total solved', text: 'text-ink' },
  { key: 'easySolved', label: 'Easy', text: 'text-easy' },
  { key: 'mediumSolved', label: 'Medium', text: 'text-medium' },
  { key: 'hardSolved', label: 'Hard', text: 'text-hard' },
] as const;

const TIERS = [
  { title: 'Strongest', note: 'Where most of my solves are', bar: 'bg-accent', head: 'text-accent' },
  { title: 'Developing', note: 'Solid practice, building depth', bar: 'bg-accent-2', head: 'text-ink-2' },
  { title: 'Starting out', note: 'Early reps, more to come', bar: 'bg-muted', head: 'text-muted' },
] as const;

const PER_TIER = 6;

/** A label, a count and Midnight's 2px meter, scaled against the top topic. */
function MeterRow({ label, count, max, bar }: { label: string; count: number; max: number; bar: string }) {
  return (
    <li className="py-xs">
      <div className="flex items-baseline justify-between gap-md text-sm">
        <span className="truncate text-ink-2">{label}</span>
        <span className="num font-medium text-ink">{count}</span>
      </div>
      <span className="mt-2xs block h-[2px] bg-rule" aria-hidden="true">
        <span className={`block h-full ${bar}`} style={{ width: `${Math.max(2, (count / max) * 100)}%` }} />
      </span>
    </li>
  );
}

export default function LeetCode({ stats, loading, error }: LeetCodeProps) {
  const topics = stats ? [...stats.topics].sort((a, b) => b.count - a.count) : [];
  const third = Math.ceil(topics.length / 3);
  const tiers = TIERS.map((tier, i) => ({ ...tier, items: topics.slice(i * third, i * third + third).slice(0, PER_TIER) }));
  const top = topics[0]?.count || 1;

  return (
    <Section
      id="leetcode"
      title="Problem solving and code"
      note={
        stats?.isStatic
          ? `Peak contest rating ${LEETCODE_PEAK_CONTEST_RATING}. LeetCode's live data didn't load, so these numbers are from my last manual sync.`
          : `Peak contest rating ${LEETCODE_PEAK_CONTEST_RATING}. Pulled live from my LeetCode profile.`
      }
    >
      {error && !stats ? (
        <p className="text-muted">
          LeetCode stats didn&apos;t load.{' '}
          <a href={LEETCODE_PROFILE_URL} target="_blank" rel="noreferrer" className="link">
            See my profile on LeetCode
          </a>
          .
        </p>
      ) : loading || !stats ? (
        <p className="text-muted" aria-live="polite">
          Loading LeetCode stats…
        </p>
      ) : (
        <>
          {/* Four figures on one hairline strip: the total, then each difficulty in LeetCode's colours. */}
          <dl className="grid grid-cols-2 border-y border-rule md:grid-cols-4">
            {FIGURES.map((f, i) => (
              <div
                key={f.key}
                className={`flex flex-col-reverse gap-2xs px-md py-xl ${i % 2 ? 'border-l border-rule' : ''} ${i > 1 ? 'border-t border-rule md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}
              >
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className={`fig text-[calc(var(--text-display)*0.9)] ${f.text}`}>{stats[f.key]}</dd>
              </div>
            ))}
          </dl>

          {topics.length > 0 && (
            <div className="mt-2xl">
              <h3 className="wide text-2xl">Topics</h3>
              <div className="mt-lg grid gap-x-columns gap-y-xl md:grid-cols-3">
                {tiers.map((tier) =>
                  tier.items.length === 0 ? null : (
                    <div key={tier.title}>
                      <h4 className={`m-0 text-md font-medium ${tier.head}`}>{tier.title}</h4>
                      <p className="text-sm text-muted">{tier.note}</p>
                      <ul className="mt-sm">
                        {tier.items.map((t) => (
                          <MeterRow key={t.topic} label={t.topic} count={t.count} max={top} bar={tier.bar} />
                        ))}
                      </ul>
                    </div>
                  )
                )}
              </div>
              <p className="mt-lg text-sm">
                <a href={LEETCODE_PROFILE_URL} target="_blank" rel="noreferrer" className="link">
                  Open my LeetCode profile
                </a>
              </p>
            </div>
          )}
        </>
      )}
      <GitHub />
    </Section>
  );
}
