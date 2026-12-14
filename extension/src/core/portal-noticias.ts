import { browser } from 'wxt/browser';
import { escHtml } from '@/src/ui/design-tokens';

export const DEFAULT_NOTICIAS_PORTAL = 'ea5d1f112744a7983f19e75390eb3b46';
export const NOTICIAS_TTL_MS = 45 * 60 * 1000;
const NOTICIAS_BASE_URL = 'https://si3.ufc.br/admin/public/noticia_portal/index.jsf';
const NOTICIAS_MAX_BYTES = 65536;
const NOTICIAS_TIMEOUT_MS = 12000;
const CACHE_STORAGE_KEY = 'sigaa_portal_noticias_cache_v1';
const SEEN_STORAGE_KEY = 'sigaa_portal_noticias_seen_v1';

export interface PortalNoticiaItem {
  id: string;
  titulo: string;
  dataRaw: string;
  dataLabel: string;
  dateIso: string | null;
  anexoUrl: string | null;
  corpoParagrafos: string[];
  resumo: string;
}

export interface PortalNoticiasFeed {
  portal: string;
  sourceUrl: string;
  fetchedAt: number;
  items: PortalNoticiaItem[];
}

export interface PortalNoticiasSeen {
  lastSeenId: string;
  lastSeenAt: number;
}

interface StoredFeedMap {
  [portal: string]: PortalNoticiasFeed;
}

const PT_MONTHS: Record<string, string> = {
  jan: '01',
  fev: '02',
  mar: '03',
  abr: '04',
  mai: '05',
  jun: '06',
  jul: '07',
  ago: '08',
  set: '09',
  out: '10',
  nov: '11',
  dez: '12',
};

export function sanitizeNoticiasPortal(portal?: string): string {
  return portal && /^[a-f0-9]{32}$/i.test(portal) ? portal : DEFAULT_NOTICIAS_PORTAL;
}

export function buildPortalNoticiasUrl(portal = DEFAULT_NOTICIAS_PORTAL): string {
  return `${NOTICIAS_BASE_URL}?portal=${sanitizeNoticiasPortal(portal)}`;
}

/** Hash determinístico FNV-1a (32-bit hex) para gerar IDs estáveis sem Crypto/async. */
function stableHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Descarta com segurança o último bloco `<div id="corpo_noticia">` quando o stream foi
 * cortado no limite de bytes, preservando apenas notícias completas.
 */
