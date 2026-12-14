import { SHADOW_BASE_CSS } from '@/src/ui/design-tokens';

export const PORTAL_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .app-shell {
    padding-bottom: max(64px, 5rem);
    overflow-x: clip;
  }

  /* Single-Row Monochrome Topbar */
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
    max-width: 1120px;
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
  }

  .topbar-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 58px;
    padding: 0.45rem 0;
    min-width: 0;
  }

  .brand {
    flex: 0 0 auto;
    min-width: max-content;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 0.55rem;
  }

  .brand-logo {
    width: 26px;
    height: 34px;
    padding: 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .brand-logo.brand-logo-full {
    width: auto;
    height: 30px;
  }

  .brand-logo svg {
    display: block;
    width: 100%;
    height: 100%;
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

  .brand-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    gap: 0.08rem;
  }

  .brand-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 0.98rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.05;
    color: var(--text-primary);
  }

  .brand-sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 0.7rem;
    font-weight: 400;
    color: var(--text-muted);
    line-height: 1.15;
  }

  .topbar-main .search-box {
    flex: 1 1 220px;
    width: 100%;
    max-width: 400px;
    min-width: 0;
    margin: 0 auto;
  }

  .topbar-main .search-input {
    height: 36px;
    min-width: 0;
    padding: 0.4rem 2.8rem 0.4rem 2.3rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    font-weight: 400;
    color: var(--text-primary);
    transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
  }

  :host([data-theme="light"]) .topbar-main .search-input {
    background: var(--bg-surface-low);
  }

  .topbar-main .search-input:focus,
  .topbar-main .search-box:focus-within .search-input {
    background: var(--bg-surface);
    border-color: var(--border-strong);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .topbar-main .search-icon {
    left: 0.8rem;
    transition: color 0.16s ease;
  }

  .topbar-main .search-box:focus-within .search-icon {
    color: var(--text-primary);
  }

  .topbar-main .search-kbd {
    right: 0.55rem;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    padding: 0.1rem 0.38rem;
    border-radius: var(--radius-xs);
    font-size: 0.68rem;
    font-weight: 500;
    color: var(--text-muted);
  }

  .topbar-right {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
    flex-wrap: nowrap;
  }

  .topbar-menu-btn,
  .topbar-map-btn {
    min-height: 34px;
    padding: 0.36rem 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    gap: 0.4rem;
    white-space: nowrap;
  }

  :host([data-theme="light"]) .topbar-menu-btn,
  :host([data-theme="light"]) .topbar-map-btn,
  :host([data-theme="light"]) .topbar-news-btn,
  :host([data-theme="light"]) .topbar-theme-btn {
    background: var(--bg-surface);
  }

  .topbar-menu-btn:hover,
  .topbar-map-btn:hover {
    background: var(--bg-hover);
    border-color: var(--border-strong);
  }

  .topbar-menu-btn[aria-expanded="true"] {
    background: var(--bg-hover);
    border-color: var(--border-strong);
  }

  .topbar-news-btn {
    position: relative;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
  }

  .topbar-news-btn:hover,
  .topbar-news-btn[aria-expanded="true"] {
    background: var(--bg-hover);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .news-unread-badge {
    position: absolute;
    top: -4px;
    right: -4px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: var(--radius-full);
    background: var(--info);
    color: var(--on-accent);
    border: 1.5px solid var(--bg-surface);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.65rem;
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .news-unread-badge[hidden] {
    display: none;
  }

  .topbar-theme-btn {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
  }

  .topbar-theme-btn:hover {
    background: var(--bg-hover);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .user-trigger-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 34px;
    padding: 0.2rem 0.45rem 0.2rem 0.24rem;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .user-trigger-btn:hover,
  .user-trigger-btn[aria-expanded="true"] {
    background: var(--bg-elevated);
    border-color: var(--border);
  }

  .user-avatar-sm {
    width: 26px;
    height: 26px;
    border-radius: var(--radius-full);
    background: var(--bg-hover);
    border: 1px solid var(--border-strong);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-sans);
    font-size: 0.68rem;
    font-weight: 600;
    color: var(--text-secondary);
    overflow: hidden;
    flex-shrink: 0;
  }

  .user-avatar-sm img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .user-trigger-name {
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .user-trigger-chevron {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
  }

  .user-trigger-chevron .svg-ico {
    width: 13px;
    height: 13px;
  }

  /* Floating Menu Drawer (#cat-drawer) */
  .drawer-backdrop {
    position: fixed;
    inset: 0;
    top: 58px;
    z-index: 55;
    background: rgba(0, 0, 0, 0.55);
  }

  .drawer-backdrop[hidden] {
    display: none;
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
    max-width: 1120px;
    margin: 0 auto;
    max-height: min(72vh, 600px);
    overflow-y: auto;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    padding: 0.9rem 1.2rem 1.15rem;
    box-shadow: var(--shadow-md);
  }

  .cat-drawer[hidden] {
    display: none;
  }

  .cat-drawer-tabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.35rem;
    padding-bottom: 0.75rem;
    margin-bottom: 0.75rem;
    border-bottom: 1px solid var(--border);
  }

  .cat-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-secondary);
    padding: 0.36rem 0.72rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
  }

  .cat-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .cat-btn[aria-expanded="true"],
  .cat-btn.active {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    font-weight: 600;
  }

  .cat-drawer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.68rem;
    margin-bottom: 0.8rem;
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
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.01em;
  }

  .cat-drawer-count {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
    padding: 0.12rem 0.48rem;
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
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .cat-drawer-close:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-strong);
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
  }

  .subcat-summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem;
    min-height: 40px;
    padding: 0.55rem 0.78rem;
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
    padding: 0.05rem 0.42rem;
    line-height: 1.35;
  }

  .subcat-chevron {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
    transition: transform 0.16s ease;
  }

  .subcat-chevron .svg-ico {
    width: 14px;
    height: 14px;
  }

  details.subcat-group[open] > .subcat-summary .subcat-chevron {
    transform: rotate(180deg);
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
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.78rem;
    line-height: 1.35;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }

  .menu-link:hover,
  .menu-link:focus-visible {
    background: var(--accent-soft);
    color: var(--text-primary);
    outline: none;
  }

  /* User Popover (#user-popover) */
  .user-popover-wrap {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-width: 1120px;
    margin: 0 auto;
    padding: 0.45rem 1.5rem 0;
    z-index: 65;
    pointer-events: none;
    display: flex;
    justify-content: flex-end;
  }

  .user-popover {
    pointer-events: auto;
    width: min(380px, 100%);
    max-height: min(82vh, 660px);
    overflow-y: auto;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
  }

  .user-popover[hidden] {
    display: none;
  }

  /* News Popover (#news-popover) */
  .news-popover {
    pointer-events: auto;
    width: min(440px, 100%);
    max-height: min(76vh, 620px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
  }

  .news-popover[hidden] {
    display: none;
  }

  .news-popover-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    padding: 0.85rem 1rem 0.7rem;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .news-popover-head-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .news-popover-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-sm);
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }

  .news-popover-sub {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .news-popover-head-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex-shrink: 0;
  }

  .news-head-btn {
    width: 28px;
    height: 28px;
    min-height: 28px;
    padding: 0;
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    color: var(--text-secondary);
  }

  .news-head-btn:hover:not(:disabled) {
    background: var(--bg-hover);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .news-head-btn.is-active {
    background: var(--warning-soft);
    border-color: var(--warning);
    color: var(--warning);
  }

  .news-head-btn.is-spinning svg {
    animation: news-spin 0.85s linear infinite;
  }

  @keyframes news-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .news-head-btn.is-spinning svg {
      animation: none;
    }
  }

  .news-search-wrap {
    position: relative;
    padding: 0.6rem 0.85rem;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .news-search-icon {
    position: absolute;
    left: 1.4rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    display: inline-flex;
    pointer-events: none;
  }

  .news-search-icon .svg-ico {
    width: 14px;
    height: 14px;
  }

  .news-search-input {
    width: 100%;
    height: 32px;
    padding: 0 0.7rem 0 2rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-field);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    outline: none;
    transition: border-color 0.14s ease;
  }

  .news-search-input:focus {
    border-color: var(--border-field);
  }

  .news-search-input::placeholder {
    color: var(--text-muted);
  }

  .news-list {
    flex: 1 1 auto;
    min-height: 120px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--border-field) transparent;
  }

  .news-empty {
    padding: 1.6rem 1.1rem;
    text-align: center;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    line-height: 1.5;
  }

  .news-item {
    border-bottom: 1px solid var(--border);
  }

  .news-item:last-child {
    border-bottom: 0;
  }

  .news-item-head {
    position: relative;
  }

  .news-item-trigger {
    width: 100%;
    text-align: left;
    border: 0;
    background: transparent;
    padding: 0.75rem 3.5rem 0.75rem 1rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.28rem;
    transition: background-color 0.14s ease;
  }

  .news-item.is-fresh .news-item-head {
    background: var(--accent-soft);
  }

  .news-item-trigger:hover,
  .news-item.is-expanded .news-item-trigger {
    background: var(--bg-hover);
  }

  .news-item-controls {
    position: absolute;
    top: 0.62rem;
    right: 0.75rem;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    pointer-events: none;
  }

  .news-fav-btn {
    pointer-events: auto;
    width: 24px;
    height: 24px;
    border: 0;
    border-radius: var(--radius-xs);
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: color 0.14s ease, background-color 0.14s ease;
  }

  .news-fav-btn:hover {
    background: var(--bg-surface-low);
    color: var(--text-primary);
  }

  .news-fav-btn.is-favorited {
    color: var(--warning);
  }

  .news-fav-btn .svg-ico {
    width: 14px;
    height: 14px;
  }

  .news-fresh-pill {
    display: inline-flex;
    align-items: center;
    padding: 1px 5px;
    border-radius: var(--radius-xs);
    background: var(--info-soft);
    border: 1px solid var(--info);
    color: var(--info);
    font-size: 0.65rem;
    font-weight: 600;
    line-height: 1.2;
  }

  .news-item-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .news-item-meta {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .news-item-date {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .news-item-attach {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    font-size: 0.68rem;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .news-item-attach .svg-ico {
    width: 11px;
    height: 11px;
  }

  .news-item-chevron {
    color: var(--text-muted);
    display: inline-flex;
    transition: transform 0.15s ease;
  }

  .news-item-chevron .svg-ico {
    width: 14px;
    height: 14px;
  }

  .news-item.is-expanded .news-item-chevron {
    transform: rotate(180deg);
    color: var(--text-primary);
  }

  .news-item-title {
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    font-weight: 600;
    line-height: 1.35;
    color: var(--text-primary);
  }

  .news-item-resumo {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    line-height: 1.42;
    color: var(--text-secondary);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  .news-item-body {
    padding: 0.65rem 1rem 0.9rem;
    background: var(--bg-surface-low);
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .news-item-para {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    line-height: 1.55;
    color: var(--text-secondary);
    overflow-wrap: anywhere;
  }

  .news-inline-link {
    color: var(--link);
    text-decoration: underline;
    text-underline-offset: 2px;
    overflow-wrap: anywhere;
  }

  .news-inline-link:hover {
    color: var(--link-hover);
  }

  .news-item-anexo-row {
    padding-top: 0.25rem;
  }

  .news-anexo-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    text-decoration: none;
    background: var(--bg-surface);
    border: 1px solid var(--border-field);
    color: var(--text-primary);
    font-weight: 500;
  }

  .news-anexo-btn:hover {
    background: var(--bg-hover);
    border-color: var(--accent);
  }

  .news-popover-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    padding: 0.65rem 1rem;
    border-top: 1px solid var(--border);
    background: var(--bg-surface-low);
    flex-shrink: 0;
  }

  .news-updated-text {
    font-size: 0.7rem;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }

  .news-all-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-primary);
    text-decoration: none;
  }

  .news-all-link:hover {
    text-decoration: underline;
  }

  .news-all-link .svg-ico {
    width: 13px;
    height: 13px;
  }

  .passport-card {
    background: transparent;
    border: 0;
    border-radius: 0;
    padding: 1.1rem;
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
    padding-bottom: 0.7rem;
    border-bottom: 1px solid var(--border);
  }

  .passport-status {
    flex-shrink: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    padding: 0.16rem 0.5rem;
    border-radius: var(--radius-xs);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .profile-head {
    display: flex;
    align-items: center;
    gap: 0.85rem;
  }

  .avatar-wrap {
    position: relative;
    flex-shrink: 0;
  }

  .avatar {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-full);
    background: var(--bg-hover);
    border: 1px solid var(--border-strong);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 1.05rem;
    color: var(--text-primary);
    overflow: hidden;
  }

  .avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .profile-name {
    margin: 0;
    font-size: 0.94rem;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .profile-course {
    margin: 0.15rem 0 0;
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .profile-unit {
    margin: 0.1rem 0 0;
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
    padding: 0.58rem 0.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .kv-label {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
  }

  .kv-value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }

  .kv-sub {
    font-family: var(--font-sans);
    font-size: 0.7rem;
    color: var(--text-muted);
  }

  .passport-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.42rem;
    padding-top: 0.25rem;
    border-top: 1px solid var(--border);
  }

  .passport-actions .btn {
    justify-content: flex-start;
    font-weight: 500;
    font-size: var(--fs-xs);
    min-height: 32px;
    padding: 0.34rem 0.6rem;
  }

  .passport-lib-btn,
  .passport-logout-btn {
    grid-column: 1 / -1;
    justify-content: center !important;
    text-decoration: none;
  }

  .passport-logout-btn {
    color: var(--danger);
  }

  .passport-session {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.45rem 0.65rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .passport-session .svg-ico {
    width: 13px;
    height: 13px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .passport-session strong {
    color: var(--text-primary);
    font-weight: 600;
  }

  .passport-backup-bar {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.42rem;
    padding-top: 0.45rem;
    border-top: 1px solid var(--border);
  }

  .passport-backup-bar .btn {
    justify-content: center;
    font-weight: 500;
    font-size: var(--fs-xs);
    min-height: 32px;
    padding: 0.34rem 0.55rem;
  }

  .passport-backup-status {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    line-height: 1.35;
    padding: 0.35rem 0.55rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
  }

  .passport-backup-status.is-error {
    color: var(--danger);
    border-color: var(--danger);
    background: var(--danger-container);
  }

  .session-warning-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 0.85rem;
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    border: 1px solid var(--warning);
    color: var(--text-primary);
    font-size: var(--fs-xs);
    font-weight: 500;
  }

  .session-warning-bar .svg-ico {
    width: 14px;
    height: 14px;
    color: var(--warning);
    flex-shrink: 0;
  }

  /* Centered Main Container (1120px) */
  .container {
    max-width: 1120px;
    margin: 0 auto;
    padding: 1.35rem 1.5rem 64px;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  .semester-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    align-self: flex-start;
    padding: 0.28rem 0.7rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    margin-bottom: -0.75rem;
  }

  .sem-dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-full);
    background: var(--text-subtle);
    flex-shrink: 0;
  }

  /* Schedule Hub Card */
  .hub-card {
    position: relative;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.25rem 1.35rem;
    box-shadow: none;
    display: flex;
    flex-direction: column;
  }

  .hub-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: nowrap;
  }

  .hub-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.22rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.2;
    white-space: nowrap;
  }

  .segmented-switch {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    background: var(--bg-app);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 0.2rem;
    gap: 0.15rem;
  }

  :host([data-theme="light"]) .segmented-switch {
    background: var(--bg-surface-low);
  }

  .seg-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    padding: 0.34rem 0.72rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    transition: color 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
  }

  .seg-btn:hover {
    color: var(--text-primary);
  }

  .seg-btn.active,
  .seg-btn.is-active {
    background: var(--bg-elevated);
    border-color: var(--border-strong);
    color: var(--text-primary);
    font-weight: 600;
  }

  :host([data-theme="light"]) .seg-btn.active,
  :host([data-theme="light"]) .seg-btn.is-active {
    background: var(--bg-surface);
    border-color: var(--border-strong);
  }

  .seg-btn .svg-ico {
    width: 14px;
    height: 14px;
  }

  /* Day Selector Strip */
  .day-strip-row {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin: 0.9rem 0 0;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid var(--border);
  }

  .day-strip {
    flex: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 0.4rem;
  }

  .day-nav-arrow {
    width: 28px;
    height: 44px;
    flex-shrink: 0;
    border-radius: var(--radius-sm);
    border: 0;
    background: transparent;
    color: var(--text-subtle);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: color 0.15s ease, background-color 0.15s ease;
    padding: 0;
  }

  .day-nav-arrow:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
  }

  .day-pill {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .day-pill-face {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0.44rem 0.25rem;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .day-pill:hover .day-pill-face {
    background: var(--bg-hover);
  }

  .day-pill.active .day-pill-face {
    background: var(--accent);
  }

  .day-abbr {
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--text-muted);
  }

  .day-num {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.92rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-top: 0.1rem;
  }

  .day-pill.active .day-abbr,
  .day-pill.active .day-num {
    color: var(--on-accent);
  }

  .day-dot {
    width: 4px;
    height: 4px;
    border-radius: var(--radius-full);
    margin-top: 5px;
    background: transparent;
  }

  .day-pill.active .day-dot {
    background: var(--text-subtle);
  }

  /* Timeline Slots */
  .timeline-list {
    padding-top: 0.55rem;
    display: flex;
    flex-direction: column;
    gap: 0.18rem;
  }

  .timeline-slot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
    padding: 0.48rem 0.55rem;
    border-radius: var(--radius-sm);
    background: transparent;
    border: 0;
    box-shadow: none;
    transition: background-color 0.14s ease;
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

  :host([data-theme="light"]) .timeline-slot:hover,
  :host([data-theme="light"]) .timeline-slot[data-open-turma]:hover {
    background: var(--bg-hover);
  }

  .timeline-slot[data-open-turma]:focus-visible,
  .timeline-slot.is-clickable:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .timeline-slot.is-ongoing {
    background: var(--bg-surface-low);
  }

  .timeline-slot.is-imminent {
    background: var(--warning-soft);
  }

  .slot-left {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
    min-width: 0;
    flex: 1;
  }

  .slot-time-col {
    min-width: 120px;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .slot-time {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .timeline-slot.is-ongoing .slot-time {
    color: var(--text-primary);
  }

  .timeline-slot.is-imminent .slot-time {
    color: var(--warning);
  }

  .slot-sep {
    color: var(--text-subtle);
    font-size: 0.8rem;
  }

  .slot-course-inline {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.15rem 0.5rem;
    min-width: 0;
  }

  .slot-title {
    font-family: var(--font-sans);
    font-size: var(--fs-base);
    font-weight: 600;
    color: var(--text-primary);
  }

  .slot-turma {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
  }

  .slot-state {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    padding: 0.1rem 0.42rem;
    border-radius: var(--radius-xs);
    white-space: nowrap;
  }

  .timeline-slot.is-imminent .slot-state {
    color: var(--warning);
    border-color: var(--warning);
  }

  .ava-deadline-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.45rem;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    max-width: 240px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .slot-deadline-kind {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .slot-right {
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  .loc-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.28rem 0.62rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
  }

  :host([data-theme="light"]) .loc-pill {
    background: var(--bg-surface-low);
  }

  .loc-pill:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
    background: var(--bg-hover);
  }

  .loc-pill.is-static {
    cursor: default;
  }

  .loc-pill .svg-ico {
    width: 13px;
    height: 13px;
    color: var(--text-muted);
  }

  .gap-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.32rem 0.55rem;
    border: 0;
    background: transparent;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-subtle);
  }

  .gap-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    white-space: nowrap;
  }

  .gap-line {
    flex: 1;
    height: 0;
    border-top: 1px dotted var(--border-strong);
  }

  .custom-badge {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    padding: 0.08rem 0.42rem;
  }

  .add-event-bar {
    margin-top: auto;
    padding-top: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .add-event-trigger {
    align-self: flex-start;
    border-style: solid;
    border-color: var(--border);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    font-size: var(--fs-xs);
    font-weight: 500;
  }

  :host([data-theme="light"]) .add-event-trigger {
    background: var(--bg-surface-low);
  }

  .add-event-trigger .svg-ico {
    width: 13px;
    height: 13px;
  }

  .add-event-form {
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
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
    background: var(--bg-field);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 0.8rem;
  }

  .event-input:focus {
    outline: none;
    border-color: var(--border-strong);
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
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
  }

  .event-form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  /* Cardápio do RU integrado no #hub-body (Monochrome) */
  .timeline-slot.ru-meal-slot {
    align-items: flex-start;
    gap: 1rem;
    padding: 0.72rem 0.55rem;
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
    color: var(--text-secondary);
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
    padding: 0.7rem 0.65rem;
    cursor: pointer;
    list-style: none;
    user-select: none;
    transition: background-color 0.14s ease;
  }

  .ru-collapsible-summary::-webkit-details-marker {
    display: none;
  }

  .ru-collapsible-summary:hover {
    background: var(--bg-elevated);
  }

  .ru-collapsible-title {
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }

  .ru-collapsible-meta {
    font-family: var(--font-sans);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .ru-collapsible-body {
    padding: 0 0.65rem 0.85rem;
    border-top: 1px solid var(--border);
  }

  .ru-tag {
    display: inline-block;
    font-family: var(--font-sans);
    font-size: 0.64rem;
    font-weight: 500;
    padding: 0.04rem 0.34rem;
    border-radius: var(--radius-xs);
    margin-left: 0.2rem;
    vertical-align: middle;
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    color: var(--text-secondary);
  }

  .ru-tag.lactose,
  .ru-tag.gluten {
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    border-color: var(--border);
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

  /* Course Cards Section ("Suas Disciplinas · 2026.2") */
  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .section-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.15rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.2;
  }

  .section-sem {
    font-weight: 400;
    color: var(--text-muted);
  }

  .turmas-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }

  .turma-card {
    position: relative;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.1rem 1.15rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.95rem;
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

  :host([data-theme="light"]) .turma-card:hover,
  :host([data-theme="light"]) .turma-card:focus-visible {
    background: var(--bg-surface-low);
  }

  .turma-card-top {
    display: flex;
    flex-direction: column;
  }

  .turma-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .turma-open-hint {
    display: inline-flex;
    align-items: center;
    color: var(--text-muted);
    transition: color 0.15s ease;
    flex-shrink: 0;
    padding-top: 0.1rem;
  }

  .turma-open-hint .svg-ico {
    width: 14px;
    height: 14px;
  }

  .turma-card:hover .turma-open-hint {
    color: var(--text-primary);
  }

  .turma-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 0.96rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.28;
  }

  .turma-sub {
    margin-top: 0.2rem;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .turma-meta-lines {
    margin-top: 0.78rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: var(--fs-xs);
  }

  .inset-line {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--text-secondary);
    min-width: 0;
  }

  .inset-line .svg-ico {
    width: 14px;
    height: 14px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .inset-line .mono {
    color: var(--text-secondary);
    font-size: 0.72rem;
    font-weight: 500;
  }

  .sched-wrap {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.1rem 0.35rem;
    min-width: 0;
  }

  .sched-seg {
    white-space: nowrap;
  }

  .card-loc-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    border: 0;
    background: transparent;
    padding: 0;
    margin: 0;
    text-align: left;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    cursor: pointer;
    min-width: 0;
    transition: color 0.14s ease;
  }

  .card-loc-btn span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-loc-btn .svg-ico {
    width: 14px;
    height: 14px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .card-loc-btn:hover {
    color: var(--text-primary);
    text-decoration: underline;
  }

  .snapshot-box {
    margin-top: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .snapshot-pill {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    width: 100%;
    min-width: 0;
    padding: 0.42rem 0.65rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 0;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    text-align: left;
  }

  :host([data-theme="light"]) .snapshot-pill {
    background: var(--bg-surface-low);
  }

  .snapshot-pill .svg-ico {
    width: 13px;
    height: 13px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .snapshot-val {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
  }

  .snapshot-val strong {
    font-weight: 500;
    color: var(--text-primary);
  }

  .snapshot-link {
    cursor: pointer;
    transition: border-color 0.14s ease, color 0.14s ease;
  }

  .snapshot-link:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  /* Compact Attendance Footer */
  .attendance-row {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .attendance-top-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .attendance-bar-track {
    flex: 1;
    height: 4px;
    border-radius: var(--radius-full);
    background: var(--border);
    overflow: hidden;
  }

  .attendance-bar-fill {
    height: 100%;
    border-radius: var(--radius-full);
    background: var(--text-subtle);
    transition: width 0.16s ease, background-color 0.16s ease;
  }

  .attendance-row.is-warn .attendance-bar-fill {
    background: var(--warning);
  }

  .attendance-row.is-danger .attendance-bar-fill {
    background: var(--danger);
  }

  .att-count-btn {
    border: 0;
    background: transparent;
    padding: 0.1rem 0.25rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    cursor: default;
    white-space: nowrap;
  }

  .att-count-btn.is-resettable {
    cursor: pointer;
  }

  .att-count-btn.is-resettable:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .attendance-row.is-warn .att-count-btn {
    color: var(--warning);
  }

  .attendance-row.is-danger .att-count-btn {
    color: var(--danger);
  }

  .attendance-controls {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .att-btn {
    width: 26px;
    height: 26px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  :host([data-theme="light"]) .att-btn {
    background: var(--bg-surface-low);
  }

  .att-btn .svg-ico {
    width: 12px;
    height: 12px;
  }

  .att-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-strong);
  }

  .attendance-meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .attendance-hint {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    line-height: 1.3;
  }

  .attendance-row.is-danger .attendance-hint {
    color: var(--danger);
  }

  .att-sync-btn {
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    padding: 0.16rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    background: var(--bg-elevated);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }

  .att-sync-btn:hover {
    background: var(--bg-hover);
    border-color: var(--text-muted);
  }

  .tt-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.55rem;
    flex-wrap: wrap;
  }

  .tt-toolbar-hint {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .tt-export-btn {
    min-height: 32px;
  }

  .tt-deadlines-strip {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .tt-deadlines-title {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .tt-deadlines-list {
    display: flex;
    flex-direction: column;
  }

  .tt-deadline-item {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.42rem 0.25rem;
    border-top: 1px solid var(--border);
    font-size: var(--fs-xs);
    min-width: 0;
  }

  .tt-deadline-item[role="link"] {
    cursor: pointer;
  }

  .tt-deadline-item[role="link"]:hover {
    background: var(--bg-hover);
  }

  .tt-deadline-date {
    color: var(--text-muted);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .tt-deadline-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.1rem 0.42rem;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    white-space: nowrap;
    max-width: 210px;
    overflow: hidden;
    text-overflow: ellipsis;
    flex-shrink: 0;
  }

  .tt-deadline-name {
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  /* Bottom Section: Coordination Notices & Timetable inside Agenda Modal */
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
    color: var(--text-primary);
    cursor: pointer;
    transition: background-color 0.12s ease, border-color 0.12s ease;
  }

  .tt-slot.is-custom {
    cursor: default;
    border-color: var(--border-strong);
    background: var(--bg-elevated);
  }

  .tt-slot + .tt-slot {
    margin-top: 4px;
  }

  .tt-slot:hover {
    background: var(--bg-hover);
    border-color: var(--border-strong);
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
    text-decoration: underline;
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
    background: var(--bg-elevated);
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

  .cal-chip.is-ava-deadline,
  .cal-chip.is-custom {
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
  }

  .cal-chip.is-ava-deadline {
    color: var(--text-primary);
    border-color: var(--border-strong);
  }

  .att-sync-btn:focus-visible,
  .tt-deadline-item:focus-visible,

  .cat-btn:focus-visible,
  .cat-drawer-close:focus-visible,
  .subcat-summary:focus-visible,
  .topbar-menu-btn:focus-visible,
  .topbar-map-btn:focus-visible,
  .topbar-theme-btn:focus-visible,
  .user-trigger-btn:focus-visible,
  .loc-pill:focus-visible,
  .card-loc-btn:focus-visible,
  .att-count-btn:focus-visible,
  .att-btn:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  @media (max-width: 1024px) {
    .turmas-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .topbar-main {
      gap: 0.75rem;
    }
  }

  @media (max-width: 768px) {
    .topbar {
      padding: 0 1rem;
    }
    .drawer-wrap,
    .user-popover-wrap {
      padding: 0.4rem 1rem 0;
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
      margin-left: auto;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.38rem;
    }
    .topbar-main .search-box {
      order: 3;
      flex: 1 1 100%;
      max-width: 100%;
      min-width: 0;
    }
    .hub-header {
      flex-wrap: wrap;
    }
    .hub-title {
      white-space: normal;
    }
    .segmented-switch {
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .event-form-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .event-field.span-3 {
      grid-column: span 2;
    }
    .cat-drawer-grid {
      grid-template-columns: 1fr;
    }
    .turmas-grid,
    .ru-meal-grid {
      grid-template-columns: 1fr;
    }
    .timeline-slot {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.45rem;
    }
    .slot-right {
      width: 100%;
    }
  }

  @media (max-width: 640px) {
    .topbar-main .search-kbd {
      display: none;
    }
    .topbar-main .search-input {
      padding-right: 0.85rem;
    }
    .user-trigger-btn {
      white-space: nowrap;
      flex-shrink: 0;
    }
    .slot-left {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.18rem;
    }
    .slot-sep {
      display: none;
    }
  }

  @media (max-width: 480px) {
    .topbar {
      padding: 0 0.75rem;
    }
    .drawer-wrap,
    .user-popover-wrap {
      padding: 0.35rem 0.75rem 0;
    }
    .container {
      padding: 0.85rem 0.75rem 64px;
    }
    .hub-card {
      padding: 1rem;
    }
    .topbar-map-btn span,
    .user-trigger-name {
      display: none;
    }
    .topbar-map-btn {
      padding: 0.36rem 0.52rem;
    }
    .day-strip {
      gap: 0.15rem;
    }
    .day-pill-face {
      padding: 0.36rem 0.12rem;
    }
    .day-abbr {
      font-size: 0.65rem;
    }
    .day-num {
      font-size: 0.84rem;
    }
    .segmented-switch {
      width: 100%;
    }
  }
`;
