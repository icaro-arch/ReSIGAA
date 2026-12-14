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
    info: '#60a5fa',
    'info-soft': 'rgba(96, 165, 250, 0.14)',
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
    info: '#2563eb',
    'info-soft': 'rgba(37, 99, 235, 0.10)',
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

  .brand-logo.brand-logo-full {
    width: auto;
    height: 30px;
  }

  .brand-logo.brand-logo-full svg {
    width: auto;
    height: 30px;
  }

  .brand-divider {
    width: 1px;
    height: 22px;
    background: var(--border);
    margin: 0 0.15rem;
    flex-shrink: 0;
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

  :host(:not([data-theme='light'])) .ufc-wordmark-img {
    filter: brightness(0) invert(0.96);
  }

  :host([data-theme='light']) .ufc-wordmark-img {
    filter: none;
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
  alertCircle: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
  info: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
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
  bell: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  paperclip: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
  star: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  starFilled: `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  mail: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  copy: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  users: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  download: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
  upload: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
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

export const UFC_BRASAO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 99 128" width="26" height="34" fill="none" class="ufc-brasao" role="img" aria-label="Brasão da Universidade Federal do Ceará"><image href="data:image/png;base64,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" width="99" height="128" preserveAspectRatio="xMidYMid meet"/></svg>`;

export const UFC_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 379 128" width="89" height="30" fill="none" class="ufc-logo-full" role="img" aria-label="Universidade Federal do Ceará"><image href="data:image/png;base64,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" x="0" y="0" width="99" height="128" preserveAspectRatio="xMidYMid meet"/><image class="ufc-wordmark-img" href="data:image/png;base64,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" x="121" y="18" width="258" height="96" preserveAspectRatio="xMidYMid meet"/></svg>`;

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
