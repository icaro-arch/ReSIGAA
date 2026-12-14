/**
 * Design tokens (CSS custom properties), ícones vetoriais minimalistas e estilos base
 * compartilhados pelos componentes Shadow DOM (Nível 3) e camada Nível 1.
 * Paleta monocromática fosca neutra (Dark Obsidian/Zinc padrão e Light Paper/Zinc).
 */

export const COURSE_PALETTE = [
  '#a1a1aa',
  '#d4d4d8',
  '#71717a',
  '#e4e4e7',
  '#8e8e98',
  '#52525b',
] as const;

export type ThemeName = 'dark' | 'light';

export const THEME_TOKENS: Record<ThemeName, Record<string, string>> = {
  dark: {
    'bg-app': '#0a0a0b',
    'bg-surface-lowest': '#0a0a0b',
    'bg-surface-low': '#0e0e10',
    'bg-surface': '#121214',
    'bg-elevated': '#18181b',
    'bg-hover': '#1f1f23',
    'bg-glass': '#121214',
    'bg-field': '#0e0e10',
    border: '#242427',
    'border-subtle': '#242427',
    'border-strong': '#3f3f46',
    'border-field': '#6b6b73',
    'text-primary': '#f4f4f5',
    'text-secondary': '#a1a1aa',
    'text-muted': '#8e8e98',
    'text-subtle': '#71717a',
    accent: '#f4f4f5',
    'accent-hover': '#e4e4e7',
    'on-accent': '#0a0a0b',
    'accent-soft': 'rgba(244, 244, 245, 0.08)',
    link: '#e4e4e7',
    'link-hover': '#ffffff',
    secondary: '#71c29a',
    'secondary-container': '#1c2e26',
    'on-secondary': '#0a0a0b',
    'on-secondary-container': '#a7f3d0',
    'secondary-soft': 'rgba(113, 194, 154, 0.12)',
    'accent-mint': '#71c29a',
    tertiary: '#e56b6f',
    'tertiary-container': '#3a1d20',
    'on-tertiary': '#0a0a0b',
    'tertiary-soft': 'rgba(229, 107, 111, 0.14)',
    'accent-coral': '#e56b6f',
    success: '#71c29a',
    'success-soft': 'rgba(113, 194, 154, 0.12)',
    warning: '#d9a45b',
    'warning-soft': 'rgba(217, 164, 91, 0.14)',
    danger: '#e56b6f',
    'danger-container': 'rgba(229, 107, 111, 0.14)',
    'focus-ring': '#a1a1aa',
    'dept-ck': '#a1a1aa',
    'dept-ck-text': '#e4e4e7',
    'dept-ck-soft': 'rgba(161, 161, 170, 0.11)',
    'dept-cb': '#8e8e98',
    'dept-cb-text': '#d4d4d8',
    'dept-cb-soft': 'rgba(142, 142, 152, 0.11)',
    'dept-cd': '#a8a29e',
    'dept-cd-text': '#e7e5e4',
    'dept-cd-soft': 'rgba(168, 162, 158, 0.11)',
    'dept-eng': '#d4d4d8',
    'dept-eng-text': '#f4f4f5',
    'dept-eng-soft': 'rgba(212, 212, 216, 0.11)',
    'dept-outros': '#71717a',
    'dept-outros-text': '#a1a1aa',
    'dept-outros-soft': 'rgba(113, 113, 122, 0.12)',
    'shadow-sm': '0 1px 2px rgba(0, 0, 0, 0.4)',
    'shadow-md': '0 12px 32px rgba(0, 0, 0, 0.65)',
  },
  light: {
    'bg-app': '#f8f8f7',
    'bg-surface-lowest': '#f8f8f7',
    'bg-surface-low': '#f1f1ef',
    'bg-surface': '#ffffff',
    'bg-elevated': '#ffffff',
    'bg-hover': '#ededeb',
    'bg-glass': '#ffffff',
    'bg-field': '#ffffff',
    border: '#e4e4e7',
    'border-subtle': '#e4e4e7',
    'border-strong': '#d4d4d8',
    'border-field': '#71717a',
    'text-primary': '#18181b',
    'text-secondary': '#52525b',
    'text-muted': '#63636e',
    'text-subtle': '#71717a',
    accent: '#18181b',
    'accent-hover': '#27272a',
    'on-accent': '#ffffff',
    'accent-soft': 'rgba(24, 24, 27, 0.06)',
    link: '#18181b',
    'link-hover': '#3f3f46',
    secondary: '#166534',
    'secondary-container': '#166534',
    'on-secondary': '#ffffff',
    'on-secondary-container': '#ffffff',
    'secondary-soft': 'rgba(22, 101, 52, 0.10)',
    'accent-mint': '#166534',
    tertiary: '#b9383c',
    'tertiary-container': '#b9383c',
    'on-tertiary': '#ffffff',
    'tertiary-soft': 'rgba(185, 56, 60, 0.10)',
    'accent-coral': '#b9383c',
    success: '#166534',
    'success-soft': 'rgba(22, 101, 52, 0.10)',
    warning: '#a16207',
    'warning-soft': 'rgba(161, 98, 7, 0.10)',
    danger: '#b9383c',
    'danger-container': 'rgba(185, 56, 60, 0.10)',
    'focus-ring': '#52525b',
    'dept-ck': '#52525b',
    'dept-ck-text': '#27272a',
    'dept-ck-soft': 'rgba(82, 82, 91, 0.08)',
    'dept-cb': '#63636e',
    'dept-cb-text': '#3f3f46',
    'dept-cb-soft': 'rgba(99, 99, 110, 0.08)',
    'dept-cd': '#57534e',
    'dept-cd-text': '#292524',
    'dept-cd-soft': 'rgba(87, 83, 78, 0.08)',
    'dept-eng': '#3f3f46',
    'dept-eng-text': '#18181b',
    'dept-eng-soft': 'rgba(63, 63, 70, 0.08)',
    'dept-outros': '#71717a',
    'dept-outros-text': '#52525b',
    'dept-outros-soft': 'rgba(113, 113, 122, 0.08)',
    'shadow-sm': '0 1px 2px rgba(24, 24, 27, 0.06)',
    'shadow-md': '0 10px 28px rgba(24, 24, 27, 0.10)',
  },
};

