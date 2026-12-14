import { SHADOW_BASE_CSS } from '@/src/ui/design-tokens';

export const PROGRESSO_CURSO_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  :host([data-theme='dark']) {
    color-scheme: dark;
  }

  :host([data-theme='light']) {
    color-scheme: light;
  }

  .pc-shell {
    min-height: 100vh;
    background: var(--bg-app);
    color: var(--text-primary);
    padding-bottom: max(64px, 5rem);
  }

  .pc-topbar-wrap {
    position: sticky;
    top: 0;
    z-index: 40;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
  }

  .pc-topbar {
    max-width: 1520px;
    margin: 0 auto;
    padding: 0 var(--s-5);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-4);
    min-height: 60px;
    flex-wrap: wrap;
  }

  .pc-brand {
    display: flex;
    align-items: center;
    gap: var(--s-3);
    min-width: 0;
  }

  .pc-brand .brand-logo.brand-logo-full,
  .pc-brand .brand-logo.brand-logo-full svg {
    height: 28px;
  }

  .pc-title-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pc-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-lg);
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pc-subtitle {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pc-mode-tabs {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 3px;
  }

  .pc-tab-btn {
    height: 32px;
    padding: 0 var(--s-3);
    border: 0;
    border-radius: var(--radius-xs);
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .pc-tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
  }

  .pc-tab-btn.is-active {
    background: var(--bg-surface);
    color: var(--accent);
    border: 1px solid var(--border-subtle);
    box-shadow: none;
  }

  .pc-actions {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    flex-wrap: wrap;
  }

  .pc-btn {
    height: 34px;
    padding: 0 var(--s-3);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-surface-low);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .pc-btn:hover:not(:disabled) {
    background: var(--bg-hover);
    border-color: var(--border-field);
  }

  .pc-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .pc-btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    font-weight: 600;
  }

  .pc-btn-primary:hover:not(:disabled) {
    background: var(--accent-hover);
    border-color: var(--accent-hover);
    color: var(--on-accent);
  }

  .pc-btn-danger {
    border-color: var(--danger);
    background: var(--danger-container);
    color: var(--danger);
    font-weight: 600;
  }

  .pc-btn-danger:hover:not(:disabled) {
    border-color: var(--danger);
    background: var(--danger-container);
    color: var(--danger);
  }

  .pc-btn-icon {
    width: 34px;
    padding: 0;
  }

  .pc-btn:focus-visible,
  .pc-tab-btn:focus-visible,
  .pc-input:focus-visible,
  .pc-select:focus-visible,
  .pc-chip-btn:focus-visible,
  .course-node:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .svg-ico {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
  }

  .pc-main {
    max-width: 1520px;
    margin: 0 auto;
    padding: var(--s-4) var(--s-5) 64px;
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
  }

  /* Barra de métricas compacta em nível 2 único */
  .pc-summary-bar {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-3) var(--s-4);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-4);
    flex-wrap: wrap;
  }

  .pc-metrics {
    display: flex;
    align-items: center;
    gap: var(--s-4);
    flex-wrap: wrap;
  }

  .pc-metric {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 140px;
    padding-right: var(--s-4);
    border-right: 1px solid var(--border);
  }

  .pc-metric:last-child {
    padding-right: 0;
    border-right: 0;
  }

  .pc-metric-label {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .pc-metric-val {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }

  .pc-bar-track {
    width: 100%;
    height: 5px;
    border-radius: var(--radius-full);
    background: var(--bg-surface-low);
    overflow: hidden;
    display: flex;
  }

  .pc-bar-done {
    background: var(--success);
    height: 100%;
  }

  .pc-bar-doing {
    background: var(--info);
    height: 100%;
  }

  .pc-sync-box {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    flex-wrap: wrap;
  }

  .pc-sync-note {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  /* Toolbar do fluxograma */
  .fc-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .fc-toolbar-left,
  .fc-toolbar-right {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    flex-wrap: wrap;
  }

  .pc-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .pc-search-wrap .svg-ico {
    position: absolute;
    left: 10px;
    color: var(--text-muted);
    pointer-events: none;
  }

  .pc-input,
  .pc-select {
    height: 34px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-field);
    background: var(--bg-field);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    padding: 0 var(--s-3);
  }

  .pc-search-wrap .pc-input {
    padding-left: 30px;
    width: 230px;
  }

  .pc-filter-group,
  .pc-density-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 2px;
  }

  .pc-chip-btn {
    height: 28px;
    padding: 0 10px;
    border: 0;
    border-radius: var(--radius-xs);
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  .pc-chip-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .pc-chip-btn.is-active {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
  }

  .course-marker {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    flex-shrink: 0;
  }

  .course-marker.is-cursado { background: var(--success); }
  .course-marker.is-cursando { background: var(--info); }
  .course-marker.is-disponivel { background: var(--dept-ck); }
  .course-marker.is-bloqueado { background: var(--text-muted); }

  /* Banner de simulação de reprovação em cascata */
  .sim-banner {
    background: var(--bg-surface);
    border: 1px solid var(--danger);
    border-radius: var(--radius-md);
    padding: var(--s-2) var(--s-3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .sim-banner-left {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    flex-wrap: wrap;
    min-width: 0;
  }

  .sim-banner-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--danger);
    white-space: nowrap;
  }

  .sim-banner-chips {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .sim-banner-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    padding: 0 8px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--danger);
    background: var(--danger-container);
    color: var(--danger);
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
  }

  .sim-banner-chip .svg-ico {
    width: 12px;
    height: 12px;
  }

  .sim-banner-summary {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }

  /* Área principal do Fluxograma: Board + Painel lateral opcional */
  .fc-stage {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
  }

  .stage-edges-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 4;
    overflow: hidden;
  }

  .fc-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s-4);
    align-items: start;
  }

  .fc-workspace.has-inspector {
    grid-template-columns: minmax(0, 1fr) 348px;
  }

  .board-frame {
    position: relative;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-app);
    overflow: hidden;
  }

  .board-legend {
    padding: 7px var(--s-3);
    border-bottom: 1px solid var(--border);
    background: var(--bg-surface);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .board-legend-summary {
    font-weight: 500;
    color: var(--text-secondary);
  }

  .board-legend-items {
    display: inline-flex;
    align-items: center;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .legend-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .legend-swatch {
    width: 14px;
    height: 5px;
    border-radius: var(--radius-xs);
    flex-shrink: 0;
  }

  .legend-swatch.is-pre { background: var(--warning); }
  .legend-swatch.is-focus { background: var(--text-primary); }
  .legend-swatch.is-post { background: var(--tertiary); }
  .legend-swatch.is-sim-failed { background: var(--danger); }
  .legend-swatch.is-sim-direct { background: var(--danger); opacity: 0.7; }
  .legend-swatch.is-sim-cascade { background: var(--warning); }

  .board-viewport {
    position: relative;
    overflow: auto;
    max-height: clamp(340px, 70vh, 580px);
    padding: var(--s-3);
    scrollbar-width: thin;
    scrollbar-gutter: stable;
    scrollbar-color: var(--border-field) transparent;
  }

  .board-canvas {
    position: relative;
    min-width: max-content;
  }

  .board-columns {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--period-count, 10), minmax(172px, 192px));
    gap: var(--s-2);
    align-items: start;
  }

  .board-frame.is-compact .board-columns {
    grid-template-columns: repeat(var(--period-count, 10), minmax(132px, 148px));
    gap: var(--s-2);
  }

  .board-frame.is-fit .board-canvas {
    min-width: 100%;
  }

  .board-frame.is-fit .board-columns {
    grid-template-columns: repeat(var(--period-count, 10), minmax(96px, 1fr));
    gap: 6px;
  }

  .edges-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
  }

  .edge-path {
    fill: none;
    stroke: var(--border-field);
    stroke-width: 1.5;
    transition: opacity 0.14s ease, stroke 0.14s ease, stroke-width 0.14s ease;
  }

  .edge-path.is-co {
    stroke-dasharray: 4 3;
  }

  .edge-path.is-prereq-in {
    stroke: var(--warning);
    stroke-width: 2;
    opacity: 0.95;
  }

  .edge-path.is-unlock-out {
    stroke: var(--tertiary);
    stroke-width: 2;
    opacity: 0.95;
  }

  .edge-path.is-sim-direct {
    stroke: var(--danger);
    stroke-width: 2;
    opacity: 0.95;
  }

  .edge-path.is-sim-cascade {
    stroke: var(--warning);
    stroke-width: 1.8;
    opacity: 0.92;
  }

  .edge-anchor.is-prereq-in {
    fill: var(--warning);
  }

  .edge-anchor.is-unlock-out {
    fill: var(--tertiary);
  }

  .edge-anchor.is-sim-direct {
    fill: var(--danger);
  }

  .edge-anchor.is-sim-cascade {
    fill: var(--warning);
  }

  .period-col {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    padding-right: var(--s-2);
    border-right: 1px dashed var(--border);
  }

  .period-col:last-child {
    border-right: 0;
    padding-right: 0;
  }

  .period-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-1);
    padding: 4px 6px;
    border-bottom: 1px solid var(--border);
  }

  .period-title {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .period-ch {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .period-cards {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  .course-node {
    position: relative;
    z-index: 1;
    width: 100%;
    text-align: left;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 11px;
    color: var(--text-primary);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 5px;
    transition: border-color 0.14s ease, background-color 0.14s ease, opacity 0.14s ease;
  }

  .course-node:hover {
    background: var(--bg-elevated);
    border-color: var(--border-field);
  }

  .course-node.is-cursado {
    border-color: var(--success);
  }

  .course-node.is-cursando {
    border-color: var(--info);
    background: var(--info-soft);
  }

  .course-node.is-cursando:hover {
    border-color: var(--info);
    background: var(--info-soft);
  }

  .course-node.is-disponivel {
    border-color: var(--dept-ck);
  }

  .course-node.is-bloqueado {
    background: var(--bg-surface-low);
    opacity: 0.88;
  }

  .course-node.is-dimmed,
  .course-node.is-graph-dimmed {
    opacity: 0.22;
  }

  .course-node.is-selected {
    z-index: 3;
    background: var(--bg-elevated);
    box-shadow: 0 0 0 2px var(--border-subtle);
    border-color: var(--text-primary);
    opacity: 1;
  }

  .course-node.is-related-pre {
    z-index: 3;
    background: var(--warning-soft);
    border-color: var(--warning);
    opacity: 1;
  }

  .course-node.is-related-post {
    z-index: 3;
    background: var(--tertiary-soft);
    border-color: var(--tertiary);
    opacity: 1;
  }

  .course-node.is-sim-failed {
    z-index: 3;
    background: var(--danger-container);
    border-color: var(--danger);
    border-style: dashed;
    opacity: 1;
  }

  .course-node.is-sim-direct {
    z-index: 3;
    background: var(--danger-container);
    border-color: var(--danger);
    opacity: 1;
  }

  .course-node.is-sim-cascade {
    z-index: 3;
    background: var(--warning-soft);
    border-color: var(--warning);
    opacity: 1;
  }

  .course-rel-tag {
    display: none;
    align-items: center;
    font-size: var(--fs-xs);
    font-weight: 600;
    line-height: 1.2;
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    width: fit-content;
  }

  .course-node.is-selected .course-rel-tag,
  .plan-node.is-selected .course-rel-tag {
    display: inline-flex;
    background: var(--bg-surface-low);
    color: var(--text-primary);
    border: 1px solid var(--border-field);
  }

  .course-node.is-related-pre .course-rel-tag,
  .plan-node.is-related-pre .course-rel-tag {
    display: inline-flex;
    background: var(--warning-soft);
    color: var(--warning);
    border: 1px solid var(--warning);
  }

  .course-node.is-related-post .course-rel-tag,
  .plan-node.is-related-post .course-rel-tag {
    display: inline-flex;
    background: var(--tertiary-soft);
    color: var(--tertiary);
    border: 1px solid var(--tertiary);
  }

  .course-node.is-sim-failed .course-rel-tag,
  .course-node.is-sim-direct .course-rel-tag {
    display: inline-flex;
    background: var(--danger-container);
    color: var(--danger);
    border: 1px solid var(--danger);
  }

  .course-node.is-sim-cascade .course-rel-tag {
    display: inline-flex;
    background: var(--warning-soft);
    color: var(--warning);
    border: 1px solid var(--warning);
  }

  .course-meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-1);
    margin-top: 1px;
  }

  .course-code-group {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
  }

  .course-code {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 400;
    color: var(--text-muted);
    opacity: 0.78;
  }

  .course-ch {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    opacity: 0.85;
    flex-shrink: 0;
  }

  .course-name {
    font-size: var(--fs-sm);
    font-weight: 600;
    line-height: 1.3;
    color: var(--text-primary);
    text-wrap: balance;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
  }

  .board-frame.is-compact .course-node {
    padding: 8px 9px;
    gap: 4px;
  }

  .board-frame.is-compact .course-name,
  .board-frame.is-fit .course-name {
    font-size: var(--fs-xs);
    -webkit-line-clamp: 2;
    line-height: 1.25;
  }

  .board-frame.is-fit .course-node {
    padding: 6px 7px;
    gap: 3px;
  }

  .course-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .course-status-text {
    font-weight: 600;
  }

  .course-node.is-cursado .course-status-text { color: var(--success); }
  .course-node.is-cursando .course-status-text { color: var(--info); }
  .course-node.is-disponivel .course-status-text { color: var(--dept-ck-text); }
  .course-node.is-bloqueado .course-status-text { color: var(--text-muted); }

  .board-frame.is-fit .course-foot {
    display: none;
  }

  /* Painel lateral de detalhes da disciplina */
  .inspector-card {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-4);
    position: sticky;
    top: 76px;
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
  }

  .inspector-card.is-sim-active {
    border-color: var(--danger);
  }

  .inspector-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .inspector-head-copy {
    min-width: 0;
  }

  .inspector-kicker {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 4px;
  }

  .inspector-code-pill {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-primary);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    padding: 1px 6px;
  }

  .inspector-nature {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .inspector-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.3;
    color: var(--text-primary);
  }

  .inspector-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .inspector-meta span {
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 2px 8px;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .inspector-meta .inspector-badge {
    font-family: var(--font-sans);
    font-weight: 600;
  }

  .inspector-meta .inspector-badge.is-cursado {
    background: var(--success-soft);
    border-color: var(--success);
    color: var(--success);
  }

  .inspector-meta .inspector-badge.is-cursando {
    background: var(--info-soft);
    border-color: var(--info);
    color: var(--info);
  }

  .inspector-meta .inspector-badge.is-sim-failed {
    background: var(--danger-container);
    border-color: var(--danger);
    color: var(--danger);
  }

  .inspector-sim-box {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    padding: var(--s-3);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
  }

  .inspector-impact-callout {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 6px 8px;
    border-radius: var(--radius-xs);
    background: var(--warning-soft);
    border: 1px solid var(--warning);
    color: var(--warning);
    font-size: var(--fs-xs);
    line-height: 1.35;
  }

  .pc-btn-sim {
    width: 100%;
    height: 36px;
    border-color: var(--border-field);
    background: var(--bg-surface);
    color: var(--text-primary);
    font-weight: 600;
  }

  .pc-btn-sim:hover:not(:disabled) {
    border-color: var(--danger);
    background: var(--danger-container);
    color: var(--danger);
  }

  .pc-btn-sim.is-active {
    border-color: var(--danger);
    background: var(--danger-container);
    color: var(--danger);
  }

  .inspector-sim-note {
    margin: 0;
    font-size: var(--fs-xs);
    line-height: 1.4;
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .sim-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    padding-top: 2px;
  }

  .sim-stat {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    padding: 6px 8px;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .sim-stat-val {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }

  .sim-stat-val.is-direct { color: var(--danger); }
  .sim-stat-val.is-cascade { color: var(--warning); }

  .sim-stat-label {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .inspector-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: var(--s-2);
    border-top: 1px solid var(--border);
  }

  .inspector-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .equiv-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .equiv-chip {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    padding: 2px 7px;
  }

  .inspector-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .inspector-list.is-scrollable {
    max-height: 220px;
    overflow-y: auto;
    padding-right: 2px;
    scrollbar-width: thin;
    scrollbar-color: var(--border-field) transparent;
  }

  .inspector-link-row {
    width: 100%;
    text-align: left;
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    background: var(--bg-surface-low);
    color: var(--text-primary);
    padding: 7px 9px;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 3px;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }

  .inspector-link-row:hover {
    background: var(--bg-hover);
    border-color: var(--border-field);
  }

  .inspector-row-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .inspector-row-code {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .inspector-row-name {
    color: var(--text-primary);
    font-weight: 500;
    line-height: 1.3;
  }

  .inspector-row-right {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .inspector-row-period {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
  }

  .inspector-wave-pill {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    font-weight: 600;
    padding: 1px 5px;
    border-radius: var(--radius-xs);
    white-space: nowrap;
  }

  .inspector-wave-pill.is-direct {
    background: var(--danger-container);
    border: 1px solid var(--danger);
    color: var(--danger);
  }

  .inspector-wave-pill.is-cascade {
    background: var(--warning-soft);
    border: 1px solid var(--warning);
    color: var(--warning);
  }

  /* Seção de Optativas abaixo do fluxograma */
  .optatives-panel {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-4);
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
  }

  .optatives-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .optatives-head h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .optatives-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--s-2);
  }

  .optative-empty {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  /* MODO PLANEJADOR ESTILO FLUXOGRAMA */
  .planner-toolbar {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-2) var(--s-3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }

  .planner-toolbar-group {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    flex-wrap: wrap;
  }

  .planner-ch-field {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .planner-ch-input {
    width: 68px;
    text-align: right;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  .planner-summary-pill {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 4px 10px;
  }

  .planner-feedback {
    border-radius: var(--radius-sm);
    padding: var(--s-2) var(--s-3);
    font-size: var(--fs-xs);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-secondary);
  }

  .planner-feedback-body {
    display: inline-flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 0;
  }

  .planner-feedback.is-error {
    background: var(--danger-container);
    border-color: var(--danger);
    color: var(--danger);
    font-weight: 500;
  }

  .planner-feedback.is-success {
    background: var(--success-soft);
    border-color: var(--success);
    color: var(--success);
    font-weight: 500;
  }

  .planner-layout {
    display: grid;
    grid-template-columns: 316px minmax(0, 1fr);
    gap: var(--s-4);
    align-items: start;
  }

  .planner-sidebar {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-3);
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    position: sticky;
    top: 76px;
    max-height: calc(100vh - 104px);
  }

  .planner-sidebar .pc-filter-group {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .planner-sidebar .pc-chip-btn {
    justify-content: center;
  }

  .planner-tray-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .planner-catalog-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    padding-right: 4px;
    scrollbar-width: thin;
    scrollbar-color: var(--border-field) transparent;
  }

  .tray-card {
    border-radius: var(--radius-sm);
    padding: 8px 10px;
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: border-color 0.14s ease, background-color 0.14s ease, opacity 0.14s ease;
  }

  .tray-card[draggable="true"] {
    cursor: grab;
  }

  .tray-card[draggable="true"]:active {
    cursor: grabbing;
  }

  .tray-card.is-ready {
    background: var(--dept-ck-soft);
    border-color: var(--dept-ck);
  }

  .tray-card.is-plan-ready {
    background: var(--success-soft);
    border-color: var(--success);
  }

  .tray-card.is-opt-ready {
    background: var(--accent-soft);
    border-color: var(--accent);
  }

  .tray-card.is-retake {
    background: var(--tertiary-soft);
    border-color: var(--tertiary);
  }

  .tray-card.is-locked {
    background: var(--bg-surface-low);
    border-color: var(--border);
    opacity: 0.78;
  }

  .tray-card.is-armed {
    box-shadow: 0 0 0 2px var(--focus-ring);
    border-color: var(--text-primary);
    opacity: 1;
  }

  .tray-card.is-planned {
    opacity: 0.45;
    cursor: default;
  }

  .tray-card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .tray-card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    font-size: var(--fs-xs);
    color: var(--text-muted);
    margin-top: 2px;
  }

  .tray-arm-trigger {
    flex: 1;
    min-width: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    padding: 0;
    cursor: inherit;
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }

  .tray-arm-trigger:focus-visible,
  .mini-icon-btn:focus-visible,
  .sem-place-btn:focus-visible,
  .sem-add-col:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .tray-grip {
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .tray-status-label {
    font-weight: 600;
  }

  .tray-card.is-ready .tray-status-label { color: var(--dept-ck-text); }
  .tray-card.is-plan-ready .tray-status-label { color: var(--success); }
  .tray-card.is-opt-ready .tray-status-label { color: var(--accent); }
  .tray-card.is-retake .tray-status-label { color: var(--tertiary); }

  /* Simulação de reprovação no semestre atual */
  .current-sim-panel {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: var(--s-3);
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  .current-sim-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    flex-wrap: wrap;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .sim-chips-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--s-2);
  }

  .sim-course-chip {
    border-radius: var(--radius-sm);
    border: 1px solid var(--success);
    background: var(--success-soft);
    color: var(--text-primary);
    padding: 7px 10px;
    text-align: left;
    font-family: var(--font-sans);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    transition: border-color 0.14s ease, background-color 0.14s ease;
  }

  .sim-course-chip:hover {
    border-color: var(--text-primary);
  }

  .sim-course-chip:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .sim-course-chip.is-failing {
    border-color: var(--danger);
    background: var(--danger-container);
  }

  .sim-chip-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .sim-chip-state {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--success);
    flex-shrink: 0;
  }

  .sim-course-chip.is-failing .sim-chip-state {
    color: var(--danger);
  }

  /* Moldura estilo fluxograma do board de semestres */
  .planner-board-frame {
    position: relative;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-app);
    overflow: hidden;
  }

  .legend-swatch.is-ready { background: var(--dept-ck); }
  .legend-swatch.is-plan-ready { background: var(--success); }
  .legend-swatch.is-opt { background: var(--accent); }
  .legend-swatch.is-locked { background: var(--text-muted); }

  .planner-board-viewport {
    position: relative;
    overflow: auto;
    max-height: clamp(360px, calc(100vh - 260px), 620px);
    padding: var(--s-3);
    scrollbar-width: thin;
    scrollbar-color: var(--border-field) transparent;
  }

  .planner-board-canvas {
    position: relative;
    min-width: max-content;
  }

  .planner-columns {
    position: relative;
    display: flex;
    align-items: stretch;
    gap: var(--s-3);
    min-height: 440px;
  }

  .sem-col {
    flex: 1 0 236px;
    max-width: 290px;
    border-radius: var(--radius-sm);
    padding: var(--s-2);
    border-right: 1px dashed var(--border);
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }

  .sem-col.is-drop-valid {
    background: var(--bg-surface);
  }

  .sem-col.is-drop-invalid {
    background: var(--bg-surface-low);
  }

  .sem-col-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    padding-bottom: 6px;
    border-bottom: 1px solid var(--border);
  }

  .sem-col-title {
    font-size: var(--fs-sm);
    font-weight: 600;
    margin: 0;
  }

  .sem-ch-pill {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .sem-ch-pill.is-over {
    color: var(--danger);
  }

  .sem-course-list {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  .plan-node {
    position: relative;
    z-index: 1;
    border-radius: var(--radius-sm);
    padding: 8px 10px;
    border: 1px solid var(--dept-ck);
    background: var(--dept-ck-soft);
    display: flex;
    flex-direction: column;
    gap: 4px;
    cursor: grab;
    transition: border-color 0.14s ease, background-color 0.14s ease, opacity 0.14s ease;
  }

  .plan-node.is-optativa {
    border-color: var(--accent);
    background: var(--accent-soft);
  }

  .plan-node:active {
    cursor: grabbing;
  }

  .plan-node.is-graph-dimmed {
    opacity: 0.24;
  }

  .plan-node.is-selected {
    z-index: 3;
    border-color: var(--text-primary);
    box-shadow: 0 0 0 2px var(--border-subtle);
    opacity: 1;
  }

  .plan-node.is-related-pre {
    z-index: 3;
    border-color: var(--warning);
    background: var(--warning-soft);
    opacity: 1;
  }

  .plan-node.is-related-post {
    z-index: 3;
    border-color: var(--tertiary);
    background: var(--tertiary-soft);
    opacity: 1;
  }

  .plan-node-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--s-2);
  }

  .plan-node-title {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    min-width: 0;
    flex: 1;
  }

  .plan-node-controls {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
    opacity: 0.55;
    transition: opacity 0.14s ease;
  }

  .plan-node:hover .plan-node-controls,
  .plan-node:focus-within .plan-node-controls {
    opacity: 1;
  }

  .sem-drop-zone {
    margin-top: auto;
    border: 1px dashed var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: var(--s-3) var(--s-2);
    text-align: center;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    transition: border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease;
  }

  .sem-col.is-drop-valid .sem-drop-zone {
    border-color: var(--success);
    background: var(--success-soft);
    color: var(--success);
    font-weight: 600;
  }

  .sem-col.is-drop-invalid .sem-drop-zone {
    border-color: var(--danger);
    background: var(--danger-container);
    color: var(--danger);
    font-weight: 500;
  }

  .sem-place-btn {
    width: 100%;
    min-height: 32px;
    padding: 6px var(--s-2);
    border-radius: var(--radius-sm);
    border: 1px solid var(--success);
    background: var(--success-soft);
    color: var(--success);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
  }

  .sem-place-btn:disabled {
    border-color: var(--border);
    background: var(--bg-surface-low);
    color: var(--text-muted);
    cursor: not-allowed;
  }

  .sem-add-col {
    flex: 0 0 156px;
    min-height: 180px;
    align-self: stretch;
    border: 1px dashed var(--border-subtle);
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--s-2);
    padding: var(--s-3);
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .sem-add-col:hover {
    background: var(--bg-surface);
    border-color: var(--accent);
    color: var(--accent);
  }

  .mini-icon-btn {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-secondary);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  .mini-icon-btn:hover:not(:disabled) {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .mini-icon-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  @media (max-width: 1080px) {
    .fc-workspace.has-inspector {
      grid-template-columns: minmax(0, 1fr);
    }

    .inspector-card {
      position: static;
    }

    .planner-layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .planner-sidebar {
      position: static;
      max-height: 360px;
    }
  }

  @media (max-width: 720px) {
    .pc-topbar,
    .pc-main {
      padding-left: var(--s-3);
      padding-right: var(--s-3);
    }

    .pc-search-wrap .pc-input {
      width: 170px;
    }
  }
`;
