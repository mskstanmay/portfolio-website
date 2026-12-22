import { useEffect, useId, useState } from 'react';
import { NAV_LINKS, PERSONAL_INFO } from '@/utils/constants';
import { MenuIcon, CloseIcon } from './icons';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  return (
    // The genre's one glass licence: the nav on a blur over the scene.
    <header className="fixed inset-x-0 top-0 z-nav nav-glass border-b border-rule">
      <nav aria-label="Main" className="container flex h-[72px] items-center justify-between gap-lg">
        <a href="#home" className="wide whitespace-nowrap text-lg text-ink no-underline">
          <span className="xl:hidden">{PERSONAL_INFO.shortName}</span>
          <span className="hidden xl:inline">{PERSONAL_INFO.fullName}</span>
        </a>

        <div className="hidden items-center gap-xl md:flex">
          <ul className="flex items-center gap-lg">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="link link--quiet text-sm text-muted transition-colors duration-short hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href={PERSONAL_INFO.resumeUrl} target="_blank" rel="noreferrer" className="link link--quiet text-sm text-muted transition-colors duration-short hover:text-ink">
                Résumé
              </a>
            </li>
          </ul>
          <a href={`mailto:${PERSONAL_INFO.email}`} className="btn btn--primary">
            Email me
          </a>
        </div>

        <button
          type="button"
          className="btn btn--secondary px-sm md:hidden"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </nav>

      {isOpen && (
        <div id={menuId} className="container border-t border-rule pb-lg md:hidden">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-rule">
                <a href={link.href} onClick={() => setIsOpen(false)} className="wide block py-md text-xl text-ink no-underline">
                  {link.label}
                </a>
              </li>
            ))}
            <li className="border-b border-rule">
              <a href={PERSONAL_INFO.resumeUrl} target="_blank" rel="noreferrer" className="wide block py-md text-xl text-ink no-underline">
                Résumé
              </a>
            </li>
          </ul>
          <a href={`mailto:${PERSONAL_INFO.email}`} className="btn btn--primary mt-lg w-full">
            Email me
          </a>
        </div>
      )}
    </header>
  );
}
