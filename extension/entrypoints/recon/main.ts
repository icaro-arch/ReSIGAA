import { browser } from 'wxt/browser';
import { idbClear, idbCount, idbDelete, idbEntries, idbGet, idbPut } from '@/src/recon/idb';
import { getSettings, saveSettings } from '@/src/recon/settings';
import type { Message, QueueItem } from '@/src/recon/types';
import { type FsDirHandle, FsWriter, type Writer, writeItem } from '@/src/recon/writer';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const HANDLE_KEY = 'capturesDir';

let writer: Writer | null = null;
let flushing = false;

function log(text: string, err = false) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString()}  ${text}`;
  if (err) li.className = 'err';
  $('log').prepend(li);
}

async function refreshCount() {
  $('queue-count').textContent = String(await idbCount('queue'));
}

/** Se o usuário escolheu a raiz do repo, usa/cria a subpasta captures/. */
async function normalizeRoot(handle: FsDirHandle): Promise<FileSystemDirectoryHandle> {
  return handle.name === 'captures' ? handle : handle.getDirectoryHandle('captures', { create: true });
}

async function initWriter() {
  {
    const handle = await idbGet<FsDirHandle>('kv', HANDLE_KEY);
    if (!handle) {
      writer = null;
    } else if ((await handle.queryPermission({ mode: 'readwrite' })) === 'granted') {
      writer = new FsWriter(await normalizeRoot(handle));
    } else {
      writer = null;
      $('reauth').hidden = false;
      $('dest-status').textContent = `Pasta "${handle.name}" lembrada, mas precisa reautorizar.`;
      return;
    }
  }
  $('reauth').hidden = true;
  $('dest-status').textContent = writer ? `Gravando em: ${writer.label}` : 'Nenhuma pasta escolhida.';
}

async function flush() {
  if (!writer || flushing) return;
  flushing = true;
  try {
    const entries = await idbEntries<QueueItem>('queue');
    for (const [key, item] of entries) {
      try {
        log(await writeItem(writer, item));
        await idbDelete('queue', key);
      } catch (e) {
        log(`Falha ao gravar: ${(e as Error).message}`, true);
        break;
      }
    }
  } finally {
    flushing = false;
    await refreshCount();
  }
}

$('pick').addEventListener('click', async () => {
  if (!('showDirectoryPicker' in window)) {
    log('File System Access API indisponível — o modo Recon requer Chrome ou Edge.', true);
    return;
  }
  const handle = (await (window as unknown as { showDirectoryPicker(o: object): Promise<FsDirHandle> })
    .showDirectoryPicker({ id: 'sigaa-captures', mode: 'readwrite' }));
  await idbPut('kv', handle, HANDLE_KEY);
  await initWriter();
  await flush();
});

$('reauth').addEventListener('click', async () => {
  const handle = await idbGet<FsDirHandle>('kv', HANDLE_KEY);
  if (handle && (await handle.requestPermission({ mode: 'readwrite' })) === 'granted') {
    await initWriter();
    await flush();
  }
});

$('flush').addEventListener('click', () => void flush());
$('clear-seen').addEventListener('click', async () => {
  await idbClear('seen');
  log('Histórico de dedupe limpo: telas já vistas serão capturadas de novo.');
});
$('clear-queue').addEventListener('click', async () => {
  if (!confirm('Descartar todas as capturas pendentes?')) return;
  await idbClear('queue');
  await refreshCount();
  log('Fila descartada.');
});

// Configurações
async function loadSettingsForm() {
  const s = await getSettings();
  $<HTMLInputElement>('enabled').checked = s.enabled;
  $<HTMLInputElement>('autoCapture').checked = s.autoCapture;
  $<HTMLInputElement>('maxRows').value = String(s.maxRows);
  $<HTMLTextAreaElement>('redactTerms').value = s.redactTerms.join('\n');
}
$('save').addEventListener('click', async () => {
  await saveSettings({
    enabled: $<HTMLInputElement>('enabled').checked,
    autoCapture: $<HTMLInputElement>('autoCapture').checked,
    maxRows: Math.max(1, Number($<HTMLInputElement>('maxRows').value) || 5),
    redactTerms: $<HTMLTextAreaElement>('redactTerms').value.split('\n').map((t) => t.trim()).filter(Boolean),
  });
  $('saved').textContent = 'Salvo (vale para as próximas capturas).';
});

browser.runtime.onMessage.addListener((msg: Message) => {
  if (msg.type === 'recon:queue-updated') {
    $('queue-count').textContent = String(msg.count);
    void flush();
  }
  return undefined;
});

await loadSettingsForm();
await initWriter();
await refreshCount();
await flush();
setInterval(() => void flush(), 5_000);
