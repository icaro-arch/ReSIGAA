import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetSettings, mockSaveSettings, mockSendMessage, mockTabsCreate, mockTabsQuery, mockTabsUpdate, mockTabsSendMessage, mockGetURL, mockGetManifest } =
  vi.hoisted(() => ({
    mockGetSettings: vi.fn(),
    mockSaveSettings: vi.fn().mockResolvedValue(undefined),
    mockSendMessage: vi.fn().mockResolvedValue(3),
    mockTabsCreate: vi.fn().mockResolvedValue({ id: 99 }),
    mockTabsQuery: vi.fn().mockResolvedValue([]),
    mockTabsUpdate: vi.fn().mockResolvedValue({}),
    mockTabsSendMessage: vi.fn().mockResolvedValue({ screen: 'portal-discente', status: 'queued' }),
    mockGetURL: vi.fn((p: string) => `chrome-extension://test${p}`),
    mockGetManifest: vi.fn(() => ({ version: '0.1.0' })),
  }));

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: {
      sendMessage: mockSendMessage,
      getURL: mockGetURL,
      getManifest: mockGetManifest,
    },
    tabs: {
      create: mockTabsCreate,
      query: mockTabsQuery,
      update: mockTabsUpdate,
      sendMessage: mockTabsSendMessage,
    },
  },
}));

vi.mock('@/src/recon/settings', () => ({
  getSettings: mockGetSettings,
  saveSettings: mockSaveSettings,
}));

import { initPopup, SIGAA_PORTAL_URL } from '../entrypoints/popup/main';
import { LEVEL1_CSS, LEVEL1_OVERLAYS_CSS, LEVEL1_SCREEN_SECTIONS } from '../src/ui/level1';

const EXT_ROOT = resolve(__dirname, '..');

