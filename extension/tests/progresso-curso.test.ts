import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { inferCourseMeta } from '../src/core/course-meta';
import { detectScreen } from '../src/core/detector';
import { THEME_TOKENS } from '../src/ui/design-tokens';
import {
  DEFAULT_PLAN_MAX_CH,
  loadPlannerStore,
  mergeCatalogIntoModel,
  parseJsfcljsParams,
  savePlannerStore,
  syncEstruturaCurricular,
  tryPassiveCaptureEstruturaCurricular,
} from '../src/screens/progresso-curso/curriculum-cache';
import {
  buildCurriculumCacheKey,
  parseEstruturaCurricularDoc,
  parseProgressoCurso,
} from '../src/screens/progresso-curso/parser';
import {
  computeEffectiveStatuses,
  evaluateRequirement,
  extractExprCodes,
  formatCourseDisplayName,
  parseRequirementExpr,
  simulateFailureCascade,
  validateCoursePlacement,
  validateCourseRemoval,
  validatePlanAfterMove,
} from '../src/screens/progresso-curso/prereq-engine';
import { mountProgressoCursoUI } from '../src/screens/progresso-curso/ui';

const HAS_CAPTURES = existsSync(
  resolve(__dirname, '../../captures/screens/progresso-curso/dados-progresso-discente.html'),
);

function loadProgressoFixture(filename: string): Document {
  const full = resolve(__dirname, '../../captures/screens/progresso-curso', filename);
  const html = readFileSync(full, 'utf-8');
  return new DOMParser().parseFromString(html, 'text/html');
}

describe.runIf(HAS_CAPTURES)('Progresso no Curso — Detector & Parsers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('detecta dados_progresso_discente como progresso-curso Nível 3 e estrutura como relatorio Nível 1', () => {
    const progDoc = loadProgressoFixture('dados-progresso-discente.html');
    const progDetected = detectScreen(progDoc);
    expect(progDetected.id).toBe('progresso-curso');
    expect(progDetected.level).toBe(3);

    const estDoc = loadProgressoFixture('estrutura-curricular.html');
    const estDetected = detectScreen(estDoc);
    expect(estDetected.id).toBe('relatorio');
    expect(estDetected.level).toBe(1);
  });

  it('faz parse completo de todas as 44 obrigatórias, períodos, pré-requisitos e status', () => {
    const doc = loadProgressoFixture('dados-progresso-discente.html');
    const model = parseProgressoCurso(doc);

    expect(model.student.curso).toBe('ENGENHARIA DE COMPUTAÇÃO');
    expect(model.student.matriz).toBe('MTN - BACHARELADO');
    expect(model.student.estrutura).toBe('2024.1 - 2024.1');
    expect(model.periods).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    const mandatory = model.courses.filter((c) => c.natureza === 'OBRIGATORIA');
    expect(mandatory).toHaveLength(44);

    const calc1 = mandatory.find((c) => c.codigo === 'CB0704');
    expect(calc1).toBeDefined();
    expect(calc1?.displayName).toBe('Cálculo Fundamental I');
    expect(calc1?.ch).toBe(64);
    expect(calc1?.rawStatus).toBe('cursado');
    expect(calc1?.effectiveStatus).toBe('cursado');

    const ed = mandatory.find((c) => c.codigo === 'CK0180');
    expect(ed).toBeDefined();
    expect(ed?.prereqCodes).toEqual(['CK0211', 'CK0181']);
    expect(model.edges.some((e) => e.from === 'CK0211' && e.to === 'CK0180')).toBe(true);
    expect(model.edges.some((e) => e.from === 'CK0181' && e.to === 'CK0180')).toBe(true);

    // Status derivados precisam conter cursado, cursando, disponivel ou bloqueado
    const statuses = new Set(mandatory.map((c) => c.effectiveStatus));
    expect(statuses.has('cursado')).toBe(true);
    expect(statuses.has('disponivel') || statuses.has('bloqueado')).toBe(true);
  });

  it('faz parse do relatório de Estrutura Curricular (metas, equivalências e optativas)', () => {
    const estDoc = loadProgressoFixture('estrutura-curricular.html');
    const catalog = parseEstruturaCurricularDoc(estDoc);

    expect(catalog).not.toBeNull();
    expect(catalog?.codigoEstrutura).toBe('2024.1');
    expect(catalog?.goals.totalMinimaCh).toBe(3600);
    expect(catalog?.goals.obrigatoriaCh).toBe(2728);
    expect(catalog?.goals.optativaMinimaCh).toBe(512);

    const optatives = catalog!.courses.filter((c) => c.natureza === 'OPTATIVA');
    expect(optatives.length).toBeGreaterThan(20);

    const ti0236 = optatives.find((c) => c.codigo === 'TI0236');
    expect(ti0236).toBeDefined();
    expect(ti0236?.prereqRaw).toContain('OU');

    const cb0704 = catalog!.courses.find((c) => c.codigo === 'CB0704');
    expect(cb0704?.equivRaw).toContain('CB0664');
  });

  it('faz mescla do catálogo no modelo preservando status do discente e habilitando equivalências', () => {
    const progDoc = loadProgressoFixture('dados-progresso-discente.html');
    const estDoc = loadProgressoFixture('estrutura-curricular.html');

    const baseModel = parseProgressoCurso(progDoc);
    const catalog = parseEstruturaCurricularDoc(estDoc)!;
    const merged = mergeCatalogIntoModel(baseModel, catalog);

    expect(merged.goals.optativaMinimaCh).toBe(512);
    const optatives = merged.courses.filter((c) => c.natureza === 'OPTATIVA');
    expect(optatives.length).toBeGreaterThan(20);

    const cb0704 = merged.courses.find((c) => c.codigo === 'CB0704');
    expect(cb0704?.rawStatus).toBe('cursado');
    expect(cb0704?.equivCodes).toContain('CB0664');

    const expectedKey = buildCurriculumCacheKey(
      baseModel.student.curso,
      baseModel.student.matriz,
      baseModel.student.estrutura,
    );
    expect(catalog.key).toBe(expectedKey);
  });
});

