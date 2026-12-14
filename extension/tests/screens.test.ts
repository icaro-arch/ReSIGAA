import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  adjustCourseAttendance,
  getCourseAttendance,
  getCourseGradeCalc,
  inferCourseMeta,
} from '../src/core/course-meta';
import { resetBridgeState } from '../src/core/jsf-bridge';
import { getDefaultRuMeal, parseRuCardapioHtml } from '../src/core/ru-cardapio';
import { detectScreen } from '../src/core/detector';
import { parseAva } from '../src/screens/ava/parser';
import { mountAvaUI } from '../src/screens/ava/ui';
import { mountAvisoLogonUI } from '../src/screens/aviso-logon/ui';
import { mountLoginUI } from '../src/screens/login/ui';
import { mountMenuPrincipalUI } from '../src/screens/menu-principal/ui';
import { parsePortalDiscente } from '../src/screens/portal-discente/parser';
import { mountPortalDiscenteUI } from '../src/screens/portal-discente/ui';
import { renderDailyTimeline } from '../src/screens/portal-discente/ui/timeline';
import { COURSE_PALETTE, escHtml, SHADOW_BASE_CSS } from '../src/ui/design-tokens';
import { GLOBAL_CSS } from '../src/ui/global-theme';

const HAS_CAPTURES = existsSync(
  resolve(__dirname, '../../captures/screens/menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html'),
);

