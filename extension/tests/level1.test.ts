import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/src/recon/settings', () => ({
  saveSettings: vi.fn().mockResolvedValue(undefined),
}));

import { detectScreen } from '../src/core/detector';
import { resetBridgeState } from '../src/core/jsf-bridge';
import { SHADOW_BASE_CSS, THEME_TOKENS } from '../src/ui/design-tokens';
import { GLOBAL_CSS } from '../src/ui/global-theme';
import { LEVEL1_CSS, LEVEL1_SCREEN_SECTIONS } from '../src/ui/level1';
import { mountModernExperience } from '../src/ui/orchestrator';

const HAS_CAPTURES = existsSync(
  resolve(__dirname, '../../captures/screens/editar-perfil/2026-11-09T14-03-02_lqc2.html'),
);

function loadCapture(relPath: string): Document {
  const full = resolve(__dirname, '../../captures/screens', relPath);
  const html = readFileSync(full, 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

function relativeLuminance(hex: string): number {
  const clean = hex.trim().replace(/^#/, '');
  expect(clean).toMatch(/^[0-9a-fA-F]{6}$/);
  const n = parseInt(clean, 16);
  const [r = 0, g = 0, b = 0] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tok(tokens: Record<string, string>, key: string): string {
  const value = tokens[key];
  expect(value, `Token ausente: ${key}`).toBeDefined();
  return value!;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('Camada Universal Nível 1 — Primitivos, Tokens e Segurança JSF', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-sigaa-theme');
    localStorage.clear();
    resetBridgeState();
    vi.restoreAllMocks();
  });

  it('cobre todos os seletores de primitivos recorrentes do SIGAA', () => {
    const requiredSelectors = [
      '#cabecalho',
      '#painel-usuario',
      '#menu-usuario',
      '#rodape',
      '.ThemeOfficeMenu',
      '.ThemeOfficeSubMenu',
      '.ytab-strip',
      '.rich-tab-header',
      '.rich-datascr',
      'table.formulario',
      'fieldset',
      '.subFormulario',
      'table.listagem',
      '.listing',
      '.visualizacao',
      '.infoAltRem',
      '#painel-erros',
      'ul.erros',
      'ul.warning',
      '.rich-mpnl-body',
      '.ydlg-hd',
      '#relatorio-cabecalho',
      '#relatorio-rodape',
      '.tabelaRelatorio th',
      '.botoes',
      '.botoes-show',
      'div.operacoes',
      'ul.acoes',
      'td.acoes',
      '.menu-botoes',
      'tfoot',
      'tfoot tr',
      'tfoot td',
      '#corpo',
      '#conteudo-principal',
      'body > form',
      'body > table:not(.rich-mp-content-table)',
      '.sg-sched-code',
      '.rich-menu-item',
      '.rich-ddmenu-label',
      '.rich-tree-node',
      '.rich-tool-bar',
      '.abas',
      '.aba',
      '.caixa-ajuda',
      '.observacao',
      '.aviso',
      'div.info',
      'div.sucesso',
      'div.erro',
      'input[type="image"]',
    ];
    for (const sel of requiredSelectors) {
      expect(GLOBAL_CSS).toContain(sel);
    }
    expect(GLOBAL_CSS).toContain('padding-bottom: 64px');
  });

  it('preserva ícones de status da Biblioteca, remove small-caps em .infoAltRem e garante contraste em #menu-usuario', () => {
    expect(GLOBAL_CSS).toContain('.title_regular');
    expect(GLOBAL_CSS).toContain('.title_irregular');
    expect(GLOBAL_CSS).toContain('.title_pendente');
    expect(GLOBAL_CSS).toContain('padding-right: 28px');
    expect(GLOBAL_CSS).toContain('.infoAltRem, .infoAltRem *');
    expect(GLOBAL_CSS).toContain('font-variant-caps: normal !important');
    expect(GLOBAL_CSS).toContain('#menu-dropdown');
    expect(GLOBAL_CSS).toContain('margin-bottom: var(--sg-s-4)');
    expect(GLOBAL_CSS).not.toContain('opacity: 0.7 !important');
  });

  it('garante contenção de cabeçalho de relatório, fluidez móvel e botões monocromáticos', () => {
    // Contenção do logo e cabeçalhos de tabela de relatório
    expect(GLOBAL_CSS).toContain('#relatorio-cabecalho img');
    expect(GLOBAL_CSS).toMatch(/#relatorio-cabecalho img[\s\S]*?max-width:\s*100%\s*!important/);
    expect(GLOBAL_CSS).toMatch(/#relatorio-cabecalho img[\s\S]*?height:\s*auto\s*!important/);
    expect(GLOBAL_CSS).toMatch(/#relatorio-cabecalho img[\s\S]*?box-sizing:\s*border-box\s*!important/);
    expect(GLOBAL_CSS).toContain('#relatorio-container thead th');
    expect(GLOBAL_CSS).toMatch(/table\.tabelaRelatorio th[\s\S]*?background-color:\s*var\(--sg-bg-surface-low\)\s*!important/);
    expect(GLOBAL_CSS).toMatch(/table\.tabelaRelatorio th[\s\S]*?color:\s*var\(--sg-text-primary\)\s*!important/);

    // Fluidez em viewports estreitos (390px) e alinhamento de breadcrumb
    expect(GLOBAL_CSS).toContain('padding: 0 clamp(12px, 3vw, 24px) 64px !important');
    expect(GLOBAL_CSS).toContain('max-width: min(1240px, 100%) !important');
    expect(GLOBAL_CSS).toMatch(/#conteudo[\s\S]*?overflow-x:\s*auto\s*!important/);
    expect(GLOBAL_CSS).toContain('padding: clamp(14px, 3vw, 24px) !important');
    expect(GLOBAL_CSS).toMatch(/:is\(input, select, textarea\)\s*\{[^}]*max-width:\s*100%\s*!important/);
    expect(GLOBAL_CSS).toMatch(/#menu-dropdown\s*\{[^}]*flex-wrap:\s*wrap\s*!important/);
    expect(GLOBAL_CSS).toContain('#conteudo > .breadcrumb');
    expect(GLOBAL_CSS).toContain('#conteudo > div.breadcrumb');
    expect(GLOBAL_CSS).toContain('#conteudo > span.breadcrumb');
    expect(GLOBAL_CSS).toContain('#conteudo > :first-child');

    // Estilização monocromática de botões primários e secundários via tokens --sg-*
    expect(GLOBAL_CSS).toMatch(/background-color:\s*var\(--sg-bg-elevated\)\s*!important[\s\S]*?border:\s*1px solid var\(--sg-border-field\)\s*!important/);
    expect(GLOBAL_CSS).toMatch(/background-color:\s*var\(--sg-accent\)\s*!important;\s*color:\s*var\(--sg-on-accent\)\s*!important/);

    // Modais ExtJS (Enviar Mensagem e Status da Mensagem) + tokens --sg-* no Nível 3
    expect(GLOBAL_CSS).toContain('html.sigaa-level1-active,\n  html.sigaa-level3-active');
    for (const sel of [
      '.ext-el-mask',
      '.x-window',
      '#mensagem.x-window',
      'table.enviaMsg',
      '#destinatarios',
      '#assunto-facade',
      '#corpo-facade',
      '#statusEnvio',
      '.x-window.x-window-dlg',
      '.ext-mb-text',
    ]) {
      expect(GLOBAL_CSS).toContain(sel);
    }
  });

  it('não contém cores hex/rgb literais nem padrões decorativos banidos em LEVEL1_SCREEN_SECTIONS', () => {
    const bannedPattern = /linear-gradient|radial-gradient|backdrop-filter|background-clip:\s*text/i;
    const literalColorInDecl = /(^|[;\s:])[^;{}]*(#[0-9a-fA-F]{3,8}\b|rgba?\s*\()/i;

    for (const section of LEVEL1_SCREEN_SECTIONS) {
      expect(section).not.toMatch(bannedPattern);
      const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
      let match: RegExpExecArray | null;
      while ((match = blockRegex.exec(section)) !== null) {
        const selector = (match[1] ?? '').trim();
        const body = match[2] ?? '';
        expect(body, `Cor literal em declaração para "${selector}"`).not.toMatch(literalColorInDecl);
      }
    }
  });

  it('isola regras visuais de tela em @media screen e preserva impressão original', () => {
    const screenIdx = LEVEL1_CSS.indexOf('@media screen {');
    const printIdx = LEVEL1_CSS.indexOf('@media print {');
    expect(screenIdx).toBeGreaterThan(-1);
    expect(printIdx).toBeGreaterThan(screenIdx);

    for (const section of LEVEL1_SCREEN_SECTIONS) {
      expect(section).not.toContain('@media');
      const sectionIdx = LEVEL1_CSS.indexOf(section);
      expect(sectionIdx).toBeGreaterThan(screenIdx);
      expect(sectionIdx).toBeLessThan(printIdx);
    }

    expect(LEVEL1_CSS.slice(printIdx)).toContain('#sigaa-control-pill');
  });

  it('não aplica propriedades de visibilidade/posicionamento em modais, menus ou máscaras JSF', () => {
    const dynamicSelectorPattern =
      /rich-mpnl|rich-modalpanel|ThemeOfficeSubMenu|ydlg|panel-container|\.mask|cbox|colorbox|#dialog|#mascara|cepIndicator|#painel-erros|stglpanel|panelbar|rich-calendar/;
    const forbiddenDeclPattern = /(^|[;\s])(display|visibility|position|z-index|top|left)\s*:/i;

    for (const section of LEVEL1_SCREEN_SECTIONS) {
      expect(section).not.toContain('rich-mpnl-mask-div');
      expect(section).not.toContain('#cboxOverlay');
      expect(section).not.toContain('rich-mpnl-shadow');

      const blockRegex = /([^{}]+)\{([^{}]*)\}/g;
      let match: RegExpExecArray | null;
      while ((match = blockRegex.exec(section)) !== null) {
        const selector = (match[1] ?? '').trim();
        const body = match[2] ?? '';
        if (dynamicSelectorPattern.test(selector)) {
          expect(body, `Bloco inseguro para JSF em "${selector}"`).not.toMatch(forbiddenDeclPattern);
        }
      }
    }
  });

  it('mantém paridade integral de THEME_TOKENS entre Nível 3 (--) e Nível 1 (--sg-)', () => {
    const darkKeys = Object.keys(THEME_TOKENS.dark).sort();
    const lightKeys = Object.keys(THEME_TOKENS.light).sort();
    expect(darkKeys).toEqual(lightKeys);

    for (const [key, val] of Object.entries(THEME_TOKENS.dark)) {
      expect(SHADOW_BASE_CSS).toContain(`--${key}: ${val};`);
      expect(GLOBAL_CSS).toContain(`--sg-${key}: ${val};`);
    }

    for (const [key, val] of Object.entries(THEME_TOKENS.light)) {
      expect(SHADOW_BASE_CSS).toContain(`--${key}: ${val};`);
      expect(GLOBAL_CSS).toContain(`--sg-${key}: ${val};`);
    }
  });

  it('cumpre contraste WCAG AA em ambos os temas (dark e light)', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const t = THEME_TOKENS[themeName];
      const surfaces = ['bg-app', 'bg-surface', 'bg-surface-low', 'bg-elevated', 'bg-hover'] as const;
      const textRoles = ['text-primary', 'text-secondary', 'text-muted'] as const;

      for (const fg of textRoles) {
        for (const bg of surfaces) {
          expect(
            contrastRatio(tok(t, fg), tok(t, bg)),
            `${themeName}: ${fg} (${t[fg]}) sobre ${bg} (${t[bg]})`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }

      for (const bg of ['bg-surface', 'bg-app'] as const) {
        expect(contrastRatio(tok(t, 'link'), tok(t, bg)), `${themeName}: link sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(tok(t, 'danger'), tok(t, bg)), `${themeName}: danger sobre ${bg}`).toBeGreaterThanOrEqual(
          4.5,
        );
      }

      expect(
        contrastRatio(tok(t, 'accent'), tok(t, 'bg-surface')),
        `${themeName}: accent sobre bg-surface`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tok(t, 'on-accent'), tok(t, 'accent')),
        `${themeName}: on-accent sobre accent`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tok(t, 'border-field'), tok(t, 'bg-field')),
        `${themeName}: border-field sobre bg-field`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(tok(t, 'border-field'), tok(t, 'bg-surface')),
        `${themeName}: border-field sobre bg-surface`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(tok(t, 'focus-ring'), tok(t, 'bg-surface')),
        `${themeName}: focus-ring sobre bg-surface`,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it.runIf(HAS_CAPTURES)('detecta capturas reais em Nível 1 e preserva formulários e ViewState ao montar', () => {
    const lqc2 = loadCapture('editar-perfil/2026-11-09T14-03-02_lqc2.html');
    const ydfd = loadCapture('portal-do-discente--atualizar-dados-pessoais-de-discente/2026-11-09T14-03-08_ydfd.html');
    const t03x = loadCapture('portal-da-avaliacao-insti--todas-as-turmas/2026-11-09T14-02-38_t03x.html');

    expect(detectScreen(lqc2).level).toBe(1);
    expect(detectScreen(ydfd).level).toBe(1);
    expect(detectScreen(t03x).level).toBe(1);

    document.body.innerHTML = ydfd.body.innerHTML;
    const formsBefore = document.querySelectorAll('form').length;
    const viewStatesBefore = document.querySelectorAll('input[name="javax.faces.ViewState"]').length;
    expect(formsBefore).toBeGreaterThan(0);
    expect(viewStatesBefore).toBeGreaterThan(0);

    // Evita tentativa de download externo de Google Fonts no Happy-DOM durante os testes.
    const fontPlaceholder = document.createElement('meta');
    fontPlaceholder.id = 'sigaa-nocturne-fonts';
    document.head.appendChild(fontPlaceholder);

    mountModernExperience(document, { uiEnabled: true, theme: 'dark' });

    expect(document.documentElement.classList.contains('sigaa-level1-active')).toBe(true);
    expect(document.documentElement.classList.contains('sigaa-l1-report')).toBe(false);
    expect(document.getElementById('sigaa-modern-global-style')).toBeTruthy();
    expect(document.querySelectorAll('form').length).toBe(formsBefore);
    expect(document.querySelectorAll('input[name="javax.faces.ViewState"]').length).toBe(viewStatesBefore);
    expect(document.getElementById('sigaa-control-pill')?.getAttribute('data-theme')).toBe('dark');
  });

  it('aplica sigaa-l1-report e tema claro em telas de relatório', () => {
    const fontPlaceholder = document.createElement('meta');
    fontPlaceholder.id = 'sigaa-nocturne-fonts';
    document.head.appendChild(fontPlaceholder);

    document.body.innerHTML = '<div id="relatorio-container"><div id="relatorio"><h3>Atestado</h3></div></div>';
    mountModernExperience(document, { uiEnabled: true, theme: 'light' });

    expect(document.documentElement.classList.contains('sigaa-level1-active')).toBe(true);
    expect(document.documentElement.classList.contains('sigaa-l1-report')).toBe(true);
    expect(document.documentElement.getAttribute('data-sigaa-theme')).toBe('light');
    expect(document.getElementById('sigaa-control-pill')?.getAttribute('data-theme')).toBe('light');
  });

  it('monta páginas JSP legadas sem #conteudo (#corpo e body > form) preservando ViewState', () => {
    const fontPlaceholder = document.createElement('meta');
    fontPlaceholder.id = 'sigaa-nocturne-fonts';
    document.head.appendChild(fontPlaceholder);

    document.body.innerHTML = `
      <form id="legacyForm">
        <input type="hidden" name="javax.faces.ViewState" value="vs-legacy">
        <div id="corpo">
          <div class="caixa-ajuda">Ajuda de preenchimento</div>
          <table class="listagem">
            <thead><tr><td>Código</td><td>Horário</td></tr></thead>
            <tbody>
              <tr class="linhaPar">
                <td>CK0211</td>
                <td><span class="sg-sched-code" title="Seg e Qua 08:00-10:00">24M12</span></td>
              </tr>
            </tbody>
            <tfoot><tr><td colspan="2"><input type="submit" value="Buscar"></td></tr></tfoot>
          </table>
        </div>
      </form>
    `;

    mountModernExperience(document, { uiEnabled: true, theme: 'dark' });

    expect(document.documentElement.classList.contains('sigaa-level1-active')).toBe(true);
    expect(document.documentElement.classList.contains('sigaa-l1-report')).toBe(false);
    expect(document.querySelectorAll('input[name="javax.faces.ViewState"]').length).toBe(1);
    expect(document.querySelector('.sg-sched-code')?.textContent).toBe('24M12');
  });
});
