import type { SubmissionStatus } from '@/types';

interface StatusLabelProps {
  status: SubmissionStatus;
  /** Project's own label (Live, Prototype, Research…). */
  label?: string;
}

/**
 * A project's state in words, set as a label: the word carries the meaning.
 * Only "Live" takes the azure, which keeps the signal under the theme's 5%.
 */
export default function StatusLabel({ status, label }: StatusLabelProps) {
  const text = status === 'in-progress' ? 'In progress' : label ?? 'Shipped';
  return <span className={`text-sm font-medium ${text === 'Live' ? 'text-accent' : 'text-muted'}`}>{text}</span>;
}