function loadCapture(relPath: string): Document {
  const full = resolve(__dirname, '../../captures/screens', relPath);
  const html = readFileSync(full, 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Real UFC Captures — Screen Detector & Parsers', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html><body>Sem cardápio</body></html>', { status: 200 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.runIf(HAS_CAPTURES)('detecta e faz parse completo do Portal do Discente real', () => {
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const detected = detectScreen(doc);
    expect(detected.id).toBe('portal-discente');
    expect(detected.level).toBe(3);

    const model = parsePortalDiscente(doc);
    expect(model.student.matricula).toMatch(/^\d{5,9}$/);
    expect(model.student.curso).toBe('ENGENHARIA DE COMPUTAÇÃO - MTN');
    expect(model.student.semestreAtual).toBe('2026.2');
    expect(model.student.chExigida).toBe('3600');

    expect(model.turmas).toHaveLength(6);
    expect(model.turmas[0]?.codigoDisciplina).toBe('CB0706');
    expect(model.turmas[0]?.nomeDisciplina).toBe('ÁLGEBRA LINEAR');
    expect(model.turmas[0]?.idTurma).toBe('532424');
    expect(model.turmas[0]?.slots).toEqual([
      { dia: 'SEG', inicio: '10:00', fim: '12:00' },
      { dia: 'SEX', inicio: '10:00', fim: '12:00' },
    ]);

    expect(model.menuCategories.length).toBeGreaterThanOrEqual(5);
    expect(model.allMenuItems.length).toBeGreaterThan(35);
    expect(model.allMenuItems.some((i) => i.label === 'Histórico Escolar')).toBe(true);
    expect(model.allMenuItems.some((i) => i.label === 'Atestado de Matrícula')).toBe(true);
  });

  it.runIf(HAS_CAPTURES)('monta a UI do Portal do Discente em Shadow DOM e aciona a JSF Bridge ao clicar numa turma', () => {
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    // Verifica se os 6 cards de turmas foram renderizados no Shadow DOM
    const turmaCards = shadow.querySelectorAll('.turma-card');
    expect(turmaCards).toHaveLength(6);

    // Verifica se clicar no botão da turma dispara o clique no link JSF original
    const origLink = doc.querySelector<HTMLElement>('#form_acessarTurmaVirtual a')!;
    const clickSpy = vi.spyOn(origLink, 'click').mockImplementation(() => {});
    const btn = shadow.querySelector<HTMLElement>('[data-open-turma="532424"]')!;
    btn.click();
    expect(clickSpy).toHaveBeenCalledOnce();
  });

  it.runIf(HAS_CAPTURES)('detecta e faz parse completo da Turma Virtual (AVA Home) real', () => {
    const doc = loadCapture(
      'sistemas-lineares-matrizes-e-determinantes-10-08-2026-21-09/2026-11-09T14-00-18_800o.html',
    );
    const detected = detectScreen(doc);
    expect(detected.id).toBe('ava-home');
    expect(detected.level).toBe(3);

    const model = parseAva(doc);
    expect(model.codigoDisciplina).toBe('CB0706');
    expect(model.nomeDisciplina).toBe('ÁLGEBRA LINEAR');
    expect(model.turmasDisponiveis).toHaveLength(6);
    expect(model.menuGroups.map((g) => g.title)).toEqual(['Turma', 'Alunos', 'Materiais', 'Atividades', 'Ajuda']);
    expect(model.topicos).toHaveLength(2);
    expect(model.topicos[0]?.materiais[0]?.label).toContain('Lista 1');
    expect(model.noticias).toHaveLength(5);
    expect(model.atividadesRecentes).toHaveLength(5);

    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountAvaUI(
      doc,
      shadow,
      'dark',
      () => {},
      () => {},
    );
    expect(shadow.querySelectorAll('.topico-card')).toHaveLength(2);

    // Recolhe tudo e abre apenas o primeiro tópico clicando nele
    const btnCollapse = shadow.getElementById('btn-collapse-all')!;
    btnCollapse.click();
    const cards = Array.from(shadow.querySelectorAll<HTMLElement>('[data-topico-card]'));
    expect(cards[0]?.querySelector<HTMLElement>('.topico-body')?.hidden).toBe(true);
    expect(cards[1]?.querySelector<HTMLElement>('.topico-body')?.hidden).toBe(true);
    expect(cards[0]?.classList.contains('is-collapsed')).toBe(true);

    cards[0]?.querySelector<HTMLElement>('.topico-title')?.click();
    expect(cards[0]?.querySelector<HTMLElement>('.topico-body')?.hidden).toBe(false);
    expect(cards[0]?.classList.contains('is-collapsed')).toBe(false);
    expect(cards[1]?.querySelector<HTMLElement>('.topico-body')?.hidden).toBe(true);

    // Reordena tópicos (Último → 1º e volta para 1º → Último)
    const btnSort = shadow.getElementById('btn-sort-topicos')!;
    btnSort.click();
    const orderDesc = Array.from(shadow.querySelectorAll<HTMLElement>('[data-topico-card]')).map((el) =>
      el.getAttribute('data-topico-order'),
    );
    expect(orderDesc).toEqual(['1', '0']);
    btnSort.click();
    const orderAsc = Array.from(shadow.querySelectorAll<HTMLElement>('[data-topico-card]')).map((el) =>
      el.getAttribute('data-topico-order'),
    );
    expect(orderAsc).toEqual(['0', '1']);
  });

  it.runIf(HAS_CAPTURES)('detecta e faz parse do Boletim de Notas do AVA real', () => {
    const doc = loadCapture('algebra-linear-turma-03-aberta/2026-11-09T14-00-47_n1jh.html');
    const detected = detectScreen(doc);
    expect(detected.id).toBe('ava-notas');

    const model = parseAva(doc);
    expect(model.boletim).toBeDefined();
    expect(model.boletim?.headers).toContain('Nota Final');
    expect(model.boletim?.rows[0]?.[0]).toMatch(/^\d{5,9}$/);
  });

  it.runIf(HAS_CAPTURES)('detecta Login, Menu Principal e Progresso reais como Nível 3 (Shadow DOM)', () => {
    const loginDoc = loadCapture('atalhos-de-acessibilidade/2026-11-09T13-58-57_3m3e.html');
    expect(detectScreen(loginDoc)).toEqual({ id: 'login', title: 'Entrar no SIGAA', level: 3 });

    const menuDoc = loadCapture('menu-principal/2026-11-09T13-59-44_t18n.html');
    expect(detectScreen(menuDoc)).toEqual({ id: 'menu-principal', title: 'Menu Principal', level: 3 });

    const menuHost = menuDoc.createElement('div');
    menuDoc.body.appendChild(menuHost);
    const menuShadow = menuHost.attachShadow({ mode: 'open' });
    mountMenuPrincipalUI(menuDoc, menuShadow, 'dark', () => {});
    const menuStyle = menuShadow.querySelector('style')?.textContent ?? '';
    expect(SHADOW_BASE_CSS).toContain('text-align: left;');
    expect(menuStyle).toContain('repeat(auto-fit, minmax(280px, 1fr))');

    const portalCards = Array.from(menuShadow.querySelectorAll('.portal-card'));
    expect(portalCards.length).toBeGreaterThan(0);
    expect(menuShadow.textContent).not.toMatch(/sigadmin/i);
    expect(portalCards.every((c) => !c.textContent?.includes('Entrar'))).toBe(true);
    expect(portalCards.every((c) => c.querySelector('.portal-arrow svg'))).toBe(true);
    expect(menuShadow.querySelector('details.restricted-panel .restricted-chevron svg')).toBeTruthy();
    expect(menuShadow.querySelectorAll('.inactive-item').length).toBeGreaterThan(0);

    resetBridgeState();
    const portalDiscenteLink = Array.from(menuDoc.querySelectorAll<HTMLElement>('#menu_principal li a')).find((a) =>
      /portal do discente/i.test(a.textContent ?? ''),
    )!;
    const clickSpy = vi.spyOn(portalDiscenteLink, 'click').mockImplementation(() => {});
    (portalCards[0] as HTMLElement).click();
    expect(clickSpy).toHaveBeenCalledOnce();
    resetBridgeState();

    const progDoc = loadCapture('por-favor-aguarde-enquanto-carregamos-as-suas-permissoes/2026-11-09T13-59-43_e3q8.html');
    expect(detectScreen(progDoc)).toEqual({ id: 'progresso', title: 'Carregando...', level: 3 });

    const avisoDoc = loadCapture('captures/screens/avaliacao-institucional-2026-2/2026-11-23T16-48-24_htdu.html');
    expect(detectScreen(avisoDoc)).toEqual({
      id: 'aviso-logon',
      title: 'Avaliação Institucional 2026.2',
      level: 3,
    });

    resetBridgeState();
    // Injeta src simulando ambiente vivo (fixture Recon remove src) para validar renderização do banner
    avisoDoc.querySelector('img')?.setAttribute('src', '/sigaa/img/banner-si3-avaliacao-institucional.png');
    const origSubmit = avisoDoc.querySelector<HTMLInputElement>('#conteudo form input[type="submit"]')!;
    const submitSpy = vi.spyOn(origSubmit, 'click').mockImplementation(() => {});

    const avisoHost = avisoDoc.createElement('div');
    avisoDoc.body.appendChild(avisoHost);
    const avisoShadow = avisoHost.attachShadow({ mode: 'open' });
    mountAvisoLogonUI(avisoDoc, avisoShadow, 'dark', () => {});

    expect(avisoShadow.textContent).toContain('Avaliação Institucional 2026.2');
    expect(avisoShadow.querySelector('.brand-sub')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(avisoShadow.textContent).not.toContain('Não Definido');
    expect(avisoShadow.querySelector<HTMLImageElement>('.notice-banner-img')?.getAttribute('src')).toBe(
      '/sigaa/img/banner-si3-avaliacao-institucional.png',
    );
    expect(avisoDoc.querySelector('input[name="javax.faces.ViewState"]')).toBeTruthy();

    avisoShadow.querySelector<HTMLElement>('[data-aviso-btn="0"]')!.click();
    expect(submitSpy).toHaveBeenCalledOnce();
    resetBridgeState();
  });

  it('corrige entidades numéricas duplicadas (Visa&#771;o), garante scroll no AVA e não vaza script/style quando não há tópicos', () => {
    expect(escHtml('Visa&#771;o Geral')).toBe('Visão Geral');
    expect(escHtml('Test &#60;script&#62;')).toBe('Test &amp;#60;script&amp;#62;');
    expect(GLOBAL_CSS).toContain('overflow-y: auto !important');

    const htmlNoTopics = `<!DOCTYPE html><html><body>
      <div id="nomeTurma"><a href="/sigaa/ava/index.jsf">CK0181 - FUNDAMENTOS MATEMÁTICOS DA COMPUTAÇÃO (2026.2 - T02)</a></div>
      <div id="conteudo">
        <form id="formAva" action="/sigaa/ava/index.jsf">
          <style>#solar { background: red; }</style>
          <script>var select = null; function configurarSlider() {}</script>
          <a href="https://solar.virtual.ufc.br/" target="_blank">Solar</a>
        </form>
      </div>
    </body></html>`;
    const doc = new DOMParser().parseFromString(htmlNoTopics, 'text/html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountAvaUI(doc, shadow, 'dark', () => {}, () => {});

    expect(shadow.innerHTML).not.toContain('configurarSlider');
    expect(shadow.innerHTML).not.toContain('background: red');
    expect(shadow.innerHTML).toContain('Nenhum tópico de aula cadastrado');
    expect(shadow.innerHTML).toContain('https://solar.virtual.ufc.br/');
  });

  it('SHADOW_BASE_CSS garante [hidden] com display: none !important', () => {
    expect(SHADOW_BASE_CSS).toMatch(/\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
  });

  it.runIf(HAS_CAPTURES)('Portal do Discente alterna drawer de categoria no segundo clique, suporta #btn-menu-dropdown e fecha com Escape', () => {
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    const menuDropdownBtn = shadow.getElementById('btn-menu-dropdown')!;
    const catBtn = shadow.querySelector<HTMLElement>('[data-cat-idx="0"]')!;
    const drawer = shadow.getElementById('cat-drawer')!;
    expect(drawer.hidden).toBe(true);

    menuDropdownBtn.click();
    expect(drawer.hidden).toBe(false);
    expect(menuDropdownBtn.getAttribute('aria-expanded')).toBe('true');
    menuDropdownBtn.click();
    expect(drawer.hidden).toBe(true);

    catBtn.click();
    expect(drawer.hidden).toBe(false);
    expect(catBtn.getAttribute('aria-expanded')).toBe('true');

    catBtn.click();
    expect(drawer.hidden).toBe(true);
    expect(catBtn.getAttribute('aria-expanded')).toBe('false');

    catBtn.click();
    expect(drawer.hidden).toBe(false);
    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(drawer.hidden).toBe(true);
    expect(catBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it.runIf(HAS_CAPTURES)('Portal do Discente omite botão inútil Módulos e suporta subgrupos colapsáveis no drawer', () => {
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    expect(shadow.getElementById('btn-modulos')).toBeNull();

    const catBtn = shadow.querySelector<HTMLElement>('[data-cat-idx="0"]')!;
    const drawer = shadow.getElementById('cat-drawer')!;
    catBtn.click();

    const groups = Array.from(drawer.querySelectorAll<HTMLDetailsElement>('details.subcat-group'));
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.every((g) => !g.open)).toBe(true);
    expect(drawer.querySelector('[data-toggle-all]')).toBeNull();

    drawer.querySelector<HTMLElement>('[data-close-drawer]')!.click();
    expect(drawer.hidden).toBe(true);
  });

  it.runIf(HAS_CAPTURES)('Portal do Discente abre Agenda Modal moderna em #btn-agenda e só aciona legado em #cal-open-legacy', () => {
    resetBridgeState();
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const preModel = parsePortalDiscente(doc);
    const legacyAgendaEl = preModel.actions.agendaTurmas;
    expect(legacyAgendaEl).toBeTruthy();
    const legacyClickSpy = vi.spyOn(legacyAgendaEl!, 'click').mockImplementation(() => {});

    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    const btnAgenda = shadow.getElementById('btn-agenda')!;
    const agendaModal = shadow.getElementById('agenda-modal')!;
    expect(agendaModal.hidden).toBe(true);

    btnAgenda.click();
    expect(agendaModal.hidden).toBe(false);
    expect(legacyClickSpy).not.toHaveBeenCalled();
    expect(agendaModal.querySelector('.cal-month-grid')).toBeTruthy();
    expect(agendaModal.querySelectorAll('.cal-chip').length).toBeGreaterThan(0);

    const btnWeek = shadow.getElementById('cal-view-week')!;
    btnWeek.click();
    expect(agendaModal.querySelector('.timetable')).toBeTruthy();

    shadow.getElementById('agenda-close')!.click();
    expect(agendaModal.hidden).toBe(true);

    btnAgenda.click();
    expect(agendaModal.hidden).toBe(false);
    shadow.getElementById('cal-open-legacy')!.click();
    expect(legacyClickSpy).toHaveBeenCalledTimes(1);
    resetBridgeState();
  });

  it.runIf(HAS_CAPTURES)('Portal do Discente abre #user-popover com passaporte sem IRA, omite filtros/badges de área e alterna dias/visão do Hub', () => {
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    const userBtn = shadow.getElementById('btn-user-menu')!;
    const userPopover = shadow.getElementById('user-popover')!;
    expect(userPopover.hidden).toBe(true);
    userBtn.click();
    expect(userPopover.hidden).toBe(false);

    const passport = shadow.querySelector('.passport-card')!;
    expect(passport.textContent).not.toContain('Índice de Rendimento');
    expect(passport.textContent).not.toContain('Integralização');
    expect(passport.textContent).toContain('Carga Semestre');

    expect(shadow.querySelector('.semester-pill')?.textContent).toContain('Semestre 2026.2');
    expect(shadow.querySelector('.brand-logo-full')?.getAttribute('aria-label')).toBe('UFC');
    expect(shadow.querySelector('.brand-logo-full svg.ufc-logo-full')).toBeTruthy();
    expect(shadow.querySelector('.ufc-wordmark-img')).toBeTruthy();
    expect(shadow.querySelector('.brand-ufc')).toBeNull();
    expect(shadow.querySelector('.filter-pills')).toBeNull();
    expect(shadow.innerHTML).toContain('Turma 01 · DC/UFC');
    expect(shadow.innerHTML).toContain('0/16</span>h');

    // Alternar dia no Schedule Hub e verificar normalização de localização por dia
    const segBtn = shadow.querySelector<HTMLElement>('[data-day-btn="SEG"]')!;
    segBtn.click();
    expect(segBtn.classList.contains('active')).toBe(true);
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Bloco 707 · Sala 15');
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Bloco 717 · LACT 1');

    const quaBtn = shadow.querySelector<HTMLElement>('[data-day-btn="QUA"]')!;
    quaBtn.click();
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Bloco 707 · Sala 44');
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Bloco 707 · Sala 32');

    // Alternar para Cardápio do RU e verificar preservação ao remontar (troca de tema)
    shadow.getElementById('hub-mode-ru')!.click();
    expect(shadow.getElementById('hub-mode-ru')!.classList.contains('is-active')).toBe(true);
    mountPortalDiscenteUI(doc, shadow, 'light', () => {});
    expect(shadow.getElementById('hub-mode-ru')!.classList.contains('is-active')).toBe(true);
    expect(shadow.querySelector<HTMLElement>('[data-day-btn="QUA"]')?.classList.contains('active')).toBe(true);

    // Alternar para Matriz Semanal dentro do Hub
    shadow.getElementById('hub-mode-week')!.click();
    expect(shadow.getElementById('hub-body')!.querySelector('.timetable')).toBeTruthy();

    // Modal do Mapa do Campus montado e acionável pelo botão da topbar
    const mapModal = shadow.getElementById('campus-map-modal')!;
    expect(mapModal.hidden).toBe(true);
    shadow.getElementById('btn-campus-map')!.click();
    expect(mapModal.hidden).toBe(false);
    shadow.getElementById('campus-map-close')!.click();
    expect(mapModal.hidden).toBe(true);
  });

  it.runIf(HAS_CAPTURES)('Cache progressivo do AVA sincroniza snapshot da turma com o Portal do Discente sem placeholder vazio', () => {
    localStorage.clear();
    const portalDoc1 = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host1 = portalDoc1.createElement('div');
    portalDoc1.body.appendChild(host1);
    const shadow1 = host1.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(portalDoc1, shadow1, 'dark', () => {});
    expect(shadow1.innerHTML).not.toContain('AVA ainda não sincronizado');
    expect(shadow1.querySelectorAll('.snapshot-box')).toHaveLength(0);

    const avaDoc = loadCapture(
      'sistemas-lineares-matrizes-e-determinantes-10-08-2026-21-09/2026-11-09T14-00-18_800o.html',
    );
    const avaHost = avaDoc.createElement('div');
    avaDoc.body.appendChild(avaHost);
    mountAvaUI(avaDoc, avaHost.attachShadow({ mode: 'open' }), 'dark', () => {}, () => {});

    const portalDoc2 = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host2 = portalDoc2.createElement('div');
    portalDoc2.body.appendChild(host2);
    const shadow2 = host2.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(portalDoc2, shadow2, 'dark', () => {});
    expect(shadow2.innerHTML).toContain('Último material:');
    expect(shadow2.innerHTML).toContain('Lista_2');
    expect(shadow2.querySelectorAll('.snapshot-pill')).toHaveLength(1);
    expect(shadow2.innerHTML).not.toContain('Vigência:');
    expect(shadow2.innerHTML).not.toContain('Nova notícia cadastrada');
    localStorage.clear();
  });

  it.runIf(HAS_CAPTURES)('Portal do Discente: navegação semanal, eventos customizados recorrentes e matriz full-width sem overflow', () => {
    localStorage.clear();
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    // 1) Setas avançam/recuam um dia por vez e mudam de semana apenas ao cruzar SAB/SEG
    shadow.querySelector<HTMLElement>('[data-day-btn="SEG"]')!.click();
    const sabBefore = shadow.querySelector<HTMLElement>('[data-day-btn="SAB"] .day-num')!.textContent;
    shadow.getElementById('day-next-week')!.click();
    expect(shadow.querySelector<HTMLElement>('[data-day-btn="TER"]')?.classList.contains('active')).toBe(true);
    expect(shadow.querySelector<HTMLElement>('[data-day-btn="SAB"] .day-num')!.textContent).toBe(sabBefore);

    shadow.querySelector<HTMLElement>('[data-day-btn="SAB"]')!.click();
    const titleSab = shadow.getElementById('hub-date-title')!.textContent;
    shadow.getElementById('day-next-week')!.click();
    const titleNextWeekSeg = shadow.getElementById('hub-date-title')!.textContent;
    const sabAfter = shadow.querySelector<HTMLElement>('[data-day-btn="SAB"] .day-num')!.textContent;
    expect(shadow.querySelector<HTMLElement>('[data-day-btn="SEG"]')?.classList.contains('active')).toBe(true);
    expect(titleNextWeekSeg).not.toBe(titleSab);
    expect(sabAfter).not.toBe(sabBefore);

    // 2) Seta ◀ volta de SEG da próxima semana para SAB da semana atual, depois seleciona TER
    shadow.getElementById('day-prev-week')!.click();
    expect(shadow.querySelector<HTMLElement>('[data-day-btn="SAB"]')?.classList.contains('active')).toBe(true);
    expect(shadow.getElementById('hub-date-title')!.textContent).toBe(titleSab);
    shadow.querySelector<HTMLElement>('[data-day-btn="TER"]')!.click();

    shadow.getElementById('btn-add-event')!.click();
    const form = shadow.getElementById('add-event-form')!;
    expect(form.hidden).toBe(false);

    (shadow.getElementById('ev-titulo') as HTMLInputElement).value = 'Monitoria de Física';
    (shadow.getElementById('ev-inicio') as HTMLInputElement).value = '14:00';
    (shadow.getElementById('ev-fim') as HTMLInputElement).value = '15:30';
    (shadow.getElementById('ev-turma') as HTMLInputElement).value = '06';
    (shadow.getElementById('ev-sala') as HTMLInputElement).value = 'Sala 12';
    (shadow.getElementById('ev-bloco') as HTMLInputElement).value = 'Bloco 707';
    (shadow.getElementById('ev-recorrente') as HTMLInputElement).checked = true;
    // Marca também QUI (TER já veio selecionado do selectedDay)
    const quiPill = shadow.querySelector<HTMLElement>('[data-ev-day="QUI"]')!;
    if (!quiPill.classList.contains('active')) quiPill.click();

    shadow.getElementById('btn-save-event')!.click();
    expect(form.hidden).toBe(true);

    // Aparece no roteiro de TER e no roteiro de QUI, e entra na Matriz Semanal do Hub (sem card inferior duplicado)
    expect(shadow.getElementById('bottom-timetable-wrap')).toBeNull();
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Monitoria de Física');
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Turma 06 · Sala 12 · Bloco 707');
    shadow.querySelector<HTMLElement>('[data-day-btn="QUI"]')!.click();
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Monitoria de Física');

    shadow.getElementById('hub-mode-week')!.click();
    expect(shadow.getElementById('hub-body')!.textContent).toContain('Monitoria de Física');
    shadow.getElementById('hub-mode-day')!.click();

    // Remover evento customizado limpa do roteiro e da Matriz Semanal
    shadow.querySelector<HTMLElement>('[data-del-event]')!.click();
    expect(shadow.getElementById('hub-body')!.textContent).not.toContain('Monitoria de Física');
    shadow.getElementById('hub-mode-week')!.click();
    expect(shadow.getElementById('hub-body')!.textContent).not.toContain('Monitoria de Física');

    // 3) Matriz Semanal de Horários ocupa largura total sem scrollbar horizontal (mural antigo de 2018 removido)
    expect(shadow.querySelector('.bottom-split')).toBeNull();
    expect(shadow.getElementById('btn-news-bell')).toBeTruthy();
    const cssText = Array.from(shadow.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    expect(cssText).toContain('overflow-x: hidden');
    expect(cssText).toContain('table-layout: fixed');

    // 4) Roteiro do Dia: caixas inteiras clicáveis sem botão "Abrir AVA" e pílula de local abre Mapa do Campus sem abrir AVA
    shadow.getElementById('hub-mode-day')!.click();
    shadow.querySelector<HTMLElement>('[data-day-btn="SEG"]')!.click();
    const timelineCards = Array.from(shadow.querySelectorAll<HTMLElement>('.timeline-slot[data-open-turma]'));
    expect(timelineCards.length).toBeGreaterThan(0);
    expect(
      timelineCards.every(
        (c) => !c.textContent?.includes('Abrir AVA') && c.querySelector('button:not(.loc-pill)') === null,
      ),
    ).toBe(true);
    const firstId = timelineCards[0]!.getAttribute('data-open-turma')!;
    const origLink = doc
      .querySelector<HTMLInputElement>(`#turmas-portal form input[name="idTurma"][value="${firstId}"]`)
      ?.closest('form')
      ?.querySelector<HTMLElement>('a')!;
    const openSpy = vi.spyOn(origLink, 'click').mockImplementation(() => {});
    const locPill = timelineCards[0]!.querySelector<HTMLElement>('.loc-pill[data-open-map-location]');
    if (locPill) {
      locPill.click();
      expect(openSpy).not.toHaveBeenCalled();
      expect(shadow.getElementById('campus-map-modal')?.hidden).toBe(false);
      shadow.getElementById('campus-map-close')?.click();
    }
    timelineCards[0]!.click();
    expect(openSpy).toHaveBeenCalledOnce();
    resetBridgeState();
    localStorage.clear();
  });

  it.runIf(HAS_CAPTURES)('Parser do RU UFC, seleção por horário e popup clean #ru-modal sincronizado com a data', async () => {
    expect(getDefaultRuMeal(new Date(2026, 10, 13, 6, 30))).toBe('desjejum');
    expect(getDefaultRuMeal(new Date(2026, 10, 13, 7, 0))).toBe('almoco');
    expect(getDefaultRuMeal(new Date(2026, 10, 13, 13, 59))).toBe('almoco');
    expect(getDefaultRuMeal(new Date(2026, 10, 13, 14, 0))).toBe('jantar');
    expect(getDefaultRuMeal(new Date(2026, 10, 13, 18, 0))).toBe('jantar');

    const sampleHtml = `
      <div class="c-cardapios">
        <table class="refeicao desjejum"><tbody class="listras">
          <tr class="item">
            <td class="bebidas">Bebidas</td>
            <td class="bebidas"><span class="desc">Café</span><br /><span class="desc">Leite Integral</span><span class="desc lactose"> (Contém Lactose)</span></td>
          </tr>
        </tbody></table>
        <table class="refeicao almoco"><tbody class="listras">
          <tr class="item">
            <td class="principal">Principal</td>
            <td class="principal"><span class="desc">Isca Carne ao M. Escuro</span><br /><span class="desc">Peixe ao m de peixada</span><span class="desc lactose"> (Contém Lactose)</span></td>
          </tr>
          <tr class="item">
            <td class="vegetariano">Vegetariano</td>
            <td class="vegetariano"><span class="desc">Soja Nordestina</span></td>
          </tr>
        </tbody></table>
        <table class="refeicao jantar"><tbody class="listras">
          <tr class="item">
            <td class="vegetariano">Vegetariano</td>
            <td class="vegetariano"><span class="desc">Bolinho de Grão de Bico</span><span class="desc gluten"> (Contém Glúten)</span></td>
          </tr>
        </tbody></table>
      </div>
    `;

    const parsed = parseRuCardapioHtml(sampleHtml, '2026-11-13');
    expect(parsed.empty).toBe(false);
    expect(parsed.meals.desjejum[0]).toEqual({
      categoria: 'Bebidas',
      itens: ['Café', 'Leite Integral (Contém Lactose)'],
    });
    expect(parsed.meals.almoco[0]?.itens).toContain('Peixe ao m de peixada (Contém Lactose)');
    expect(parsed.meals.jantar[0]?.itens).toContain('Bolinho de Grão de Bico (Contém Glúten)');

    const emptyParsed = parseRuCardapioHtml(
      '<div class="c-cardapios"><table><tbody><tr><td>Não há cardápio cadastrado para este dia.</td></tr></tbody></table></div>',
      '2026-11-14',
    );
    expect(emptyParsed.empty).toBe(true);

    localStorage.clear();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      return new Response(sampleHtml, { status: 200 });
    });

    try {
      const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
      const host = doc.createElement('div');
      doc.body.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

      const btnRu = shadow.getElementById('hub-mode-ru')!;
      const btnDay = shadow.getElementById('hub-mode-day')!;
      const segButtons = Array.from(
        shadow.querySelectorAll<HTMLElement>('.hub-header .segmented-switch .seg-btn'),
      );
      expect(segButtons.indexOf(btnDay)).toBe(0);
      expect(segButtons.indexOf(btnRu)).toBe(3);
      expect(btnDay.classList.contains('active')).toBe(true);
      expect(btnRu.classList.contains('active')).toBe(false);

      // Troca para TER e abre Cardápio do Dia inline no #hub-body
      shadow.querySelector<HTMLElement>('[data-day-btn="TER"]')!.click();
      btnRu.click();
      expect(btnRu.classList.contains('active')).toBe(true);
      expect(btnDay.classList.contains('active')).toBe(false);
      expect(shadow.getElementById('add-event-bar')!.hidden).toBe(true);

      await new Promise((r) => setTimeout(r, 20));
      const hubBody = shadow.getElementById('hub-body')!;
      const bodyText = hubBody.textContent ?? '';
      expect(bodyText).toContain('Café');
      expect(bodyText).toContain('Almoço');
      expect(bodyText).toContain('Jantar');
      expect(bodyText).toContain('Isca Carne ao M. Escuro');
      expect(bodyText).toContain('Bolinho de Grão de Bico');
      expect(bodyText).not.toContain('até 7h');
      expect(bodyText).not.toContain('após 14h');

      const extLinkTer = shadow.getElementById('ru-ext-link') as HTMLAnchorElement;
      const hrefTer = extLinkTer.href;

      // Avança a semana mantendo Cardápio do Dia ativo e atualiza #ru-ext-link
      shadow.getElementById('day-next-week')!.click();
      await new Promise((r) => setTimeout(r, 20));
      expect(btnRu.classList.contains('active')).toBe(true);
      const extLinkNext = shadow.getElementById('ru-ext-link') as HTMLAnchorElement;
      expect(extLinkNext.href).not.toBe(hrefTer);
    } finally {
      fetchSpy.mockRestore();
      localStorage.clear();
    }
  });

  it.runIf(HAS_CAPTURES)('Cores semânticas por departamento, brasão UFC, remoção de // e botão Minha Biblioteca', () => {
    localStorage.clear();
    const calc = inferCourseMeta('CB0705', 'CÁLCULO DIFERENCIAL E INTEGRAL I');
    const alg = inferCourseMeta('CB0706', 'ÁLGEBRA LINEAR');
    const poo = inferCourseMeta('CK0282', 'PROGRAMAÇÃO ORIENTADA A OBJETOS');
    const fis = inferCourseMeta('CD0334', 'FÍSICA GERAL I');

    expect(calc.color).toBe(alg.color);
    expect(calc.bgBadge).toBe(alg.bgBadge);
    expect(poo.color).not.toBe(fis.color);
    expect(poo.color).not.toBe(calc.color);

    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const model = parsePortalDiscente(doc);
    expect(model.minhaBibliotecaUrl).toBe('https://linkbio.co/mbsibiufc');

    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    expect(shadow.querySelector('.brand-logo svg')).toBeTruthy();
    expect(shadow.querySelector('.footer-bar')).toBeNull();
    expect(shadow.querySelector('.session-pill')).toBeNull();
    expect(shadow.querySelector('#btn-atestado')).toBeNull();
    const libLink = shadow.getElementById('btn-biblioteca') as HTMLAnchorElement;
    expect(libLink).toBeTruthy();
    expect(libLink.href).toBe('https://linkbio.co/mbsibiufc');

    const eyebrows = Array.from(shadow.querySelectorAll('.eyebrow')).map((el) => el.textContent ?? '');
    expect(eyebrows.every((t) => !t.includes('//'))).toBe(true);

    // Invariantes visuais (sem lavanda, fontes banidas, vidro ou gradiente radial)
    expect(COURSE_PALETTE.join(',')).not.toMatch(/b4a1e8/i);
    expect(SHADOW_BASE_CSS).not.toMatch(/b4a1e8|Plus Jakarta Sans|backdrop-filter|radial-gradient/i);
    const portalCss = Array.from(shadow.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    expect(portalCss).not.toMatch(/b4a1e8|Plus Jakarta Sans|backdrop-filter|radial-gradient/i);

    // Menu Principal e Login sem emojis na UI
    const menuDoc = loadCapture('menu-principal/2026-11-09T13-59-44_t18n.html');
    const menuHost = menuDoc.createElement('div');
    menuDoc.body.appendChild(menuHost);
    const menuShadow = menuHost.attachShadow({ mode: 'open' });
    mountMenuPrincipalUI(menuDoc, menuShadow, 'dark', () => {});
    expect(menuShadow.textContent).not.toMatch(/[🎓📋🏛️🔒]/u);

    const loginDoc = loadCapture('atalhos-de-acessibilidade/2026-11-09T13-58-57_3m3e.html');
    const loginHost = loginDoc.createElement('div');
    loginDoc.body.appendChild(loginHost);
    const loginShadow = loginHost.attachShadow({ mode: 'open' });
    mountLoginUI(loginDoc, loginShadow, 'dark', () => {});
    expect(loginShadow.textContent).not.toContain('⚠️');
  });

  it.runIf(HAS_CAPTURES)('Cartão inteiro clicável e controle de faltas (+/-) persistido sem abrir a turma', () => {
    localStorage.clear();
    resetBridgeState();
    const doc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    expect(shadow.querySelector('.turma-footer')).toBeNull();
    const incBtn = shadow.querySelector<HTMLElement>('[data-att-inc="CK0282"]')!;
    const card = incBtn.closest<HTMLElement>('.turma-card')!;
    const idTurma = card.getAttribute('data-open-turma')!;
    expect(idTurma).toBeTruthy();

    const origLink = doc
      .querySelector<HTMLInputElement>(`#turmas-portal form input[name="idTurma"][value="${idTurma}"]`)
      ?.closest('form')
      ?.querySelector<HTMLElement>('a')!;
    const clickSpy = vi.spyOn(origLink, 'click').mockImplementation(() => {});

    incBtn.click();
    expect(clickSpy).not.toHaveBeenCalled();
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(2);
    expect(card.querySelector('[data-att-text]')?.textContent).toBe('2/16');

    const decBtn = shadow.querySelector<HTMLElement>('[data-att-dec="CK0282"]')!;
    decBtn.click();
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(0);
    expect(card.querySelector('[data-att-text]')?.textContent).toBe('0/16');
    expect(clickSpy).not.toHaveBeenCalled();

    // Clique no próprio cartão dispara a abertura da Turma Virtual
    card.click();
    expect(clickSpy).toHaveBeenCalledOnce();
    localStorage.clear();
  });

  it.runIf(HAS_CAPTURES)('Boletim do AVA: renderiza gráfico SVG e calculadora de notas persistida', () => {
    localStorage.clear();
    const doc = loadCapture('algebra-linear-turma-03-aberta/2026-11-09T14-00-47_n1jh.html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountAvaUI(doc, shadow, 'dark', () => {}, () => {});

    expect(shadow.querySelector('.boletim-analytics-grid')).toBeTruthy();
    expect(shadow.querySelector('svg.boletim-svg')).toBeTruthy();
    expect(shadow.querySelector('svg.boletim-svg')?.textContent).toContain('7,0');
    expect(shadow.querySelector('svg.boletim-svg')?.textContent).toContain('5,0');

    const countSelect = shadow.getElementById('calc-count-select') as HTMLSelectElement;
    countSelect.value = '4';
    countSelect.dispatchEvent(new Event('change'));
    expect(shadow.querySelectorAll('[data-calc-row]')).toHaveLength(4);

    const g0 = shadow.querySelector<HTMLInputElement>('[data-calc-grade="0"]')!;
    g0.value = '8.5';
    g0.dispatchEvent(new Event('input'));
    const g1 = shadow.querySelector<HTMLInputElement>('[data-calc-grade="1"]')!;
    g1.value = '6.5';
    g1.dispatchEvent(new Event('input'));

    const saved = getCourseGradeCalc('CB0706');
    expect(saved.count).toBe(4);
    expect(saved.slots[0]?.nota).toBe(8.5);
    expect(saved.slots[1]?.nota).toBe(6.5);
    expect(shadow.getElementById('calc-summary-host')?.textContent).toContain('7.50');

    // Ponto Extra na Média Final
    const extraTarget = shadow.getElementById('calc-extra-target') as HTMLSelectElement;
    const extraInput = shadow.getElementById('calc-extra-points') as HTMLInputElement;
    extraTarget.value = 'media';
    extraInput.value = '1.0';
    extraInput.dispatchEvent(new Event('input'));

    const savedExtraMedia = getCourseGradeCalc('CB0706');
    expect(savedExtraMedia.extraPoints).toBe(1);
    expect(savedExtraMedia.extraTarget).toBe('media');
    expect(shadow.getElementById('calc-summary-host')?.textContent).toContain('8.50');
    expect(shadow.querySelectorAll('svg.boletim-svg [data-extra-bar="true"]')).toHaveLength(1);
    expect(shadow.querySelectorAll('svg.boletim-svg [data-extra-divider="true"]')).toHaveLength(1);

    // Ponto Extra aplicado em nota específica (Avaliação 1)
    extraTarget.value = '0';
    extraTarget.dispatchEvent(new Event('change'));

    const savedExtraSlot = getCourseGradeCalc('CB0706');
    expect(savedExtraSlot.extraTarget).toBe('0');
    expect(shadow.getElementById('calc-summary-host')?.textContent).toContain('8.00');
    expect(shadow.querySelectorAll('svg.boletim-svg [data-extra-bar="true"]')).toHaveLength(2);
    expect(shadow.querySelectorAll('svg.boletim-svg [data-extra-divider="true"]')).toHaveLength(2);
    localStorage.clear();
  });

  it.runIf(HAS_CAPTURES)('Mapa de Frequências do AVA extrai Total de Faltas e Máximo Permitido e sincroniza com o Portal', () => {
    localStorage.clear();
    const doc = loadCapture(
      'captures/screens/ava--ck0282-programacao-orientada-a--mapa-de-frequencias/2026-11-12T02-22-23_0h3r.html',
    );
    const model = parseAva(doc);
    expect(model.codigoDisciplina).toBe('CK0282');
    expect(model.frequencia).toEqual({ totalFaltas: 12, maxFaltas: 16 });

    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountAvaUI(doc, shadow, 'dark', () => {}, () => {});

    // Verifica correção ortográfica ("Frequências") e exibição de totais e tabela estilizada
    const text = (shadow.textContent ?? '').replace(/\s+/g, ' ').trim();
    expect(text).toContain('Mapa de Frequências');
    expect(text).not.toContain('Freqüências');
    expect(text).toContain('Total de Faltas: 12');
    expect(text).toContain('Máximo de Faltas Permitido: 16');
    expect(text).toContain('75% do limite usado');

    const freqNav = Array.from(shadow.querySelectorAll<HTMLElement>('.ava-nav .nav-item')).find((el) =>
      /frequ[eê]ncia/i.test(el.textContent ?? ''),
    );
    expect(freqNav?.classList.contains('is-active')).toBe(true);

    // Filtros da tabela de frequências (Todos / Presentes / Faltas)
    const rows = Array.from(shadow.querySelectorAll<HTMLElement>('.freq-table tbody tr[data-freq-kind]'));
    expect(rows).toHaveLength(5);
    shadow.querySelector<HTMLElement>('[data-freq-filter="absent"]')?.click();
    expect(rows.filter((r) => !r.hidden)).toHaveLength(2);
    shadow.querySelector<HTMLElement>('[data-freq-filter="present"]')?.click();
    expect(rows.filter((r) => !r.hidden)).toHaveLength(3);
    shadow.querySelector<HTMLElement>('[data-freq-filter="all"]')?.click();
    expect(rows.filter((r) => !r.hidden)).toHaveLength(5);

    const view = getCourseAttendance('CK0282');
    expect(view.totalFaltas).toBe(12);
    expect(view.maxFaltas).toBe(16);
    expect(view.level).toBe('warn');

    const afterManual = adjustCourseAttendance('CK0282', 3);
    expect(afterManual.totalFaltas).toBe(15);
    expect(afterManual.level).toBe('danger');
    localStorage.clear();
  });

  it.runIf(HAS_CAPTURES)('Roteiro do Dia destaca aula iminente (Começa em 14 min) e RU colapsa refeições fora do turno em ordem circular', async () => {
    localStorage.clear();
    const portalDoc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const model = parsePortalDiscente(portalDoc);
    const colorMap = new Map(model.turmas.map((t) => [t.idTurma, '#7aa2f7']));
    const friMorning = new Date(2026, 10, 13, 7, 46, 0);
    const timelineHtml = renderDailyTimeline('SEX', friMorning, model.turmas, colorMap, friMorning);

    const wrap = portalDoc.createElement('div');
    wrap.innerHTML = timelineHtml;
    const slots = Array.from(wrap.querySelectorAll('.timeline-slot'));
    const eightAmSlot = slots.find((s) => s.querySelector('.slot-time')?.textContent?.startsWith('08:00'));
    const tenAmSlot = slots.find((s) => s.querySelector('.slot-time')?.textContent?.startsWith('10:00'));
    expect(eightAmSlot?.classList.contains('is-imminent')).toBe(true);
    expect(eightAmSlot?.textContent).toContain('Começa em 14 min');
    expect(tenAmSlot?.classList.contains('is-imminent')).toBe(false);

    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 13, 11, 0, 0));
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        `<html><body>
          <table class="refeicao desjejum"><tbody class="listras"><tr class="item"><td><strong>Café:</strong></td><td><span>Cuscuz</span></td></tr></tbody></table>
          <table class="refeicao almoco"><tbody class="listras"><tr class="item"><td><strong>Principal:</strong></td><td><span>Frango Grelhado</span></td></tr></tbody></table>
          <table class="refeicao jantar"><tbody class="listras"><tr class="item"><td><strong>Principal:</strong></td><td><span>Sopa de Legumes</span></td></tr></tbody></table>
        </body></html>`,
        { status: 200 },
      ),
    );
    try {
      const docRu = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
      const host = docRu.createElement('div');
      docRu.body.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      mountPortalDiscenteUI(docRu, shadow, 'dark', () => {});
      shadow.getElementById('hub-mode-ru')!.click();
      await new Promise((r) => setTimeout(r, 20));

      const ruSections = Array.from(shadow.querySelectorAll('#hub-body [data-ru-section]')).map((el) => ({
        key: el.getAttribute('data-ru-section'),
        tag: el.tagName.toLowerCase(),
        open: (el as HTMLDetailsElement).open,
      }));
      expect(ruSections).toEqual([
        { key: 'almoco', tag: 'div', open: undefined },
        { key: 'jantar', tag: 'details', open: false },
        { key: 'desjejum', tag: 'details', open: false },
      ]);
    } finally {
      fetchSpy.mockRestore();
      vi.useRealTimers();
      localStorage.clear();
    }
  });

  it.runIf(HAS_CAPTURES)('Clique em Última notícia no cartão abre o AVA diretamente na Visualização de Notícia e renderiza subpágina dedicada', () => {
    localStorage.clear();
    resetBridgeState();

    // 1. Sincroniza CB0706 (800o.html) para preencher "06/10 · Data da AV2"
    const avaSeed = loadCapture(
      'sistemas-lineares-matrizes-e-determinantes-10-08-2026-21-09/2026-11-09T14-00-18_800o.html',
    );
    const seedHost = avaSeed.createElement('div');
    avaSeed.body.appendChild(seedHost);
    mountAvaUI(avaSeed, seedHost.attachShadow({ mode: 'open' }), 'dark', () => {}, () => {});

    // Simula disciplina com notícia e sem material ainda (1 pill por cartão)
    const rawAvaCache = JSON.parse(localStorage.getItem('sigaa_nocturne_ava_cache_v1') || '{}');
    if (rawAvaCache.CB0706) {
      delete rawAvaCache.CB0706.ultimoMaterial;
      localStorage.setItem('sigaa_nocturne_ava_cache_v1', JSON.stringify(rawAvaCache));
    }

    // 2. No Portal, clica na notícia "06/10 · Data da AV2"
    const portalDoc = loadCapture('menu-de-navegacao-do-discente/2026-11-09T13-59-55_bn45.html');
    const portalHost = portalDoc.createElement('div');
    portalDoc.body.appendChild(portalHost);
    const portalShadow = portalHost.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(portalDoc, portalShadow, 'dark', () => {});

    const noticeBtn = portalShadow.querySelector<HTMLElement>('[data-open-notice][data-notice-code="CB0706"]')!;
    expect(noticeBtn.textContent).toContain('06/10 · Data da AV2');

    const idTurma = noticeBtn.getAttribute('data-open-notice')!;
    const turmaLink = portalDoc
      .querySelector<HTMLInputElement>(`#turmas-portal form input[name="idTurma"][value="${idTurma}"]`)
      ?.closest('form')
      ?.querySelector<HTMLElement>('a')!;
    const openTurmaSpy = vi.spyOn(turmaLink, 'click').mockImplementation(() => {});

    noticeBtn.click();
    expect(openTurmaSpy).toHaveBeenCalledOnce();
    resetBridgeState();

    // 3. Ao carregar a Turma Virtual de CB0706, dispara automaticamente o link da notícia "Data da AV2"
    const avaNext = loadCapture(
      'sistemas-lineares-matrizes-e-determinantes-10-08-2026-21-09/2026-11-09T14-00-18_800o.html',
    );
    const av2Link = avaNext
      .querySelector<HTMLInputElement>('#barraDireita form input[name="id"][value="797463768"]')
      ?.closest('form')
      ?.querySelector<HTMLElement>('a')!;
    const viewNoticeSpy = vi.spyOn(av2Link, 'click').mockImplementation(() => {});
    const nextHost = avaNext.createElement('div');
    avaNext.body.appendChild(nextHost);
    mountAvaUI(avaNext, nextHost.attachShadow({ mode: 'open' }), 'dark', () => {}, () => {});
    expect(viewNoticeSpy).toHaveBeenCalledOnce();

    // 4. Verifica renderização dedicada da subpágina Visualização de Notícia
    const noticeViewDoc = loadCapture(
      'captures/screens/ava--ck0181-fundamentos-matematicos--visualizacao-de-noticia/2026-11-12T20-28-08_erry.html',
    );
    const viewHost = noticeViewDoc.createElement('div');
    noticeViewDoc.body.appendChild(viewHost);
    const viewShadow = viewHost.attachShadow({ mode: 'open' });
    mountAvaUI(noticeViewDoc, viewShadow, 'dark', () => {}, () => {});
    expect(viewShadow.textContent).toContain('Visualização de notícia');
    expect(viewShadow.textContent).toContain('PROVA-2 segunda chamada');
    expect(viewShadow.textContent).toContain('Caros alunos de FMC');
    expect(viewShadow.querySelector('[data-sub-link]')).toBeTruthy();

    localStorage.clear();
  });
});
