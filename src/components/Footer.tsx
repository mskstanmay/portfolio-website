import { NAV_LINKS, PERSONAL_INFO, SOCIAL_LINKS } from '@/utils/constants';

/** Mast footer: the wordmark large over the page's real links. */
export default function Footer() {
  const elsewhere = SOCIAL_LINKS.filter((l) => l.icon !== 'email');

  return (
    <footer className="border-t border-rule">
      <div className="container py-3xl">
        <p className="wide max-w-[18ch] text-section text-ink">{PERSONAL_INFO.fullName}</p>
        <div className="mt-2xl flex flex-wrap items-baseline justify-between gap-xl">
          <ul className="flex flex-wrap gap-x-lg gap-y-xs text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="link link--quiet text-muted hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
            {elsewhere.map((link) => (
              <li key={link.name}>
                <a href={link.url} target="_blank" rel="noreferrer" className="link link--quiet text-muted hover:text-ink">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <a href="#home" className="link text-sm text-ink">
            Back to the top
          </a>
          <p className="w-full text-sm text-muted">
            &copy; {new Date().getFullYear()} {PERSONAL_INFO.fullName}
          </p>
        </div>
      </div>
    </footer>
  );
}
