import { browser } from 'wxt/browser';
import { getSettings, saveSettings } from '@/src/recon/settings';
import type { Message, ReconSettings } from '@/src/recon/types';

export const SIGAA_PORTAL_URL = 'https://si3.ufc.br/sigaa/verPortalDiscente.do';

function resolveVersion(): string {
  try {
    const v = browser.runtime.getManifest?.().version;
    return v ? `v${v}` : 'v0.1.0';
  } catch {
    return 'v0.1.0';
  }
}

export async function initPopup(doc: Document = document): Promise<void> {
  const $ = <T extends HTMLElement>(id: string) => doc.getElementById(id) as T;
  const setStatus = (text: string) => {
    const el = doc.getElementById('status');
    if (el) el.textContent = text;
  };

  const versionBadge = doc.getElementById('versionBadge');
  if (versionBadge) {
    versionBadge.textContent = resolveVersion();
  }

  let currentTheme: ReconSettings['theme'] = 'dark';
  let currentUiEnabled = true;

  function renderThemeState(theme: ReconSettings['theme']) {
    currentTheme = theme;
    doc.documentElement.dataset.theme = theme;
    const darkBtn = doc.getElementById('themeDark');
    const lightBtn = doc.getElementById('themeLight');
    if (darkBtn) darkBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (lightBtn) lightBtn.setAttribute('aria-pressed', String(theme === 'light'));
  }

  function renderSummary() {
    const dot = doc.getElementById('statusDot');
    const textEl = doc.getElementById('statusSummaryText');
    if (dot) dot.setAttribute('data-active', String(currentUiEnabled));
    if (textEl) {
      const uiPart = currentUiEnabled ? 'Interface moderna ativa' : 'Interface original do SIGAA';
      const themePart = currentTheme === 'light' ? 'Tema claro' : 'Tema escuro';
      textEl.textContent = `${uiPart} · ${themePart}`;
    }
  }

  const s = await getSettings();
  currentUiEnabled = s.uiEnabled ?? true;
  currentTheme = s.theme === 'light' ? 'light' : 'dark';

  $<HTMLInputElement>('uiEnabled').checked = currentUiEnabled;
  $<HTMLInputElement>('enabled').checked = s.enabled;
  $<HTMLInputElement>('autoCapture').checked = s.autoCapture;
  renderThemeState(currentTheme);
  renderSummary();

  try {
    const queueCount = await browser.runtime.sendMessage({ type: 'recon:queue-count' } satisfies Message);
    $('count').textContent = String(queueCount ?? 0);
  } catch {
    $('count').textContent = '0';
  }

  $<HTMLInputElement>('uiEnabled').addEventListener('change', async (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    currentUiEnabled = checked;
    await saveSettings({ uiEnabled: checked });
    renderSummary();
    setStatus('Preferência salva. Recarregue a aba do SIGAA para aplicar.');
  });

  for (const themeValue of ['dark', 'light'] as const) {
    const btnId = themeValue === 'dark' ? 'themeDark' : 'themeLight';
    $(btnId).addEventListener('click', async () => {
      if (currentTheme === themeValue) return;
      renderThemeState(themeValue);
      renderSummary();
      await saveSettings({ theme: themeValue });
      setStatus('Tema salvo. Recarregue a aba do SIGAA para aplicar.');
    });
  }

  $('openSigaa').addEventListener('click', async () => {
    await browser.tabs.create({ url: SIGAA_PORTAL_URL });
    if (typeof window !== 'undefined' && typeof window.close === 'function') {
      window.close();
    }
  });

  for (const key of ['enabled', 'autoCapture'] as const) {
    $<HTMLInputElement>(key).addEventListener('change', async (e) => {
      await saveSettings({ [key]: (e.target as HTMLInputElement).checked });
      setStatus('Configuração Recon salva.');
    });
  }

  $('capture').addEventListener('click', async () => {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    try {
      const res = (await browser.tabs.sendMessage(tab.id, { type: 'recon:capture-now' } satisfies Message)) as
        | { screen: string; status: string }
        | undefined;
      setStatus(res ? `Capturado: ${res.screen} (${res.status})` : 'Sem resposta.');
    } catch {
      setStatus('Esta aba não é uma página do SIGAA (ou o Recon está desativado).');
    }
  });

  $('dashboard').addEventListener('click', async () => {
    const url = browser.runtime.getURL('/recon.html');
    const [existing] = await browser.tabs.query({ url });
    if (existing?.id) await browser.tabs.update(existing.id, { active: true });
    else await browser.tabs.create({ url });
    if (typeof window !== 'undefined' && typeof window.close === 'function') {
      window.close();
    }
  });
}

if (typeof document !== 'undefined' && document.getElementById('uiEnabled')) {
  void initPopup(document);
}
