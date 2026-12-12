import { browser } from 'wxt/browser';

export type RuMealKey = 'desjejum' | 'almoco' | 'jantar';

export interface RuMealRow {
  categoria: string;
  itens: string[];
}

export interface RuDayCardapio {
  date: string;
  url: string;
  empty: boolean;
  meals: Record<RuMealKey, RuMealRow[]>;
}

interface RuCacheEntry {
  cachedAt: number;
  data: RuDayCardapio;
}

export interface RuCampusOption {
  slug: string;
  label: string;
  shortLabel: string;
}

export const RU_CAMPUSES: readonly RuCampusOption[] = [
  {
    slug: '1-restaurante-universitario-de-fortaleza',
    label: 'UFC Fortaleza',
    shortLabel: 'Fortaleza',
  },
  {
    slug: '9-restaurante-universitario-de-sobral',
    label: 'UFC Sobral',
    shortLabel: 'Sobral',
  },
  {
    slug: '5-restaurante-universitario-de-quixada',
    label: 'UFC Quixadá',
    shortLabel: 'Quixadá',
  },
  {
    slug: '3-restaurante-universitario-de-russas',
    label: 'UFC Russas',
    shortLabel: 'Russas',
  },
  {
    slug: '6-restaurante-universitario-de-crateus',
    label: 'UFC Crateús',
    shortLabel: 'Crateús',
  },
] as const;

const DEFAULT_CAMPUS = RU_CAMPUSES[0]!.slug;
const RU_CAMPUS_KEY = 'sigaa_ru_campus_v1';
const RU_CACHE_KEY = 'sigaa_nocturne_ru_cardapio_v1';
const TTL_FILLED_MS = 6 * 60 * 60 * 1000;
const TTL_EMPTY_MS = 15 * 60 * 1000;

