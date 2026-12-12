import { browser } from 'wxt/browser';
import { getSettings, saveSettings } from '@/src/recon/settings';
import type { Message } from '@/src/recon/types';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const status = (t: string) => ($('status').textContent = t);

const s = await getSettings();
$<HTMLInputElement>('uiEnabled').checked = s.uiEnabled ?? true;
$<HTMLInputElement>('enabled').checked = s.enabled;
$<HTMLInputElement>('autoCapture').checked = s.autoCapture;
$('count').textContent = String(await browser.runtime.sendMessage({ type: 'recon:queue-count' } satisfies Message));

for (const key of ['uiEnabled', 'enabled', 'autoCapture'] as const) {
  $<HTMLInputElement>(key).addEventListener('change', async (e) => {
    await saveSettings({ [key]: (e.target as HTMLInputElement).checked });
    status('Salvo. Recarregue a página do SIGAA (ou use o botão no canto da tela).');
  });
}

$('capture').addEventListener('click', async () => {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    const res = (await browser.tabs.sendMessage(tab.id, { type: 'recon:capture-now' } satisfies Message)) as
      | { screen: string; status: string }
      | undefined;
    status(res ? `Capturado: ${res.screen} (${res.status})` : 'Sem resposta.');
  } catch {
    status('Esta aba não é uma página do SIGAA (ou o Recon está desativado).');
  }
});

$('dashboard').addEventListener('click', async () => {
  const url = browser.runtime.getURL('/recon.html');
  const [existing] = await browser.tabs.query({ url });
  if (existing?.id) await browser.tabs.update(existing.id, { active: true });
  else await browser.tabs.create({ url });
  window.close();
});