export function sliceCompleteNoticiasHtml(rawHtml: string, truncated: boolean): string {
  if (!truncated) return rawHtml;

  const blockStartRe = /<div\b[^>]*\bid=["']corpo_noticia["'][^>]*>/gi;
  const starts: number[] = [];
  let match: RegExpExecArray | null;
  while ((match = blockStartRe.exec(rawHtml)) !== null) {
    starts.push(match.index);
  }

  if (starts.length === 0) return '';
  if (starts.length === 1) {
    const tail = rawHtml.slice(starts[0]);
    const hasCompleteRodape =
      /<div\b[^>]*\bclass=["'][^"']*rodape_noticia[^"']*["'][^>]*>[\s\S]*?<\/div>\s*<\/div>/i.test(
        tail,
      );
    return hasCompleteRodape ? rawHtml : '';
  }

  return rawHtml.slice(0, starts[starts.length - 1]);
}

function parsePtDateInfo(rawInfo: string): {
  dataRaw: string;
  dataLabel: string;
  dateIso: string | null;
} {
  const cleaned = rawInfo.replace(/\s+/g, ' ').trim();
  const match = cleaned.match(/([A-Za-zÀ-ÿ-]+),\s*(\d{2})\s+([A-Za-zÀ-ÿ]{3})\s+(\d{2})/);
  if (!match) {
    const fallback = cleaned.replace(/Not[ií]cia publicada no portal\.?/i, '').trim();
    return { dataRaw: fallback, dataLabel: fallback || 'Data n/d', dateIso: null };
  }

  const day = match[2]!;
  const monRaw = match[3]!.toLowerCase();
  const yr = match[4]!;
  const mm = PT_MONTHS[monRaw];
  const dataRaw = `${match[1]}, ${day} ${match[3]} ${yr}`;
  const dataLabel = `${day} ${monRaw} 20${yr}`;
  const dateIso = mm ? `20${yr}-${mm}-${day}` : null;
  return { dataRaw, dataLabel, dateIso };
}

function resolveAnexoUrl(rawHref: string | null | undefined): string | null {
  if (!rawHref) return null;
  try {
    const url = new URL(rawHref, 'https://si3.ufc.br');
    if (url.protocol !== 'https:' || url.hostname !== 'si3.ufc.br') return null;
    return url.toString();
  } catch {
    return null;
  }
}

function extractParagraphs(container: Element | null): string[] {
  if (!container) return [];

  const extractFromNode = (node: Element): string[] => {
    const clone = node.cloneNode(true) as Element;
    for (const br of Array.from(clone.querySelectorAll('br'))) {
      br.replaceWith('\n\n');
    }
    const raw = (clone.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\r\n?/g, '\n');
    const chunks = raw.split(/\n[ \t]*\n+/);
    const out: string[] = [];
    for (const chunk of chunks) {
      const normalized = chunk.replace(/[ \t\n]+/g, ' ').trim();
      if (normalized) out.push(normalized);
    }
    return out;
  };

  const pNodes = Array.from(container.querySelectorAll('p'));
  if (pNodes.length > 0) {
    const paragraphs: string[] = [];
    for (const p of pNodes) {
      for (const item of extractFromNode(p)) {
        paragraphs.push(item);
      }
    }
    if (paragraphs.length > 0) return paragraphs;
  }

  return extractFromNode(container);
}

/**
 * Faz o parse do HTML do endpoint público do SIGADMIN em itens estruturados.
 */
export function parsePortalNoticiasHtml(
  rawHtml: string,
  portal = DEFAULT_NOTICIAS_PORTAL,
  options: { truncated?: boolean; maxItems?: number; fetchedAt?: number } = {},
): PortalNoticiasFeed {
  const safePortal = sanitizeNoticiasPortal(portal);
  const safeHtml = sliceCompleteNoticiasHtml(rawHtml, Boolean(options.truncated));
  const maxItems = options.maxItems ?? 25;
  const items: PortalNoticiaItem[] = [];

  if (safeHtml) {
    const doc = new DOMParser().parseFromString(safeHtml, 'text/html');
    const blocks = Array.from(doc.querySelectorAll('div[id="corpo_noticia"]'));

    for (const block of blocks) {
      if (items.length >= maxItems) break;

      const cabecalho = block.querySelector('.cabecalho_noticia');
      const tituloEl = cabecalho?.querySelector('.titulo');
      const infoEl = cabecalho?.querySelector('.info');
      const conteudoEl = block.querySelector('.conteudo_noticia');
      const rodapeEl = block.querySelector('.rodape_noticia');

      // Exige marcadores estruturais completos para evitar blocos truncados
      if (!cabecalho || !tituloEl || !conteudoEl || !rodapeEl) continue;

      const titulo = (tituloEl.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (!titulo) continue;

      const infoClone = infoEl ? (infoEl.cloneNode(true) as Element) : null;
      const anexoAnchor = infoClone?.querySelector('a[href*="verArquivo"]');
      const anexoUrl = resolveAnexoUrl(anexoAnchor?.getAttribute('href'));
      if (infoClone) {
        for (const a of Array.from(infoClone.querySelectorAll('a'))) a.remove();
        for (const img of Array.from(infoClone.querySelectorAll('img'))) img.remove();
      }
      const { dataRaw, dataLabel, dateIso } = parsePtDateInfo(infoClone?.textContent ?? '');

      const corpoParagrafos = extractParagraphs(conteudoEl);
      const firstPara = corpoParagrafos[0] ?? '';
      const resumo =
        firstPara.length > 140 ? `${firstPara.slice(0, 137).trimEnd()}…` : firstPara;

      const id = stableHash(`${dateIso ?? dataRaw}|${titulo.toLowerCase()}`);

      items.push({
        id,
        titulo,
        dataRaw,
        dataLabel,
        dateIso,
        anexoUrl,
        corpoParagrafos,
        resumo,
      });
    }
  }

  return {
    portal: safePortal,
    sourceUrl: buildPortalNoticiasUrl(safePortal),
    fetchedAt: options.fetchedAt ?? Date.now(),
    items,
  };
}

/**
 * Escapa texto de um parágrafo e transforma URLs `https?://` em links seguros
 * preservando pontuação final fora do href.
 */
export function formatNoticiaParagraphHtml(paragraph: string): string {
  const urlRe = /https?:\/\/[^\s<>"']+/gi;
  let out = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = urlRe.exec(paragraph)) !== null) {
    if (match.index > lastIdx) {
      out += escHtml(paragraph.slice(lastIdx, match.index));
    }
    let rawUrl = match[0];
    let suffix = '';
    while (rawUrl.length > 8 && /[.,;:!?)]$/.test(rawUrl)) {
      if (rawUrl.endsWith(')') && (rawUrl.match(/\(/g)?.length ?? 0) >= (rawUrl.match(/\)/g)?.length ?? 0)) {
        break;
      }
      suffix = rawUrl.slice(-1) + suffix;
      rawUrl = rawUrl.slice(0, -1);
    }

    const safeHref = escHtml(rawUrl);
    out += `<a class="news-inline-link" href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeHref}</a>${escHtml(suffix)}`;
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < paragraph.length) {
    out += escHtml(paragraph.slice(lastIdx));
  }
  return out;
}

