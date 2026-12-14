import { describe, expect, it } from 'vitest';
import {
  CAMPUS_PICI_PLACES,
  buildGoogleMapsUrl,
  parseLocationToCampusPin,
} from '../src/core/campus-map';
import type { TurmaItem } from '../src/screens/portal-discente/parser';
import {
  CAMPUS_MAP_MODAL_CSS,
  mountCampusMapModal,
  renderCampusMapModalHtml,
} from '../src/screens/portal-discente/ui/campus-map-modal';
import { SHADOW_BASE_CSS } from '../src/ui/design-tokens';

function makeTurma(overrides: Partial<TurmaItem> = {}): TurmaItem {
  return {
    idTurma: '1001',
    codigoDisciplina: 'CK0211',
    nomeDisciplina: 'ESTRUTURAS DE DADOS',
    codigoTurma: '01',
    local: 'Bloco 910 - Sala 01',
    horarioRaw: 'SEG 08:00 - 10:00',
    slots: [{ dia: 'SEG', inicio: '08:00', fim: '10:00' }],
    triggerEl: null,
    calendarioEl: null,
    ...overrides,
  };
}

function mountTestShadow(turmas: TurmaItem[], preRender = false, fallbackDept?: string) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  if (preRender) {
    shadow.innerHTML = `<style>${SHADOW_BASE_CSS}${CAMPUS_MAP_MODAL_CSS}</style>${renderCampusMapModalHtml()}`;
  }
  const api = mountCampusMapModal(shadow, turmas, fallbackDept);
  return { host, shadow, api };
}