export const SCALE_TOKENS: Record<string, string> = {
  's-1': '4px',
  's-2': '8px',
  's-3': '12px',
  's-4': '16px',
  's-5': '20px',
  's-6': '24px',
  's-8': '32px',
  's-10': '40px',
  's-12': '48px',
  'radius-xs': '4px',
  'radius-sm': '6px',
  'radius-md': '10px',
  'radius-lg': '12px',
  'radius-full': '9999px',
  'fs-xs': '0.75rem',
  'fs-sm': '0.8125rem',
  'fs-base': '0.875rem',
  'fs-md': '1rem',
  'fs-lg': '1.125rem',
  'fs-xl': '1.375rem',
  'font-display': "'Inter', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  'font-sans': "'Inter', 'IBM Plex Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  'font-mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

export function cssVars(tokens: Record<string, string>, prefix = ''): string {
  return Object.entries(tokens)
    .map(([k, v]) => `--${prefix}${k}: ${v};`)
    .join('\n    ');
}

export const SHADOW_BASE_CSS = /* css */ `
  :host {
    ${cssVars(SCALE_TOKENS)}
    ${cssVars(THEME_TOKENS.dark)}
    font-family: var(--font-sans);
    color: var(--text-primary);
    text-align: left;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  :host([data-theme="light"]) {
    ${cssVars(THEME_TOKENS.light)}
  }

  *, *::before, *::after {
    box-sizing: border-box;
    caret-color: transparent;
  }

  input, textarea, [contenteditable="true"] {
    caret-color: var(--accent);
    user-select: text;
    -webkit-user-select: text;
  }

  button, summary, [role="link"], [role="button"], [tabindex="0"] {
    user-select: none;
    -webkit-user-select: none;
  }

  :focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  [hidden] {
    display: none !important;
  }

  .app-shell {
    min-height: 100vh;
    background: var(--bg-app);
    color: var(--text-primary);
    padding-bottom: max(64px, 4.5rem);
    font-family: var(--font-sans);
  }

  .mono {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .display {
    font-family: var(--font-display);
    letter-spacing: -0.02em;
  }

  .eyebrow {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
    text-transform: none;
    letter-spacing: normal;
  }

  /* Shared Topbar (Login & Menu Principal) */
  .topbar {
    position: sticky;
    top: 0;
    z-index: 40;
    min-height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding: 0.7rem 1.5rem;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
    box-shadow: none;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .brand-logo {
    width: 30px;
    height: 52px;
    padding: 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-logo svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .brand-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 0.92rem;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    margin: 0;
  }

  .brand-sub {
    font-family: var(--font-sans);
    font-size: 0.7rem;
    color: var(--text-muted);
    margin: 0;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
  }

  /* Badges */
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.24rem 0.62rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 600;
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .badge-accent {
    background: var(--accent-soft);
    color: var(--accent);
    border-color: var(--border-strong);
  }

  .badge-success {
    background: var(--secondary-soft);
    color: var(--secondary);
    border-color: var(--border-subtle);
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.42rem;
    padding: 0.48rem 0.85rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    color: var(--text-primary);
    transition: all 0.15s ease;
    text-decoration: none;
    white-space: nowrap;
  }

  .btn:hover {
    background: var(--bg-hover);
    border-color: var(--border-subtle);
  }

  .btn-primary {
    background: var(--accent);
    color: var(--on-accent);
    border-color: transparent;
    font-weight: 700;
  }

  .btn-primary:hover {
    background: var(--accent-hover);
    border-color: transparent;
  }

  .btn-ghost {
    background: transparent;
    border-color: transparent;
    color: var(--text-secondary);
  }

  .btn-ghost:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
  }

  .btn-sm {
    padding: 0.34rem 0.65rem;
    font-size: 0.75rem;
  }

  .btn-icon {
    width: 32px;
    height: 32px;
    padding: 0;
    border-radius: var(--radius-sm);
  }

  /* Cards */
  .card {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.25rem;
    box-shadow: none;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .card-title {
    font-family: var(--font-display);
    font-size: 1rem;
    font-weight: 600;
    margin: 0;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    letter-spacing: -0.02em;
  }

  /* Search */
  .search-box {
    position: relative;
    flex: 1;
    max-width: 340px;
    min-width: 190px;
  }

  .search-input {
    width: 100%;
    padding: 0.42rem 2.6rem 0.42rem 2.15rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-hover);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 0.78rem;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .search-input::placeholder {
    color: var(--text-muted);
  }

  .search-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .search-icon {
    position: absolute;
    left: 0.72rem;
    top: 0;
    bottom: 0;
    margin: auto 0;
    height: fit-content;
    color: var(--text-muted);
    display: inline-flex;
    pointer-events: none;
  }

  .search-kbd {
    position: absolute;
    right: 0.55rem;
    top: 0;
    bottom: 0;
    margin: auto 0;
    height: fit-content;
    font-family: var(--font-mono);
    font-size: 0.64rem;
    color: var(--text-secondary);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    padding: 0.08rem 0.35rem;
    border-radius: 4px;
    pointer-events: none;
  }

  .search-results {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    min-width: 320px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    max-height: 340px;
    overflow-y: auto;
    z-index: 80;
    padding: 0.38rem;
  }

  .search-result-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    width: 100%;
    text-align: left;
    padding: 0.52rem 0.72rem;
    border: 0;
    background: transparent;
    color: var(--text-primary);
    font: inherit;
    font-size: 0.8rem;
    border-radius: var(--radius-sm);
    cursor: pointer;
  }

  .search-result-item:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .search-result-path {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    color: var(--text-muted);
  }

  .svg-ico {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    display: inline-block;
    vertical-align: middle;
  }
`;

/**
 * Ícones SVG minimalistas 1.5px stroke (substituem emojis por completo na UI).
 */
export const ICONS = {
  search: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  sun: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  logout: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
  clock: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  pin: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  calendar: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
  coffee: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
  megaphone: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
  arrowLeft: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  arrowRight: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  arrowUpRight: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  external: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  folder: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  print: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`,
  checkCircle: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
  history: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
  fileText: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>`,
  chevronDown: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  grid: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
  close: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  book: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  graduation: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  clipboard: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>`,
  lock: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  alertTriangle: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  check: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  chevronLeft: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  plus: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  trash: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
  refresh: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
  sliders: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>`,
  layers: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
  grip: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/></svg>`,
  map: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>`,
  utensils: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  minus: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>`,
  user: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  menu: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
} as const;

const TITLE_LOWERCASE_WORDS = new Set([
  'a', 'ao', 'aos', 'as', 'com', 'da', 'das', 'de', 'do', 'dos', 'e', 'em',
  'na', 'nas', 'no', 'nos', 'o', 'os', 'ou', 'para', 'pela', 'pelas', 'pelo',
  'pelos', 'por', 'sem', 'sob', 'sobre', 'à', 'às',
]);

const TITLE_ACRONYMS = new Set([
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'IA', 'TI', 'TCC', 'SO', 'BD', 'POO', 'IHC', 'SGBD', 'FPGA', 'VLSI',
  'CAD', 'CAM', 'DSP', 'EAD', 'UFC', 'LIBRAS', 'MTN', 'SIGAA', 'AVA',
]);

function titleCaseToken(token: string, isFirst: boolean): string {
  const match = token.match(/^([^A-Za-zÀ-ÿ0-9]*)(.*?)([^A-Za-zÀ-ÿ0-9]*)$/);
  if (!match) return token;
  const [, prefix, core, suffix] = match;
  if (!core) return token;
  const upper = core.toUpperCase();
  if (TITLE_ACRONYMS.has(upper)) return `${prefix}${upper}${suffix}`;
  const lower = core.toLocaleLowerCase('pt-BR');
  if (!isFirst && TITLE_LOWERCASE_WORDS.has(lower)) {
    return `${prefix}${lower}${suffix}`;
  }
  return `${prefix}${lower.charAt(0).toLocaleUpperCase('pt-BR')}${lower.slice(1)}${suffix}`;
}

/**
 * Converte títulos em CAIXA ALTA do SIGAA para leitura natural em português,
 * preservando siglas conhecidas e numerais romanos.
 */
export function toTitleCase(rawName: string): string {
  const clean = rawName.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean !== clean.toUpperCase() && /[a-záéíóúâêôãõç]/.test(clean)) {
    return clean;
  }

  const tokens = clean.split(' ');
  return tokens
    .map((word, index) => {
      if (!word) return word;
      const upper = word.toUpperCase();
      const stripped = upper.replace(/^[([{"']+|[)\]}"'.,:;!?]+$/g, '');
      if (TITLE_ACRONYMS.has(stripped)) {
        return upper;
      }
      if (word.includes('-')) {
        return word
          .split('-')
          .map((part, pIdx) => titleCaseToken(part, index === 0 && pIdx === 0))
          .join('-');
      }
      return titleCaseToken(word, index === 0);
    })
    .join(' ');
}

export const UFC_BRASAO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 783" width="30" height="52" fill="none" class="ufc-brasao" role="img" aria-label="Brasão da Universidade Federal do Ceará"><image href="data:image/png;base64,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" width="448" height="783" preserveAspectRatio="xMidYMid meet"/></svg>`;

function decodeSafeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (m, code) => {
      const cp = Number(code);
      if (cp < 32 || cp === 34 || cp === 38 || cp === 39 || cp === 60 || cp === 62 || cp > 0x10ffff) return m;
      return String.fromCodePoint(cp);
    })
    .replace(/&#x([0-9a-f]+);/gi, (m, hex) => {
      const cp = parseInt(hex, 16);
      if (cp < 32 || cp === 34 || cp === 38 || cp === 39 || cp === 60 || cp === 62 || cp > 0x10ffff) return m;
      return String.fromCodePoint(cp);
    })
    .normalize('NFC');
}

export function escHtml(s: string | null | undefined): string {
  return decodeSafeEntities(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
