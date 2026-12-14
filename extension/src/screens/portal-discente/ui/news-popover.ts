import { normalizeQueryText } from '@/src/core/freshman-guide';
import {
  buildPortalNoticiasUrl,
  fetchPortalNoticias,
  formatNoticiaParagraphHtml,
  hasUnreadNoticias,
  loadCachedNoticias,
  loadCachedNoticiasSync,
  loadNoticiasSeen,
  loadStaleNoticias,
  markNoticiasSeen,
  type PortalNoticiaItem,
  type PortalNoticiasFeed,
} from '@/src/core/portal-noticias';
import { escHtml, ICONS } from '@/src/ui/design-tokens';

export interface NewsPopoverCallbacks {
  onBeforeOpen?: () => void;
}

export interface NewsPopoverController {
  open: (options?: { focusSearch?: boolean }) => void;
  close: () => void;
  isOpen: () => boolean;
  refresh: () => Promise<void>;
}

function formatFetchedTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function setupNewsPopover(
  shadow: ShadowRoot,
  portalToken: string,
  callbacks: NewsPopoverCallbacks = {},
): NewsPopoverController {
  const bellBtn = shadow.getElementById('btn-news-bell');
  const unreadDot = shadow.getElementById('news-unread-dot');
  const popover = shadow.getElementById('news-popover');

  let currentFeed: PortalNoticiasFeed | null = loadCachedNoticiasSync(portalToken);
  let loading = false;
  let errorMsg: string | null = null;
  let searchQuery = '';
  let expandedId: string | null = null;

  function renderPopoverShell() {
    if (!popover) return;
    if (popover.querySelector('#news-list')) return;

    popover.innerHTML = `
      <div class="news-popover-head">
        <div class="news-popover-head-copy">
          <h2 class="news-popover-title">Avisos do Portal</h2>
          <span class="news-popover-sub" id="news-popover-sub">Comunicados oficiais UFC</span>
        </div>
        <div class="news-popover-head-actions">
          <button
            type="button"
            class="btn btn-icon btn-sm news-head-btn"
            id="news-refresh-btn"
            title="Atualizar avisos"
            aria-label="Atualizar avisos"
          >
            ${ICONS.refresh}
          </button>
          <button
            type="button"
            class="btn btn-icon btn-sm news-head-btn"
            id="news-close-btn"
            title="Fechar (Esc)"
            aria-label="Fechar avisos"
          >
            ${ICONS.close}
          </button>
        </div>
      </div>

      <div class="news-search-wrap">
        <span class="news-search-icon" aria-hidden="true">${ICONS.search}</span>
        <input
          type="search"
          id="news-search-input"
          class="news-search-input"
          placeholder="Filtrar avisos por assunto..."
          aria-label="Filtrar avisos por assunto"
          autocomplete="off"
        />
      </div>

      <div id="news-list" class="news-list" role="list"></div>

      <div class="news-popover-foot">
        <span class="news-updated-text" id="news-updated-text"></span>
        <a
          class="news-all-link"
          href="${escHtml(buildPortalNoticiasUrl(portalToken))}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Ver todas no SIGADMIN</span>
          ${ICONS.arrowUpRight}
        </a>
      </div>
    `;

    popover.querySelector('#news-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      close();
    });

    popover.querySelector('#news-refresh-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      void loadFeed(true);
    });

    const input = popover.querySelector<HTMLInputElement>('#news-search-input');
    input?.addEventListener('input', () => {
      searchQuery = input.value;
      renderNewsList();
    });
  }

  function renderNewsList() {
    if (!popover) return;
    renderPopoverShell();

    const listEl = popover.querySelector<HTMLElement>('#news-list');
    const updatedEl = popover.querySelector<HTMLElement>('#news-updated-text');
    const subEl = popover.querySelector<HTMLElement>('#news-popover-sub');
    const refreshBtn = popover.querySelector<HTMLButtonElement>('#news-refresh-btn');
    if (!listEl) return;

    if (refreshBtn) {
      refreshBtn.disabled = loading;
      refreshBtn.classList.toggle('is-spinning', loading);
    }

    if (loading && !currentFeed) {
      if (updatedEl) updatedEl.textContent = 'Consultando SIGADMIN…';
      listEl.innerHTML = `<div class="news-empty">Carregando avisos recentes do Portal Discente…</div>`;
      return;
    }

    if (errorMsg && !currentFeed) {
      if (updatedEl) updatedEl.textContent = 'Falha ao atualizar';
      listEl.innerHTML = `
        <div class="news-empty">
          <p style="margin:0 0 0.55rem;">Não foi possível carregar os avisos (${escHtml(errorMsg)}).</p>
          <button type="button" class="btn btn-sm" id="news-retry-btn">Tentar novamente</button>
        </div>
      `;
      listEl.querySelector('#news-retry-btn')?.addEventListener('click', () => {
        void loadFeed(true);
      });
      return;
    }

    const items = currentFeed?.items ?? [];
    const qNorm = normalizeQueryText(searchQuery.trim());
    const filtered: PortalNoticiaItem[] = qNorm
      ? items.filter((item) => {
          const haystack = normalizeQueryText(
            `${item.titulo} ${item.dataLabel} ${item.corpoParagrafos.join(' ')}`,
          );
          return haystack.includes(qNorm);
        })
      : items;

    if (subEl) {
      subEl.textContent = items.length
        ? `${items.length} comunicados recentes`
        : 'Comunicados oficiais UFC';
    }

    if (updatedEl && currentFeed) {
      const hhmm = formatFetchedTime(currentFeed.fetchedAt);
      updatedEl.textContent = errorMsg
        ? `Exibindo cache (${hhmm})`
        : hhmm
          ? `Atualizado às ${hhmm}`
          : 'Atualizado';
    }

    if (filtered.length === 0) {
      listEl.innerHTML = qNorm
        ? `<div class="news-empty">Nenhum aviso encontrado para "${escHtml(searchQuery.trim())}".</div>`
        : `<div class="news-empty">Nenhum aviso recente publicado no portal.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const isExpanded = expandedId === item.id;
        const bodyHtml = isExpanded
          ? `
            <div class="news-item-body">
              ${
                item.anexoUrl
                  ? `<div class="news-item-anexo-row">
                      <a class="btn btn-sm news-anexo-btn" href="${escHtml(item.anexoUrl)}" target="_blank" rel="noopener noreferrer">
                        ${ICONS.paperclip}
                        <span>Baixar anexo</span>
                        ${ICONS.arrowUpRight}
                      </a>
                    </div>`
                  : ''
              }
              ${
                item.corpoParagrafos.length
                  ? item.corpoParagrafos
                      .map((p) => `<p class="news-item-para">${formatNoticiaParagraphHtml(p)}</p>`)
                      .join('')
                  : `<p class="news-item-para">Sem texto complementar.</p>`
              }
            </div>
          `
          : '';

        return `
          <article class="news-item${isExpanded ? ' is-expanded' : ''}" role="listitem">
            <button
              type="button"
              class="news-item-trigger"
              data-news-toggle="${escHtml(item.id)}"
              aria-expanded="${isExpanded ? 'true' : 'false'}"
            >
              <span class="news-item-top">
                <span class="news-item-meta">
                  <span class="news-item-date">${escHtml(item.dataLabel)}</span>
                  ${
                    item.anexoUrl
                      ? `<span class="news-item-attach">${ICONS.paperclip}<span>Anexo</span></span>`
                      : ''
                  }
                </span>
                <span class="news-item-chevron" aria-hidden="true">${ICONS.chevronDown}</span>
              </span>
              <span class="news-item-title">${escHtml(item.titulo)}</span>
              ${
                !isExpanded && item.resumo
                  ? `<span class="news-item-resumo">${escHtml(item.resumo)}</span>`
                  : ''
              }
            </button>
            ${bodyHtml}
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll<HTMLElement>('[data-news-toggle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-news-toggle');
        if (!id) return;
        expandedId = expandedId === id ? null : id;
        renderNewsList();
      });
    });
  }

  async function syncUnreadIndicator(feed: PortalNoticiasFeed | null) {
    if (!unreadDot) return;
    if (!feed || !feed.items.length) {
      unreadDot.hidden = true;
      return;
    }
    if (popover && !popover.hidden) {
      const latestId = feed.items[0]?.id;
      if (latestId) await markNoticiasSeen(latestId);
      unreadDot.hidden = true;
      return;
    }
    const seen = await loadNoticiasSeen();
    unreadDot.hidden = !hasUnreadNoticias(feed, seen);
  }

  async function loadFeed(force = false): Promise<void> {
    if (loading) return;
    loading = true;
    errorMsg = null;
    if (popover && !popover.hidden) renderNewsList();

    try {
      const feed = await fetchPortalNoticias(portalToken, { force });
      currentFeed = feed;
      await syncUnreadIndicator(feed);
    } catch (err) {
      const stale = await loadStaleNoticias(portalToken);
      if (stale) currentFeed = stale;
      errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
    } finally {
      loading = false;
      if (popover && !popover.hidden) renderNewsList();
    }
  }

  function open(options: { focusSearch?: boolean } = {}) {
    if (!popover) return;
    callbacks.onBeforeOpen?.();
    renderPopoverShell();
    popover.hidden = false;
    bellBtn?.setAttribute('aria-expanded', 'true');
    if (unreadDot) unreadDot.hidden = true;

    const latestId = currentFeed?.items[0]?.id;
    if (latestId) {
      void markNoticiasSeen(latestId);
    }

    renderNewsList();
    if (!currentFeed) {
      void loadFeed(false);
    }

    if (options.focusSearch) {
      const input = popover.querySelector<HTMLInputElement>('#news-search-input');
      input?.focus();
    }
  }

  function close() {
    if (!popover || popover.hidden) return;
    popover.hidden = true;
    bellBtn?.setAttribute('aria-expanded', 'false');
  }

  function isOpen(): boolean {
    return Boolean(popover && !popover.hidden);
  }

  bellBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen()) {
      close();
    } else {
      open();
    }
  });

  // Reidratação não bloqueante do indicador de novidades (cache primeiro; busca apenas se expirado)
  void (async () => {
    try {
      const cached = await loadCachedNoticias(portalToken);
      if (cached) {
        currentFeed = cached;
        await syncUnreadIndicator(cached);
        return;
      }
      await loadFeed(false);
    } catch {
      /* silencioso: rede indisponível em ambiente offline ou testes */
    }
  })();

  return {
    open,
    close,
    isOpen,
    refresh: () => loadFeed(true),
  };
}
