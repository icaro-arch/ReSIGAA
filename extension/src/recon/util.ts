/** Utilitários puros compartilhados pelo Recon. */

/** FNV-1a 32 bits → hex (8 chars). Rápido e suficiente para dedupe/fingerprint. */
export function fnv1a(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function normalizeSpace(s: string | null | undefined): string {
  return (s ?? '').replace(/\s+/g, ' ').trim();
}

export function slugify(s: string, max = 60): string {
  const slug = s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.slice(0, max).replace(/-+$/g, '') || 'unknown';
}

/** IDs gerados pelo JSF (j_id, j_id_jsp_123, idx numéricos) — não confiáveis. */
export const VOLATILE_ID = /j_id/;

/** Normaliza segmentos voláteis de um id/name JSF para comparação estrutural. */
export function normalizeJsfId(id: string): string {
  return id.replace(/j_id[\w]*/g, '*').replace(/:\d+(?=:|$)/g, ':#');
}

export function basename(url: string): string {
  const clean = url.split(/[?#;]/)[0] ?? '';
  return clean.substring(clean.lastIndexOf('/') + 1);
}

export function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max)}…[+${s.length - max}]` : s;
}

export function randomId(len = 8): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join('');
}
