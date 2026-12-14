import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import { idbCount, idbGet, idbPut } from '@/src/recon/idb';
import type { FlowEdge, Message, QueueItem } from '@/src/recon/types';

interface SeenEntry {
  id: string;
  screen: string;
}

export default defineBackground(() => {
  async function notifyQueue() {
    const count = await idbCount('queue');
    await browser.action.setBadgeText({ text: count ? String(count) : '' });
    await browser.action.setBadgeBackgroundColor({ color: '#2563eb' });
    const msg: Message = { type: 'recon:queue-updated', count };
    browser.runtime.sendMessage(msg).catch(() => {
      /* Dashboard fechado: tudo bem, a fila persiste. */
    });
    return count;
  }

  async function enqueueCapture(msg: Extract<Message, { type: 'recon:capture' }>) {
    const { payload } = msg;
    let edge: FlowEdge | undefined = msg.edge;
    const seen = await idbGet<SeenEntry>('seen', payload.meta.contentHash);

    let status: 'queued' | 'duplicate';
    if (seen && payload.meta.kind !== 'manual') {
      status = 'duplicate';
      // A tela já foi capturada, mas o caminho até ela é informação nova.
      if (edge) edge = { ...edge, to: { ...edge.to, captureId: seen.id } };
    } else {
      status = 'queued';
      await idbPut('queue', { type: 'capture', payload } satisfies QueueItem);
      await idbPut('seen', { id: payload.meta.id, screen: payload.meta.fingerprint.slug } satisfies SeenEntry, payload.meta.contentHash);
    }
    if (edge) await idbPut('queue', { type: 'flow', payload: edge } satisfies QueueItem);
    const count = await notifyQueue();
    return { status, queue: count };
  }

  const RU_BASE = 'https://ufc2012.ufc.br/restaurante/cardapio';
  const NOTICIAS_BASE = 'https://si3.ufc.br/admin/public/noticia_portal/index.jsf';
  const DEFAULT_NOTICIAS_PORTAL = 'ea5d1f112744a7983f19e75390eb3b46';
  const NOTICIAS_MAX_BYTES = 65536;
  const NOTICIAS_TIMEOUT_MS = 12000;

  async function fetchRuCardapioFromBg(
    date: string,
    campus = '1-restaurante-universitario-de-fortaleza',
  ): Promise<{ ok: boolean; html?: string; error?: string }> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { ok: false, error: 'Data inválida' };
    }
    const safeCampus = /^[\w-]+$/.test(campus) ? campus : '1-restaurante-universitario-de-fortaleza';
    try {
      const res = await fetch(`${RU_BASE}/${safeCampus}/${date}`, { credentials: 'omit' });
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
      const html = await res.text();
      return { ok: true, html };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }

  async function fetchPortalNoticiasFromBg(
    portal = DEFAULT_NOTICIAS_PORTAL,
  ): Promise<{ ok: boolean; html?: string; truncated?: boolean; error?: string }> {
    const safePortal = /^[a-f0-9]{32}$/i.test(portal) ? portal : DEFAULT_NOTICIAS_PORTAL;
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
      const res = await fetch(`${NOTICIAS_BASE}?portal=${safePortal}`, {
        credentials: 'omit',
        signal: ctrl.signal,
      });
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };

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
      return { ok: true, html, truncated };
    } catch (err) {
      if (abortedByLimit && bytesTotal > 0) {
        const merged = new Uint8Array(bytesTotal);
        let offset = 0;
        for (const ch of chunks) {
          merged.set(ch, offset);
          offset += ch.byteLength;
        }
        return {
          ok: true,
          html: new TextDecoder('iso-8859-1', { fatal: false }).decode(merged),
          truncated: true,
        };
      }
      if (timedOut) {
        return { ok: false, error: 'Tempo esgotado ao carregar avisos' };
      }
      return { ok: false, error: String(err) };
    } finally {
      clearTimeout(timer);
    }
  }

  browser.runtime.onMessage.addListener((msg: Message) => {
    switch (msg.type) {
      case 'recon:capture':
        return enqueueCapture(msg);
      case 'recon:queue-count':
        return idbCount('queue');
      case 'ru:fetch-cardapio':
        return fetchRuCardapioFromBg(msg.date, msg.campus);
      case 'noticias:fetch-portal':
        return fetchPortalNoticiasFromBg(msg.portal);
      default:
        return undefined;
    }
  });

  void notifyQueue();
});
