import ErrorBoundary from './ErrorBoundary';
import { useGitHub } from '@/hooks/useGitHub';
import { GITHUB_USERNAME } from '@/utils/constants';
import { findMatchingProject, getDisplayTitle, getTechnicalHighlight } from '@/utils/github';

function RepoList() {
  const { repos, loading, error } = useGitHub();

  if (error && repos.length === 0) {
    return (
      <p className="text-muted">
        Repositories didn&apos;t load.{' '}
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer" className="link">
          See them on GitHub
        </a>
        .
      </p>
    );
  }

  if (loading && repos.length === 0) {
    return (
      <p className="text-muted" aria-live="polite">
        Loading repositories…
      </p>
    );
  }

  return (
    <ul className="border-t border-rule">
      {repos.map((repo) => {
        const project = findMatchingProject(repo);
        return (
          <li key={repo.id} className="border-b border-rule">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="group grid gap-x-columns gap-y-2xs py-lg text-ink no-underline transition-colors duration-short hover:bg-paper-2 md:grid-cols-12 md:px-md"
            >
              <span className="font-medium md:col-span-4">{getDisplayTitle(repo, project)}</span>
              <span className="text-muted md:col-span-6">{getTechnicalHighlight(repo, project)}</span>
              <span className="text-sm text-muted md:col-span-2 md:text-right">{repo.language}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Code on GitHub, set as a block inside the problem-solving section. */
export default function GitHub() {
  return (
    <div id="github" className="mt-3xl scroll-mt-[96px]">
      <div className="mb-lg flex flex-wrap items-baseline justify-between gap-md">
        <h3 className="wide text-2xl">On GitHub</h3>
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer" className="link text-sm">
          @{GITHUB_USERNAME}
        </a>
      </div>
      <ErrorBoundary fallbackMessage="Repositories didn't load. See them on GitHub instead.">
        <RepoList />
      </ErrorBoundary>
    </div>
  );
}