describe('Campus Map — Catálogo Pici, parser de locais e modal interativo', () => {
  it('contém os blocos e serviços essenciais do Campus do Pici (CT, CC e Serviços)', () => {
    const codes = new Set(CAMPUS_PICI_PLACES.map((p) => p.code));
    for (const expected of [
      '701', '702', '705', '707', '708', '710', '712', '714', '715', '723', '725',
      '902', '910', '914', '922', '927', '928', '935', '940',
      'RU I', 'RU II', 'BCCP', 'BCT', 'Parada', 'Conv.',
    ]) {
      expect(codes.has(expected)).toBe(true);
    }

    for (const place of CAMPUS_PICI_PLACES) {
      expect(place.x).toBeGreaterThanOrEqual(0);
      expect(place.x).toBeLessThanOrEqual(1000);
      expect(place.y).toBeGreaterThanOrEqual(0);
      expect(place.y).toBeLessThanOrEqual(620);
      expect(place.hint.length).toBeGreaterThan(5);
    }
  });

  it('resolve strings reais de localização do SIGAA para blocos e salas', () => {
    const ct707 = parseLocationToCampusPin('Bloco 707 - Sala 24');
    expect(ct707.place?.id).toBe('bloco-707');
    expect(ct707.place?.sector).toBe('CT');
    expect(ct707.blockLabel).toBe('Bloco 707');
    expect(ct707.roomLabel).toBe('Sala 24');

    const labFisica = parseLocationToCampusPin('Lab. de Física para Engenharia - Bloco 927');
    expect(labFisica.place?.id).toBe('bloco-927');
    expect(labFisica.place?.sector).toBe('CC');
    expect(labFisica.blockLabel).toBe('Bloco 927');
    expect(labFisica.roomLabel).toBe('Lab. de Física para Engenharia');

    const multiSala = parseLocationToCampusPin('Bloco 707 - SEG: Sala 15/QUA: Sala 44');
    expect(multiSala.place?.id).toBe('bloco-707');
    expect(multiSala.blockLabel).toBe('Bloco 707');
    expect(multiSala.roomLabel).toBe('SEG: Sala 15/QUA: Sala 44');

    const abbrev = parseLocationToCampusPin('Bl. 910 - Sala 2');
    expect(abbrev.place?.id).toBe('bloco-910');
    expect(abbrev.blockLabel).toBe('Bloco 910');
    expect(abbrev.roomLabel).toBe('Sala 2');

    const byKeyword = parseLocationToCampusPin('Auditório do DC / Computação');
    expect(byKeyword.place?.id).toBe('bloco-910');
  });

  it('trata fallback de local desconhecido e fallback opcional de departamento', () => {
    const unknown = parseLocationToCampusPin('Anexo Externo - Sala 99');
    expect(unknown.place).toBeNull();
    expect(unknown.blockLabel).toBe('');
    expect(unknown.roomLabel).toBe('Anexo Externo - Sala 99');
    expect(unknown.rawLocation).toBe('Anexo Externo - Sala 99');

    const withDept = parseLocationToCampusPin('Sala 12', 'DMAT');
    expect(withDept.place?.id).toBe('bloco-914');
    expect(withDept.roomLabel).toBe('Sala 12');

    const externalOverridesDept = parseLocationToCampusPin('Campus do Benfica - Sala 03', 'DC');
    expect(externalOverridesDept.place).toBeNull();
  });

  it('gera URLs do Google Maps com lat/lng ou busca textual de fallback', () => {
    const bloco707 = CAMPUS_PICI_PLACES.find((p) => p.id === 'bloco-707')!;
    const exactUrl = buildGoogleMapsUrl(bloco707);
    expect(exactUrl).toContain(`${bloco707.lat},${bloco707.lng}`);

    const fallbackUrl = buildGoogleMapsUrl(null, 'Anexo Externo');
    expect(fallbackUrl).toContain('google.com/maps');
    expect(decodeURIComponent(fallbackUrl)).toContain('UFC Anexo Externo Fortaleza');

    const emptyFallbackUrl = buildGoogleMapsUrl(null);
    expect(decodeURIComponent(emptyFallbackUrl)).toContain('UFC Campus do Pici Fortaleza');
  });

  it('monta no Shadow DOM, abre para uma sala específica, filtra na busca e alterna nós SVG', () => {
    const turmas: TurmaItem[] = [
      makeTurma({
        idTurma: '101',
        codigoDisciplina: 'CD0382',
        nomeDisciplina: 'FÍSICA FUNDAMENTAL I',
        local: 'Lab. de Física para Engenharia - Bloco 927',
      }),
      makeTurma({
        idTurma: '102',
        codigoDisciplina: 'CB0706',
        nomeDisciplina: 'ÁLGEBRA LINEAR',
        local: 'Bloco 707 - Sala 44',
      }),
    ];

    const { host, shadow, api } = mountTestShadow(turmas, true);
    const modal = shadow.getElementById('campus-map-modal')!;
    expect(modal.hidden).toBe(true);

    // 1. Abrir destacando "Bloco 707 - Sala 44"
    api.open('Bloco 707 - Sala 44');
    expect(modal.hidden).toBe(false);

    const node707 = shadow.querySelector<HTMLElement>('[data-map-place="bloco-707"]')!;
    expect(node707.classList.contains('is-active')).toBe(true);

    const detail = shadow.getElementById('campus-map-detail')!;
    expect(detail.textContent).toContain('Bloco 707');
    expect(detail.textContent).toContain('Sala 44');
    const mapsLink = detail.querySelector<HTMLAnchorElement>('a[target="_blank"]')!;
    expect(mapsLink.textContent).toContain('Abrir no Google Maps');
    expect(mapsLink.getAttribute('href')).toContain('-3.74535,-38.57415');

    // 2. Filtrar via #campus-map-search
    const search = shadow.getElementById('campus-map-search') as HTMLInputElement;
    search.value = '910';
    search.dispatchEvent(new Event('input', { bubbles: true }));

    const list = shadow.getElementById('campus-map-list')!;
    expect(list.textContent).toContain('Bloco 910');
    expect(list.textContent).not.toContain('Bloco 707 — Salas de Aula do CT');

    // 3. Clicar diretamente em um nó SVG
    const node927 = shadow.querySelector<HTMLElement>('[data-map-place="bloco-927"]')!;
    node927.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(node927.classList.contains('is-active')).toBe(true);
    expect(node707.classList.contains('is-active')).toBe(false);
    expect(detail.textContent).toContain('Bloco 927');
    expect(detail.textContent).toContain('Lab. de Física para Engenharia');

    // 4. Fechar com Escape
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(modal.hidden).toBe(true);

    // 5. Reabrir com local desconhecido e fechar pelo backdrop
    api.open('Prédio Desconhecido - Sala 99');
    expect(modal.hidden).toBe(false);
    expect(detail.textContent).toContain('Prédio Desconhecido - Sala 99');
    expect(detail.querySelector('a')?.getAttribute('href')).toContain('Fortaleza');

    modal.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(modal.hidden).toBe(true);

    host.remove();
  });

  it('escapa HTML malicioso vindo do SIGAA e permite fechar pelo botão Fechar', () => {
    const malicious = makeTurma({
      idTurma: '999',
      nomeDisciplina: 'DISCIPLINA <img src=x onerror=alert(1)>',
      local: 'Bloco 707 - <script>alert(1)</script>',
    });

    const { host, shadow, api } = mountTestShadow([malicious], false);
    api.open(malicious.local);

    expect(shadow.querySelector('script')).toBeNull();
    expect(shadow.querySelector('img')).toBeNull();
    expect(shadow.getElementById('campus-map-detail')?.textContent).toContain('<script>alert(1)</script>');

    shadow.getElementById('campus-map-close')?.click();
    expect(shadow.getElementById('campus-map-modal')?.hidden).toBe(true);

    host.remove();
  });
});
