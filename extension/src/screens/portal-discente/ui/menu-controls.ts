/**
 * Controlador da gaveta de categorias (#cat-drawer) e busca instantânea (#menu-search).
 */
import { findFreshmanSuggestions, normalizeQueryText } from '@/src/core/freshman-guide';
import { triggerClick, triggerPortalMenu } from '@/src/core/jsf-bridge';
import { decodeScheduleCode } from '@/src/core/schedule-decoder';
import { escHtml, ICONS } from '@/src/ui/design-tokens';
import type { PortalDiscenteModel, PortalMenuItem } from '../parser';

export interface MenuSearchCallbacks {
  onOpenGuide?: () => void;
  onOpenRu?: () => void;
  onOpenCampusMap?: () => void;
  onOpenNews?: () => void;
  onCloseUserPopover?: () => void;
  onCloseNewsPopover?: () => void;
  minhaBibliotecaUrl?: string;
}

interface QuickSearchEntry {
  id: string;
  label: string;
  hint: string;
  keywords: string[];
  action: 'campus-map' | 'dados' | 'turmas-ant' | 'biblioteca' | 'news';
}

export function setupMenuDrawerAndSearch(
  shadow: ShadowRoot,
  doc: Document,
  model: PortalDiscenteModel,
  callbacks: MenuSearchCallbacks = {},
): { focusSearch: () => void; closeOverlays: () => void } {
  const drawer = shadow.getElementById('cat-drawer')!;
  const drawerBackdrop = shadow.getElementById('drawer-backdrop');
  const drawerPanel = shadow.getElementById('cat-drawer-panel') ?? drawer;
  const menuBtn = shadow.getElementById('btn-menu-dropdown');
  const searchInput = shadow.getElementById('menu-search') as HTMLInputElement;
  const searchResults = shadow.getElementById('search-results')!;
  let activeCat = -1;

  function closeDrawer() {
    activeCat = -1;
    drawer.hidden = true;
    if (drawerBackdrop) drawerBackdrop.hidden = true;
    menuBtn?.setAttribute('aria-expanded', 'false');
    shadow.querySelectorAll('[data-cat-idx]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  drawerBackdrop?.addEventListener('click', closeDrawer);

  function bindMenuItemTriggers(container: ParentNode) {
    container.querySelectorAll<HTMLElement>('[data-menu-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mIdx = Number(btn.getAttribute('data-menu-idx'));
        const item = model.allMenuItems[mIdx];
        if (item) triggerPortalMenu(doc, item.element, item.label);
      });
    });
  }

  function openCategory(idx: number) {
    const cat = model.menuCategories[idx];
    if (!cat) return;

    activeCat = idx;
    if (!searchResults.hidden) searchResults.hidden = true;
    callbacks.onCloseUserPopover?.();
    callbacks.onCloseNewsPopover?.();
    menuBtn?.setAttribute('aria-expanded', 'true');
    shadow.querySelectorAll<HTMLElement>('[data-cat-idx]').forEach((b) => {
      const isMatch = Number(b.getAttribute('data-cat-idx')) === idx;
      b.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
      b.classList.toggle('active', isMatch);
    });

    const groups = new Map<string, PortalMenuItem[]>();
    cat.items.forEach((item) => {
      const key = item.subcategory ?? 'Geral';
      const list = groups.get(key) ?? [];
      list.push(item);
      groups.set(key, list);
    });

    const totalItems = cat.items.length;
    const countLabel = `${totalItems} ${totalItems === 1 ? 'opção' : 'opções'}`;

    drawerPanel.innerHTML = `
      <div class="cat-drawer-head">
        <div class="cat-drawer-title-wrap">
          <h3 class="cat-drawer-title">${escHtml(cat.title)}</h3>
          <span class="cat-drawer-count">${escHtml(countLabel)}</span>
        </div>
        <div class="cat-drawer-actions">
          <button type="button" class="cat-drawer-close" data-close-drawer title="Fechar (Esc)" aria-label="Fechar">
            ${ICONS.close}
          </button>
        </div>
      </div>
      <div class="cat-drawer-grid">
        ${Array.from(groups.entries())
          .map(
            ([sub, items]) => `
              <details class="subcat-group">
                <summary class="subcat-summary">
                  <span class="subcat-title">${escHtml(sub)}</span>
                  <span class="subcat-meta">
                    <span class="subcat-count">${items.length}</span>
                    <span class="subcat-chevron">${ICONS.chevronDown}</span>
                  </span>
                </summary>
                <div class="subcat-links">
                  ${items
                    .map((it) => {
                      const globalIdx = model.allMenuItems.indexOf(it);
                      return `<button type="button" class="menu-link" data-menu-idx="${globalIdx}"><span class="menu-link-label">${escHtml(it.label)}</span></button>`;
                    })
                    .join('')}
                </div>
              </details>
            `,
          )
          .join('')}
      </div>
    `;

    drawer.hidden = false;
    if (drawerBackdrop) drawerBackdrop.hidden = false;
    drawerPanel.querySelector('[data-close-drawer]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeDrawer();
    });

    bindMenuItemTriggers(drawerPanel);
  }

  menuBtn?.addEventListener('click', () => {
    if (!drawer.hidden) {
      closeDrawer();
    } else {
      openCategory(0);
    }
  });

  shadow.querySelectorAll<HTMLElement>('[data-cat-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-cat-idx'));
      if (activeCat === idx && !drawer.hidden) {
        closeDrawer();
        return;
      }
      openCategory(idx);
    });
  });

  const quickEntries: QuickSearchEntry[] = [
    {
      id: 'quick-campus-map',
      label: 'Mapa do Campus',
      hint: 'Blocos, salas e serviços do Pici',
      keywords: ['mapa', 'mapa do campus', 'campus', 'pici', 'bloco', 'sala'],
      action: 'campus-map',
    },
    ...(model.actions.meusDadosPessoais
      ? [
          {
            id: 'quick-dados',
            label: 'Dados Pessoais',
            hint: 'Meus Dados · Cadastro do discente',
            keywords: ['dados pessoais', 'meus dados', 'dados', 'perfil', 'cadastro'],
            action: 'dados' as const,
          },
        ]
      : []),
    ...(model.actions.turmasAnteriores
      ? [
          {
            id: 'quick-turmas-ant',
            label: 'Turmas Anteriores',
            hint: 'Semestres passados e turmas cursadas',
            keywords: ['turmas anteriores', 'anteriores', 'turma anterior', 'semestres anteriores'],
            action: 'turmas-ant' as const,
          },
        ]
      : []),
    {
      id: 'quick-biblioteca',
      label: 'Biblioteca',
      hint: 'Minha Biblioteca Online · Acervo digital UFC',
      keywords: ['biblioteca', 'minha biblioteca', 'livros', 'acervo', 'pergamum'],
      action: 'biblioteca',
    },
    {
      id: 'quick-news',
      label: 'Avisos do Portal',
      hint: 'Comunicados recentes do Portal Discente',
      keywords: ['avisos', 'noticias', 'notícias', 'mural', 'comunicados', 'editais', 'sino'],
      action: 'news',
    },
  ];

  searchInput.addEventListener('input', () => {
    const raw = searchInput.value.trim();
    const q = raw.toLowerCase();
    const qNorm = normalizeQueryText(raw);
    if (!q) {
      searchResults.hidden = true;
      return;
    }

    const decodedSched = decodeScheduleCode(raw);
    const freshmanMatches = findFreshmanSuggestions(raw, model.allMenuItems);
    const hasFreshmanBib = freshmanMatches.some((m) => m.id === 'biblioteca');
    const quickMatches =
      qNorm.length >= 2
        ? quickEntries.filter((entry) => {
            if (entry.action === 'biblioteca' && hasFreshmanBib) return false;
            return entry.keywords.some((kw) => kw.includes(qNorm) || qNorm.includes(kw));
          })
        : [];

    const usedItems = new Set(
      freshmanMatches.map((s) => s.menuItem).filter((it): it is PortalMenuItem => Boolean(it)),
    );

    const directMatches = model.allMenuItems
      .filter((it) => {
        if (usedItems.has(it)) return false;
        const lbl = normalizeQueryText(it.label);
        const cat = normalizeQueryText(it.category);
        const sub = normalizeQueryText(it.subcategory ?? '');
        return lbl.includes(qNorm) || cat.includes(qNorm) || sub.includes(qNorm);
      })
      .slice(0, Math.max(4, 12 - freshmanMatches.length - quickMatches.length));

    const schedHtml = decodedSched
      ? `
        <div
          class="search-result-item"
          data-search-sched="true"
          style="cursor:default;background:var(--bg-surface-low);border:1px solid var(--border);margin-bottom:0.28rem;align-items:flex-start;flex-direction:column;gap:0.2rem;"
        >
          <span style="display:inline-flex;align-items:center;gap:0.35rem;font-weight:600;color:var(--accent);">
            ${ICONS.clock}
            <span>Horário ${escHtml(decodedSched.code)}</span>
          </span>
          <span class="mono" style="font-size:var(--fs-xs);color:var(--text-primary);">${escHtml(decodedSched.formatted)}</span>
        </div>
      `
      : '';

    const quickHtml = quickMatches
      .map(
        (entry) => `
          <button type="button" class="search-result-item" data-quick-search="${escHtml(entry.action)}" data-quick-id="${escHtml(entry.id)}">
            <span>${escHtml(entry.label)}</span>
            <span class="search-result-path" style="font-family:var(--font-sans);max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(entry.hint)}">${escHtml(entry.hint)}</span>
          </button>
        `,
      )
      .join('');

    const freshmanHtml = freshmanMatches
      .map((s) => {
        if (s.menuItem) {
          const globalIdx = model.allMenuItems.indexOf(s.menuItem);
          return `
            <button type="button" class="search-result-item" data-menu-idx="${globalIdx}" data-freshman-match="${escHtml(s.id)}">
              <span>${escHtml(s.label)}</span>
              <span class="search-result-path" style="font-family:var(--font-sans);max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(s.hint)}">${escHtml(s.hint)}</span>
            </button>
          `;
        }
        return `
          <button type="button" class="search-result-item" data-freshman-action="${escHtml(s.actionType ?? 'guide')}" data-freshman-match="${escHtml(s.id)}">
            <span>${escHtml(s.label)}</span>
            <span class="search-result-path" style="font-family:var(--font-sans);max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(s.hint)}">${escHtml(s.hint)}</span>
          </button>
        `;
      })
      .join('');

    const directHtml = directMatches
      .map((it) => {
        const globalIdx = model.allMenuItems.indexOf(it);
        const path = [it.category, it.subcategory].filter(Boolean).join(' / ');
        return `
          <button type="button" class="search-result-item" data-menu-idx="${globalIdx}">
            <span>${escHtml(it.label)}</span>
            <span class="search-result-path">${escHtml(path)}</span>
          </button>
        `;
      })
      .join('');

    const combined = `${schedHtml}${quickHtml}${freshmanHtml}${directHtml}`;
    if (!combined) {
      searchResults.innerHTML = `<div style="padding:0.6rem 0.8rem;color:var(--text-muted);font-size:0.8rem;">Nenhuma opção encontrada.</div>`;
      searchResults.hidden = false;
      return;
    }

    searchResults.innerHTML = combined;
    searchResults.hidden = false;
    bindMenuItemTriggers(searchResults);

    searchResults.querySelectorAll<HTMLElement>('[data-quick-search]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.getAttribute('data-quick-search');
        searchResults.hidden = true;
        if (act === 'campus-map') {
          callbacks.onOpenCampusMap?.();
        } else if (act === 'news') {
          callbacks.onOpenNews?.();
        } else if (act === 'dados') {
          triggerClick(model.actions.meusDadosPessoais, 'Abrindo Dados Pessoais...');
        } else if (act === 'turmas-ant') {
          triggerClick(model.actions.turmasAnteriores, 'Turmas Anteriores...');
        } else if (act === 'biblioteca') {
          const url = callbacks.minhaBibliotecaUrl || 'https://linkbio.co/mbsibiufc';
          window.open(url, '_blank', 'noopener,noreferrer');
        }
      });
    });

    searchResults.querySelectorAll<HTMLElement>('[data-freshman-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-freshman-action');
        searchResults.hidden = true;
        if (act === 'ru') {
          callbacks.onOpenRu?.();
        } else if (act === 'biblioteca') {
          const url = callbacks.minhaBibliotecaUrl || 'https://linkbio.co/mbsibiufc';
          window.open(url, '_blank', 'noopener,noreferrer');
        } else {
          callbacks.onOpenGuide?.();
        }
      });
    });
  });

  // Fechar drawer/busca ao clicar fora dentro do Shadow DOM
  const searchBox = shadow.querySelector('.search-box');
  shadow.addEventListener('click', (e) => {
    const path = e.composedPath();
    if (!drawer.hidden) {
      const clickedTriggerOrDrawer = path.some(
        (el) =>
          el === drawer ||
          el === menuBtn ||
          (el instanceof Element && el.hasAttribute('data-cat-idx')),
      );
      if (!clickedTriggerOrDrawer) closeDrawer();
    }
    if (!searchResults.hidden && searchBox && !path.includes(searchBox)) {
      searchResults.hidden = true;
    }
  });

  return {
    focusSearch() {
      searchInput.focus();
      searchInput.select();
    },
    closeOverlays() {
      if (!searchResults.hidden) searchResults.hidden = true;
      if (!drawer.hidden) closeDrawer();
    },
  };
}
