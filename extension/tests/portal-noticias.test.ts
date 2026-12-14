import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_NOTICIAS_PORTAL,
  fetchPortalNoticias,
  formatNoticiaParagraphHtml,
  formatUnreadBadge,
  getUnreadNoticiasIds,
  hasUnreadNoticias,
  loadCachedNoticias,
  loadFavoriteNoticias,
  markNoticiasSeen,
  NOTICIAS_AUTO_REFRESH_COOLDOWN_MS,
  NOTICIAS_MIN_SESSION_GAP_MS,
  NOTICIAS_TTL_MS,
  parsePortalNoticiasHtml,
  recordNoticiasSessionSync,
  saveCachedNoticias,
  saveFavoriteNoticias,
  shouldAutoRefreshNoticias,
  sliceCompleteNoticiasHtml,
  toggleFavoriteNoticia,
} from '../src/core/portal-noticias';
import { mountPortalDiscenteUI } from '../src/screens/portal-discente/ui';

function makeLatin1Bytes(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(text.length));
  for (let i = 0; i < text.length; i++) {
    bytes[i] = text.charCodeAt(i) & 0xff;
  }
  return bytes;
}

const SAMPLE_HTML = `
  <div id="conteudo">
    <h2> Portal Discente &gt; Listar Notícias </h2>
    <form id="f1" method="post" action="/admin/public/noticia_portal/index.jsf">
      <div id="corpo_noticia">
        <div class="cabecalho_noticia">
          <span class="titulo">Participação Discente na Avaliação Institucional</span>
          <p class="info">
            Segunda-feira, 14 Dez 26
            <img src="/shared/img/attach.png"> Anexo:
            <a href="/shared/verArquivo?idArquivo=4141359&amp;key=abc123" target="_blank">Download</a>
            Notícia publicada no portal.
          </p>
        </div>
        <div class="conteudo_noticia">
          <p>Prezados(as) alunos(as), participe até 19 de dezembro.

Mais informações: https://ufcinforma.ufc.br/avaliacao.</p>
        </div>
        <div class="rodape_noticia"><hr class="linha_separador"></div>
      </div>

      <div id="corpo_noticia">
        <div class="cabecalho_noticia">
          <span class="titulo">Certificados da Semana de Humanidades</span>
          <p class="info">Quinta-feira, 10 Dez 26 Notícia publicada no portal.</p>
        </div>
        <div class="conteudo_noticia">
          <p>Os certificados já estão disponíveis no sistema.</p>
        </div>
        <div class="rodape_noticia"><hr class="linha_separador"></div>
      </div>
`;

