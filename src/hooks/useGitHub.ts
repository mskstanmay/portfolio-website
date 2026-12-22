import { useEffect, useState } from 'react';
import axios from 'axios';
import { GITHUB_API_BASE, GITHUB_USERNAME, PROJECTS } from '@/utils/constants';
import { CURATED_REPO_PROJECT_IDS } from '@/utils/github';
import { GITHUB_REPOS_SNAPSHOT } from '@/data/githubSnapshot';
import type { GitHubRepo } from '@/types';

interface UseGitHubResult {
  repos: GitHubRepo[];
  loading: boolean;
  error: string | null;
  /** True when the repos shown are not from a fetch made on this visit. */
  isStatic: boolean;
}

const CACHE_KEY = 'gh-repos-v1';
const CACHE_TTL_MS = 60 * 60 * 1000;

interface CachedRepos {
  savedAt: number;
  repos: GitHubRepo[];
}

function readCache(): CachedRepos | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedRepos;
    return Array.isArray(parsed.repos) && parsed.repos.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(repos: GitHubRepo[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos }));
  } catch {
    // Storage full or blocked: the snapshot still covers the next visit.
  }
}

interface RestRepoResponse {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
}

function slugFromUrl(url: string): string {
  return url.replace(/\/+$/, '').split('/').pop() ?? '';
}

// Unauthenticated GitHub REST calls against a fixed, curated set of repos —
// no token, no client-side secret. GitHub's public rate limit for
// unauthenticated requests (60/hr per IP) is per visitor here, since each
// request comes straight from the visitor's own browser.
//
// Fallback order: a fresh browser cache (under an hour old) skips the network;
// otherwise the last good copy (browser cache, else the bundled snapshot) shows
// at once while the live fetch runs, and stays if the fetch fails.
export function useGitHub(username: string = GITHUB_USERNAME): UseGitHubResult {
  const [repos, setRepos] = useState<GitHubRepo[]>(() => readCache()?.repos ?? GITHUB_REPOS_SNAPSHOT);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isStatic, setIsStatic] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    const cached = readCache();
    if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
      setRepos(cached.repos);
      setIsStatic(false);
      return;
    }

    async function fetchCuratedRepos() {
      setError(null);
      try {
        const slugs = PROJECTS.filter(
          (p): p is typeof p & { githubUrl: string } =>
            CURATED_REPO_PROJECT_IDS.includes(p.id) && Boolean(p.githubUrl)
        ).map((p) => slugFromUrl(p.githubUrl));

        const results = await Promise.all(
          slugs.map((slug) =>
            axios
              .get<RestRepoResponse>(`${GITHUB_API_BASE}/repos/${username}/${slug}`)
              .then((res) => res.data)
              .catch(() => null)
          )
        );

        const fetched = results.filter((repo): repo is RestRepoResponse => repo !== null);

        if (fetched.length === 0) {
          throw new Error('No repositories found');
        }

        const mapped: GitHubRepo[] = fetched.map((repo) => ({
          id: repo.id,
          name: repo.name,
          html_url: repo.html_url,
          description: repo.description,
          language: repo.language,
        }));

        writeCache(mapped);
        if (!cancelled) {
          setRepos(mapped);
          setIsStatic(false);
        }
      } catch (err) {
        // Keep showing the cached or snapshot repos; only record why.
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to fetch GitHub repositories.');
          setIsStatic(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchCuratedRepos();

    return () => {
      cancelled = true;
    };
  }, [username]);

  return { repos, loading, error, isStatic };
}