async function storageGet<T>(key: string): Promise<T | null> {
  if (typeof browser !== 'undefined' && browser.storage?.local) {
    try {
      const res = await browser.storage.local.get(key);
      if (res && key in res && res[key] != null) {
        return res[key] as T;
      }
    } catch {
      /* fallback para localStorage */
    }
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeJsonStringify(value: unknown): string {
  const arrProto = Array.prototype as unknown as { toJSON?: unknown };
  if (typeof arrProto.toJSON === 'function') {
    const origToJson = arrProto.toJSON;
    try {
      delete arrProto.toJSON;
      return JSON.stringify(value);
    } catch {
      /* segue para fallback padrão */
    } finally {
      arrProto.toJSON = origToJson;
    }
  }
  return JSON.stringify(value);
}

async function storageSet(key: string, value: unknown): Promise<void> {
  if (typeof browser !== 'undefined' && browser.storage?.local) {
    try {
      await browser.storage.local.set({ [key]: value });
    } catch {
      /* ignore */
    }
  }
  try {
    localStorage.setItem(key, safeJsonStringify(value));
  } catch {
    /* ignore */
  }
}

export function loadCachedNoticiasSync(
  portal = DEFAULT_NOTICIAS_PORTAL,
  now = Date.now(),
): PortalNoticiasFeed | null {
  const safePortal = sanitizeNoticiasPortal(portal);
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw) as StoredFeedMap;
    const entry = store?.[safePortal];
    if (!entry || !Array.isArray(entry.items)) return null;
    if (now - entry.fetchedAt > NOTICIAS_TTL_MS) return null;
    return entry;
  } catch {
    return null;
  }
}

export async function loadStaleNoticias(
  portal = DEFAULT_NOTICIAS_PORTAL,
): Promise<PortalNoticiasFeed | null> {
  const safePortal = sanitizeNoticiasPortal(portal);
  const store = await storageGet<StoredFeedMap>(CACHE_STORAGE_KEY);
  const entry = store?.[safePortal];
  return entry && Array.isArray(entry.items) ? entry : null;
}

export async function loadCachedNoticias(
  portal = DEFAULT_NOTICIAS_PORTAL,
  now = Date.now(),
): Promise<PortalNoticiasFeed | null> {
  const entry = await loadStaleNoticias(portal);
  if (!entry) return null;
  if (now - entry.fetchedAt > NOTICIAS_TTL_MS) return null;
  return entry;
}

export async function saveCachedNoticias(feed: PortalNoticiasFeed): Promise<void> {
  const existing = (await storageGet<StoredFeedMap>(CACHE_STORAGE_KEY)) ?? {};
  existing[feed.portal] = feed;
  await storageSet(CACHE_STORAGE_KEY, existing);
}

export async function loadNoticiasSeen(): Promise<PortalNoticiasSeen | null> {
  const seen = await storageGet<PortalNoticiasSeen>(SEEN_STORAGE_KEY);
  return seen && typeof seen.lastSeenId === 'string' ? seen : null;
}

export async function markNoticiasSeen(latestId: string): Promise<PortalNoticiasSeen> {
  const entry: PortalNoticiasSeen = { lastSeenId: latestId, lastSeenAt: Date.now() };
  await storageSet(SEEN_STORAGE_KEY, entry);
  return entry;
}