function loadPopupHtml(): void {
  const html = readFileSync(resolve(EXT_ROOT, 'entrypoints/popup/index.html'), 'utf-8');
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  for (const script of parsed.querySelectorAll('script')) script.remove();
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;
}

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = readFileSync(filePath);
  expect(buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
  expect(buf.subarray(12, 16).toString('ascii')).toBe('IHDR');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('Produto, Popup do Aluno, Ícones e Polimento Nível 1', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSettings.mockResolvedValue({
      uiEnabled: true,
      theme: 'dark',
      enabled: true,
      autoCapture: true,
      maxRows: 5,
      redactTerms: [],
    });
  });

  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('popup mantém estética monocromática e oculta controles Recon dentro de <details> recolhido', () => {
    const popupHtml = readFileSync(resolve(EXT_ROOT, 'entrypoints/popup/index.html'), 'utf-8');
    expect(popupHtml).not.toMatch(/linear-gradient|radial-gradient|backdrop-filter/i);
    for (const token of ['#0a0a0b', '#121214', '#f4f4f5', '#f8f8f7', '#ffffff', '#18181b']) {
      expect(popupHtml).toContain(token);
    }

    loadPopupHtml();
    const details = document.getElementById('reconDetails') as HTMLDetailsElement | null;
    expect(details).toBeTruthy();
    expect(details!.open).toBe(false);
    expect(details!.querySelector('summary')?.textContent).toContain('Modo Desenvolvedor (Recon)');

    for (const devId of ['enabled', 'autoCapture', 'capture', 'dashboard', 'count']) {
      expect(details!.querySelector(`#${devId}`)).toBeTruthy();
    }

    for (const studentId of ['uiEnabled', 'themeDark', 'themeLight', 'openSigaa', 'statusSummary']) {
      expect(document.getElementById(studentId)).toBeTruthy();
      expect(details!.querySelector(`#${studentId}`)).toBeNull();
    }
  });

  it('popup sincroniza versão, alterna tema/UI, abre SIGAA e aciona ações Recon', async () => {
    loadPopupHtml();
    await initPopup(document);

    expect(document.getElementById('versionBadge')?.textContent).toBe('v0.1.0');
    expect(document.getElementById('count')?.textContent).toBe('3');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.getElementById('statusSummaryText')?.textContent).toContain('Interface moderna ativa');

    const themeLight = document.getElementById('themeLight') as HTMLButtonElement;
    const themeDark = document.getElementById('themeDark') as HTMLButtonElement;
    themeLight.click();
    await Promise.resolve();

    expect(mockSaveSettings).toHaveBeenCalledWith({ theme: 'light' });
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(themeLight.getAttribute('aria-pressed')).toBe('true');
    expect(themeDark.getAttribute('aria-pressed')).toBe('false');
    expect(document.getElementById('statusSummaryText')?.textContent).toContain('Tema claro');

    const uiToggle = document.getElementById('uiEnabled') as HTMLInputElement;
    uiToggle.checked = false;
    uiToggle.dispatchEvent(new Event('change'));
    await Promise.resolve();

    expect(mockSaveSettings).toHaveBeenCalledWith({ uiEnabled: false });
    expect(document.getElementById('statusDot')?.getAttribute('data-active')).toBe('false');

    const openBtn = document.getElementById('openSigaa') as HTMLButtonElement;
    openBtn.click();
    await Promise.resolve();

    expect(mockTabsCreate).toHaveBeenCalledWith({ url: SIGAA_PORTAL_URL });
  });

  it('gera ícones PNG válidos (16, 32, 48, 128) e configura manifest/package em UTF-8 limpo', () => {
    for (const size of [16, 32, 48, 128]) {
      const iconPath = resolve(EXT_ROOT, `public/icon/${size}.png`);
      expect(existsSync(iconPath), `Ícone ausente: ${iconPath}`).toBe(true);
      expect(readPngDimensions(iconPath)).toEqual({ width: size, height: size });
    }

    const wxtConfig = readFileSync(resolve(EXT_ROOT, 'wxt.config.ts'), 'utf-8');
    const pkgRaw = readFileSync(resolve(EXT_ROOT, 'package.json'), 'utf-8');
    const pkg = JSON.parse(pkgRaw) as { version: string; scripts: Record<string, string> };

    expect(wxtConfig).not.toMatch(/Ã[£¡©ª³º]|â€|\uFFFD/);
    expect(pkgRaw).not.toMatch(/Ã[£¡©ª³º]|â€|\uFFFD/);
    expect(pkg.version).toBe('0.1.0');
    expect(pkg.scripts['build:firefox']).toBe('wxt build -b firefox');
    expect(pkg.scripts['zip:firefox']).toBe('wxt zip -b firefox');

    for (const size of [16, 32, 48, 128]) {
      expect(wxtConfig).toContain(`${size}: 'icon/${size}.png'`);
    }
  });

  it('mascara group.gif em #mensagem via SVG mask-image monocromático respeitando regras Nível 1', () => {
    expect(LEVEL1_OVERLAYS_CSS).toMatch(
      /#mensagem a\[onclick\*="buscarDestinatario"\] img\s*\{[^}]*width:\s*0\s*!important[^}]*height:\s*0\s*!important[^}]*opacity:\s*0\s*!important/s,
    );
    expect(LEVEL1_OVERLAYS_CSS).toMatch(
      /#mensagem a\[onclick\*="buscarDestinatario"\]::before\s*\{[^}]*background-color:\s*var\(--sg-text-primary\)\s*!important[^}]*mask-image:\s*url\("data:image\/svg\+xml,/s,
    );

    const literalColorInDecl = /(^|[;\s:])[^;{}]*(#[0-9a-fA-F]{3,8}\b|rgba?\s*\()/i;
    for (const section of LEVEL1_SCREEN_SECTIONS) {
      expect(section).not.toMatch(/linear-gradient|radial-gradient|backdrop-filter|background-clip:\s*text/i);
      const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
      let match: RegExpExecArray | null;
      while ((match = blockRegex.exec(section)) !== null) {
        const selector = (match[1] ?? '').trim();
        const body = match[2] ?? '';
        expect(body, `Cor literal em declaração para "${selector}"`).not.toMatch(literalColorInDecl);
      }
    }
  });

  it('contém correções de fluidez em viewports médios, buscarDestinatario.do e #menu-usuario li.off', () => {
    expect(LEVEL1_CSS).toContain('#menu-usuario li.off a');
    expect(LEVEL1_CSS).toContain('cursor: not-allowed !important');
    expect(LEVEL1_CSS).toContain('max-width: min(1240px, calc(100% - var(--sg-s-6))) !important');
    expect(LEVEL1_CSS).toContain('table.formulario td:has(> input:is([type="radio"], [type="checkbox"]):only-child)');
    expect(LEVEL1_CSS).toContain('flex: 1 1 260px !important');
    expect(LEVEL1_CSS).not.toContain('opacity: 0.7 !important');
  });
});
