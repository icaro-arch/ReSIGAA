import { normalizeQueryText } from '@/src/core/freshman-guide';
import {
  buildPortalNoticiasUrl,
  type FavoriteNoticiaItem,
  fetchPortalNoticias,
  formatNoticiaParagraphHtml,
  formatUnreadBadge,
  getUnreadNoticiasIds,
  loadCachedNoticias,
  loadFavoriteNoticias,
  loadFavoriteNoticiasSync,
  loadNoticiasSeen,
  loadStaleNoticias,
  loadStaleNoticiasSync,
  markNoticiasSeen,
  type PortalNoticiaItem,
  type PortalNoticiasFeed,
  recordNoticiasSessionSync,
  saveFavoriteNoticias,
  shouldAutoRefreshNoticias,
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
  const unreadBadge = shadow.getElementById('news-unread-badge');
  const popover = shadow.getElementById('news-popover');

  let currentFeed: PortalNoticiasFeed | null = loadStaleNoticiasSync(portalToken);
  let favorites: FavoriteNoticiaItem[] = loadFavoriteNoticiasSync();
  let loading = false;
  let errorMsg: string | null = null;
  let searchQuery = '';
  let expandedId: string | null = null;
  let favoritesOnly = false;
  let unreadIds: string[] = [];
  let freshOpenIds = new Set<string>();

  function updateBellBadge(count: number) {
    if (!unreadBadge) return;
    const text = formatUnreadBadge(count);
    if (!text) {
      unreadBadge.hidden = true;
      unreadBadge.textContent = '';
      bellBtn?.setAttribute('aria-label', 'Avisos do Portal Discente');
      return;
    }
    unreadBadge.textContent = text;
    unreadBadge.hidden = false;
    const noun = count === 1 ? 'novo aviso' : 'novos avisos';
    bellBtn?.setAttribute('aria-label', `Avisos do Portal Discente (${count} ${noun})`);
  }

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
            id="news-fav-filter-btn"
            title="Mostrar apenas favoritos"
            aria-label="Mostrar apenas favoritos"
            aria-pressed="false"
          >
            ${ICONS.star}
          </button>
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

    popover.querySelector('#news-fav-filter-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      favoritesOnly = !favoritesOnly;
      renderNewsList();
    });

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

  function findItemById(id: string): PortalNoticiaItem | undefined {
    return (
      currentFeed?.items.find((it) => it.id === id) ??
      favorites.find((fav) => fav.id === id)
    );
  }

  function renderNewsList() {
    if (!popover) return;
    renderPopoverShell();

    const listEl = popover.querySelector<HTMLElement>('#news-list');
    const updatedEl = popover.querySelector<HTMLElement>('#news-updated-text');
    const subEl = popover.querySelector<HTMLElement>('#news-popover-sub');
    const refreshBtn = popover.querySelector<HTMLButtonElement>('#news-refresh-btn');
    const favFilterBtn = popover.querySelector<HTMLButtonElement>('#news-fav-filter-btn');
    if (!listEl) return;

    if (refreshBtn) {
      refreshBtn.disabled = loading;
      refreshBtn.classList.toggle('is-spinning', loading);
    }

    if (favFilterBtn) {
      favFilterBtn.setAttribute('aria-pressed', favoritesOnly ? 'true' : 'false');
      favFilterBtn.classList.toggle('is-active', favoritesOnly);
      favFilterBtn.innerHTML = favoritesOnly ? ICONS.starFilled : ICONS.star;
      favFilterBtn.title = favoritesOnly ? 'Mostrar todos os avisos' : 'Mostrar apenas favoritos';
    }

    if (!favoritesOnly && loading && !currentFeed) {
      if (updatedEl) updatedEl.textContent = 'Consultando SIGADMIN…';
      listEl.innerHTML = `<div class="news-empty">Carregando avisos recentes do Portal Discente…</div>`;
      return;
    }

    if (!favoritesOnly && errorMsg && !currentFeed) {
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

    const favIds = new Set(favorites.map((f) => f.id));
    const sourceItems: PortalNoticiaItem[] = favoritesOnly
      ? favorites
      : (currentFeed?.items ?? []);
    const qNorm = normalizeQueryText(searchQuery.trim());
    const filtered = qNorm
      ? sourceItems.filter((item) => {
          const haystack = normalizeQueryText(
            `${item.titulo} ${item.dataLabel} ${item.corpoParagrafos.join(' ')}`,
          );
          return haystack.includes(qNorm);
        })
      : sourceItems;

    if (subEl) {
      if (favoritesOnly) {
        subEl.textContent =
          favorites.length === 1
            ? '1 aviso favorito salvo'
            : `${favorites.length} avisos favoritos salvos`;
      } else {
        const count = currentFeed?.items.length ?? 0;
        subEl.textContent = count
          ? `${count} comunicados recentes`
          : 'Comunicados oficiais UFC';
      }
    }

    if (updatedEl) {
      if (currentFeed) {
        const hhmm = formatFetchedTime(currentFeed.fetchedAt);
        updatedEl.textContent = errorMsg
          ? `Exibindo cache (${hhmm})`
          : loading
            ? 'Atualizando…'
            : hhmm
              ? `Atualizado às ${hhmm}`
              : 'Atualizado';
      } else {
        updatedEl.textContent = favoritesOnly ? 'Salvos localmente' : '';
      }
    }

    if (filtered.length === 0) {
      if (qNorm) {
        listEl.innerHTML = `<div class="news-empty">Nenhum aviso encontrado para "${escHtml(searchQuery.trim())}".</div>`;
      } else if (favoritesOnly) {
        listEl.innerHTML = `<div class="news-empty">Nenhum aviso favoritado ainda. Clique na estrela de um comunicado para salvá-lo aqui.</div>`;
      } else {
        listEl.innerHTML = `<div class="news-empty">Nenhum aviso recente publicado no portal.</div>`;
      }
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const isExpanded = expandedId === item.id;
        const isFav = favIds.has(item.id);
        const isFresh = freshOpenIds.has(item.id);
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
          <article class="news-item${isExpanded ? ' is-expanded' : ''}${isFresh ? ' is-fresh' : ''}" role="listitem">
            <div class="news-item-head">
              <button
                type="button"
                class="news-item-trigger"
                data-news-toggle="${escHtml(item.id)}"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
              >
                <span class="news-item-top">
                  <span class="news-item-meta">
                    <span class="news-item-date">${escHtml(item.dataLabel)}</span>
                    ${isFresh ? `<span class="news-fresh-pill">Novo</span>` : ''}
                    ${
                      item.anexoUrl
                        ? `<span class="news-item-attach">${ICONS.paperclip}<span>Anexo</span></span>`
                        : ''
                    }
                  </span>
                </span>
                <span class="news-item-title">${escHtml(item.titulo)}</span>
                ${
                  !isExpanded && item.resumo
                    ? `<span class="news-item-resumo">${escHtml(item.resumo)}</span>`
                    : ''
                }
              </button>
              <div class="news-item-controls">
                <button
                  type="button"
                  class="news-fav-btn${isFav ? ' is-favorited' : ''}"
                  data-news-fav="${escHtml(item.id)}"
                  aria-pressed="${isFav ? 'true' : 'false'}"
                  aria-label="${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}"
                  title="${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}"
                >
                  ${isFav ? ICONS.starFilled : ICONS.star}
                </button>
                <span class="news-item-chevron" aria-hidden="true">${ICONS.chevronDown}</span>
              </div>
            </div>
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

    listEl.querySelectorAll<HTMLElement>('[data-news-fav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-news-fav');
        if (!id) return;
        const item = findItemById(id);
        if (!item) return;

        const exists = favorites.some((fav) => fav.id === id);
        if (exists) {
          favorites = favorites.filter((fav) => fav.id !== id);
        } else {
          const saved: FavoriteNoticiaItem = {
            id: item.id,
            titulo: item.titulo,
            dataRaw: item.dataRaw,
            dataLabel: item.dataLabel,
            dateIso: item.dateIso,
            anexoUrl: item.anexoUrl,
            corpoParagrafos: [...item.corpoParagrafos],
            resumo: item.resumo,
            favoritedAt: Date.now(),
          };
          favorites = [saved, ...favorites];
        }
        renderNewsList();
        void saveFavoriteNoticias(favorites);
      });
    });
  }

  async function syncUnreadState(feed: PortalNoticiasFeed | null) {
    if (!feed || feed.items.length === 0) {
      unreadIds = [];
      updateBellBadge(0);
      return;
    }

    const seen = await loadNoticiasSeen();
    if (!seen) {
      // Primeira execução sem histórico: assume os comunicados atuais como já vistos
      await markNoticiasSeen(feed);
      unreadIds = [];
      updateBellBadge(0);
      return;
    }

    const detected = getUnreadNoticiasIds(feed, seen);
    if (popover && !popover.hidden) {
      for (const id of detected) freshOpenIds.add(id);
      unreadIds = [];
      updateBellBadge(0);
      await markNoticiasSeen(feed);
      return;
    }

    unreadIds = detected;
    updateBellBadge(unreadIds.length);
  }

  async function loadFeed(force = false): Promise<void> {
    if (loading) return;
    loading = true;
    errorMsg = null;
    if (popover && !popover.hidden) renderNewsList();

    try {
      const feed = await fetchPortalNoticias(portalToken, { force });
      currentFeed = feed;
      recordNoticiasSessionSync(portalToken, feed.fetchedAt);
      await syncUnreadState(feed);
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

    if (unreadIds.length > 0) {
      freshOpenIds = new Set(unreadIds);
      unreadIds = [];
    }
    updateBellBadge(0);

    if (currentFeed && currentFeed.items.length > 0) {
      void markNoticiasSeen(currentFeed);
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
    freshOpenIds.clear();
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

  // 1) Reidrata favoritos/histórico/cache imediatamente sem bloquear a renderização
  // 2) Atualiza em background ao iniciar sessão ou após cooldown seguro (15 min)
  void (async () => {
    try {
      const [storedFavs, cached] = await Promise.all([
        loadFavoriteNoticias(),
        loadCachedNoticias(portalToken),
      ]);
      if (storedFavs.length > 0 || favorites.length === 0) {
        favorites = storedFavs;
      }
      if (cached) {
        currentFeed = cached;
      }
      if (currentFeed) {
        await syncUnreadState(currentFeed);
        if (popover && !popover.hidden) renderNewsList();
      }
      if (shouldAutoRefreshNoticias(portalToken, currentFeed)) {
        recordNoticiasSessionSync(portalToken);
        await loadFeed(true);
      }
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
