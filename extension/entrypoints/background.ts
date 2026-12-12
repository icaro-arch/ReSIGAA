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

  browser.runtime.onMessage.addListener((msg: Message) => {
    switch (msg.type) {
      case 'recon:capture':
        return enqueueCapture(msg);
      case 'recon:queue-count':
        return idbCount('queue');
      case 'ru:fetch-cardapio':
        return fetchRuCardapioFromBg(msg.date, msg.campus);
      default:
        return undefined;
    }
  });

  void notifyQueue();
});
