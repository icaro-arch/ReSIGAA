import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/src/recon/settings', () => ({
  saveSettings: vi.fn().mockResolvedValue(undefined),
}));

import {
  cleanSigaaMessageText,
  extractSigaaMessages,
  observeSigaaMessages,
} from '../src/core/sigaa-messages';
import { resetBridgeState } from '../src/core/jsf-bridge';
import { mountModernExperience } from '../src/ui/orchestrator';

const REAL_PAINEL_ERROR = `
  <div id="painel-erros" style="position: relative; padding-bottom: 10px;">
    <script>j$(function(){ j$('.erros,.warning,.alert,.info').first().focus(); });</script>
    <ul class="erros" tabindex="-1" aria-label="Lista de erros">
      <li>Fora do prazo para solicitações de supressão. Início: 15/07/2024. Fim: 15/08/2024.</li>
      <li>Não existe resultado vinculado.</li>
    </ul>
    <ul class="warning" tabindex="-1" aria-label="Lista de Avisos">
      <li>Você não possui e-mail institucional a ser recadastrado.</li>
    </ul>
    <ul class="info" tabindex="-1">
      <li>Operação concluída com observações.</li>
    </ul>
    <div id="fechar-painel-erros" style="position: absolute; bottom: 2px; right: 2px;">
      <a href="javascript://nop/" onclick="$('painel-erros').hide();" role="button">
        <span aria-hidden="true">(x)</span> fechar mensagens
      </a>
    </div>
  </div>
`;

describe('Mensagens Nativas SIGAA — Extrator, MutationObserver e Banner Unificado', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-sigaa-theme');
    localStorage.clear();
    resetBridgeState();
    vi.restoreAllMocks();
  });

  it('limpa controle legado "(x) fechar mensagens" e classifica erro, warning, success e info', () => {
    expect(cleanSigaaMessageText('• Não existe resultado vinculado. (x) fechar mensagens')).toBe(
      'Não existe resultado vinculado.',
    );

    const doc = new DOMParser().parseFromString(
      `<html><body><div id="conteudo">${REAL_PAINEL_ERROR}<ul class="alert"><li>Aviso urgente via alert</li></ul><ul class="success"><li>Dados salvos.</li></ul></div></body></html>`,
      'text/html',
    );

    const msgs = extractSigaaMessages(doc);
    expect(msgs.map((m) => [m.severity, m.text])).toEqual([
      ['error', 'Fora do prazo para solicitações de supressão. Início: 15/07/2024. Fim: 15/08/2024.'],
      ['error', 'Não existe resultado vinculado.'],
      ['warning', 'Você não possui e-mail institucional a ser recadastrado.'],
      ['warning', 'Aviso urgente via alert'],
      ['success', 'Dados salvos.'],
      ['info', 'Operação concluída com observações.'],
    ]);
    expect(msgs.some((m) => /fechar mensagens/i.test(m.text))).toBe(false);
  });

  it('ignora painel explicitamente oculto no DOM legado e elementos dentro do Shadow DOM', () => {
    const doc = new DOMParser().parseFromString(
      `<html><body>
        <div id="painel-erros" style="display: none;">
          <ul class="erros"><li>Erro já fechado</li></ul>
        </div>
        <div id="sigaa-modern-root"><ul class="erros"><li>Não capturar</li></ul></div>
      </body></html>`,
      'text/html',
    );

    expect(extractSigaaMessages(doc)).toEqual([]);
  });

  it('observeSigaaMessages detecta injeção dinâmica via AJAX', async () => {
    document.body.innerHTML = '<div id="conteudo"></div>';
    const updates: Array<Array<{ severity: string; text: string }>> = [];

    const stop = observeSigaaMessages(document, (msgs) => {
      updates.push(msgs.map((m) => ({ severity: m.severity, text: m.text })));
    });

    const div = document.createElement('div');
    div.id = 'painel-erros';
    div.innerHTML = '<ul class="warning"><li>Sessão prestes a expirar.</li></ul>';
    document.getElementById('conteudo')!.appendChild(div);

    await vi.waitFor(() => {
      expect(updates).toHaveLength(1);
    });
    expect(updates[0]).toEqual([{ severity: 'warning', text: 'Sessão prestes a expirar.' }]);
    stop();
  });

  const PORTAL_FIXTURE = resolve(
    __dirname,
    '../../captures/screens/menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html',
  );
  const HAS_PORTAL_FIXTURE = existsSync(PORTAL_FIXTURE);

  it.runIf(HAS_PORTAL_FIXTURE)(
    'renderiza banner dispensável logo abaixo do header no Nível 3, preserva no tema e reage a AJAX',
    async () => {
      const html = readFileSync(PORTAL_FIXTURE, 'utf-8');
      document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/i, '').replace(/<\/html>\s*$/i, '');
      const conteudo = document.getElementById('conteudo') ?? document.body;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = REAL_PAINEL_ERROR;
      conteudo.prepend(wrapper.firstElementChild!);

      mountModernExperience(document, { uiEnabled: true, theme: 'dark' });

      const rootHost = document.getElementById('sigaa-modern-root')!;
      const shadow = rootHost.shadowRoot!;
      const slot = shadow.getElementById('sigaa-feedback-banner-slot')!;
      expect(slot.hidden).toBe(false);

      // Posicionado imediatamente após .topbar-wrap
      expect(shadow.querySelector('.topbar-wrap')?.nextElementSibling?.id).toBe(
        'sigaa-feedback-banner-slot',
      );

      // Exibe erro, aviso e info sem "(x) fechar mensagens" e com XSS escapado
      expect(slot.querySelectorAll('.sg-feedback-banner')).toHaveLength(3);
      expect(slot.textContent).toContain('Não existe resultado vinculado.');
      expect(slot.textContent).toContain('Você não possui e-mail institucional a ser recadastrado.');
      expect(slot.textContent).not.toContain('fechar mensagens');

      // Dispensar o banner de erro mantém apenas warning + info; persiste ao alternar tema
      slot.querySelector<HTMLButtonElement>('.sg-feedback-banner.is-error .sg-feedback-close')!.click();
      expect(slot.querySelector('.sg-feedback-banner.is-error')).toBeNull();
      expect(slot.querySelectorAll('.sg-feedback-banner')).toHaveLength(2);

      shadow.getElementById('btn-theme')!.click();
      const slotAfterTheme = shadow.getElementById('sigaa-feedback-banner-slot')!;
      expect(slotAfterTheme.querySelector('.sg-feedback-banner.is-error')).toBeNull();
      expect(slotAfterTheme.querySelectorAll('.sg-feedback-banner')).toHaveLength(2);

      // Nova mensagem AJAX com texto inédito volta a aparecer automaticamente
      const ajaxErr = document.createElement('ul');
      ajaxErr.className = 'erros';
      ajaxErr.innerHTML = '<li>Falha dinâmica em tempo real.</li>';
      document.getElementById('painel-erros')!.appendChild(ajaxErr);

      await vi.waitFor(() => {
        expect(shadow.getElementById('sigaa-feedback-banner-slot')!.textContent).toContain(
          'Falha dinâmica em tempo real.',
        );
      });
    },
  );
});
