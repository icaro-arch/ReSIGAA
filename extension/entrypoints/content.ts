import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { buildCapture } from '@/src/recon/capture';
import { consumePending, getSession, installFlowTracker, peekPending, setLastCapture } from '@/src/recon/flow-tracker';
import { getSettings } from '@/src/recon/settings';
import type { CaptureMeta, Message } from '@/src/recon/types';
import { ensureGlobalStyles } from '@/src/ui/global-theme';
import { ensureViewportMeta, LS_THEME, LS_UI_ENABLED, mountModernExperience } from '@/src/ui/orchestrator';

/** Janela após um clique em que mutações no DOM são tratadas como resposta A4J. */
const AJAX_WINDOW_MS = 10_000;
const AJAX_DEBOUNCE_MS = 1_000;

function readFastPrefs(): { uiEnabled: boolean; theme: 'dark' | 'light' } {
  try {
    const ui = localStorage.getItem(LS_UI_ENABLED);
    const th = localStorage.getItem(LS_THEME);
    return {
      uiEnabled: ui === null ? true : ui === 'true',
      theme: th === 'light' ? 'light' : 'dark',
    };
  } catch {
    return { uiEnabled: true, theme: 'dark' };
  }
}

export default defineContentScript({
  // Instância alvo: SIGAA da UFC.
  // Roda em document_start para aplicar o cloak CSS antes do primeiro paint (zero FOUC / zero delay).
  matches: ['https://si3.ufc.br/sigaa/*'],
  runAt: 'document_start',
  async main() {
    const fast = readFastPrefs();
    if (fast.uiEnabled) {
      document.documentElement.setAttribute('data-sigaa-theme', fast.theme);
      document.documentElement.classList.add('sigaa-preload');
      ensureGlobalStyles(document);
      ensureViewportMeta(document);

      // Em páginas streaming como progresso.jsf, monta a tela de loading assim que <body> existir
      if (location.pathname.endsWith('/progresso.jsf')) {
        const waitBody = setInterval(() => {
          if (!document.body) return;
          clearInterval(waitBody);
          mountModernExperience(document, fast);
        }, 30);
        setTimeout(() => clearInterval(waitBody), 4_000);
      }

      // Failsafe: nunca deixa a página oculta por mais de 1.5s caso o carregamento trave
      setTimeout(() => document.documentElement.classList.remove('sigaa-preload'), 1_500);
    }

    if (document.readyState === 'loading') {
      await new Promise<void>((resolve) =>
        document.addEventListener('DOMContentLoaded', () => resolve(), { once: true }),
      );
    }

    // Monta imediatamente no DOMContentLoaded (sem esperar imagens/scripts lentos do SIGAA)
    mountModernExperience(document, fast);

    const settings = await getSettings();
    if (settings.uiEnabled !== fast.uiEnabled || settings.theme !== fast.theme) {
      mountModernExperience(document, settings);
    }

    // Modo Recon (captura e mapeamento de fluxos em segundo plano)
    if (!settings.enabled) return;

    const session = getSession();
    installFlowTracker();

    async function capture(kind: CaptureMeta['kind']) {
      const current = await getSettings();
      const cameFrom = consumePending();
      const { payload, edge } = buildCapture(document, location.href, kind, current, session, cameFrom);
      setLastCapture(payload.meta.id, payload.meta.fingerprint.slug);
      const msg: Message = { type: 'recon:capture', payload, edge };
      const res = await browser.runtime.sendMessage(msg);
      console.debug('[sigaa-recon]', kind, payload.meta.fingerprint.slug, res);
      return { id: payload.meta.id, screen: payload.meta.fingerprint.slug, ...(res as object) };
    }

    browser.runtime.onMessage.addListener((msg: Message) => {
      if (msg.type === 'recon:capture-now') return capture('manual');
      return undefined;
    });

    if (!settings.autoCapture) return;
    await capture('load');

    let timer: ReturnType<typeof setTimeout> | undefined;
    new MutationObserver((mutations) => {
      const pending = peekPending();
      if (!pending || Date.now() - pending.at > AJAX_WINDOW_MS) return;
      const addedElements = mutations.some((m) =>
        Array.from(m.addedNodes).some(
          (n) =>
            n.nodeType === 1 &&
            (n as Element).id !== 'sigaa-modern-root' &&
            (n as Element).id !== 'sigaa-control-pill',
        ),
      );
      if (!addedElements) return;
      clearTimeout(timer);
      timer = setTimeout(() => void capture('ajax'), AJAX_DEBOUNCE_MS);
    }).observe(document.body, { childList: true, subtree: true });
  },
});
