import { SHADOW_BASE_CSS } from '@/src/ui/design-tokens';

export const AVA_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .app-shell {
    padding-bottom: max(64px, 4.5rem);
  }

  /* Topbar AVA (alinhada à sobriedade monocromática do Portal) */
  .ava-topbar {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
    box-shadow: none;
  }

  .ava-topbar-inner {
    max-width: 1420px;
    margin: 0 auto;
    min-height: 58px;
    padding: 0.45rem 1.35rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .ava-topbar-left {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    flex-wrap: wrap;
    min-width: 0;
  }

  .ava-topics-shortcut {
    color: var(--text-secondary);
    border-color: var(--border);
  }

  .ava-topics-shortcut:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
  }

  .v-sep {
    width: 1px;
    height: 18px;
    background: var(--border-subtle);
  }

  .ava-code-tag {
    display: inline-flex;
    align-items: center;
    padding: var(--s-1) var(--s-2);
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: var(--fs-xs);
    font-weight: 600;
    flex-shrink: 0;
  }

  .ava-course-copy {
    display: flex;
    flex-direction: column;
    gap: 0.08rem;
    min-width: 0;
  }

  .ava-course-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 0.96rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.15;
  }

  .ava-course-sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .ava-topbar-right {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .ava-session-warning {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.28rem 0.58rem;
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    border: 1px solid var(--border-strong);
    color: var(--warning);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    white-space: nowrap;
  }

  .turma-switcher {
    height: 32px;
    padding: 0 0.7rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    max-width: 280px;
    cursor: pointer;
  }

  .ava-wrap {
    max-width: 1420px;
    margin: 0 auto;
    padding: 1.15rem 1.35rem 64px;
  }

  /* Tri-Column Workspace */
  .ava-layout {
    display: grid;
    grid-template-columns: 240px minmax(0, 1fr) 300px;
    gap: 1.25rem;
    align-items: start;
  }

  .ava-layout.no-right {
    grid-template-columns: 240px minmax(0, 1fr);
  }

  .ava-layout.single-col {
    grid-template-columns: 1fr;
  }

  @media (max-width: 1140px) {
    .ava-layout {
      grid-template-columns: 220px minmax(0, 1fr);
    }
    .ava-right {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 780px) {
    .ava-layout,
    .ava-layout.no-right {
      grid-template-columns: 1fr;
    }
  }

  /* Left Navigation Rail */
  .ava-nav {
    background: var(--bg-surface-low);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 0.65rem;
    position: sticky;
    top: 4.3rem;
    box-shadow: none;
  }

  .rail-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--s-2) var(--s-2);
    margin-bottom: var(--s-2);
    border-bottom: 1px solid var(--border);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .nav-group {
    margin-bottom: 0.78rem;
  }

  .nav-group:last-child {
    margin-bottom: 0;
  }

  .nav-group-title {
    margin: 0 0 0.28rem;
    padding: 0 0.45rem;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 0.52rem;
    width: 100%;
    text-align: left;
    border: 0;
    background: transparent;
    color: var(--text-secondary);
    padding: 0.42rem 0.55rem;
    border-radius: 5px;
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    position: relative;
    transition: background 0.12s ease, color 0.12s ease;
  }

  .nav-item:hover {
    background: var(--bg-surface);
    color: var(--text-primary);
  }

  .nav-item.is-active {
    background: var(--bg-surface);
    color: var(--accent);
    font-weight: 600;
    padding-left: 0.72rem;
  }

  .nav-item.is-active::before {
    content: '';
    width: 3px;
    height: 14px;
    border-radius: var(--radius-full);
    background: var(--accent);
    position: absolute;
    left: 2px;
  }

  /* Center Action Ribbon */
  .ava-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    flex-wrap: wrap;
    padding: 0.55rem 0.7rem;
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    margin-bottom: 1rem;
  }

  .ava-filter-wrap {
    position: relative;
    flex: 1;
    min-width: 210px;
  }

  .ava-filter-wrap .search-input {
    border-radius: var(--radius-sm);
    padding-right: 0.85rem;
  }

  .collapse-toggle {
    display: inline-flex;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 0.15rem;
    gap: 0.15rem;
  }

  .collapse-btn {
    border: 0;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 600;
    padding: 0.3rem 0.6rem;
    border-radius: 4px;
    cursor: pointer;
  }

  .collapse-btn.active {
    background: var(--bg-hover);
    color: var(--accent);
  }

  #btn-sort-topicos.active {
    background: var(--accent-soft);
    border-color: var(--border-strong);
    color: var(--accent);
  }

  /* Lista de tópicos de aula */
  .topico-list {
    display: flex;
    flex-direction: column;
    gap: 1.05rem;
  }

  .topico-card {
    position: relative;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1rem 1.15rem 1.05rem;
    box-shadow: none;
  }

  .topico-card.is-done {
    opacity: 0.86;
  }

  .topico-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.65rem;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }

  .topico-head-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-shrink: 0;
  }

  .topico-chevron {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    color: var(--text-muted);
    transition: transform 0.16s ease, color 0.16s ease, background-color 0.16s ease;
  }

  .topico-card:hover .topico-chevron,
  .topico-head:hover .topico-chevron,
  .topico-title:hover {
    color: var(--accent);
  }

  .topico-card.is-collapsed .topico-chevron {
    transform: rotate(-90deg);
  }

  .topico-tab-group {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
  }

  .topico-tab {
    padding: var(--s-1) var(--s-2);
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    border: 1px solid var(--border-subtle);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
  }

  .topico-period {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .done-btn {
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-muted);
    width: 34px;
    height: 34px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
  }

  .done-btn:hover {
    border-color: var(--secondary);
    color: var(--secondary);
  }

  .done-btn.is-done {
    background: var(--secondary-soft);
    border-color: var(--secondary);
    color: var(--secondary);
  }

  .topico-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 1.04rem;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.28;
    letter-spacing: -0.02em;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    transition: color 0.14s ease;
  }

  .topico-body {
    margin-top: 0.55rem;
  }

  .topico-bullets {
    margin: 0 0 0.75rem;
    padding-left: 1.15rem;
    font-size: 0.875rem;
    line-height: 1.5;
    max-width: 68ch;
    color: var(--text-secondary);
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .resource-box {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: 0.75rem 0 0;
    display: flex;
    flex-direction: column;
    gap: 0.38rem;
  }

  .resource-box-title {
    padding: var(--s-1) 0 var(--s-2);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .material-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    padding: var(--s-2) 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    box-shadow: none;
    transition: background-color 0.14s ease;
  }

  .resource-box-title + .material-row {
    border-top: 0;
  }

  .material-row:hover {
    background: var(--bg-surface);
  }

  .material-left {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 0;
  }

  .kind-tag {
    padding: 0.18rem 0.46rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    flex-shrink: 0;
  }

  .kind-pdf {
    background: var(--tertiary-soft);
    color: var(--tertiary);
  }

  .kind-task {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .kind-forum,
  .kind-link {
    background: var(--secondary-soft);
    color: var(--secondary);
  }

  .kind-file {
    background: var(--bg-hover);
    color: var(--text-secondary);
  }

  .material-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .material-name {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .material-desc {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: normal;
    overflow-wrap: anywhere;
    line-height: 1.4;
    max-width: 68ch;
  }

  .material-btn {
    border: 1px solid var(--border);
    background: var(--bg-elevated);
    color: var(--text-primary);
    padding: 0.36rem 0.68rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .material-btn:hover {
    background: var(--accent);
    color: var(--on-accent);
    border-color: transparent;
  }

  .material-btn.is-task {
    background: var(--accent);
    color: var(--on-accent);
    border-color: transparent;
  }

  .material-btn.is-task:hover {
    background: var(--accent-hover);
  }

  /* Ação secundária de impressão deve ser neutra (não competir como CTA primário) */
  #btn-print-boletim {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border: 1px solid var(--border);
    font-weight: 600;
  }

  #btn-print-boletim:hover {
    background: var(--bg-hover);
    border-color: var(--border-subtle);
  }

  /* Tabelas modernas (Boletim + Subpáginas) */
  .modern-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
  }

  table.modern-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8rem;
  }

  .modern-table th {
    background: var(--bg-surface-low);
    color: var(--text-muted);
    font-family: var(--font-sans);
    font-weight: 600;
    text-align: left;
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid var(--border);
    font-size: var(--fs-xs);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .modern-table td {
    padding: 0.58rem 0.8rem;
    border-bottom: 1px solid var(--border);
    color: var(--text-primary);
  }

  .modern-table tbody tr:hover {
    background: var(--bg-elevated);
  }

  /* Right Inspector Rail */
  .ava-right {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .side-box {
    background: var(--bg-surface-low);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 0.72rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    box-shadow: none;
  }

  .side-box-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0 var(--s-2);
    border-bottom: 1px solid var(--border);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .side-notice {
    padding: var(--s-2) 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
  }

  .side-box-head + .side-notice {
    border-top: 0;
  }

  .side-date {
    font-family: var(--font-sans);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .side-link {
    border: 0;
    background: transparent;
    padding: 0;
    text-align: left;
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-primary);
    cursor: pointer;
    line-height: 1.35;
  }

  .side-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  /* Vertical Telemetry Timeline */
  .telemetry-list {
    position: relative;
    padding-left: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.72rem;
  }

  .telemetry-list::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: var(--bg-hover);
  }

  .telemetry-item {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .telemetry-dot {
    position: absolute;
    left: -1.15rem;
    top: 4px;
    width: 10px;
    height: 10px;
    border-radius: var(--radius-full);
    background: var(--accent);
    border: 2px solid var(--bg-surface-low);
  }

  .telemetry-date {
    font-family: var(--font-sans);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .telemetry-desc {
    font-size: 0.76rem;
    color: var(--text-secondary);
    line-height: 1.4;
    max-width: 68ch;
  }

  .progress-mini {
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 0.75rem 0.9rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .progress-pct {
    font-family: var(--font-display);
    font-size: 1.3rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--accent);
  }

  /* Boletim Gráfico + Calculadora */
  .boletim-analytics-grid {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    gap: 1.15rem;
    margin-top: 1.15rem;
    align-items: start;
  }

  @media (max-width: 900px) {
    .boletim-analytics-grid {
      grid-template-columns: 1fr;
    }
  }

  .boletim-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.85rem;
  }

  .boletim-chart-legend {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    font-size: 0.68rem;
    color: var(--text-secondary);
  }

  .boletim-chart-legend span {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .boletim-chart-legend i {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }

  .boletim-svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .calc-count-wrap {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.72rem;
    color: var(--text-secondary);
  }

  .calc-count-wrap select,
  .calc-field input {
    background: var(--bg-surface-lowest);
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.78rem;
    padding: 0.3rem 0.45rem;
  }

  .calc-rows {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .calc-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 84px 72px;
    gap: var(--s-2);
    align-items: center;
    padding: var(--s-2) 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border);
    box-shadow: none;
  }

  .calc-row:first-child {
    border-top: 0;
  }

  .calc-row-name {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
    min-width: 0;
  }

  .calc-sigaa-tag {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    padding: 0.1rem 0.38rem;
    border-radius: var(--radius-xs);
    background: var(--secondary-soft);
    color: var(--secondary);
  }

  .calc-field {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .calc-field input {
    width: 100%;
    box-sizing: border-box;
    text-align: center;
  }

  .calc-extra-bar {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 84px;
    gap: var(--s-2);
    align-items: end;
    margin-top: var(--s-3);
    padding: var(--s-3) 0 0;
    border-radius: 0;
    background: transparent;
    border: 0;
    border-top: 1px solid var(--border-subtle);
    box-shadow: none;
  }

  .calc-extra-title {
    align-self: center;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  .calc-extra-target-field select {
    width: 100%;
    box-sizing: border-box;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: 0.76rem;
    padding: 0.3rem 0.45rem;
  }

  .calc-toolbar {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.75rem;
    flex-wrap: wrap;
  }

  .calc-summary {
    margin-top: var(--s-4);
    padding: var(--s-3) var(--s-4);
    border-radius: var(--radius-sm);
    border: 0;
    background: var(--bg-surface-low);
  }

  .calc-summary.is-ok {
    background: var(--secondary-soft);
  }

  .calc-summary.is-warn {
    background: var(--warning-soft);
  }

  .calc-summary.is-danger {
    background: var(--danger-container);
  }

  .calc-summary-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .calc-summary-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .calc-summary-value {
    font-family: var(--font-display);
    font-size: 1.55rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.15;
  }

  .calc-meta-pill {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .calc-meta-pill.is-extra {
    padding: 0.14rem 0.48rem;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    border: 1px solid var(--border-strong);
    color: var(--accent);
    font-weight: 600;
  }

  .calc-summary-msg {
    margin-top: 0.35rem;
    font-size: 0.78rem;
    color: var(--text-primary);
  }

  .af-rule-hint {
    margin-top: 0.5rem;
    padding-top: 0.45rem;
    border-top: 1px solid var(--border);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .af-rule-hint summary {
    cursor: pointer;
    font-weight: 600;
    color: var(--text-secondary);
    user-select: none;
  }

  .af-rule-hint summary:hover {
    color: var(--text-primary);
  }

  .af-rule-hint p {
    margin: 0.35rem 0 0;
    line-height: 1.45;
    color: var(--text-secondary);
  }

  .ava-subpage-card .card-header {
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--border);
    margin-bottom: 0.9rem;
  }

  .ava-empty-msg {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--fs-sm);
    line-height: 1.5;
    white-space: pre-line;
  }

  .subpage-cell-stack {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    align-items: flex-start;
  }

  .subpage-cell-text {
    color: var(--text-primary);
    line-height: 1.45;
  }

  .subpage-cell-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    align-items: center;
  }

  /* Visões dedicadas de subpáginas do AVA */
  .ava-sub-subtitle {
    margin: 0.2rem 0 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .ava-sub-list {
    display: flex;
    flex-direction: column;
  }

  .ava-sub-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-4);
    padding: var(--s-3) 0;
    border-top: 1px solid var(--border);
  }

  .ava-sub-row:first-child {
    border-top: 0;
    padding-top: 0.15rem;
  }

  .ava-sub-row:last-child {
    padding-bottom: 0.15rem;
  }

  .ava-sub-row-main {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    min-width: 0;
    flex: 1;
  }

  .ava-sub-row-top {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s-2);
    min-width: 0;
  }

  .ava-sub-row-title {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-base);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .ava-status-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.5rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    flex-shrink: 0;
  }

  .ava-status-tag.is-pending {
    background: var(--warning-soft);
    color: var(--warning);
    border: 1px solid var(--border-strong);
  }

  .ava-status-tag.is-done {
    background: var(--secondary-soft);
    color: var(--secondary);
    border: 1px solid var(--border-subtle);
  }

  .ava-status-tag.is-closed,
  .ava-status-tag.is-neutral {
    background: var(--bg-surface-low);
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .ava-sub-deadline {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.35rem;
    font-size: var(--fs-xs);
    color: var(--text-primary);
    font-weight: 600;
  }

  .ava-sub-deadline .svg-ico,
  .ava-sub-inline-ico .svg-ico {
    width: 13px;
    height: 13px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .ava-sub-period-full {
    font-weight: 400;
    color: var(--text-muted);
  }

  .ava-sub-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.35rem 0.5rem;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }

  .ava-sub-inline-ico {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .ava-sub-desc {
    margin: 0.1rem 0 0;
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    line-height: 1.45;
    max-width: 68ch;
  }

  .ava-sub-url {
    font-family: var(--font-mono);
    overflow-wrap: anywhere;
  }

  .ava-sub-attachments {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-top: 0.2rem;
  }

  .ava-attach-btn {
    min-height: 32px;
  }

  .ava-sub-row-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s-2);
    flex-shrink: 0;
  }

  .ava-sub-row-actions .btn {
    min-height: 32px;
  }

  .ava-plan-stack {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
  }

  .ava-plan-section {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  .ava-plan-heading {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-md);
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }

  .ava-plan-kv {
    margin: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .ava-plan-kv-row {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    gap: var(--s-3);
    padding: 0.65rem 0.85rem;
    border-top: 1px solid var(--border);
  }

  .ava-plan-kv-row:first-child {
    border-top: 0;
  }

  .ava-plan-kv-row dt {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .ava-plan-kv-row dd {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-primary);
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    .ava-sub-row {
      flex-direction: column;
      align-items: stretch;
    }

    .ava-sub-row-actions {
      justify-content: flex-start;
    }

    .ava-plan-kv-row {
      grid-template-columns: 1fr;
      gap: var(--s-1);
    }
  }

  /* Mapa de Frequências */
  .freq-shell {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .freq-head {
    align-items: flex-start;
    flex-wrap: wrap;
    margin-bottom: 0;
  }

  .freq-title {
    margin-top: 0.22rem;
    font-size: 1.38rem;
  }

  .freq-head-actions {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
  }

  .freq-status-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.32rem 0.72rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    color: var(--text-secondary);
  }

  .freq-status-pill.is-ok {
    background: var(--secondary-soft);
    color: var(--secondary);
    border-color: var(--border-subtle);
  }

  .freq-status-pill.is-warn {
    background: var(--warning-soft);
    color: var(--warning);
    border-color: var(--border-strong);
  }

  .freq-status-pill.is-danger {
    background: var(--danger-container);
    color: var(--danger);
    border-color: var(--danger);
  }

  .freq-summary-band {
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 1rem 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .freq-summary-band.is-warn {
    border-color: var(--border-strong);
  }

  .freq-summary-band.is-danger {
    border-color: var(--danger);
  }

  .freq-meter-wrap {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  .freq-official-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem 1rem;
    flex-wrap: wrap;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    color: var(--text-secondary);
  }

  .freq-official-items {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem 1.15rem;
  }

  .freq-official-items strong {
    color: var(--text-primary);
    font-weight: 600;
  }

  .freq-val-inline {
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .freq-meter-pct {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  .freq-meter-track {
    width: 100%;
    height: 8px;
    border-radius: var(--radius-full);
    background: var(--bg-surface);
    border: 1px solid var(--border);
    overflow: hidden;
  }

  .freq-meter-fill {
    height: 100%;
    border-radius: var(--radius-full);
    background: var(--accent);
    transition: width 0.18s cubic-bezier(0.2, 0, 0, 1);
  }

  .freq-meter-fill.is-ok {
    background: var(--secondary);
  }

  .freq-meter-fill.is-warn {
    background: var(--warning);
  }

  .freq-meter-fill.is-danger {
    background: var(--danger);
  }

  .freq-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .freq-counts-summary {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.45rem;
    font-family: var(--font-sans);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary);
  }

  .freq-dot-sep {
    color: var(--text-muted);
  }

  .freq-counts-summary .is-present-txt {
    color: var(--secondary);
  }

  .freq-counts-summary .is-absent-txt {
    color: var(--danger);
  }

  .freq-toolbar .collapse-btn {
    min-height: 32px;
    display: inline-flex;
    align-items: center;
    padding: 0.34rem 0.72rem;
    font-size: 0.75rem;
  }

  .freq-table-wrap {
    background: var(--bg-surface-low);
  }

  .freq-table tbody tr {
    transition: background-color 0.15s cubic-bezier(0.2, 0, 0, 1);
  }

  .freq-table tbody tr:last-child td {
    border-bottom: 0;
  }

  .freq-date-cell {
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
  }

  .freq-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.22rem 0.62rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: 0.75rem;
    font-weight: 600;
  }

  .freq-badge .svg-ico {
    width: 14px;
    height: 14px;
  }

  .freq-badge.is-present {
    background: var(--secondary-soft);
    color: var(--secondary);
  }

  .freq-badge.is-absent {
    background: var(--danger-container);
    color: var(--danger);
  }

  .freq-badge.is-neutral {
    background: var(--bg-surface);
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .freq-empty {
    margin: 0.25rem 0 0;
    padding: 1rem;
    text-align: center;
    border-radius: var(--radius-md);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.85rem;
  }

  /* ── Participantes ───────────────────────────────────────── */
  .part-shell {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .part-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .part-head-copy {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .part-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-2xl);
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    line-height: 1.2;
  }

  .part-summary {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .part-toolbar {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding: 0.75rem 0.9rem;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
  }

  .part-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .part-search-wrap .svg-ico {
    position: absolute;
    left: 0.7rem;
    color: var(--text-muted);
    pointer-events: none;
  }

  .part-search-input {
    width: 100%;
    height: 36px;
    padding: 0 0.75rem 0 2.15rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-field);
    background: var(--bg-field);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    outline: none;
    transition: border-color 0.14s ease;
  }

  .part-search-input::placeholder {
    color: var(--text-muted);
  }

  .part-search-input:focus {
    border-color: var(--text-primary);
  }

  .part-filters-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .part-role-tabs {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 3px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
  }

  .part-tab {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 28px;
    padding: 0.25rem 0.6rem;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .part-tab:hover {
    color: var(--text-primary);
  }

  .part-tab.is-active {
    background: var(--accent);
    color: var(--on-accent);
  }

  .part-tab .mono {
    font-size: 0.7rem;
    opacity: 0.85;
  }

  .part-course-select {
    height: 34px;
    max-width: 280px;
    padding: 0 0.65rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-field);
    background: var(--bg-field);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    cursor: pointer;
  }

  .part-visible-count {
    margin-left: auto;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .part-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .part-section-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 0 0.15rem;
  }

  .part-section-title {
    margin: 0;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .part-section-count {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .part-prof-list,
  .part-student-grid {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .part-prof-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.9rem;
    padding: 0.9rem 1rem;
  }

  .part-prof-row + .part-prof-row {
    border-top: 1px solid var(--border);
  }

  .part-student-grid {
    display: flex;
    flex-direction: column;
  }

  .part-student-row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.85rem;
    padding: 0.85rem 1rem;
    transition: background-color 0.12s ease;
  }

  .part-student-row + .part-student-row {
    border-top: 1px solid var(--border);
  }

  .part-student-row:hover,
  .part-prof-row:hover {
    background: var(--bg-surface-low);
  }

  .part-avatar {
    position: relative;
    flex-shrink: 0;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: visible;
  }

  .part-avatar-lg {
    width: 48px;
    height: 48px;
  }

  .part-avatar-md {
    width: 40px;
    height: 40px;
  }

  .part-avatar-fallback {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
    letter-spacing: 0.02em;
    user-select: none;
  }

  .part-avatar-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    border-radius: var(--radius-sm);
    display: block;
  }

  .part-presence {
    position: absolute;
    right: -3px;
    bottom: -3px;
    width: 9px;
    height: 9px;
    border-radius: var(--radius-full);
    border: 2px solid var(--bg-surface);
  }

  .part-presence.is-online {
    background: var(--success);
  }

  .part-presence.is-offline {
    background: var(--border-strong);
  }

  .part-prof-main,
  .part-student-main {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.16rem;
  }

  .part-name-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.45rem;
    min-width: 0;
  }

  .part-name {
    margin: 0;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.3;
    overflow-wrap: break-word;
  }

  .part-ext-link {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-secondary);
    text-decoration: none;
    padding: 0.1rem 0.4rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
  }

  .part-ext-link:hover {
    color: var(--text-primary);
    border-color: var(--border-strong);
    background: var(--bg-hover);
  }

  .part-ext-link .svg-ico {
    width: 12px;
    height: 12px;
  }

  .part-status-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.08rem 0.42rem;
    border-radius: var(--radius-sm);
    background: var(--warning-soft);
    color: var(--warning);
    font-size: var(--fs-xs);
    font-weight: 500;
    line-height: 1.35;
  }

  .part-meta-line {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    line-height: 1.35;
    overflow-wrap: break-word;
  }

  .part-contact-line {
    display: flex;
    align-items: center;
    margin-top: 0.05rem;
    min-width: 0;
  }

  .part-email-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;
    max-width: 100%;
    padding: 0.12rem 0;
    border: 0;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    cursor: pointer;
    transition: color 0.12s ease;
    text-align: left;
  }

  .part-email-btn:hover {
    color: var(--text-primary);
  }

  .part-email-btn.is-copied {
    color: var(--success);
  }

  .part-email-btn .svg-ico {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
  }

  .part-email-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .part-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .part-btn-compact {
    min-height: 32px;
    padding: 0 0.62rem;
  }

  .part-empty {
    padding: 2rem 1rem;
    text-align: center;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.7rem;
  }

  .part-empty[hidden] {
    display: none;
  }

  .part-empty-text {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }

  /* Modal de Perfil no Shadow DOM */
  .part-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 120;
    background: color-mix(in srgb, var(--bg-app) 76%, transparent);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
  }

  .part-modal-backdrop[hidden] {
    display: none;
  }

  .part-modal-card {
    width: 100%;
    max-width: 480px;
    max-height: calc(100vh - 2rem);
    overflow-y: auto;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
  }

  .part-modal-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 1rem 1.1rem 0.9rem;
    border-bottom: 1px solid var(--border);
  }

  .part-modal-identity {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    min-width: 0;
  }

  .part-modal-title-wrap {
    min-width: 0;
  }

  .part-modal-name {
    margin: 0;
    font-size: var(--fs-md);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.3;
  }

  .part-modal-sub {
    margin: 0.15rem 0 0;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .part-modal-close {
    flex-shrink: 0;
    min-width: 32px;
    min-height: 32px;
  }

  .part-modal-body {
    padding: 0.95rem 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .part-modal-dl {
    margin: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .part-modal-dl-row {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    gap: 0.65rem;
    padding: 0.5rem 0.75rem;
    font-size: var(--fs-xs);
  }

  .part-modal-dl-row + .part-modal-dl-row {
    border-top: 1px solid var(--border);
  }

  .part-modal-dl-row dt {
    color: var(--text-muted);
    font-weight: 500;
  }

  .part-modal-dl-row dd {
    margin: 0;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  .part-modal-bio-box {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .part-modal-bio-label {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .part-modal-bio-text {
    margin: 0;
    padding: 0.7rem 0.85rem;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    font-size: var(--fs-sm);
    color: var(--text-primary);
    line-height: 1.5;
  }

  .part-modal-foot {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
    padding: 0.8rem 1.1rem;
    border-top: 1px solid var(--border);
    background: var(--bg-surface-low);
  }

  @media (max-width: 640px) {
    .part-prof-row {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .part-prof-row .part-actions {
      grid-column: 1 / -1;
      justify-content: flex-end;
    }

    .part-student-row {
      grid-template-columns: auto minmax(0, 1fr);
    }

    .part-student-row .part-actions {
      grid-column: 1 / -1;
      justify-content: flex-end;
    }

    .part-course-select {
      max-width: 100%;
      width: 100%;
    }

    .part-visible-count {
      margin-left: 0;
    }
  }

`;
