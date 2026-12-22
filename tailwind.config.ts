import type { Config } from 'tailwindcss';

// Every colour, size, space and font resolves to a token in src/tokens.css
// (Hallmark · Midnight). No literal values live here.
const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // src/base.css is the reset (imported before Tailwind); preflight would
  // load after it and undo the heading and paragraph rules.
  corePlugins: { preflight: false },
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      paper: { DEFAULT: 'var(--color-paper)', 2: 'var(--color-paper-2)', 3: 'var(--color-paper-3)' },
      ink: { DEFAULT: 'var(--color-ink)', 2: 'var(--color-ink-2)' },
      muted: 'var(--color-muted)',
      rule: { DEFAULT: 'var(--color-rule)', 2: 'var(--color-rule-2)' },
      accent: { DEFAULT: 'var(--color-accent)', 2: 'var(--color-accent-2)', ink: 'var(--color-accent-ink)' },
      focus: 'var(--color-focus)',
      error: 'var(--color-error)',
      success: 'var(--color-success)',
      easy: 'var(--color-easy)',
      medium: 'var(--color-medium)',
      hard: 'var(--color-hard)',
    },
    fontFamily: {
      display: 'var(--font-display)',
      body: 'var(--font-body)',
    },
    fontSize: {
      xs: 'var(--text-xs)',
      sm: 'var(--text-sm)',
      md: 'var(--text-md)',
      lg: 'var(--text-lg)',
      xl: 'var(--text-xl)',
      '2xl': 'var(--text-2xl)',
      '3xl': 'var(--text-3xl)',
      title: 'var(--text-title)',
      lead: 'var(--text-lead)',
      section: 'var(--text-section)',
      'display-s': 'var(--text-display-s)',
      display: 'var(--text-display)',
    },
    borderRadius: {
      none: '0',
      card: 'var(--radius-card)',
      pill: 'var(--radius-pill)',
    },
    extend: {
      spacing: {
        '3xs': 'var(--space-3xs)',
        '2xs': 'var(--space-2xs)',
        xs: 'var(--space-xs)',
        sm: 'var(--space-sm)',
        md: 'var(--space-md)',
        lg: 'var(--space-lg)',
        xl: 'var(--space-xl)',
        '2xl': 'var(--space-2xl)',
        '3xl': 'var(--space-3xl)',
        '4xl': 'var(--space-4xl)',
        gutter: 'var(--gutter)',
        section: 'var(--section-gap)',
        'section-s': 'var(--section-gap-s)',
      },
      gap: {
        columns: 'var(--gap-columns)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
        'in-out': 'var(--ease-in-out)',
      },
      transitionDuration: {
        micro: 'var(--dur-micro)',
        short: 'var(--dur-short)',
        long: 'var(--dur-long)',
      },
      zIndex: {
        nav: 'var(--z-sticky-nav)',
      },
    },
  },
  plugins: [],
};

export default config;
