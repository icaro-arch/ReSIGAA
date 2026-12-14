import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_NOTICIAS_PORTAL,
  fetchPortalNoticias,
  formatNoticiaParagraphHtml,
  hasUnreadNoticias,
  loadCachedNoticias,
  markNoticiasSeen,
  NOTICIAS_TTL_MS,
  parsePortalNoticiasHtml,
  saveCachedNoticias,
  sliceCompleteNoticiasHtml,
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

describe('Portal Notícias — Streaming ISO-8859-1, Truncamento e Cache', () => {
  beforeEach(() => {
    localStorage.clear();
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

  it('decodifica stream ISO-8859-1 com credentials: omit e respeita cache com TTL de 45 min', async () => {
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
    expect(feed.items[0]!.corpoParagrafos[0]).toContain('até 19 de dezembro');

    // Segunda chamada lê do cache sem nova requisição HTTP
    const cached = await fetchPortalNoticias(DEFAULT_NOTICIAS_PORTAL);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cached.items).toHaveLength(2);

    // Expiração do TTL invalida o cache
    expect(await loadCachedNoticias(DEFAULT_NOTICIAS_PORTAL, feed.fetchedAt + NOTICIAS_TTL_MS + 1000)).toBeNull();

    // Indicador de não lidas
    expect(hasUnreadNoticias(feed, null)).toBe(true);
    const seen = await markNoticiasSeen(feed.items[0]!.id);
    expect(hasUnreadNoticias(feed, seen)).toBe(false);

    // Salva feed com nova primeira notícia
    await saveCachedNoticias({
      ...feed,
      items: [{ ...feed.items[0]!, id: 'novo_id_qualquer' }, ...feed.items],
    });
    const updated = await loadCachedNoticias(DEFAULT_NOTICIAS_PORTAL);
    expect(hasUnreadNoticias(updated, seen)).toBe(true);
  });

  const PORTAL_FIXTURE = resolve(
    __dirname,
    '../../captures/screens/menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html',
  );
  const HAS_PORTAL_FIXTURE = existsSync(PORTAL_FIXTURE);

  it.runIf(HAS_PORTAL_FIXTURE)(
    'UI Shadow DOM: substitui mural de 2018 por sino no header, popover com busca, leitura inline e anexo',
    async () => {
      const doc = new DOMParser().parseFromString(
        readFileSync(PORTAL_FIXTURE, 'utf-8'),
        'text/html',
      );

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

      // Aguarda reidratação assíncrona do sino
      await vi.waitFor(() => {
        const dot = shadow.getElementById('news-unread-dot');
        expect(dot?.hidden).toBe(false);
      });

      // Antigo bloco travado de 2018 não é mais renderizado na Home
      expect(shadow.querySelector('.bottom-split')).toBeNull();

      // Abre popover pelo sino e marca como lido
      const bellBtn = shadow.getElementById('btn-news-bell') as HTMLButtonElement;
      const popover = shadow.getElementById('news-popover') as HTMLElement;
      expect(popover.hidden).toBe(true);
      bellBtn.click();
      expect(popover.hidden).toBe(false);
      expect(shadow.getElementById('news-unread-dot')?.hidden).toBe(true);
      expect(shadow.querySelectorAll('.news-item')).toHaveLength(2);

      // Expande a primeira notícia inline e confere corpo + anexo
      const firstToggle = shadow.querySelector<HTMLButtonElement>('[data-news-toggle]')!;
      firstToggle.click();
      expect(shadow.querySelector('.news-item-body')?.textContent).toContain('19 de dezembro');
      const anexoBtn = shadow.querySelector<HTMLAnchorElement>('.news-anexo-btn');
      expect(anexoBtn?.getAttribute('href')).toBe(
        'https://si3.ufc.br/shared/verArquivo?idArquivo=4141359&key=abc123',
      );

      // Filtra no campo de busca interno do popover
      const newsSearch = shadow.getElementById('news-search-input') as HTMLInputElement;
      newsSearch.value = 'humanidades';
      newsSearch.dispatchEvent(new Event('input', { bubbles: true }));
      expect(shadow.querySelectorAll('.news-item')).toHaveLength(1);
      expect(shadow.querySelector('.news-item-title')?.textContent).toContain('Humanidades');

      // Fecha popover e testa atalho no ⌘K ("avisos")
      shadow.getElementById('news-close-btn')?.click();
      expect(popover.hidden).toBe(true);

      const menuSearch = shadow.getElementById('menu-search') as HTMLInputElement;
      menuSearch.value = 'avisos';
      menuSearch.dispatchEvent(new Event('input', { bubbles: true }));
      const quickNewsBtn = shadow.querySelector<HTMLButtonElement>('[data-quick-id="quick-news"]');
      expect(quickNewsBtn).not.toBeNull();
      quickNewsBtn!.click();
      expect(popover.hidden).toBe(false);
    },
  );
});