export function getSelectedRuCampus(): string {
  try {
    const raw = localStorage.getItem(RU_CAMPUS_KEY);
    if (raw && RU_CAMPUSES.some((c) => c.slug === raw)) {
      return raw;
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_CAMPUS;
}

export function setSelectedRuCampus(campusSlug: string): string {
  const valid = RU_CAMPUSES.find((c) => c.slug === campusSlug)?.slug ?? DEFAULT_CAMPUS;
  try {
    localStorage.setItem(RU_CAMPUS_KEY, valid);
  } catch {
    /* ignore */
  }
  return valid;
}

export function getRuCampusLabel(campusSlug: string): string {
  return RU_CAMPUSES.find((c) => c.slug === campusSlug)?.label ?? 'UFC Fortaleza';
}

export function getRuCampusShortLabel(campusSlug: string): string {
  return RU_CAMPUSES.find((c) => c.slug === campusSlug)?.shortLabel ?? 'Fortaleza';
}

/** Seleciona a refeição padrão conforme o horário atual (até 7h: café; 7h–14h: almoço; após 14h: jantar). */
export function getDefaultRuMeal(now: Date = new Date()): RuMealKey {
  const h = now.getHours();
  if (h < 7) return 'desjejum';
  if (h < 14) return 'almoco';
  return 'jantar';
}

/** Monta a URL oficial do cardápio diário do RU UFC. */
export function buildRuUrl(date: string, campus = getSelectedRuCampus()): string {
  const safeCampus = RU_CAMPUSES.some((c) => c.slug === campus) ? campus : DEFAULT_CAMPUS;
  return `https://ufc2012.ufc.br/restaurante/cardapio/${safeCampus}/${date}`;
}

function extractLinesFromCell(cell: Element): string[] {
  const lines: string[] = [];
  let buffer = '';

  const flush = () => {
    const clean = buffer.replace(/\s+/g, ' ').trim();
    if (clean) lines.push(clean);
    buffer = '';
  };

  for (const node of Array.from(cell.childNodes)) {
    if (node.nodeType === 1 && (node as Element).tagName === 'BR') {
      flush();
    } else {
      buffer += node.textContent ?? '';
    }
  }
  flush();
  return lines;
}

/** Faz parse do HTML público do cardápio do RU UFC para estrutura tipada por refeição. */
export function parseRuCardapioHtml(
  html: string,
  date: string,
  campus = DEFAULT_CAMPUS,
): RuDayCardapio {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const mealKeys: RuMealKey[] = ['desjejum', 'almoco', 'jantar'];
  const meals: Record<RuMealKey, RuMealRow[]> = {
    desjejum: [],
    almoco: [],
    jantar: [],
  };

  for (const key of mealKeys) {
    const rows = Array.from(doc.querySelectorAll(`table.refeicao.${key} tr.item`));
    for (const tr of rows) {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 2) continue;
      const categoria = (tds[0]!.textContent ?? '').replace(/\s+/g, ' ').trim();
      const itens = extractLinesFromCell(tds[1]!);
      if (categoria && itens.length) {
        meals[key].push({ categoria, itens });
      }
    }
  }

  const empty =
    !meals.desjejum.length && !meals.almoco.length && !meals.jantar.length;

  return {
    date,
    url: buildRuUrl(date, campus),
    empty,
    meals,
  };
}

function readCacheStore(): Record<string, RuCacheEntry> {
  try {
    const raw = localStorage.getItem(RU_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, RuCacheEntry>) : {};
  } catch {
    return {};
  }
}

function writeCacheEntry(cacheKey: string, data: RuDayCardapio): void {
  try {
    const store = readCacheStore();
    store[cacheKey] = { cachedAt: Date.now(), data };
    // Mantém apenas as 21 datas consultadas mais recentemente para não inflar o storage
    const entries = Object.entries(store)
      .sort((a, b) => b[1].cachedAt - a[1].cachedAt)
      .slice(0, 21);
    localStorage.setItem(RU_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    /* ignore */
  }
}

/** Retorna o cardápio em cache local se ainda estiver dentro do TTL. */
export function getCachedRuCardapio(
  date: string,
  campus = getSelectedRuCampus(),
): RuDayCardapio | null {
  const store = readCacheStore();
  const entry = store[`${campus}:${date}`];
  if (!entry) return null;
  const ttl = entry.data.empty ? TTL_EMPTY_MS : TTL_FILLED_MS;
  if (Date.now() - entry.cachedAt > ttl) return null;
  return entry.data;
}

/** Busca o cardápio do RU via background da extensão (evita CORS), com cache em localStorage. */
export async function fetchRuCardapio(
  date: string,
  campus = getSelectedRuCampus(),
): Promise<RuDayCardapio> {
  const cached = getCachedRuCardapio(date, campus);
  if (cached) return cached;

  const url = buildRuUrl(date, campus);
  let html: string | undefined;

  if (typeof browser !== 'undefined' && browser.runtime?.id) {
    const resp = (await browser.runtime.sendMessage({
      type: 'ru:fetch-cardapio',
      date,
      campus,
    })) as { ok?: boolean; html?: string; error?: string } | undefined;
    if (!resp?.ok || typeof resp.html !== 'string') {
      if (resp?.error === 'HTTP 404') {
        const emptyData: RuDayCardapio = {
          date,
          url,
          empty: true,
          meals: { desjejum: [], almoco: [], jantar: [] },
        };
        writeCacheEntry(`${campus}:${date}`, emptyData);
        return emptyData;
      }
      throw new Error(resp?.error || 'Falha ao consultar o cardápio do RU');
    }
    html = resp.html;
  } else if (typeof globalThis.fetch === 'function') {
    const res = await globalThis.fetch(url, { credentials: 'omit' });
    if (res.status === 404) {
      const emptyData: RuDayCardapio = {
        date,
        url,
        empty: true,
        meals: { desjejum: [], almoco: [], jantar: [] },
      };
      writeCacheEntry(`${campus}:${date}`, emptyData);
      return emptyData;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    html = await res.text();
  }

  if (typeof html !== 'string') {
    throw new Error('Não foi possível obter o HTML do cardápio');
  }

  const parsed = parseRuCardapioHtml(html, date, campus);
  writeCacheEntry(`${campus}:${date}`, parsed);
  return parsed;
}