describe('Progresso no Curso — Motor de Pré-requisitos e Planejador', () => {
  it('formata nomes em português preservando siglas e numerais romanos', () => {
    expect(formatCourseDisplayName('CÁLCULO FUNDAMENTAL II')).toBe('Cálculo Fundamental II');
    expect(formatCourseDisplayName('FUNDAMENTOS DE QUÍMICA APLICADA À ENGENHARIA')).toBe(
      'Fundamentos de Química Aplicada à Engenharia',
    );
    expect(formatCourseDisplayName('INTRODUÇÃO À IA E POO')).toBe('Introdução à IA e POO');
  });

  it('avalia expressões booleanas E/OU e equivalência de 1 salto sem ciclo', () => {
    const exprOr = parseRequirementExpr('( TI0142 ) OU ( CK0112 ) OU ( TI0080 )');
    expect(evaluateRequirement(exprOr, new Set(['CK0112'])).satisfied).toBe(true);
    expect(evaluateRequirement(exprOr, new Set(['OUTRO'])).satisfied).toBe(false);

    const exprAnd = parseRequirementExpr('( CK0211 E CK0181 )');
    expect(evaluateRequirement(exprAnd, new Set(['CK0211'])).satisfied).toBe(false);
    expect(evaluateRequirement(exprAnd, new Set(['CK0211', 'CK0181'])).satisfied).toBe(true);

    const equivMap = new Map([['CB0704', ['CB0664', 'TL0017']]]);
    const preCalc2 = parseRequirementExpr('( CB0704 )');
    expect(evaluateRequirement(preCalc2, new Set(['CB0664']), equivMap).satisfied).toBe(true);
  });

  it('bloqueia alocação no planejador por falta de pré-requisito, correquisito ou excesso de CH (384h)', () => {
    const mk = (
      codigo: string,
      ch: number,
      rawStatus: 'cursado' | 'a_cursar',
      prereq = '',
      coreq = '',
    ) => {
      const prereqExpr = parseRequirementExpr(prereq);
      const coreqExpr = parseRequirementExpr(coreq);
      return {
        codigo,
        nome: codigo,
        displayName: codigo,
        ch,
        periodo: 1,
        natureza: 'OBRIGATORIA' as const,
        rawStatus,
        effectiveStatus: rawStatus === 'cursado' ? ('cursado' as const) : ('bloqueado' as const),
        prereqRaw: prereq,
        coreqRaw: coreq,
        equivRaw: '',
        prereqExpr,
        coreqExpr,
        equivCodes: [],
        prereqCodes: extractExprCodes(prereqExpr),
        coreqCodes: extractExprCodes(coreqExpr),
        areaMeta: inferCourseMeta(codigo, codigo),
      };
    };

    const computed = computeEffectiveStatuses([
      mk('CC0101', 64, 'a_cursar'),
      mk('CC0102', 64, 'a_cursar', '( CC0101 )'),
      mk('CC0103', 64, 'a_cursar', '', '( CC0101 )'),
      mk('CC0999', 352, 'a_cursar'),
    ]);
    const byCode = new Map(computed.map((c) => [c.codigo, c]));
    const semesters = [
      { id: 's1', label: 'Semestre 1', courses: [] as string[] },
      { id: 's2', label: 'Semestre 2', courses: [] as string[] },
    ];

    // Tenta colocar CC0102 no semestre 1 sem CC0101 antes -> bloqueado
    const failPre = validateCoursePlacement({
      courseCode: 'CC0102',
      targetSemesterIdx: 0,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(failPre.ok).toBe(false);
    expect(failPre.reason).toBe('prereq');
    expect(failPre.message).toContain('CC0101');

    // Coloca CC0101 no semestre 1 -> ok; depois CC0102 no semestre 1 ainda falha (precisa ser semestre ANTERIOR)
    semesters[0]!.courses.push('CC0101');
    const sameSemPre = validateCoursePlacement({
      courseCode: 'CC0102',
      targetSemesterIdx: 0,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(sameSemPre.ok).toBe(false);

    // Correquisito CC0103 no MESMO semestre que CC0101 -> permitido
    const sameSemCo = validateCoursePlacement({
      courseCode: 'CC0103',
      targetSemesterIdx: 0,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(sameSemCo.ok).toBe(true);

    // CC0102 no semestre 2 após CC0101 no semestre 1 -> permitido
    const nextSemPre = validateCoursePlacement({
      courseCode: 'CC0102',
      targetSemesterIdx: 1,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(nextSemPre.ok).toBe(true);
    semesters[1]!.courses.push('CC0102');

    // Excesso de CH: Semestre 1 tem CC0101 (64h) + CC0999 (352h) = 416h > 384h -> bloqueado
    const overCh = validateCoursePlacement({
      courseCode: 'CC0999',
      targetSemesterIdx: 0,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(overCh.ok).toBe(false);
    expect(overCh.reason).toBe('ch');
    expect(overCh.message).toContain('384h');

    // Bloqueia remoção de CC0101 enquanto CC0102 está no semestre 2
    const removalErr = validateCourseRemoval({
      courseCode: 'CC0101',
      fromSemesterIdx: 0,
      semesters,
      coursesByCode: byCode,
    });
    expect(removalErr).not.toBeNull();
    expect(removalErr?.dependentCode).toBe('CC0102');

    // Bloqueia mover CC0101 para semestre 2 enquanto CC0102 está no semestre 2
    const moveErr = validatePlanAfterMove({
      courseCode: 'CC0101',
      fromSemesterIdx: 0,
      toSemesterIdx: 1,
      semesters,
      coursesByCode: byCode,
      maxCh: DEFAULT_PLAN_MAX_CH,
    });
    expect(moveErr.ok).toBe(false);
  });
});

describe('Progresso no Curso — Sync em Background, Persistência e UI Shadow DOM', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.runIf(HAS_CAPTURES)('sincroniza Estrutura Curricular em 3 passos sem alterar DOM/ViewState da página ativa', async () => {
    const progDoc = loadProgressoFixture('dados-progresso-discente.html');
    const estHtml = readFileSync(
      resolve(__dirname, '../../captures/screens/progresso-curso/estrutura-curricular.html'),
      'utf-8',
    );
    const model = parseProgressoCurso(progDoc);
    const vsBefore = progDoc.querySelector<HTMLInputElement>('input[name="javax.faces.ViewState"]')?.value;

    const step1Html = `
      <form id="busca" action="/sigaa/graduacao/curriculo/lista.jsf">
        <input type="hidden" name="busca" value="busca" />
        <input type="hidden" name="javax.faces.ViewState" value="vs_step1" />
        <select name="busca:curso">
          <option value="0">-- SELECIONE --</option>
          <option value="12345">ENGENHARIA DE COMPUTAÇÃO/CT - FORTALEZA</option>
        </select>
        <input type="submit" name="busca:btnBuscar" value="Buscar" />
      </form>
    `;
    const step2Html = `
      <form id="resultado" action="/sigaa/graduacao/curriculo/lista.jsf">
        <input type="hidden" name="resultado" value="resultado" />
        <input type="hidden" name="javax.faces.ViewState" value="vs_step2" />
        <table class="listagem">
          <tr>
            <td>2024.1</td>
            <td>ENGENHARIA DE COMPUTAÇÃO - MTN - BACHARELADO</td>
            <td>
              <a title="Relatório da Estrutura Curricular"
                 onclick="jsfcljs(document.getElementById('resultado'),{'resultado:relatorio':'resultado:relatorio','id':'755804160'},'');return false;">Ver</a>
            </td>
          </tr>
        </table>
      </form>
    `;

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(step1Html, { status: 200 }))
      .mockResolvedValueOnce(new Response(step2Html, { status: 200 }))
      .mockResolvedValueOnce(new Response(estHtml, { status: 200 }));

    const pairs = parseJsfcljsParams(
      "jsfcljs(document.getElementById('resultado'),{'resultado:relatorio':'resultado:relatorio','id':'755804160'},'');",
    );
    expect(pairs).toEqual([
      ['resultado:relatorio', 'resultado:relatorio'],
      ['id', '755804160'],
    ]);

    const catalog = await syncEstruturaCurricular(model, { fetchImpl: fetchMock });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(catalog.courses.some((c) => c.natureza === 'OPTATIVA')).toBe(true);
    expect(catalog.goals.optativaMinimaCh).toBe(512);

    // ViewState do DOM principal permanece idêntico
    const vsAfter = progDoc.querySelector<HTMLInputElement>('input[name="javax.faces.ViewState"]')?.value;
    expect(vsAfter).toBe(vsBefore);

    // Também testa captura passiva
    const estDoc = loadProgressoFixture('estrutura-curricular.html');
    const passive = await tryPassiveCaptureEstruturaCurricular(estDoc);
    expect(passive?.codigoEstrutura).toBe('2024.1');
  });

  it('salva e carrega planejamento localmente com limite padrão de 384h', async () => {
    const store = await loadPlannerStore('000000::ENGENHARIA::2024.1');
    expect(store.plans[0]?.maxCh).toBe(384);
    store.plans[0]!.semesters[0]!.courses.push('CB0705');
    await savePlannerStore('000000::ENGENHARIA::2024.1', store);

    const reloaded = await loadPlannerStore('000000::ENGENHARIA::2024.1');
    expect(reloaded.plans[0]?.semesters[0]?.courses).toEqual(['CB0705']);
  });

  it.runIf(HAS_CAPTURES)('monta UI no Shadow DOM nos modos Fluxograma e Novo planejamento, com escaping XSS e ViewState preservado', async () => {
    const doc = loadProgressoFixture('dados-progresso-discente.html');
    // Injeta tentativa de XSS no nome de um componente no DOM
    const firstP = doc.querySelector('#descricaoComponenteObrigatorio .descricaoComponente p');
    if (firstP) {
      firstP.innerHTML = '<b>Componente:</b> CB0704 - CÁLCULO &lt;img src=x onerror=alert(1)&gt;';
    }

    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const onToggleTheme = vi.fn();

    mountProgressoCursoUI(doc, shadow, 'dark', onToggleTheme);
    await Promise.resolve();

    expect(shadow.querySelectorAll('.period-col')).toHaveLength(10);
    expect(shadow.querySelectorAll('.course-node')).toHaveLength(44);
    // Sem botão "Mostrar conexões" global e zero fios visíveis em repouso
    expect(shadow.querySelector('[data-action="toggle-edges"]')).toBeNull();
    expect(shadow.querySelectorAll('.edge-path')).toHaveLength(0);
    // Nome da matéria vem antes do código dentro do card
    const sampleCard = shadow.querySelector('.course-node[data-course-code="CB0705"]');
    const sampleHtml = sampleCard?.innerHTML ?? '';
    expect(sampleHtml.indexOf('course-name')).toBeLessThan(sampleHtml.indexOf('course-code'));
    // XSS escapado corretamente
    expect(shadow.innerHTML).toContain('&lt;img');
    expect(shadow.querySelector('.course-node img')).toBeNull();

    // Troca densidade para compacta e depois para fit
    shadow.querySelector<HTMLButtonElement>('[data-density="fit"]')?.click();
    expect(shadow.querySelector('.board-frame')?.classList.contains('is-fit')).toBe(true);

    // Seleciona CB0704: painel lateral abre, CB0704 vira Em foco e CB0705 vira Libera (distinto de Disponível)
    shadow.querySelector<HTMLButtonElement>('.course-node[data-course-code="CB0704"]')?.click();
    expect(shadow.querySelector('.inspector-card')).not.toBeNull();
    expect(
      shadow.querySelector('.course-node[data-course-code="CB0704"] .course-rel-tag')?.textContent,
    ).toBe('Em foco');
    const calc2Card = shadow.querySelector('.course-node[data-course-code="CB0705"]');
    expect(calc2Card?.classList.contains('is-related-post')).toBe(true);
    expect(calc2Card?.querySelector('.course-rel-tag')?.textContent).toBe('Libera');
    expect(
      shadow.querySelector('.course-node[data-course-code="CK0211"]')?.classList.contains('is-graph-dimmed'),
    ).toBe(true);

    // Ao clicar em TI0173 ou em uma optativa, a ordem da grade de optativas permanece estável (sem pulo pro começo)
    const estDoc = loadProgressoFixture('estrutura-curricular.html');
    const catalog = parseEstruturaCurricularDoc(estDoc)!;
    const mergedModel = mergeCatalogIntoModel(parseProgressoCurso(doc), catalog);
    const mergedHost = doc.createElement('div');
    const mergedShadow = mergedHost.attachShadow({ mode: 'open' });
    mountProgressoCursoUI(doc, mergedShadow, 'dark', onToggleTheme, mergedModel);
    const optOrderBefore = Array.from(
      mergedShadow.querySelectorAll<HTMLElement>('.optatives-panel .course-node'),
    ).map((el) => el.getAttribute('data-course-code'));

    mergedShadow.querySelector<HTMLButtonElement>('.course-node[data-course-code="TI0173"]')?.click();
    expect(mergedShadow.querySelectorAll('.optatives-panel .course-node.is-related-post').length).toBeGreaterThan(0);
    expect(mergedShadow.querySelector('.optatives-panel h2')?.textContent).toContain('TI0173');
    const optOrderAfterObg = Array.from(
      mergedShadow.querySelectorAll<HTMLElement>('.optatives-panel .course-node'),
    ).map((el) => el.getAttribute('data-course-code'));
    expect(optOrderAfterObg).toEqual(optOrderBefore);

    // Clicar em uma optativa (CC0263, pré CB0706) não reordena as optativas e destaca pré-requisito
    mergedShadow.querySelector<HTMLButtonElement>('.optatives-panel .course-node[data-course-code="CC0263"]')?.click();
    const optOrderAfterOpt = Array.from(
      mergedShadow.querySelectorAll<HTMLElement>('.optatives-panel .course-node'),
    ).map((el) => el.getAttribute('data-course-code'));
    expect(optOrderAfterOpt).toEqual(optOrderBefore);
    expect(
      mergedShadow.querySelector('.course-node[data-course-code="CB0706"]')?.classList.contains('is-related-pre'),
    ).toBe(true);

    // Clicar em optativa que desbloqueia outra (CB0699 -> CB0700) destaca CB0700 como Libera
    mergedShadow.querySelector<HTMLButtonElement>('.optatives-panel .course-node[data-course-code="CB0699"]')?.click();
    expect(
      mergedShadow.querySelector('.optatives-panel .course-node[data-course-code="CB0700"]')?.classList.contains('is-related-post'),
    ).toBe(true);

    // Troca para aba Novo planejamento (infere 3º semestre automaticamente para aluno cursando o 2º)
    shadow.querySelector<HTMLButtonElement>('[data-view-tab="planner"]')?.click();
    expect(shadow.querySelector('.pc-summary-bar')).toBeNull();
    expect(shadow.querySelector('.planner-feedback')).toBeNull();
    const semTitles = Array.from(shadow.querySelectorAll('.sem-col-title')).map((el) => el.textContent);
    expect(semTitles).toEqual(['3º semestre', '4º semestre', '5º semestre']);
    const maxInput = shadow.querySelector<HTMLInputElement>('[data-max-ch-input]');
    expect(maxInput?.value).toBe('384');

    // Criar novo plano e excluir plano (botão Excluir fica desabilitado quando resta apenas 1)
    expect(shadow.querySelector<HTMLButtonElement>('[data-action="delete-plan"]')?.disabled).toBe(true);
    shadow.querySelector<HTMLButtonElement>('[data-action="new-plan"]')?.click();
    expect(shadow.querySelectorAll('[data-plan-select] option')).toHaveLength(2);
    expect(shadow.querySelector<HTMLButtonElement>('[data-action="delete-plan"]')?.disabled).toBe(false);
    shadow.querySelector<HTMLButtonElement>('[data-action="delete-plan"]')?.click();
    expect(shadow.querySelectorAll('[data-plan-select] option')).toHaveLength(1);

    // Alterar semestre inicial ("A partir do:") renumera colunas
    const startSel = shadow.querySelector<HTMLSelectElement>('[data-start-sem-select]');
    expect(startSel?.value).toBe('3');
    startSel!.value = '4';
    startSel!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(
      Array.from(shadow.querySelectorAll('.sem-col-title')).map((el) => el.textContent),
    ).toEqual(['4º semestre', '5º semestre', '6º semestre']);
    shadow.querySelector<HTMLSelectElement>('[data-start-sem-select]')!.value = '3';
    shadow
      .querySelector<HTMLSelectElement>('[data-start-sem-select]')!
      .dispatchEvent(new Event('change', { bubbles: true }));

    // Encaixe rápido (+) em disciplina bloqueada (CK0203 exige CK0180 ainda não cursada) exibe alerta claro
    shadow.querySelector<HTMLButtonElement>('[data-quick-add-btn="CK0203"]')?.click();
    expect(shadow.querySelector('.planner-feedback')?.classList.contains('is-error')).toBe(true);

    // Simulação de reprovação: adiciona CB0707 (Cálculo III), depois simula reprovação em CB0705 (Cálculo II, em curso)
    shadow.querySelector<HTMLButtonElement>('[data-quick-add-btn="CB0707"]')?.click();
    expect(shadow.querySelector('.sem-col[data-semester-drop="0"] .plan-node[data-planned-code="CB0707"]')).not.toBeNull();
    shadow.querySelector<HTMLButtonElement>('[data-action="toggle-current-sim"]')?.click();
    expect(shadow.querySelector('.current-sim-panel')).not.toBeNull();
    shadow.querySelector<HTMLButtonElement>('[data-toggle-fail-course="CB0705"]')?.click();
    // CB0707 foi removida por dependência e CB0705 apareceu na bandeja como refazer
    expect(shadow.querySelector('.sem-col[data-semester-drop="0"] .plan-node[data-planned-code="CB0707"]')).toBeNull();
    expect(shadow.querySelector('.tray-card.is-retake [data-quick-add-btn="CB0705"]')).not.toBeNull();

    // Encaixa CB0705 no 3º semestre e CB0707 volta a ser liberada para o 4º semestre
    shadow.querySelector<HTMLButtonElement>('[data-quick-add-btn="CB0705"]')?.click();
    expect(shadow.querySelector('.sem-col[data-semester-drop="0"] .plan-node[data-planned-code="CB0705"]')).not.toBeNull();
    shadow.querySelector<HTMLButtonElement>('[data-quick-add-btn="CB0707"]')?.click();
    expect(shadow.querySelector('.sem-col[data-semester-drop="1"] .plan-node[data-planned-code="CB0707"]')).not.toBeNull();

    // Remover último semestre vazio mantém numeração contínua a partir do 3º semestre
    shadow.querySelector<HTMLButtonElement>('[data-remove-semester="2"]')?.click();
    expect(shadow.querySelectorAll('.sem-col')).toHaveLength(2);
    expect(
      Array.from(shadow.querySelectorAll('.sem-col-title')).map((el) => el.textContent),
    ).toEqual(['3º semestre', '4º semestre']);

    // ViewState do documento original segue intacto
    const vs = doc.querySelector<HTMLInputElement>('input[name="javax.faces.ViewState"]');
    expect(vs?.value).toBe('[VIEWSTATE]');
  });

  it('renderiza period-ch numérico mesmo se Array.prototype.reduce for sobrescrito (Prototype.js) ou ch vier como string', async () => {
    const { renderFlowchartView } = await import('../src/screens/progresso-curso/ui/flowchart-view');
    const origReduce = Array.prototype.reduce;
    // Simula comportamento do Prototype.js em páginas legadas do SIGAA
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (Array.prototype as any).reduce = function (this: unknown[]) {
      return this.length > 1 ? this : this[0];
    };
    try {
      const expr = parseRequirementExpr('');
      const model = {
        student: {
          matricula: '000000',
          nome: 'DISCENTE TESTE',
          curso: 'ENG',
          matriz: 'MTN',
          estrutura: '2024.1',
          portalHref: null,
        },
        periods: [1],
        courses: [
          {
            codigo: 'CB0704',
            nome: 'CALCULO I',
            displayName: 'Cálculo I',
            ch: '64' as unknown as number,
            periodo: 1,
            natureza: 'OBRIGATORIA' as const,
            rawStatus: 'cursado' as const,
            effectiveStatus: 'cursado' as const,
            prereqRaw: '',
            coreqRaw: '',
            equivRaw: '',
            prereqExpr: expr,
            coreqExpr: expr,
            equivCodes: [],
            prereqCodes: [],
            coreqCodes: [],
            areaMeta: inferCourseMeta('CB0704', 'CALCULO I'),
          },
          {
            codigo: 'CK0211',
            nome: 'FUNDAMENTOS',
            displayName: 'Fundamentos',
            ch: 96,
            periodo: 1,
            natureza: 'OBRIGATORIA' as const,
            rawStatus: 'cursado' as const,
            effectiveStatus: 'cursado' as const,
            prereqRaw: '',
            coreqRaw: '',
            equivRaw: '',
            prereqExpr: expr,
            coreqExpr: expr,
            equivCodes: [],
            prereqCodes: [],
            coreqCodes: [],
            areaMeta: inferCourseMeta('CK0211', 'FUNDAMENTOS'),
          },
        ],
        edges: [],
        goals: {},
        catalogSyncedAt: null,
        stats: {
          obrigatoriaTotalCh: 160,
          obrigatoriaConcluidaCh: 160,
          obrigatoriaEmCursoCh: 0,
          optativaConcluidaCh: 0,
          optativaEmCursoCh: 0,
        },
      };
      const html = renderFlowchartView(
        model,
        {
          search: '',
          statusFilter: 'all',
          density: 'comfortable',
          selectedCode: null,
          hoveredCode: null,
          simulatedFailedCodes: [],
        },
        false,
      );
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      const chText = parsed.querySelector('.period-ch')?.textContent?.trim();
      expect(chText).toBe('160h');
      expect(html).not.toContain('[object Object]');
    } finally {
      Array.prototype.reduce = origReduce;
    }
  });

  it('simulateFailureCascade calcula bloqueio direto, efeito em cascata multi-nível, OR e cursos já cursados', () => {
    const mk = (
      codigo: string,
      periodo: number,
      rawStatus: 'cursado' | 'cursando' | 'a_cursar',
      prereqRaw = '',
      ch = 64,
    ) => {
      const prereqExpr = parseRequirementExpr(prereqRaw);
      return {
        codigo,
        nome: codigo,
        displayName: codigo,
        ch,
        periodo,
        natureza: 'OBRIGATORIA' as const,
        rawStatus,
        effectiveStatus: rawStatus === 'a_cursar' ? ('disponivel' as const) : rawStatus,
        prereqRaw,
        coreqRaw: '',
        equivRaw: '',
        prereqExpr,
        coreqExpr: null,
        equivCodes: [],
        prereqCodes: extractExprCodes(prereqExpr),
        coreqCodes: [],
        areaMeta: inferCourseMeta(codigo, codigo),
      };
    };

    const courses = computeEffectiveStatuses([
      mk('CK0001', 1, 'cursando'),
      mk('CK0002', 1, 'cursando'),
      mk('CK0003', 2, 'a_cursar', 'CK0001'), // direta (nível 1)
      mk('CK0004', 3, 'a_cursar', 'CK0003'), // cascata (nível 2)
      mk('CK0005', 4, 'a_cursar', 'CK0004'), // cascata (nível 3)
      mk('CK0006', 2, 'a_cursar', '( CK0001 OU CK0002 )'), // OR ainda satisfeito por CK0002
      mk('CK0007', 2, 'cursado', 'CK0001'), // já cursada: não deve bloquear retroativamente
      mk('CK0008', 2, 'a_cursar', 'CK0002'), // só depende de CK0002
    ]);

    const res = simulateFailureCascade(courses, ['CK0001']);
    expect(res.failedCodes).toEqual(['CK0001']);
    expect(res.directCodes).toEqual(['CK0003']);
    expect(res.cascadeCodes).toEqual(['CK0004', 'CK0005']);
    expect(res.depthByCode.get('CK0001')).toBe(0);
    expect(res.depthByCode.get('CK0003')).toBe(1);
    expect(res.depthByCode.get('CK0004')).toBe(2);
    expect(res.depthByCode.get('CK0005')).toBe(3);
    expect(res.depthByCode.get('CK0006')).toBeUndefined();
    expect(res.depthByCode.get('CK0007')).toBeUndefined();
    expect(res.maxDepth).toBe(3);
    expect(res.totalAffectedCh).toBe(192);
    expect(res.impactedByPeriod).toEqual([
      { periodo: 2, codes: ['CK0003'], ch: 64 },
      { periodo: 3, codes: ['CK0004'], ch: 64 },
      { periodo: 4, codes: ['CK0005'], ch: 64 },
    ]);
    expect(res.edges).toEqual([
      { from: 'CK0001', to: 'CK0003', kind: 'pre', wave: 1 },
      { from: 'CK0003', to: 'CK0004', kind: 'pre', wave: 2 },
      { from: 'CK0004', to: 'CK0005', kind: 'pre', wave: 3 },
    ]);

    // Simulação múltipla (CK0001 + CK0002): agora o OR de CK0006 e o requisito de CK0008 também bloqueiam
    const multi = simulateFailureCascade(courses, ['CK0001', 'CK0002']);
    expect(multi.directCodes).toEqual(['CK0003', 'CK0006', 'CK0008']);
    expect(multi.cascadeCodes).toEqual(['CK0004', 'CK0005']);
  });

  it('renderiza logo oficial UFC, tokens info e botão Simular reprovação no Shadow DOM', () => {
    expect(THEME_TOKENS.dark.info).toBeTruthy();
    expect(THEME_TOKENS.dark['info-soft']).toBeTruthy();
    expect(THEME_TOKENS.light.info).toBeTruthy();
    expect(THEME_TOKENS.light['info-soft']).toBeTruthy();

    const doc = new DOMParser().parseFromString('<html><body></body></html>', 'text/html');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    const courses = computeEffectiveStatuses([
      {
        codigo: 'CB0705',
        nome: 'CALCULO II',
        displayName: 'Cálculo Fundamental II',
        ch: 64,
        periodo: 2,
        natureza: 'OBRIGATORIA',
        rawStatus: 'cursando',
        effectiveStatus: 'cursando',
        prereqRaw: '',
        coreqRaw: '',
        equivRaw: 'CB0664 OU TL0006',
        prereqExpr: null,
        coreqExpr: null,
        equivCodes: ['CB0664', 'TL0006'],
        prereqCodes: [],
        coreqCodes: [],
        areaMeta: inferCourseMeta('CB0705', 'CALCULO II'),
      },
      {
        codigo: 'CB0707',
        nome: 'CALCULO III',
        displayName: 'Cálculo Fundamental III',
        ch: 64,
        periodo: 3,
        natureza: 'OBRIGATORIA',
        rawStatus: 'a_cursar',
        effectiveStatus: 'disponivel',
        prereqRaw: 'CB0705',
        coreqRaw: '',
        equivRaw: '',
        prereqExpr: parseRequirementExpr('CB0705'),
        coreqExpr: null,
        equivCodes: [],
        prereqCodes: ['CB0705'],
        coreqCodes: [],
        areaMeta: inferCourseMeta('CB0707', 'CALCULO III'),
      },
      {
        codigo: 'TI0173',
        nome: 'CONTROLE',
        displayName: 'Sistemas de Controle',
        ch: 64,
        periodo: 5,
        natureza: 'OBRIGATORIA',
        rawStatus: 'a_cursar',
        effectiveStatus: 'bloqueado',
        prereqRaw: 'CB0707',
        coreqRaw: '',
        equivRaw: '',
        prereqExpr: parseRequirementExpr('CB0707'),
        coreqExpr: null,
        equivCodes: [],
        prereqCodes: ['CB0707'],
        coreqCodes: [],
        areaMeta: inferCourseMeta('TI0173', 'CONTROLE'),
      },
    ]);

    mountProgressoCursoUI(doc, shadow, 'dark', vi.fn(), {
      student: {
        matricula: '000000',
        nome: 'DISCENTE TESTE',
        curso: 'ENGENHARIA DE COMPUTACAO',
        matriz: 'MTN',
        estrutura: '2024.1',
        portalHref: null,
      },
      periods: [2, 3, 5],
      courses,
      edges: [
        { from: 'CB0705', to: 'CB0707', kind: 'pre' },
        { from: 'CB0707', to: 'TI0173', kind: 'pre' },
      ],
      goals: { obrigatoriaCh: 192 },
      catalogSyncedAt: null,
      stats: {
        obrigatoriaTotalCh: 192,
        obrigatoriaConcluidaCh: 0,
        obrigatoriaEmCursoCh: 64,
        optativaConcluidaCh: 0,
        optativaEmCursoCh: 0,
      },
    });

    // Logo oficial full UFC no cabeçalho
    expect(shadow.querySelector('.pc-brand svg.ufc-logo-full')).not.toBeNull();

    // Abre o inspetor em CB0705
    shadow.querySelector<HTMLButtonElement>('.course-node[data-course-code="CB0705"]')?.click();
    const simBtn = shadow.querySelector<HTMLButtonElement>('[data-action="toggle-failure-sim"]');
    expect(simBtn?.textContent).toContain('Simular reprovação');
    expect(shadow.querySelectorAll('.equiv-chip')).toHaveLength(2);
    expect(shadow.querySelector('.sim-stats-grid')?.textContent).toContain('128h');

    // Ativa simulação de reprovação
    simBtn?.click();
    expect(shadow.querySelector('.sim-banner')).not.toBeNull();
    expect(
      shadow.querySelector('.course-node[data-course-code="CB0705"]')?.classList.contains('is-sim-failed'),
    ).toBe(true);
    expect(
      shadow.querySelector('.course-node[data-course-code="CB0707"]')?.classList.contains('is-sim-direct'),
    ).toBe(true);
    expect(
      shadow.querySelector('.course-node[data-course-code="TI0173"]')?.classList.contains('is-sim-cascade'),
    ).toBe(true);

    // Limpa simulação
    shadow.querySelector<HTMLButtonElement>('[data-action="clear-failure-sim"]')?.click();
    expect(shadow.querySelector('.sim-banner')).toBeNull();
    expect(
      shadow.querySelector('.course-node[data-course-code="TI0173"]')?.classList.contains('is-sim-cascade'),
    ).toBe(false);
  });
});
