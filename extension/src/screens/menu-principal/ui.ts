/**
 * Nível 3 — Interface Moderna do Menu Principal / Módulos (paginaInicial.do).
 * Destaca os portais ativos do usuário (ex: Portal do Discente, Avaliação Institucional)
 * e agrupa os demais módulos sem poluição visual.
 */
import { triggerClick } from '@/src/core/jsf-bridge';
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, SHADOW_BASE_CSS, UFC_LOGO_SVG } from '@/src/ui/design-tokens';

const MENU_PRINCIPAL_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .topbar {
    padding: 0 var(--s-6);
  }

  .topbar-inner {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: var(--s-3) 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--s-4);
  }

  .topbar .brand-title {
    font-size: var(--fs-md);
    line-height: 1.15;
  }

  .topbar .brand-sub {
    font-size: var(--fs-xs);
    line-height: 1.3;
  }

  .topbar-right .btn {
    min-height: 36px;
  }

  .topbar-right .btn-icon {
    width: 36px;
    height: 36px;
  }

  .container {
    max-width: 880px;
    margin: 0 auto;
    padding: var(--s-10) var(--s-6) 64px;
    text-align: left;
  }

  .page-head {
    padding-bottom: var(--s-4);
    margin-bottom: var(--s-6);
    border-bottom: 1px solid var(--border);
  }

  .page-title {
    font-family: var(--font-display);
    font-size: 1.6rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: var(--text-primary);
    margin: 0;
  }

  .page-sub {
    margin: var(--s-2) 0 0;
    font-size: var(--fs-sm);
    color: var(--text-muted);
    line-height: 1.45;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: var(--s-4);
    align-items: stretch;
    margin-bottom: var(--s-8);
  }

  .portal-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: stretch;
    gap: var(--s-4);
    min-height: 132px;
    padding: var(--s-6);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    background: var(--bg-surface);
    color: var(--text-primary);
    cursor: pointer;
    font: inherit;
    text-align: left;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .portal-card.primary {
    border-color: var(--border-strong);
  }

  .portal-card:hover,
  .portal-card:focus-visible {
    border-color: var(--accent);
    background: var(--bg-elevated);
  }

  .portal-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
  }

  .portal-icon {
    color: var(--text-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .portal-card.primary .portal-icon {
    color: var(--accent);
  }

  .portal-icon .svg-ico {
    width: 22px;
    height: 22px;
  }

  .portal-arrow {
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: color 0.15s ease;
  }

  .portal-arrow .svg-ico {
    width: 16px;
    height: 16px;
  }

  .portal-card:hover .portal-arrow,
  .portal-card:focus-visible .portal-arrow {
    color: var(--accent);
  }

  .portal-card-body {
    display: flex;
    flex-direction: column;
  }

  .portal-title {
    font-family: var(--font-sans);
    font-size: var(--fs-md);
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.3;
    margin: 0;
  }

  .portal-desc {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
    line-height: 1.45;
    margin: var(--s-1) 0 0;
  }

  .restricted-panel {
    background: var(--bg-surface-low);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .restricted-summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    min-height: 46px;
    padding: var(--s-3) var(--s-5);
    cursor: pointer;
    text-align: left;
    color: var(--text-secondary);
    font-size: var(--fs-sm);
    font-weight: 600;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .restricted-summary::-webkit-details-marker {
    display: none;
  }

  .restricted-summary:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .restricted-summary-text {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: var(--s-1) var(--s-2);
  }

  .restricted-count {
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
  }

  .restricted-chevron {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
    flex-shrink: 0;
    transition: transform 0.16s ease, color 0.15s ease;
  }

  .restricted-panel[open] .restricted-chevron {
    transform: rotate(180deg);
    color: var(--accent);
  }

  .inactive-grid {
    border-top: 1px solid var(--border);
    padding: var(--s-2) var(--s-5) var(--s-4);
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 0 var(--s-5);
  }

  .inactive-item {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    padding: var(--s-2) 0;
    border-bottom: 1px solid var(--border);
    color: var(--text-muted);
    font-size: var(--fs-sm);
    line-height: 1.4;
  }

  .inactive-item .svg-ico {
    width: 14px;
    height: 14px;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  @media (max-width: 640px) {
    .topbar {
      padding: 0 var(--s-4);
    }

    .container {
      padding: var(--s-6) var(--s-4) 64px;
    }

    .hero-grid {
      grid-template-columns: 1fr;
    }
  }
`;

interface ModuloEntry {
  label: string;
  active: boolean;
  isPrimary: boolean;
  icon: string;
  desc: string;
  element: HTMLElement;
}

function parseModulos(doc: Document): ModuloEntry[] {
  const entries: ModuloEntry[] = [];
  doc.querySelectorAll('#menu_principal li').forEach((li) => {
    const link = li.querySelector<HTMLElement>('a');
    const label = normalizeSpace(li.querySelector('.texto')?.textContent || link?.textContent);
    if (!link || !label) return;

    const href = link.getAttribute('href') ?? '';
    const active = li.classList.contains('on') || (Boolean(href) && !href.startsWith('javascript:'));
    const low = label.toLowerCase();
    if (low.includes('sigadmin')) return;
    const isPrimary = low.includes('portal do discente');

    let icon: string = ICONS.grid;
    let desc = active ? 'Acesso disponível para seu vínculo' : 'Sem permissão neste vínculo';
    if (isPrimary) {
      icon = ICONS.graduation;
      desc = 'Suas turmas, notas, atestado, histórico e matrícula';
    } else if (low.includes('avaliação')) {
      icon = ICONS.clipboard;
      desc = 'Avaliação institucional de docentes e turmas';
    }

    entries.push({ label, active, isPrimary, icon, desc, element: link });
  });
  return entries;
}

export function mountMenuPrincipalUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: 'dark' | 'light',
  onToggleTheme: () => void,
) {
  shadow.host.setAttribute('data-theme', theme);

  const nome = normalizeSpace(doc.querySelector('#info-usuario .nome_usuario')?.textContent) || 'Discente';
  const unidade = normalizeSpace(doc.querySelector('#info-usuario .info_unidade')?.textContent);
  const semestre = normalizeSpace(doc.querySelector('#info-usuario .periodo .negrito')?.textContent) || '2026.2';
  const sairEl = doc.querySelector<HTMLElement>('.sair-sistema a, #sair-sistema a');
  const alterarSenhaEl = doc.querySelector<HTMLElement>('#menu-usuario li.dados-pessoais a');

  const all = parseModulos(doc);
  const activeList = all
    .filter((m) => m.active)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const inactiveList = all.filter((m) => !m.active);
  const envCountText =
    activeList.length === 1
      ? '1 ambiente disponível'
      : `${activeList.length} ambientes disponíveis`;

  shadow.innerHTML = `
    <style>${MENU_PRINCIPAL_CSS}</style>
    <div class="app-shell">
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand">
            <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
            <span class="brand-divider" aria-hidden="true"></span>
            <div>
              <h1 class="brand-title">SIGAA · Menu Principal</h1>
              <p class="brand-sub">${escHtml(nome)}${unidade ? ` · ${escHtml(unidade)}` : ''}</p>
            </div>
          </div>
          <div class="topbar-right">
            <span class="badge badge-accent">Semestre ${escHtml(semestre)}</span>
            ${alterarSenhaEl ? `<button type="button" class="btn btn-sm" id="btn-senha">Alterar e-mail ou senha</button>` : ''}
            <button type="button" class="btn btn-icon" id="btn-theme" title="Alternar tema" aria-label="Alternar tema">
              ${theme === 'dark' ? ICONS.sun : ICONS.moon}
            </button>
            ${sairEl ? `<button type="button" class="btn btn-sm" id="btn-sair">${ICONS.logout}<span>Sair</span></button>` : ''}
          </div>
        </div>
      </header>

      <main class="container">
        <div class="page-head">
          <h2 class="page-title">Portais e módulos disponíveis</h2>
          <p class="page-sub">${escHtml(envCountText)} para seu vínculo no semestre ${escHtml(semestre)}.</p>
        </div>

        <div class="hero-grid">
          ${activeList
            .map(
              (m, idx) => `
                <button type="button" class="portal-card ${m.isPrimary ? 'primary' : ''}" data-active-idx="${idx}">
                  <div class="portal-card-top">
                    <span class="portal-icon" aria-hidden="true">${m.icon}</span>
                    <span class="portal-arrow" aria-hidden="true">${ICONS.arrowUpRight}</span>
                  </div>
                  <div class="portal-card-body">
                    <h3 class="portal-title">${escHtml(m.label)}</h3>
                    <p class="portal-desc">${escHtml(m.desc)}</p>
                  </div>
                </button>
              `,
            )
            .join('')}
        </div>

        ${
          inactiveList.length
            ? `<details class="restricted-panel">
                <summary class="restricted-summary">
                  <span class="restricted-summary-text">
                    <span>Outros módulos institucionais</span>
                    <span class="restricted-count">(${inactiveList.length} restritos a servidores e docentes)</span>
                  </span>
                  <span class="restricted-chevron" aria-hidden="true">${ICONS.chevronDown}</span>
                </summary>
                <div class="inactive-grid">
                  ${inactiveList.map((m) => `<div class="inactive-item">${ICONS.lock}<span>${escHtml(m.label)}</span></div>`).join('')}
                </div>
              </details>`
            : ''
        }
      </main>
    </div>
  `;

  shadow.getElementById('btn-theme')?.addEventListener('click', onToggleTheme);
  shadow.getElementById('btn-sair')?.addEventListener('click', () => triggerClick(sairEl, 'Saindo...'));
  shadow.getElementById('btn-senha')?.addEventListener('click', () => triggerClick(alterarSenhaEl, 'Alterar Senha'));

  shadow.querySelectorAll<HTMLElement>('[data-active-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-active-idx'));
      const item = activeList[idx];
      if (item) triggerClick(item.element, `Abrindo ${item.label}...`);
    });
  });
}