describe('Portal Notícias — Streaming ISO-8859-1, Cooldown, Contador e Favoritos', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('descarta bloco final truncado pelo limite do stream e preserva notícias completas', () => {
    const htmlComTerceiraCortada = `${SAMPLE_HTML}
      <div id="corpo_noticia">
        <div class="cabecalho_noticia">
          <span class="titulo">Notícia Incompleta no Corte</span>
          <p class="info">Quarta-feira, 02 Dez 26</p>
        </div>
        <div class="conteudo_noticia"><p>Texto cortado exatamente aqui sem rodap`;

    const sliced = sliceCompleteNoticiasHtml(htmlComTerceiraCortada, true);
    expect(sliced).not.toContain('Notícia Incompleta no Corte');

    const feed = parsePortalNoticiasHtml(htmlComTerceiraCortada, DEFAULT_NOTICIAS_PORTAL, {
      truncated: true,
    });
    expect(feed.items).toHaveLength(2);
    expect(feed.items[0]!.titulo).toBe('Participação Discente na Avaliação Institucional');
    expect(feed.items[0]!.dateIso).toBe('2026-12-14');
    expect(feed.items[0]!.dataLabel).toBe('14 dez 2026');
    expect(feed.items[0]!.anexoUrl).toBe('https://si3.ufc.br/shared/verArquivo?idArquivo=4141359&key=abc123');
    expect(feed.items[0]!.corpoParagrafos).toEqual([
      'Prezados(as) alunos(as), participe até 19 de dezembro.',
      'Mais informações: https://ufcinforma.ufc.br/avaliacao.',
    ]);
    expect(feed.items[1]!.titulo).toBe('Certificados da Semana de Humanidades');
    expect(feed.items[1]!.anexoUrl).toBeNull();
  });

  it('retorna lista vazia se houver apenas 1 bloco incompleto no stream truncado', () => {
    const onlyOneTruncated = `
      <div id="corpo_noticia">
        <div class="cabecalho_noticia"><span class="titulo">Cortada</span></div>
        <div class="conteudo_noticia"><p>Sem rodape`;
    const feed = parsePortalNoticiasHtml(onlyOneTruncated, DEFAULT_NOTICIAS_PORTAL, {
      truncated: true,
    });
    expect(feed.items).toHaveLength(0);
  });

  it('escapa HTML malicioso e transforma apenas URLs https?:// em links seguros', () => {
    const formatted = formatNoticiaParagraphHtml(
      'Acesse https://ufcinforma.ufc.br/pt?a=1&b=2. Ignore <script>alert(1)</script> e javascript:alert(2).',
    );
    expect(formatted).toContain(
      '<a class="news-inline-link" href="https://ufcinforma.ufc.br/pt?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">https://ufcinforma.ufc.br/pt?a=1&amp;b=2</a>.',
    );
    expect(formatted).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(formatted).not.toContain('<script>');
    expect(formatted).not.toContain('href="javascript:');
  });

  it('decodifica stream ISO-8859-1, aplica baseline na 1ª execução e conta não lidas até 9+', async () => {
    const fullHtml = `${SAMPLE_HTML}</form></div>`;
    const latin1Bytes = makeLatin1Bytes(fullHtml);
    const mid = Math.floor(latin1Bytes.length / 2);

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(latin1Bytes.subarray(0, mid));
        controller.enqueue(latin1Bytes.subarray(mid));
        controller.close();
      },
    });

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(stream, {
        status: 200,
        headers: { 'content-type': 'text/html;charset=ISO-8859-1' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const feed = await fetchPortalNoticias(DEFAULT_NOTICIAS_PORTAL);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ credentials: 'omit' });
    expect(feed.items[0]!.titulo).toBe('Participação Discente na Avaliação Institucional');

    // Segunda chamada lê do cache sem nova requisição HTTP
    const cached = await fetchPortalNoticias(DEFAULT_NOTICIAS_PORTAL);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cached.items).toHaveLength(2);
    expect(await loadCachedNoticias(DEFAULT_NOTICIAS_PORTAL, feed.fetchedAt + NOTICIAS_TTL_MS + 1000)).toBeNull();

    // Primeira execução sem histórico: não dispara contador ruidoso
    expect(getUnreadNoticiasIds(feed, null)).toEqual([]);
    expect(hasUnreadNoticias(feed, null)).toBe(false);

    // Após salvar histórico, novas notícias no topo incrementam contador corretamente (até 9+)
    const seen = await markNoticiasSeen(feed);
    expect(getUnreadNoticiasIds(feed, seen)).toEqual([]);

    const twoNewFeed = {
      ...feed,
      items: [
        { ...feed.items[0]!, id: 'nova_1', titulo: 'Nova 1' },
        { ...feed.items[0]!, id: 'nova_2', titulo: 'Nova 2' },
        ...feed.items,
      ],
    };
    await saveCachedNoticias(twoNewFeed);
    expect(getUnreadNoticiasIds(twoNewFeed, seen)).toEqual(['nova_1', 'nova_2']);
    expect(formatUnreadBadge(2)).toBe('2');
    expect(formatUnreadBadge(9)).toBe('9');
    expect(formatUnreadBadge(12)).toBe('9+');
  });

  it('controla cooldown automático por sessão e evita refetch em navegações JSF seguidas', () => {
    const baseFeed = parsePortalNoticiasHtml(`${SAMPLE_HTML}</form></div>`, DEFAULT_NOTICIAS_PORTAL, {
      fetchedAt: 1_000_000,
    });

    // Sem histórico de sessão e cache com > 2 min: dispara atualização em background
    expect(
      shouldAutoRefreshNoticias(
        DEFAULT_NOTICIAS_PORTAL,
        baseFeed,
        1_000_000 + NOTICIAS_MIN_SESSION_GAP_MS + 1000,
      ),
    ).toBe(true);

    // Após sincronizar na sessão atual, navegação JSF imediata NÃO refaz fetch
    const syncAt = 1_000_000 + NOTICIAS_MIN_SESSION_GAP_MS + 1000;
    recordNoticiasSessionSync(DEFAULT_NOTICIAS_PORTAL, syncAt);
    expect(shouldAutoRefreshNoticias(DEFAULT_NOTICIAS_PORTAL, baseFeed, syncAt + 30_000)).toBe(false);

    // Depois de passar o cooldown de 15 min, libera atualização automática de novo
    expect(
      shouldAutoRefreshNoticias(
        DEFAULT_NOTICIAS_PORTAL,
        baseFeed,
        syncAt + NOTICIAS_AUTO_REFRESH_COOLDOWN_MS + 1000,
      ),
    ).toBe(true);
  });

  it('salva objeto completo de aviso favoritado e mantém mesmo se sair do feed', async () => {
    const feed = parsePortalNoticiasHtml(`${SAMPLE_HTML}</form></div>`);
    const item = feed.items[0]!;

    const first = await toggleFavoriteNoticia(item);
    expect(first.isFavorite).toBe(true);
    expect(first.favorites).toHaveLength(1);
    expect(first.favorites[0]!.titulo).toBe(item.titulo);
    expect(first.favorites[0]!.corpoParagrafos).toEqual(item.corpoParagrafos);
    expect(first.favorites[0]!.anexoUrl).toBe(item.anexoUrl);

    const loaded = await loadFavoriteNoticias();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]!.id).toBe(item.id);

    const second = await toggleFavoriteNoticia(item);
    expect(second.isFavorite).toBe(false);
    expect(second.favorites).toHaveLength(0);
  });

  const PORTAL_FIXTURE = resolve(
    __dirname,
    '../../captures/screens/menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html',
  );
  const HAS_PORTAL_FIXTURE = existsSync(PORTAL_FIXTURE);

  it.runIf(HAS_PORTAL_FIXTURE)(
    'UI Shadow DOM: contador numérico, zerar ao abrir mantendo destaque Novo e filtro de favoritos completos',
    async () => {
      const doc = new DOMParser().parseFromString(
        readFileSync(PORTAL_FIXTURE, 'utf-8'),
        'text/html',
      );

      // Pré-semeia histórico visto na notícia #2 ("Certificados") e um favorito arquivado antigo fora do feed
      const parsedFeed = parsePortalNoticiasHtml(`${SAMPLE_HTML}</form></div>`, DEFAULT_NOTICIAS_PORTAL);
      const olderItem = parsedFeed.items[1]!;
      await markNoticiasSeen({ ...parsedFeed, items: [olderItem] });
      await saveFavoriteNoticias([
        {
          id: 'arq_antigo_99',
          titulo: 'Edital Arquivado de Intercâmbio',
          dataRaw: 'Segunda-feira, 10 Ago 26',
          dataLabel: '10 ago 2026',
          dateIso: '2026-08-10',
          anexoUrl: 'https://si3.ufc.br/shared/verArquivo?idArquivo=99&key=xyz',
          corpoParagrafos: ['Documento arquivado preservado mesmo fora do topo do feed.'],
          resumo: 'Documento arquivado preservado mesmo fora do topo do feed.',
          favoritedAt: 1000,
        },
      ]);

      const fullHtml = `${SAMPLE_HTML}</form></div>`;
      const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
        new Response(makeLatin1Bytes(fullHtml), {
          status: 200,
          headers: { 'content-type': 'text/html;charset=ISO-8859-1' },
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const host = doc.createElement('div');
      doc.body.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      mountPortalDiscenteUI(doc, shadow, 'dark', vi.fn());

      // Aguarda contador numérico aparecer no sino ('1' notícia nova acima de "Certificados")
      const badge = shadow.getElementById('news-unread-badge') as HTMLElement;
      await vi.waitFor(() => {
        expect(badge.hidden).toBe(false);
        expect(badge.textContent).toBe('1');
      });

      // Abre popover -> zera badge imediatamente e marca o comunicado recém-chegado como "Novo"
      const bellBtn = shadow.getElementById('btn-news-bell') as HTMLButtonElement;
      const popover = shadow.getElementById('news-popover') as HTMLElement;
      bellBtn.click();
      expect(popover.hidden).toBe(false);
      expect(badge.hidden).toBe(true);
      expect(shadow.querySelectorAll('.news-item.is-fresh')).toHaveLength(1);
      expect(shadow.querySelector('.news-item.is-fresh .news-fresh-pill')?.textContent).toBe('Novo');

      // Favorita a primeira notícia pela estrela do item
      const firstId = parsedFeed.items[0]!.id;
      const favItemBtn = shadow.querySelector<HTMLButtonElement>(`[data-news-fav="${firstId}"]`)!;
      favItemBtn.click();
      await vi.waitFor(() => {
        expect(shadow.querySelector(`[data-news-fav="${firstId}"]`)?.classList.contains('is-favorited')).toBe(true);
      });

      // Ativa filtro de favoritos no cabeçalho: mostra o favoritado recente + o arquivado fora do feed
      const favFilterBtn = shadow.getElementById('news-fav-filter-btn') as HTMLButtonElement;
      favFilterBtn.click();
      expect(favFilterBtn.classList.contains('is-active')).toBe(true);
      const favTitles = Array.from(shadow.querySelectorAll('.news-item-title')).map((el) => el.textContent?.trim());
      expect(favTitles).toEqual([
        'Participação Discente na Avaliação Institucional',
        'Edital Arquivado de Intercâmbio',
      ]);

      // Expande o aviso arquivado antigo e verifica corpo + anexo preservados
      shadow.querySelector<HTMLButtonElement>('[data-news-toggle="arq_antigo_99"]')?.click();
      expect(shadow.querySelector('.news-item-body')?.textContent).toContain('Documento arquivado preservado');
      expect(shadow.querySelector<HTMLAnchorElement>('.news-anexo-btn')?.getAttribute('href')).toBe(
        'https://si3.ufc.br/shared/verArquivo?idArquivo=99&key=xyz',
      );
    },
  );
});
