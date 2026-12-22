import Section from './SectionHeading';
import StatusLabel from './VerdictBadge';
import { PROJECTS } from '@/utils/constants';
import { projectToSubmission } from '@/utils/submissions';
import type { Submission } from '@/types';

function ProjectLinks({ submission }: { submission: Submission }) {
  if (!submission.links) return null;
  return (
    <span className="flex flex-wrap gap-x-lg gap-y-xs text-sm">
      {submission.links.map((link) => (
        <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="link">
          {link.label === 'Code' ? 'Source code' : 'Live site'}
          <span className="visually-hidden"> for {submission.title} (opens in a new tab)</span>
        </a>
      ))}
    </span>
  );
}

/** The lead project's regulators, drawn from its own facts: Atlas linked to each. */
function RegulatorMap({ items }: { items: string[] }) {
  const cx = 160;
  const cy = 130;
  const points = items.map((label, i) => {
    const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
    return { label, x: cx + Math.cos(a) * 112, y: cy + Math.sin(a) * 92 };
  });
  return (
    <svg viewBox="0 0 320 260" className="w-full max-w-[360px]" role="img" aria-label={`Regulators covered: ${items.join(', ')}`}>
      {points.map((p) => (
        <line key={p.label} x1={cx} y1={cy} x2={p.x} y2={p.y} className="stroke-rule-2" strokeWidth="1" />
      ))}
      <rect x={cx - 34} y={cy - 18} width="68" height="36" className="fill-accent" />
      <text x={cx} y={cy + 5} textAnchor="middle" className="fill-accent-ink text-sm" fontWeight="500">
        Atlas
      </text>
      {points.map((p) => (
        <g key={`${p.label}-node`}>
          <rect x={p.x - 30} y={p.y - 15} width="60" height="30" className="fill-paper-3" />
          <text x={p.x} y={p.y + 4.5} textAnchor="middle" className="fill-ink text-xs" fontWeight="500">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Case({ submission }: { submission: Submission }) {
  return (
    <article className="grid gap-2xl bg-paper-2 p-lg shadow-card sm:p-2xl lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-md">
          <h3 className="wide text-display-s">{submission.title}</h3>
          <StatusLabel status={submission.status} label={submission.verdictLabel} />
        </div>
        {submission.summary && <p className="lead mt-lg text-ink-2">{submission.summary}</p>}
        <p className="mt-lg text-sm text-muted">{submission.tags.join(', ')}</p>
        <div className="mt-xl">
          <ProjectLinks submission={submission} />
        </div>
      </div>
      {submission.highlights && (
        <div className="flex flex-col justify-end lg:col-span-5">
          <p className="text-sm text-muted">{submission.highlights.label}</p>
          <RegulatorMap items={submission.highlights.items} />
        </div>
      )}
    </article>
  );
}

/** One project as an index row: title, what it is, its state, its links. */
function Row({ submission }: { submission: Submission }) {
  return (
    <li className="grid gap-x-columns gap-y-xs border-b border-rule py-lg transition-colors duration-short hover:bg-paper-2 md:grid-cols-12 md:px-md">
      <h4 className="m-0 text-title font-medium text-ink md:col-span-4">{submission.title}</h4>
      <div className="md:col-span-6">
        {submission.summary && <p className="text-muted">{submission.summary}</p>}
        <p className="mt-xs text-sm text-muted">{submission.tags.join(', ')}</p>
      </div>
      <div className="flex flex-col gap-xs md:col-span-2 md:items-end md:text-right">
        <StatusLabel status={submission.status} label={submission.verdictLabel} />
        <ProjectLinks submission={submission} />
      </div>
    </li>
  );
}

export default function Submissions() {
  const submissions = PROJECTS.map(projectToSubmission);
  const [lead, ...rest] = submissions.filter((s) => s.featured);
  const other = submissions.filter((s) => !s.featured);

  return (
    <Section id="projects" title="Selected work">
      {lead && <Case submission={lead} />}

      <h3 className="mt-3xl text-sm font-medium text-muted">Main projects</h3>
      <ul className="mt-sm border-t border-rule">
        {rest.map((s) => (
          <Row key={s.id} submission={s} />
        ))}
      </ul>

      {other.length > 0 && (
        <>
          <h3 className="mt-3xl text-sm font-medium text-muted">Smaller builds and research</h3>
          <ul className="mt-sm border-t border-rule">
            {other.map((s) => (
              <Row key={s.id} submission={s} />
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
