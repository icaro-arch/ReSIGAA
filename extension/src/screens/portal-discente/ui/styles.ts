import { SHADOW_BASE_CSS } from '@/src/ui/design-tokens';

export const PORTAL_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .app-shell {
    padding-bottom: max(64px, 5rem);
    overflow-x: clip;
  }

  /* Grounded Two-Tier Institutional Header */
  .topbar-wrap {
    position: sticky;
    top: 0;
    z-index: 50;
    padding: 0;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
    box-shadow: none;
    pointer-events: auto;
  }

  .topbar {
    position: static;
    max-width: 1380px;
    margin: 0 auto;
    padding: 0 1.5rem;
    min-width: 0;
    background: transparent;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 0;
  }

  .topbar-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    min-height: 60px;
    padding: 0.45rem 0;
    min-width: 0;
  }

  .topbar-main .search-box {
    flex: 1 1 200px;
    width: 100%;
    max-width: 360px;
    min-width: 0;
    margin: 0 auto;
  }

  .topbar-main .search-input {
    height: 38px;
    min-width: 0;
    padding: 0.45rem 3.1rem 0.45rem 2.45rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 400;
    transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
  }

  .topbar-main .search-input:focus,
  .topbar-main .search-box:focus-within .search-input {
    background: var(--bg-elevated);
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .topbar-main .search-icon {
    left: 0.88rem;
    transition: color 0.16s ease;
  }

  .topbar-main .search-box:focus-within .search-icon {
    color: var(--accent);
  }

  .topbar-main .search-kbd {
    right: 0.62rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    padding: 0.13rem 0.44rem;
    border-radius: var(--radius-xs);
    font-size: var(--fs-xs);
    font-weight: 500;
  }

  .brand {
    flex: 0 0 auto;
    min-width: max-content;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.68rem;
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

  .brand-copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.1rem;
  }

  .brand-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.18rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.08;
    color: var(--text-primary);
  }

  .brand-sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 400;
    letter-spacing: 0.015em;
    color: var(--text-secondary);
    line-height: 1.18;
  }

  /* Hairline Divider & Primary Navigation Row */
  .topbar-nav-row {
    position: relative;
    padding: 0;
    border-top: 0;
  }

  .topbar-nav-row::before {
    content: '';
    display: block;
    width: 100%;
    height: 1px;
    background: var(--border-subtle);
  }

  .nav-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 0.42rem 0 0.5rem;
  }

  .nav-strip::-webkit-scrollbar {
    display: none;
  }

  .cat-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    padding: 0.42rem 0.78rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    transition: color 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
  }

  .cat-chevron {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
    opacity: 0.8;
    transition: transform 0.18s ease, color 0.16s ease, opacity 0.16s ease;
  }

  .cat-chevron .svg-ico {
    width: 12px;
    height: 12px;
  }

  .cat-btn:hover {
    background: var(--bg-elevated);
    border-color: var(--border);
    color: var(--text-primary);
  }

  :host([data-theme="light"]) .cat-btn:hover {
    background: var(--bg-surface);
    border-color: var(--border);
  }

  .cat-btn:hover .cat-chevron {
    color: var(--accent);
    opacity: 1;
    transform: translateY(1px);
  }

  .cat-btn[aria-expanded="true"] {
    background: var(--accent-soft);
    border-color: var(--border-strong);
    color: var(--accent);
    font-weight: 600;
  }

  .cat-btn[aria-expanded="true"] .cat-chevron {
    color: var(--accent);
    opacity: 1;
    transform: rotate(180deg);
  }

  .topbar-right {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.45rem;
    flex-wrap: nowrap;
  }

  .quick-links {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    flex-shrink: 0;
  }

  .quick-pill {
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    padding: 0.35rem 0.6rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.16s ease, background-color 0.16s ease;
  }

  .quick-pill:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .topbar-sep {
    width: 1px;
    height: 18px;
    background: var(--border-subtle);
    margin: 0 0.25rem;
    flex-shrink: 0;
  }

  .topbar-theme-btn {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    transition: background-color 0.16s ease, color 0.16s ease;
  }

  .topbar-theme-btn:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .topbar-logout-btn {
    flex-shrink: 0;
    border-radius: var(--radius-sm);
    padding: 0.38rem 0.92rem;
    gap: 0.42rem;
    background: var(--bg-surface-low);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: 0.81rem;
    font-weight: 500;
    transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
  }

  .topbar-logout-btn:hover {
    background: var(--bg-hover);
    border-color: var(--border-field);
    color: var(--text-primary);
  }

  .drawer-wrap {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    padding: 0.45rem 1.5rem 0;
    z-index: 60;
    pointer-events: none;
  }

  .cat-drawer {
    pointer-events: auto;
    max-width: 1380px;
    margin: 0 auto;
    max-height: min(70vh, 580px);
    overflow-y: auto;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1rem 1.25rem 1.2rem;
    box-shadow: var(--shadow-md);
  }

  .cat-drawer[hidden] {
    display: none;
  }

  .cat-drawer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.72rem;
    margin-bottom: 0.9rem;
    border-bottom: 1px solid var(--border);
  }

  .cat-drawer-title-wrap {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-width: 0;
  }

  .cat-drawer-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.01em;
  }

  .cat-drawer-count {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    padding: 0.14rem 0.5rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
  }

  .cat-drawer-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-shrink: 0;
  }

  .cat-drawer-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 32px;
    min-height: 32px;
    padding: 0.28rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .cat-drawer-close:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-subtle);
  }

  .cat-drawer-close .svg-ico {
    width: 14px;
    height: 14px;
  }

  .cat-drawer-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: var(--s-2);
    align-items: start;
  }

  details.subcat-group {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    border-radius: 0;
    box-shadow: none;
    overflow: hidden;
    transition: background-color 0.16s ease;
  }

  details.subcat-group[open] {
    background: var(--bg-surface-low);
    box-shadow: none;
  }

  .subcat-summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem;
    min-height: 42px;
    padding: 0.58rem 0.82rem;
    cursor: pointer;
    user-select: none;
    background: transparent;
    transition: background-color 0.14s ease;
  }

  .subcat-summary::-webkit-details-marker {
    display: none;
  }

  .subcat-summary:hover {
    background: var(--bg-hover);
  }

  .subcat-title {
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.3;
    transition: color 0.14s ease;
  }

  details.subcat-group[open] > .subcat-summary .subcat-title {
    color: var(--accent);
  }

  .subcat-meta {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    flex-shrink: 0;
  }

  .subcat-count {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.06rem 0.44rem;
    line-height: 1.35;
  }

  .subcat-chevron {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
    transition: transform 0.16s ease, color 0.14s ease;
  }

  .subcat-chevron .svg-ico {
    width: 14px;
    height: 14px;
  }

  details.subcat-group[open] > .subcat-summary .subcat-chevron {
    transform: rotate(180deg);
    color: var(--accent);
  }

  .subcat-links {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    padding: 0.35rem 0.45rem 0.5rem;
    background: var(--bg-surface);
    border-top: 1px solid var(--border);
  }

  .menu-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem;
    width: 100%;
    text-align: left;
    border: 0;
    background: transparent;
    color: var(--text-primary);
    padding: 0.34rem 0.48rem;
    border-radius: 6px;
    font-family: var(--font-sans);
    font-size: 0.78rem;
    line-height: 1.35;
    cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease;
  }

  .menu-link-label {
    min-width: 0;
  }

  .menu-link-arrow {
    flex-shrink: 0;
    font-size: 0.75rem;
    color: var(--accent);
    opacity: 0;
    transform: translateX(-3px);
    transition: opacity 0.14s ease, transform 0.14s ease;
  }

  .menu-link:hover,
  .menu-link:focus-visible {
    background: var(--accent-soft);
    color: var(--accent);
    outline: none;
  }

  .menu-link:hover .menu-link-arrow,
  .menu-link:focus-visible .menu-link-arrow {
    opacity: 1;
    transform: translateX(0);
  }

  .container {
    max-width: 1420px;
    margin: 0 auto;
    padding: 1.25rem 1.5rem 64px;
    display: flex;
    flex-direction: column;
    gap: 2.25rem;
  }

  /* Hero Grid: Schedule Hub + Compact Student Passport */
  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(296px, 328px);
    gap: 1.15rem;
    align-items: stretch;
  }

  .hub-card {
    position: relative;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.35rem;
    box-shadow: none;
    display: flex;
    flex-direction: column;
  }

  .hub-header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: nowrap;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border);
  }

  /* Cardápio do RU integrado no #hub-body */
  .timeline-slot.ru-meal-slot {
    align-items: flex-start;
    gap: 1rem;
  }

  .ru-slot-main {
    flex: 1;
    min-width: 0;
  }

  .ru-meal-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 0.45rem 0.85rem;
  }

  .ru-row {
    min-width: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: 0.48rem 0.15rem;
  }

  .ru-cat {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--slot-color, var(--accent-mint));
    display: block;
    margin-bottom: 0.14rem;
  }

  .ru-items {
    color: var(--text-primary);
    font-size: 0.78rem;
    line-height: 1.4;
    word-break: break-word;
  }

  .ru-meal-collapsible {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    border-radius: 0;
    overflow: hidden;
  }

  .ru-collapsible-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.72rem 1rem;
    cursor: pointer;
    list-style: none;
    user-select: none;
    transition: background 0.14s ease;
  }

  .ru-collapsible-summary::-webkit-details-marker {
    display: none;
  }

  .ru-collapsible-summary:hover {
    background: var(--bg-elevated);
  }

  .ru-collapsible-title {
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 700;
  }

  .ru-collapsible-meta {
    font-family: var(--font-sans);
    font-variant-numeric: tabular-nums;
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .ru-collapsible-body {
    padding: 0 1rem 0.9rem;
    border-top: 1px solid var(--border);
  }

  .ru-tag {
    display: inline-block;
    font-family: var(--font-sans);
    font-size: 0.62rem;
    font-weight: 600;
    padding: 0.05rem 0.34rem;
    border-radius: 3px;
    margin-left: 0.2rem;
    vertical-align: middle;
  }

  .ru-tag.lactose {
    background: var(--secondary-soft);
    color: var(--accent-mint);
  }

  .ru-tag.gluten {
    background: var(--tertiary-soft);
    color: var(--accent-coral);
  }

  .ru-footer-link {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    color: var(--link);
    text-decoration: none;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
  }

  .ru-footer-link:hover {
    text-decoration: underline;
  }

  .hub-title-row {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    flex-wrap: wrap;
    margin-top: 0.25rem;
  }

  .hub-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.55rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.15;
    white-space: nowrap;
  }

  .segmented-switch {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.22rem;
    gap: 0.2rem;
  }

  .seg-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
    border: 0;
    background: transparent;
    color: var(--text-muted);
    padding: 0.36rem 0.72rem;
    border-radius: 5px;
    font-family: var(--font-sans);
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.14s ease, background-color 0.14s ease;
  }

  .seg-btn:hover {
    color: var(--text-primary);
  }

  .seg-btn.active {
    background: var(--bg-hover);
    color: var(--accent);
    box-shadow: none;
  }

  /* Day Selector Strip */
  .day-strip-row {
    display: flex;
    align-items: stretch;
    gap: 0.45rem;
    margin: 1rem 0;
  }

  .day-strip {
    flex: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.45rem;
  }

  .day-nav-arrow {
    width: 32px;
    flex-shrink: 0;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-muted);
    font-size: 0.72rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
    padding: 0;
  }

  .day-nav-arrow:hover {
    color: var(--accent);
    background: var(--bg-hover);
    border-color: var(--border-strong);
  }

  .timeline-slot.is-custom {
    background: transparent;
  }

  .custom-badge {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--accent-mint);
    background: var(--secondary-soft);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.12rem 0.44rem;
  }

  .add-event-bar {
    margin-top: auto;
    padding-top: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .add-event-trigger {
    align-self: flex-start;
    border-style: dashed;
    color: var(--text-secondary);
  }

  .add-event-form {
    background: var(--bg-surface-low);
    border: 0;
    border-radius: var(--radius-sm);
    padding: var(--s-4);
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
  }

  .event-form-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .event-field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .event-field.span-2 { grid-column: span 2; }
  .event-field.span-3 { grid-column: span 3; }
  .event-field.span-6 { grid-column: 1 / -1; }

  .event-field label {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .event-input {
    width: 100%;
    padding: 0.42rem 0.6rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-hover);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 0.8rem;
  }

  .event-input:focus {
    outline: none;
    border-color: var(--accent);
  }

  .event-recurrence-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem;
    padding-top: 0.2rem;
  }

  .event-check-label {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.78rem;
    color: var(--text-primary);
    cursor: pointer;
  }

  .day-check-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .day-check-pill {
    padding: 0.26rem 0.6rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .day-check-pill.active {
    background: var(--secondary-soft);
    border-color: var(--accent-mint);
    color: var(--accent-mint);
  }

  .event-form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  @media (max-width: 720px) {
    .event-form-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .event-field.span-3 {
      grid-column: span 2;
    }
  }

  .day-pill {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0.5rem 0.25rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    cursor: pointer;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }

  .day-pill:hover {
    background: var(--bg-elevated);
  }

  .day-pill.active {
    background: var(--bg-hover);
    border-color: var(--border-strong);
    box-shadow: none;
  }

  .day-abbr {
    font-family: var(--font-sans);
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .day-num {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.96rem;
    font-weight: 700;
    color: var(--text-primary);
    margin-top: 0.1rem;
  }

  .day-pill.active .day-abbr,
  .day-pill.active .day-num {
    color: var(--accent);
  }

  .day-dot {
    width: 5px;
    height: 5px;
    border-radius: var(--radius-full);
    margin-top: 0.2rem;
    background: transparent;
  }

  .day-pill.has-class .day-dot {
    background: var(--text-muted);
  }

  .day-pill.active .day-dot {
    background: var(--accent);
  }

  /* Timeline Slots */
  .timeline-list {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .timeline-slot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-4);
    padding: var(--s-3) var(--s-2);
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    box-shadow: none;
    transition: background-color 0.16s ease;
  }

  .timeline-slot:first-child {
    border-top: 0;
  }

  .timeline-slot[data-open-turma],
  .timeline-slot.is-clickable {
    cursor: pointer;
  }

  .timeline-slot:hover,
  .timeline-slot[data-open-turma]:hover,
  .timeline-slot.is-clickable:hover {
    background: var(--bg-surface-low);
  }

  .timeline-slot[data-open-turma]:focus-visible,
  .timeline-slot.is-clickable:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .timeline-slot.is-ongoing {
    background: var(--bg-surface-low);
  }

  .slot-left {
    display: flex;
    align-items: center;
    gap: 1.1rem;
    min-width: 0;
  }

  .slot-time-col {
    min-width: 118px;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .slot-time {
    font-family: var(--font-mono);
    font-size: 0.92rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .timeline-slot.is-ongoing .slot-time {
    color: var(--secondary);
  }

  .slot-state {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--accent);
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.15rem;
  }

  .timeline-slot.is-ongoing .slot-state {
    color: var(--secondary);
  }

  .timeline-slot.is-imminent {
    background: var(--warning-soft);
    border-radius: var(--radius-sm);
    border-top-color: transparent;
  }

  .timeline-slot.is-imminent .slot-time,
  .timeline-slot.is-imminent .slot-state {
    color: var(--warning);
  }

  .slot-title {
    font-family: var(--font-sans);
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .timeline-slot:not(.is-custom):not(.ru-meal-slot) .slot-title::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--slot-color, var(--accent));
    margin-right: var(--s-2);
    vertical-align: middle;
  }

  .slot-meta {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    margin-top: 0.15rem;
  }

  .gap-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    padding: var(--s-2) var(--s-2);
    border-top: 1px solid var(--border);
    background: transparent;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .gap-left {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-width: 0;
  }

  /* Student Passport (Right Hero Card) */
  .passport-card {
    position: relative;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.15rem;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .passport-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border);
  }

  .passport-status {
    flex-shrink: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    padding: 0.18rem 0.5rem;
    border-radius: var(--radius-xs);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .profile-head {
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }

  .avatar-wrap {
    position: relative;
    flex-shrink: 0;
  }

  .avatar {
    width: 56px;
    height: 56px;
    border-radius: 10px;
    background: var(--bg-hover);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.25rem;
    color: var(--accent);
    overflow: hidden;
  }

  .avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .avatar-badge {
    position: absolute;
    right: -4px;
    bottom: -4px;
    width: 17px;
    height: 17px;
    border-radius: var(--radius-full);
    background: var(--secondary);
    color: var(--on-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid var(--bg-surface);
  }

  .avatar-badge .svg-ico {
    width: 11px;
    height: 11px;
  }

  .profile-name {
    margin: 0;
    font-size: 0.96rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .profile-course {
    margin: 0.18rem 0 0;
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--accent);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .profile-unit {
    margin: 0.12rem 0 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .kv-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 1rem;
  }

  .kv-box {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: 0.65rem 0.2rem;
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
  }

  .kv-label {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .kv-value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .kv-value.is-accent {
    color: var(--text-primary);
  }

  .kv-sub {
    font-family: var(--font-sans);
    font-size: 0.68rem;
    color: var(--text-muted);
  }

  .passport-actions {
    margin-top: auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45rem;
  }

  .passport-lib-btn {
    justify-content: center;
    text-decoration: none;
  }

  /* Course Dossier Section */
  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1.35rem;
  }

  .section-title {
    margin: 0.2rem 0 0;
    font-family: var(--font-display);
    font-size: 1.55rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.15;
  }

  .filter-pills {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.25rem;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.24rem;
  }

  .filter-pill {
    border: 0;
    background: transparent;
    color: var(--text-muted);
    padding: 0.34rem 0.72rem;
    border-radius: 5px;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .filter-pill:hover {
    color: var(--text-primary);
  }

  .filter-pill.active {
    background: var(--bg-hover);
    color: var(--accent);
  }

  .turmas-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.35rem;
  }

  .turma-card {
    position: relative;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 0.95rem 1.2rem 1rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: none;
    cursor: pointer;
    transition: border-color 0.16s ease, background-color 0.16s ease;
  }

  .turma-card:hover,
  .turma-card:focus-visible {
    border-color: var(--border-strong);
    background: var(--bg-elevated);
    outline: none;
  }

  .turma-open-hint {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
    transition: color 0.15s ease;
  }

  .turma-card:hover .turma-open-hint {
    color: var(--text-primary);
  }

  .turma-card.is-filtered-out {
    display: none !important;
  }

  .folder-tab-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    margin-top: 0;
    margin-bottom: 0.78rem;
  }

  .folder-tab {
    padding: 0.24rem 0.62rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    white-space: nowrap;
  }

  .folder-workload {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
    padding-top: 0;
  }

  .turma-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.02rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.28;
  }

  .turma-name::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--turma-color, var(--accent));
    margin-right: var(--s-2);
    vertical-align: middle;
  }

  .turma-sub {
    margin-top: 0.22rem;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .turma-inset {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: 0.65rem 0 0;
    margin: 0.75rem 0;
    display: flex;
    flex-direction: column;
    gap: 0.36rem;
    font-size: 0.76rem;
  }

  .inset-line {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--text-secondary);
  }

  .inset-line .mono {
    color: var(--text-primary);
    font-size: 0.74rem;
    font-weight: 600;
  }

  .snapshot-box {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: 0.55rem 0 0;
    display: flex;
    flex-direction: column;
    gap: 0.32rem;
    font-size: 0.74rem;
    margin-bottom: 0.85rem;
  }

  .snapshot-status {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--secondary);
  }

  .snapshot-status.is-idle {
    color: var(--text-muted);
  }

  .snapshot-row {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.45rem;
    min-width: 0;
    color: var(--text-muted);
  }

  .snapshot-label {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .snapshot-val {
    font-family: var(--font-sans);
    font-size: 0.73rem;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
    text-align: left;
  }

  .snapshot-link {
    background: transparent;
    border: 0;
    padding: 0;
    cursor: pointer;
  }

  .snapshot-link:hover {
    text-decoration: underline;
  }

  .attendance-row {
    padding-top: 0.72rem;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
  }

  .attendance-meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .attendance-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    font-family: var(--font-sans);
    font-size: 0.74rem;
    color: var(--text-secondary);
  }

  .attendance-label-row strong {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .attendance-row.is-warn .attendance-label-row strong {
    color: var(--warning);
  }

  .attendance-row.is-danger .attendance-label-row strong {
    color: var(--danger);
  }

  .attendance-bar-track {
    height: 3px;
    border-radius: var(--radius-full);
    background: var(--bg-hover);
    overflow: hidden;
  }

  .attendance-bar-fill {
    height: 100%;
    border-radius: var(--radius-full);
    background: var(--turma-color, var(--accent));
    transition: width 0.16s ease, background 0.16s ease;
  }

  .attendance-row.is-warn .attendance-bar-fill {
    background: var(--warning);
  }

  .attendance-row.is-danger .attendance-bar-fill {
    background: var(--danger);
  }

  .attendance-controls {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .att-btn {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .att-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--accent);
  }

  .att-reset-btn {
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    padding: 0.08rem 0.38rem;
    border-radius: var(--radius-xs);
    cursor: pointer;
    line-height: 1.3;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .att-reset-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-field);
  }

  /* Bottom Split: Full-width Weekly Matrix + Coordination Notices */
  .bottom-split {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    align-items: start;
  }

  .bottom-full {
    grid-column: 1 / -1;
    width: 100%;
    min-width: 0;
  }

  .timetable-wrap {
    width: 100%;
    overflow-x: hidden;
  }

  table.timetable {
    width: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 6px;
    font-size: 0.75rem;
  }

  table.timetable th {
    padding: 0.5rem 0.4rem;
    background: var(--bg-surface-low);
    border-radius: 5px;
    font-family: var(--font-sans);
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    text-align: center;
  }

  table.timetable th:first-child {
    text-align: left;
    padding-left: 0.6rem;
    width: 96px;
  }

  table.timetable td {
    min-width: 0;
    vertical-align: top;
  }

  table.timetable td.time-col {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    color: var(--text-muted);
    white-space: nowrap;
    padding-left: 0.5rem;
    width: 96px;
  }

  .tt-slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-width: 0;
    overflow: hidden;
    text-align: center;
    padding: 0.48rem 0.5rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-top: 2px solid var(--turma-color, var(--accent));
    color: var(--text-primary);
    cursor: pointer;
    transition: background-color 0.12s ease;
  }

  .tt-slot.is-custom {
    cursor: default;
    border-top-color: var(--accent-mint);
    background: var(--secondary-soft);
  }

  .tt-slot.is-custom strong {
    color: var(--accent-mint);
  }

  .tt-slot + .tt-slot {
    margin-top: 4px;
  }

  .tt-slot:hover {
    background: var(--bg-hover);
  }

  .tt-slot strong {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--text-primary);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tt-slot span {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    width: 100%;
  }

  .tt-empty {
    background: var(--bg-surface-low);
    border-radius: var(--radius-xs);
    text-align: center;
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    padding: 0.45rem;
  }

  /* Notices & Activities */
  .notices-stack {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .notice-card {
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
    padding: var(--s-3) 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    box-shadow: none;
  }

  .notice-card:first-child {
    border-top: 0;
  }

  .notice-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .notice-tag {
    padding: 0.12rem 0.42rem;
    border-radius: var(--radius-xs);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-weight: 500;
  }

  .notice-title {
    border: 0;
    background: transparent;
    padding: 0;
    text-align: left;
    font-family: var(--font-sans);
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-primary);
    cursor: pointer;
    max-width: 68ch;
  }

  .notice-title:hover {
    color: var(--accent);
  }

  .notice-desc {
    margin: 0;
    font-size: 0.78rem;
    color: var(--text-secondary);
    line-height: 1.45;
    max-width: 68ch;
  }

  .activities-strip {
    margin-top: var(--s-3);
    padding: var(--s-3) 0 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }

  /* Modal da Agenda Moderna */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 120;
    background: rgba(0, 0, 0, 0.68);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.25rem;
  }

  .modal-box {
    width: 100%;
    max-width: 1040px;
    max-height: 88vh;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.95rem 1.25rem;
    border-bottom: 1px solid var(--border);
    background: var(--bg-surface-low);
  }

  .modal-body {
    padding: 1.1rem 1.25rem;
    overflow-y: auto;
  }

  .cal-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.9rem;
    flex-wrap: wrap;
  }

  .cal-month-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--border);
    gap: 1px;
  }

  .cal-dow {
    background: var(--bg-surface-low);
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    text-align: center;
    padding: 0.5rem 0.25rem;
  }

  .cal-cell {
    background: var(--bg-surface);
    min-height: 92px;
    padding: 0.35rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .cal-cell.other-month {
    opacity: 0.38;
  }

  .cal-cell.is-today {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1px var(--accent);
  }

  .cal-day-num {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--text-secondary);
    align-self: flex-end;
  }

  .cal-cell.is-today .cal-day-num {
    color: var(--accent);
  }

  .cal-chip {
    display: block;
    width: 100%;
    text-align: left;
    border: 0;
    background: color-mix(in srgb, var(--turma-color, var(--accent)) 16%, transparent);
    color: var(--text-primary);
    padding: 0.2rem 0.35rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cal-chip:hover {
    background: var(--bg-hover);
  }

  @media (max-width: 1120px) {
    .hero-grid,
    .bottom-split {
      grid-template-columns: 1fr;
    }
    .turmas-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .cat-btn:focus-visible,
  .quick-pill:focus-visible,
  .cat-drawer-close:focus-visible,
  .subcat-summary:focus-visible,
  .topbar-theme-btn:focus-visible,
  .topbar-logout-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (max-width: 1020px) {
    .nav-strip {
      justify-content: flex-start;
      gap: 0.35rem;
    }
  }

  @media (max-width: 960px) {
    .topbar {
      padding: 0 1rem;
    }
    .container {
      padding: 1rem 1rem 64px;
    }
    .topbar-main {
      flex-wrap: wrap;
      gap: 0.55rem 0.75rem;
      padding: 0.55rem 0;
    }
    .brand {
      flex: 0 1 auto;
      min-width: 0;
    }
    .topbar-right {
      flex: 1 1 auto;
      min-width: 0;
      margin-left: auto;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.35rem;
    }
    .quick-links {
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .topbar-main .search-box {
      order: 3;
      flex: 1 1 100%;
      max-width: 100%;
      min-width: 0;
    }
    .nav-strip {
      flex-wrap: wrap;
      justify-content: flex-start;
      overflow-x: visible;
      gap: 0.25rem 0.35rem;
    }
    .segmented-switch {
      max-width: 100%;
      flex-wrap: wrap;
    }
  }

  @media (max-width: 900px) {
    .hub-header {
      flex-wrap: wrap;
    }
    .hub-title {
      white-space: normal;
    }
  }

  @media (max-width: 700px) {
    .topbar {
      padding: 0 0.85rem;
    }
    .drawer-wrap {
      padding: 0.4rem 0.85rem 0;
    }
    .quick-links,
    .topbar-sep {
      display: none;
    }
    .cat-drawer-grid {
      grid-template-columns: 1fr;
    }
    .turmas-grid,
    .ru-meal-grid {
      grid-template-columns: 1fr;
    }
    .day-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
`;
