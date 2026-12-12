/**
 * Controlador da gaveta de categorias (#cat-drawer) e busca instantânea (#menu-search).
 */
import { triggerPortalMenu } from '@/src/core/jsf-bridge';
import { escHtml, ICONS } from '@/src/ui/design-tokens';
import type { PortalDiscenteModel, PortalMenuItem } from '../parser';

export function setupMenuDrawerAndSearch(
  shadow: ShadowRoot,
  doc: Document,
  model: PortalDiscenteModel,
): { focusSearch: () => void; closeOverlays: () => void } {
  const drawer = shadow.getElementById('cat-drawer')!;
  const searchInput = shadow.getElementById('menu-search') as HTMLInputElement;
  const searchResults = shadow.getElementById('search-results')!;
  let activeCat = -1;

  function closeDrawer() {
    activeCat = -1;
    drawer.hidden = true;
    shadow.querySelectorAll('[data-cat-idx]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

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
    shadow.querySelectorAll<HTMLElement>('[data-cat-idx]').forEach((b) => {
      b.setAttribute('aria-expanded', Number(b.getAttribute('data-cat-idx')) === idx ? 'true' : 'false');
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

    drawer.innerHTML = `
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
    drawer.querySelector('[data-close-drawer]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeDrawer();
    });

    bindMenuItemTriggers(drawer);
  }

  shadow.querySelectorAll<HTMLElement>('[data-cat-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-cat-idx'));
      if (activeCat === idx) {
        closeDrawer();
        return;
      }
      openCategory(idx);
    });

    btn.addEventListener('mouseenter', () => {
      const idx = Number(btn.getAttribute('data-cat-idx'));
      if (!drawer.hidden && activeCat !== -1 && activeCat !== idx) {
        openCategory(idx);
      }
    });
  });

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchResults.hidden = true;
      return;
    }
    const matches = model.allMenuItems
      .filter(
        (it) =>
          it.label.toLowerCase().includes(q) ||
          it.category.toLowerCase().includes(q) ||
          (it.subcategory?.toLowerCase().includes(q) ?? false),
      )
      .slice(0, 12);

    if (!matches.length) {
      searchResults.innerHTML = `<div style="padding:0.6rem 0.8rem;color:var(--text-muted);font-size:0.8rem;">Nenhuma opção encontrada.</div>`;
      searchResults.hidden = false;
      return;
    }

    searchResults.innerHTML = matches
      .map((it) => {
        const globalIdx = model.allMenuItems.indexOf(it);
        const path = [it.category, it.subcategory].filter(Boolean).join(' › ');
        return `
          <button type="button" class="search-result-item" data-menu-idx="${globalIdx}">
            <span>${escHtml(it.label)}</span>
            <span class="search-result-path">${escHtml(path)}</span>
          </button>
        `;
      })
      .join('');
    searchResults.hidden = false;
    bindMenuItemTriggers(searchResults);
  });

  // Fechar drawer/busca ao clicar fora dentro do Shadow DOM
  const searchBox = shadow.querySelector('.search-box');
  shadow.addEventListener('click', (e) => {
    const path = e.composedPath();
    if (!drawer.hidden) {
      const clickedCatOrDrawer = path.some(
        (el) =>
          el === drawer ||
          (el instanceof Element && el.hasAttribute('data-cat-idx')),
      );
      if (!clickedCatOrDrawer) closeDrawer();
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