export function hasUnreadNoticias(
  feed: PortalNoticiasFeed | null,
  seen: PortalNoticiasSeen | null,
): boolean {
  const latest = feed?.items[0];
  if (!latest) return false;
  if (!seen) return true;
  return seen.lastSeenId !== latest.id;
}

async function fetchStreamFallback(
  url: string,
): Promise<{ html: string; truncated: boolean }> {
  const ctrl = new AbortController();
  let abortedByLimit = false;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, NOTICIAS_TIMEOUT_MS);

  let bytesTotal = 0;
  let truncated = false;
  const chunks: Uint8Array[] = [];

  try {
    const res = await globalThis.fetch(url, {
      credentials: 'omit',
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      while (bytesTotal < NOTICIAS_MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value || value.byteLength === 0) continue;
        chunks.push(value);
        bytesTotal += value.byteLength;
        if (bytesTotal >= NOTICIAS_MAX_BYTES) {
          truncated = true;
          abortedByLimit = true;
          try {
            await reader.cancel();
          } catch {
            /* ignore */
          }
          break;
        }
      }
      if (abortedByLimit) {
        ctrl.abort();
      }
    } else {
      const fullBuf = new Uint8Array(await res.arrayBuffer());
      if (fullBuf.byteLength > NOTICIAS_MAX_BYTES) {
        truncated = true;
        chunks.push(fullBuf.subarray(0, NOTICIAS_MAX_BYTES));
        bytesTotal = NOTICIAS_MAX_BYTES;
      } else {
        chunks.push(fullBuf);
        bytesTotal = fullBuf.byteLength;
      }
    }

    const merged = new Uint8Array(bytesTotal);
    let offset = 0;
    for (const ch of chunks) {
      merged.set(ch, offset);
      offset += ch.byteLength;
    }

    const html = new TextDecoder('iso-8859-1', { fatal: false }).decode(merged);
    return { html, truncated };
  } catch (err) {
    if (abortedByLimit && bytesTotal > 0) {
      const merged = new Uint8Array(bytesTotal);
      let offset = 0;
      for (const ch of chunks) {
        merged.set(ch, offset);
        offset += ch.byteLength;
      }
      return {
        html: new TextDecoder('iso-8859-1', { fatal: false }).decode(merged),
        truncated: true,
      };
    }
    if (timedOut) {
      throw new Error('Tempo esgotado ao carregar avisos');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Busca as notícias recentes do Portal Discente (via Service Worker quando disponível)
 * com `credentials: 'omit'`, decodificação ISO-8859-1 e cache local de 45 min.
 */
export async function fetchPortalNoticias(
  portal = DEFAULT_NOTICIAS_PORTAL,
  options: { force?: boolean } = {},
): Promise<PortalNoticiasFeed> {
  const safePortal = sanitizeNoticiasPortal(portal);
  if (!options.force) {
    const cached = await loadCachedNoticias(safePortal);
    if (cached) return cached;
  }

  const url = buildPortalNoticiasUrl(safePortal);
  let html: string | undefined;
  let truncated = false;

  if (typeof browser !== 'undefined' && browser.runtime?.id) {
    try {
      const resp = (await browser.runtime.sendMessage({
        type: 'noticias:fetch-portal',
        portal: safePortal,
      })) as { ok?: boolean; html?: string; truncated?: boolean; error?: string } | undefined;
      if (resp?.ok && typeof resp.html === 'string') {
        html = resp.html;
        truncated = Boolean(resp.truncated);
      } else if (resp?.error) {
        throw new Error(resp.error);
      }
    } catch (bgErr) {
      if (typeof globalThis.fetch === 'function') {
        const direct = await fetchStreamFallback(url);
        html = direct.html;
        truncated = direct.truncated;
      } else {
        throw bgErr;
      }
    }
  } else if (typeof globalThis.fetch === 'function') {
    const direct = await fetchStreamFallback(url);
    html = direct.html;
    truncated = direct.truncated;
  }

  if (typeof html !== 'string') {
    throw new Error('Não foi possível obter os avisos do Portal');
  }

  const parsed = parsePortalNoticiasHtml(html, safePortal, { truncated });
  await saveCachedNoticias(parsed);
  return parsed;
}
