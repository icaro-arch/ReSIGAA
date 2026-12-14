import { escHtml, ICONS } from '@/src/ui/design-tokens';
import { formatRequirementExpr, simulateFailureCascade } from '../prereq-engine';
import type {
  CurriculumCourse,
  EffectiveCourseStatus,
  FailureCascadeResult,
  ProgressoCursoModel,
} from '../types';

export type FlowchartDensity = 'comfortable' | 'compact' | 'fit';
export type StatusFilter = 'all' | EffectiveCourseStatus;

export interface FlowchartState {
  search: string;
  statusFilter: StatusFilter;
  density: FlowchartDensity;
  selectedCode: string | null;
  hoveredCode: string | null;
  simulatedFailedCodes: string[];
}

const STATUS_LABELS: Record<EffectiveCourseStatus, string> = {
  cursado: 'Cursada',
  cursando: 'Em curso',
  disponivel: 'Disponível',
  bloqueado: 'Bloqueada',
};

function matchesCourseFilter(
  course: CurriculumCourse,
  search: string,
  statusFilter: StatusFilter,
): boolean {
  if (statusFilter !== 'all' && course.effectiveStatus !== statusFilter) {
    return false;
  }
  if (!search) return true;
  const q = search.trim().toLowerCase();
  return (
    course.codigo.toLowerCase().includes(q) ||
    course.displayName.toLowerCase().includes(q) ||
    course.nome.toLowerCase().includes(q)
  );
}

function renderCourseCard(course: CurriculumCourse, matches: boolean, selected: boolean): string {
  const statusLabel = STATUS_LABELS[course.effectiveStatus];

  return `
    <button
      type="button"
      class="course-node is-${course.effectiveStatus}${matches ? '' : ' is-dimmed'}${selected ? ' is-selected' : ''}"
      data-course-code="${escHtml(course.codigo)}"
      aria-pressed="${selected ? 'true' : 'false'}"
    >
      <span class="course-rel-tag" data-rel-tag></span>
      <div class="course-name" title="${escHtml(course.displayName)}">${escHtml(course.displayName)}</div>
      <div class="course-meta-row">
        <span class="course-code-group">
          <span class="course-marker is-${course.effectiveStatus}" aria-hidden="true"></span>
          <span class="course-code">${escHtml(course.codigo)}</span>
        </span>
        <span class="course-ch">${course.ch > 0 ? `${course.ch}h` : '—'}</span>
      </div>
      <div class="course-foot">
        <span class="course-status-text">${statusLabel}</span>
      </div>
    </button>
  `;
}

function renderInspectorLinkRow(
  target: CurriculumCourse,
  waveDepth?: number,
): string {
  const periodLabel = target.natureza === 'OPTATIVA' ? 'Optativa' : `${target.periodo}º per.`;
  const waveHtml =
    waveDepth === 1
      ? `<span class="inspector-wave-pill is-direct">Bloqueada</span>`
      : waveDepth && waveDepth >= 2
        ? `<span class="inspector-wave-pill is-cascade">${waveDepth}º nível</span>`
        : '';

  return `
    <button type="button" class="inspector-link-row" data-jump-course="${escHtml(target.codigo)}">
      <span class="inspector-row-top">
        <span class="inspector-row-code">${escHtml(target.codigo)}</span>
        <span class="inspector-row-right">
          ${waveHtml}
          <span class="inspector-row-period">${periodLabel}</span>
          <span class="course-marker is-${target.effectiveStatus}" aria-hidden="true"></span>
        </span>
      </span>
      <span class="inspector-row-name">${escHtml(target.displayName)}</span>
    </button>
  `;
}

function renderInspector(
  model: ProgressoCursoModel,
  course: CurriculumCourse,
  state: FlowchartState,
  activeCascade: FailureCascadeResult | null,
): string {
  const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
  const dependents = model.edges
    .filter((e) => e.from === course.codigo)
    .map((e) => ({ edge: e, target: byCode.get(e.to) }))
    .filter((item): item is { edge: { from: string; to: string; kind: 'pre' | 'co' }; target: CurriculumCourse } =>
      Boolean(item.target),
    );

  const prereqList = course.prereqCodes
    .map((code) => byCode.get(code))
    .filter((c): c is CurriculumCourse => Boolean(c));

  const coreqList = course.coreqCodes
    .map((code) => byCode.get(code))
    .filter((c): c is CurriculumCourse => Boolean(c));

  const previewCascade = simulateFailureCascade(model.courses, [course.codigo]);
  const isThisSimFailed = state.simulatedFailedCodes.includes(course.codigo);
  const simDepthOnThis = activeCascade?.depthByCode.get(course.codigo);
  const cascadeList = previewCascade.cascadeCodes
    .map((code) => ({
      course: byCode.get(code),
      depth: previewCascade.depthByCode.get(code) ?? 2,
    }))
    .filter((item): item is { course: CurriculumCourse; depth: number } => Boolean(item.course));

  const simNote =
    previewCascade.allImpactedCodes.length > 0
      ? `Se reprovar aqui: <strong>${previewCascade.directCodes.length}</strong> ${previewCascade.directCodes.length === 1 ? 'direta' : 'diretas'} · <strong>${previewCascade.cascadeCodes.length}</strong> em cascata (${previewCascade.totalAffectedCh}h).`
      : 'Sem impacto na grade: não bloqueia outras disciplinas.';

  return `
    <aside class="inspector-card${isThisSimFailed ? ' is-sim-active' : ''}" aria-label="Detalhes do componente selecionado">
      <div class="inspector-head">
        <div class="inspector-head-copy">
          <div class="inspector-kicker">
            <span class="inspector-code-pill">${escHtml(course.codigo)}</span>
            <span class="inspector-nature">${course.natureza === 'OPTATIVA' ? 'Optativa' : 'Obrigatória'}</span>
          </div>
          <h3 class="inspector-title">${escHtml(course.displayName)}</h3>
        </div>
        <button type="button" class="pc-btn pc-btn-icon" data-action="close-inspector" aria-label="Fechar detalhes">
          ${ICONS.close}
        </button>
      </div>

      <div class="inspector-meta">
        <span class="inspector-badge is-${course.effectiveStatus}">${STATUS_LABELS[course.effectiveStatus]}</span>
        ${isThisSimFailed ? '<span class="inspector-badge is-sim-failed">Reprovada (sim.)</span>' : ''}
        <span>${course.ch > 0 ? `${course.ch}h` : 'CH n/d'}</span>
        <span>${course.natureza === 'OPTATIVA' ? 'Optativa' : `${course.periodo}º período`}</span>
      </div>

      <div class="inspector-sim-box">
        ${
          simDepthOnThis !== undefined && simDepthOnThis >= 1 && activeCascade
            ? `<div class="inspector-impact-callout">
                ${ICONS.alertTriangle}
                <span>${simDepthOnThis === 1 ? 'Bloqueada diretamente' : `Bloqueada em cascata (${simDepthOnThis}º nível)`} pela reprovação de ${escHtml(activeCascade.failedCodes.join(', '))}.</span>
              </div>`
            : ''
        }
        <button
          type="button"
          class="pc-btn pc-btn-sim${isThisSimFailed ? ' is-active' : ''}"
          data-action="toggle-failure-sim"
          data-course-code="${escHtml(course.codigo)}"
          aria-pressed="${isThisSimFailed ? 'true' : 'false'}"
        >
          ${isThisSimFailed ? ICONS.close : ICONS.alertTriangle}
          <span>${isThisSimFailed ? 'Cancelar simulação' : 'Simular reprovação'}</span>
        </button>
        <p class="inspector-sim-note">${simNote}</p>
        ${
          previewCascade.allImpactedCodes.length > 0
            ? `<div class="sim-stats-grid" aria-label="Resumo do impacto em cascata">
                <div class="sim-stat">
                  <span class="sim-stat-val is-direct">${previewCascade.directCodes.length}</span>
                  <span class="sim-stat-label">Diretas</span>
                </div>
                <div class="sim-stat">
                  <span class="sim-stat-val is-cascade">${previewCascade.cascadeCodes.length}</span>
                  <span class="sim-stat-label">Em cascata</span>
                </div>
                <div class="sim-stat">
                  <span class="sim-stat-val">${previewCascade.totalAffectedCh}h</span>
                  <span class="sim-stat-label">CH afetada</span>
                </div>
              </div>`
            : ''
        }
      </div>

      <div class="inspector-section">
        <span class="inspector-label">Pré-requisitos (${escHtml(formatRequirementExpr(course.prereqExpr))})</span>
        ${
          prereqList.length > 0
            ? `<div class="inspector-list">
                ${prereqList.map((pre) => renderInspectorLinkRow(pre)).join('')}
              </div>`
            : `<span class="pc-sync-note">Nenhum pré-requisito cadastrado.</span>`
        }
      </div>

      ${
        coreqList.length > 0
          ? `<div class="inspector-section">
              <span class="inspector-label">Correquisitos (${escHtml(formatRequirementExpr(course.coreqExpr))})</span>
              <div class="inspector-list">
                ${coreqList.map((co) => renderInspectorLinkRow(co)).join('')}
              </div>
            </div>`
          : ''
      }

      ${
        course.equivCodes.length > 0
          ? `<div class="inspector-section">
              <span class="inspector-label">Equivalências</span>
              <div class="equiv-chips">
                ${course.equivCodes.map((eq) => `<span class="equiv-chip">${escHtml(eq)}</span>`).join('')}
              </div>
              ${course.equivRaw ? `<span class="pc-sync-note">${escHtml(course.equivRaw)}</span>` : ''}
            </div>`
          : ''
      }

      <div class="inspector-section">
        <span class="inspector-label">Desbloqueia diretamente (${dependents.length})</span>
        ${
          dependents.length > 0
            ? `<div class="inspector-list">
                ${dependents
                  .map(({ target }) =>
                    renderInspectorLinkRow(
                      target,
                      isThisSimFailed ? previewCascade.depthByCode.get(target.codigo) : undefined,
                    ),
                  )
                  .join('')}
              </div>`
            : `<span class="pc-sync-note">Não é pré-requisito direto de outras disciplinas desta matriz.</span>`
        }
      </div>

      ${
        cascadeList.length > 0
          ? `<div class="inspector-section">
              <span class="inspector-label">Efeito em cascata · 2º+ nível (${cascadeList.length})</span>
              <div class="inspector-list is-scrollable">
                ${cascadeList
                  .map(({ course: target, depth }) => renderInspectorLinkRow(target, depth))
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        course.rawStatus === 'a_cursar'
          ? `<button type="button" class="pc-btn pc-btn-primary" data-action="plan-this-course" data-course-code="${escHtml(course.codigo)}">
              ${ICONS.plus}
              Planejar esta disciplina
            </button>`
          : ''
      }
    </aside>
  `;
}

export function renderFlowchartView(
  model: ProgressoCursoModel,
  state: FlowchartState,
  syncing: boolean,
): string {
  const mandatory = model.courses.filter((c) => c.natureza === 'OBRIGATORIA');
  const optatives = model.courses.filter((c) => c.natureza === 'OPTATIVA');
  const periods = model.periods.length > 0 ? model.periods : [1];
  const selectedCourse = state.selectedCode
    ? model.courses.find((c) => c.codigo === state.selectedCode) ?? null
    : null;
  const activeCascade =
    state.simulatedFailedCodes.length > 0
      ? simulateFailureCascade(model.courses, state.simulatedFailedCodes)
      : null;

  const densityClass =
    state.density === 'compact'
      ? 'is-compact'
      : state.density === 'fit'
        ? 'is-fit'
        : 'is-comfortable';

  const statusChips: Array<{ id: StatusFilter; label: string; dotClass?: string }> = [
    { id: 'all', label: 'Todas' },
    { id: 'cursado', label: 'Cursadas', dotClass: 'is-cursado' },
    { id: 'cursando', label: 'Em curso', dotClass: 'is-cursando' },
    { id: 'disponivel', label: 'Disponíveis', dotClass: 'is-disponivel' },
    { id: 'bloqueado', label: 'Bloqueadas', dotClass: 'is-bloqueado' },
  ];

  const columnsHtml = periods
    .map((period) => {
      const periodCourses = mandatory.filter((c) => c.periodo === period);
      let periodCh = 0;
      for (const c of periodCourses) {
        periodCh += Number(c.ch) || 0;
      }
      return `
        <section class="period-col" aria-label="${period}º período">
          <header class="period-header">
            <span class="period-title">${period}º período</span>
            <span class="period-ch">${periodCh}h</span>
          </header>
          <div class="period-cards">
            ${periodCourses
              .map((c) =>
                renderCourseCard(
                  c,
                  matchesCourseFilter(c, state.search, state.statusFilter),
                  state.selectedCode === c.codigo,
                ),
              )
              .join('')}
          </div>
        </section>
      `;
    })
    .join('');

  const filteredOptatives = optatives.filter((c) =>
    matchesCourseFilter(c, state.search, state.statusFilter),
  );

  const activeFocusCode = state.hoveredCode ?? state.selectedCode;
  const relatedOptCodes = new Set<string>();
  if (activeFocusCode) {
    for (const edge of model.edges) {
      if (edge.from === activeFocusCode) relatedOptCodes.add(edge.to);
      if (edge.to === activeFocusCode) relatedOptCodes.add(edge.from);
    }
  }

  const baseOptatives = filteredOptatives.length > 0 ? filteredOptatives : optatives;
  const relatedOptCount = activeFocusCode
    ? optatives.filter((o) => relatedOptCodes.has(o.codigo)).length
    : 0;

  return `
    <div class="fc-toolbar">
      <div class="fc-toolbar-left">
        <div class="pc-search-wrap">
          ${ICONS.search}
          <input
            type="search"
            class="pc-input"
            data-fc-search
            placeholder="Buscar disciplina ou código..."
            value="${escHtml(state.search)}"
            aria-label="Buscar disciplina no fluxograma"
          />
        </div>

        <div class="pc-filter-group" role="group" aria-label="Filtrar por situação">
          ${statusChips
            .map(
              (chip) => `
            <button
              type="button"
              class="pc-chip-btn${state.statusFilter === chip.id ? ' is-active' : ''}"
              data-status-filter="${chip.id}"
            >
              ${chip.dotClass ? `<span class="course-marker ${chip.dotClass}" aria-hidden="true"></span>` : ''}
              ${chip.label}
            </button>`,
            )
            .join('')}
        </div>
      </div>

      <div class="fc-toolbar-right">
        <div class="pc-density-group" role="group" aria-label="Densidade das colunas">
          <button type="button" class="pc-chip-btn${state.density === 'comfortable' ? ' is-active' : ''}" data-density="comfortable">Confortável</button>
          <button type="button" class="pc-chip-btn${state.density === 'compact' ? ' is-active' : ''}" data-density="compact">Compacto</button>
          <button type="button" class="pc-chip-btn${state.density === 'fit' ? ' is-active' : ''}" data-density="fit">Ajustar à tela</button>
        </div>

        <div class="pc-density-group" role="group" aria-label="Rolar períodos horizontalmente">
          <button type="button" class="pc-chip-btn" data-action="scroll-left" aria-label="Rolar períodos para a esquerda">
            ${ICONS.chevronLeft}
          </button>
          <button type="button" class="pc-chip-btn" data-action="scroll-right" aria-label="Rolar períodos para a direita">
            ${ICONS.chevronRight}
          </button>
        </div>
      </div>
    </div>

    <div class="fc-stage" data-fc-stage>
      ${
        activeCascade && activeCascade.failedCodes.length > 0
          ? `<section class="sim-banner" aria-label="Simulação de reprovação ativa">
              <div class="sim-banner-left">
                <span class="sim-banner-title">${ICONS.alertTriangle}<span>Simulação de reprovação</span></span>
                <div class="sim-banner-chips">
                  ${activeCascade.failedCodes
                    .map((code) => {
                      const cName = model.courses.find((c) => c.codigo === code)?.displayName ?? code;
                      return `<button type="button" class="sim-banner-chip" data-action="remove-failure-sim" data-course-code="${escHtml(code)}" title="Remover ${escHtml(cName)} da simulação">
                        <span>${escHtml(code)}</span>
                        ${ICONS.close}
                      </button>`;
                    })
                    .join('')}
                </div>
                <span class="sim-banner-summary">
                  ${activeCascade.directCodes.length} ${activeCascade.directCodes.length === 1 ? 'bloqueada diretamente' : 'bloqueadas diretamente'} · ${activeCascade.cascadeCodes.length} em cascata · ${activeCascade.totalAffectedCh}h afetadas
                </span>
              </div>
              <button type="button" class="pc-btn" data-action="clear-failure-sim">
                ${ICONS.close}
                Limpar simulação
              </button>
            </section>`
          : ''
      }
      <svg class="stage-edges-svg" data-stage-edges-svg aria-hidden="true"></svg>

      <div class="fc-workspace${selectedCourse ? ' has-inspector' : ''}">
        <div class="board-frame ${densityClass}" style="--period-count: ${periods.length};">
          <div class="board-legend" data-board-legend>
            <span class="board-legend-summary" data-legend-summary>
              Passe o mouse ou clique em uma disciplina para ver pré-requisitos e o que ela libera.
            </span>
            <div class="board-legend-items" data-legend-items aria-hidden="true">
              <span class="legend-pill"><span class="legend-swatch is-pre"></span>Pré-requisito</span>
              <span class="legend-pill"><span class="legend-swatch is-focus"></span>Em foco</span>
              <span class="legend-pill"><span class="legend-swatch is-post"></span>Libera depois</span>
            </div>
          </div>
          <div class="board-viewport" data-board-viewport>
            <div class="board-canvas" data-board-canvas>
              <svg class="edges-svg" data-edges-svg aria-hidden="true"></svg>
              <div class="board-columns">
                ${columnsHtml}
              </div>
            </div>
          </div>
        </div>

        ${selectedCourse ? renderInspector(model, selectedCourse, state, activeCascade) : ''}
      </div>

      <section class="optatives-panel" aria-label="Disciplinas optativas da matriz">
        <div class="optatives-head">
          <h2 data-optatives-title>Optativas do currículo (${optatives.length})${relatedOptCount > 0 && activeFocusCode ? ` · ${relatedOptCount} ligada${relatedOptCount > 1 ? 's' : ''} a ${escHtml(activeFocusCode)}` : ''}</h2>
          <button
            type="button"
            class="pc-btn"
            data-action="sync-catalog"
            ${syncing ? 'disabled' : ''}
          >
            ${ICONS.refresh}
            ${syncing ? 'Sincronizando currículo...' : model.catalogSyncedAt ? 'Atualizar optativas' : 'Carregar optativas da matriz'}
          </button>
        </div>
        ${
          optatives.length > 0
            ? `<div class="optatives-grid">
                ${baseOptatives
                  .map((c) =>
                    renderCourseCard(
                      c,
                      matchesCourseFilter(c, state.search, state.statusFilter),
                      state.selectedCode === c.codigo,
                    ),
                  )
                  .join('')}
              </div>`
            : `<div class="optative-empty">
                <span>Nenhuma optativa listada nesta página do SIGAA. Carregue o catálogo da Estrutura Curricular para listar todas as optativas, equivalências e metas de horas.</span>
              </div>`
        }
      </section>
    </div>
  `;
}

/**
 * Atualiza destaque de hover/seleção e redesenha as curvas SVG sob demanda.
 */
export function updateFlowchartHighlightsAndEdges(
  shadow: ShadowRoot,
  model: ProgressoCursoModel,
  state: FlowchartState,
): void {
  const courseByCode = new Map(model.courses.map((c) => [c.codigo, c]));
  const allCards = shadow.querySelectorAll<HTMLElement>('.course-node[data-course-code]');
  const legendSummary = shadow.querySelector<HTMLElement>('[data-legend-summary]');
  const legendItems = shadow.querySelector<HTMLElement>('[data-legend-items]');
  const optTitle = shadow.querySelector<HTMLElement>('[data-optatives-title]');
  const boardSvg = shadow.querySelector<SVGSVGElement>('[data-edges-svg]');
  const canvas = shadow.querySelector<HTMLElement>('[data-board-canvas]');
  const stage = shadow.querySelector<HTMLElement>('[data-fc-stage]');
  const stageSvg = shadow.querySelector<SVGSVGElement>('[data-stage-edges-svg]');
  const viewport = shadow.querySelector<HTMLElement>('[data-board-viewport]');

  // Modo Simulação de Reprovação em Cascata ativo
  if (state.simulatedFailedCodes.length > 0) {
    const cascade = simulateFailureCascade(model.courses, state.simulatedFailedCodes);

    for (const card of allCards) {
      const code = card.getAttribute('data-course-code') ?? '';
      if (!code) continue;

      card.classList.remove(
        'is-related-pre',
        'is-related-post',
        'is-graph-dimmed',
        'is-sim-failed',
        'is-sim-direct',
        'is-sim-cascade',
      );
      card.classList.toggle('is-selected', code === (state.selectedCode ?? ''));

      const tagEl = card.querySelector<HTMLElement>('[data-rel-tag]');
      const depth = cascade.depthByCode.get(code);

      if (depth === 0) {
        card.classList.add('is-sim-failed');
        if (tagEl) tagEl.textContent = 'Reprovada (sim.)';
      } else if (depth === 1) {
        card.classList.add('is-sim-direct');
        if (tagEl) tagEl.textContent = 'Bloqueada';
      } else if (depth !== undefined && depth >= 2) {
        card.classList.add('is-sim-cascade');
        if (tagEl) tagEl.textContent = `Cascata · ${depth}º nível`;
      } else {
        card.classList.add('is-graph-dimmed');
        if (tagEl) tagEl.textContent = '';
      }
    }

    if (legendSummary) {
      legendSummary.textContent =
        cascade.allImpactedCodes.length > 0
          ? `Simulação (${cascade.failedCodes.join(', ')}) · ${cascade.directCodes.length} direta(s) · ${cascade.cascadeCodes.length} em cascata · até ${cascade.maxDepth}º nível`
          : `Simulação (${cascade.failedCodes.join(', ')}) · nenhuma outra disciplina bloqueada`;
    }

    if (legendItems) {
      legendItems.innerHTML = `
        <span class="legend-pill"><span class="legend-swatch is-sim-failed"></span>Reprovada (sim.)</span>
        <span class="legend-pill"><span class="legend-swatch is-sim-direct"></span>Bloqueio direto</span>
        <span class="legend-pill"><span class="legend-swatch is-sim-cascade"></span>Efeito cascata</span>
      `;
    }

    if (optTitle) {
      const totalOpts = model.courses.filter((c) => c.natureza === 'OPTATIVA').length;
      let impactedOpts = 0;
      for (const code of cascade.allImpactedCodes) {
        if (courseByCode.get(code)?.natureza === 'OPTATIVA') impactedOpts++;
      }
      optTitle.textContent =
        impactedOpts > 0
          ? `Optativas do currículo (${totalOpts}) · ${impactedOpts} bloqueada${impactedOpts > 1 ? 's' : ''} na simulação`
          : `Optativas do currículo (${totalOpts})`;
    }

    if (stageSvg) stageSvg.innerHTML = '';
    if (!boardSvg || !canvas) return;

    const boardCardByCode = new Map<string, HTMLElement>();
    for (const card of canvas.querySelectorAll<HTMLElement>('.course-node[data-course-code]')) {
      const code = card.getAttribute('data-course-code');
      if (code) boardCardByCode.set(code, card);
    }

    const canvasRect = canvas.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) {
      boardSvg.innerHTML = '';
      return;
    }

    boardSvg.setAttribute('width', `${Math.ceil(canvas.scrollWidth)}`);
    boardSvg.setAttribute('height', `${Math.ceil(canvas.scrollHeight)}`);

    const simDefs = `
      <defs>
        <marker id="pc-arrow-sim-direct" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--danger)" />
        </marker>
        <marker id="pc-arrow-sim-cascade" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--warning)" />
        </marker>
      </defs>
    `;

    const simPaths: string[] = [];
    const simDots: string[] = [];

    for (const edge of cascade.edges) {
      const fromEl = boardCardByCode.get(edge.from);
      const toEl = boardCardByCode.get(edge.to);
      if (!fromEl || !toEl) continue;

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      if (fromRect.width === 0 || toRect.width === 0) continue;

      let x1 = fromRect.right - canvasRect.left;
      let y1 = fromRect.top - canvasRect.top + fromRect.height / 2;
      let x2 = toRect.left - canvasRect.left - 3;
      let y2 = toRect.top - canvasRect.top + toRect.height / 2;
      let d = '';

      if (Math.abs(fromRect.left - toRect.left) < 16) {
        const topToBottom = fromRect.top <= toRect.top;
        x1 = fromRect.left - canvasRect.left + fromRect.width / 2;
        y1 = (topToBottom ? fromRect.bottom : fromRect.top) - canvasRect.top;
        x2 = toRect.left - canvasRect.left + toRect.width / 2;
        y2 = (topToBottom ? toRect.top - 3 : toRect.bottom + 3) - canvasRect.top;
        const dy = Math.max(14, Math.abs(y2 - y1) * 0.45) * (topToBottom ? 1 : -1);
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        const spanX = Math.abs(x2 - x1);
        const dx = Math.max(24, spanX * 0.44);
        const arcY = spanX > 240 && Math.abs(y2 - y1) < 28 ? (y1 % 2 < 1 ? -16 : 16) : 0;
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${(y1 + arcY).toFixed(1)}, ${(x2 - dx).toFixed(1)} ${(y2 + arcY).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }

      const isDirect = edge.wave === 1;
      let cls = 'edge-path';
      if (edge.kind === 'co') cls += ' is-co';
      cls += isDirect ? ' is-sim-direct' : ' is-sim-cascade';
      const marker = isDirect ? 'url(#pc-arrow-sim-direct)' : 'url(#pc-arrow-sim-cascade)';
      simPaths.push(`<path class="${cls}" d="${d}" marker-end="${marker}" />`);
      simDots.push(`<circle class="edge-anchor ${isDirect ? 'is-sim-direct' : 'is-sim-cascade'}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" />`);
    }

    boardSvg.innerHTML = `${simDefs}${simPaths.join('')}${simDots.join('')}`;
    return;
  }

  // Modo padrão: destaque de pré-requisitos e dependentes em hover/seleção
  const activeCode = state.hoveredCode ?? state.selectedCode;
  const relatedPre = new Set<string>();
  const relatedPost = new Set<string>();

  if (activeCode) {
    for (const edge of model.edges) {
      if (edge.to === activeCode) relatedPre.add(edge.from);
      if (edge.from === activeCode) relatedPost.add(edge.to);
    }
  }

  for (const card of allCards) {
    const code = card.getAttribute('data-course-code') ?? '';
    if (!code) continue;

    card.classList.remove(
      'is-related-pre',
      'is-related-post',
      'is-graph-dimmed',
      'is-sim-failed',
      'is-sim-direct',
      'is-sim-cascade',
    );
    const isSelected = code === (activeCode ?? '');
    card.classList.toggle('is-selected', isSelected);

    const tagEl = card.querySelector<HTMLElement>('[data-rel-tag]');
    if (!activeCode) {
      if (tagEl) tagEl.textContent = '';
      continue;
    }

    if (isSelected) {
      if (tagEl) tagEl.textContent = 'Em foco';
    } else if (relatedPre.has(code)) {
      card.classList.add('is-related-pre');
      if (tagEl) tagEl.textContent = 'Pré-req.';
    } else if (relatedPost.has(code)) {
      card.classList.add('is-related-post');
      if (tagEl) tagEl.textContent = 'Libera';
    } else {
      card.classList.add('is-graph-dimmed');
      if (tagEl) tagEl.textContent = '';
    }
  }

  if (legendItems) {
    legendItems.innerHTML = `
      <span class="legend-pill"><span class="legend-swatch is-pre"></span>Pré-requisito</span>
      <span class="legend-pill"><span class="legend-swatch is-focus"></span>Em foco</span>
      <span class="legend-pill"><span class="legend-swatch is-post"></span>Libera depois</span>
    `;
  }

  if (legendSummary) {
    if (!activeCode) {
      legendSummary.textContent =
        'Passe o mouse ou clique em uma disciplina para ver pré-requisitos e o que ela libera.';
    } else {
      const preCount = relatedPre.size;
      let postObg = 0;
      let postOpt = 0;
      for (const code of relatedPost) {
        if (courseByCode.get(code)?.natureza === 'OPTATIVA') postOpt++;
        else postObg++;
      }
      const postParts: string[] = [];
      if (postObg > 0) postParts.push(`${postObg} obrigatória${postObg > 1 ? 's' : ''}`);
      if (postOpt > 0) postParts.push(`${postOpt} optativa${postOpt > 1 ? 's' : ''}`);
      const postText = postParts.length > 0 ? `libera ${postParts.join(' e ')}` : 'não libera outras';
      const preText =
        preCount > 0 ? `${preCount} pré-requisito${preCount > 1 ? 's' : ''}` : 'sem pré-requisitos';
      legendSummary.textContent = `${activeCode} · ${preText} · ${postText}`;
    }
  }

  if (optTitle) {
    const totalOpts = model.courses.filter((c) => c.natureza === 'OPTATIVA').length;
    let relOpts = 0;
    if (activeCode) {
      for (const c of model.courses) {
        if (c.natureza === 'OPTATIVA' && (relatedPre.has(c.codigo) || relatedPost.has(c.codigo))) {
          relOpts++;
        }
      }
    }
    optTitle.textContent =
      relOpts > 0 && activeCode
        ? `Optativas do currículo (${totalOpts}) · ${relOpts} ligada${relOpts > 1 ? 's' : ''} a ${activeCode}`
        : `Optativas do currículo (${totalOpts})`;
  }

  const focusedCourse = activeCode ? courseByCode.get(activeCode) : undefined;
  if (!activeCode || !focusedCourse) {
    if (boardSvg) boardSvg.innerHTML = '';
    if (stageSvg) stageSvg.innerHTML = '';
    return;
  }

  // Modo Optativa em foco: desenha no SVG do estágio conectando pré-requisitos (obrigatórias ou optativas) e dependentes
  if (focusedCourse.natureza === 'OPTATIVA') {
    if (boardSvg) boardSvg.innerHTML = '';
    if (!stage || !stageSvg) return;

    const stageRect = stage.getBoundingClientRect();
    if (stageRect.width === 0 || stageRect.height === 0) {
      stageSvg.innerHTML = '';
      return;
    }

    const vpRect = viewport?.getBoundingClientRect() ?? null;
    const boardCardByCode = new Map<string, HTMLElement>();
    const optCardByCode = new Map<string, HTMLElement>();

    if (canvas) {
      for (const card of canvas.querySelectorAll<HTMLElement>('.course-node[data-course-code]')) {
        const code = card.getAttribute('data-course-code');
        if (code) boardCardByCode.set(code, card);
      }
    }
    const optGrid = stage.querySelector('.optatives-panel');
    if (optGrid) {
      for (const card of optGrid.querySelectorAll<HTMLElement>('.course-node[data-course-code]')) {
        const code = card.getAttribute('data-course-code');
        if (code) optCardByCode.set(code, card);
      }
    }

    stageSvg.setAttribute('width', `${Math.ceil(stage.scrollWidth)}`);
    stageSvg.setAttribute('height', `${Math.ceil(stage.scrollHeight)}`);

    const stageDefs = `
      <defs>
        <marker id="pc-stage-arrow-pre" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--warning)" />
        </marker>
        <marker id="pc-stage-arrow-post" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--tertiary)" />
        </marker>
      </defs>
    `;

    const paths: string[] = [];
    const dots: string[] = [];

    const isVisibleInViewport = (rect: DOMRect) =>
      !vpRect || (rect.right >= vpRect.left + 8 && rect.left <= vpRect.right - 8);

    for (const edge of model.edges) {
      const isPreIn = edge.to === activeCode;
      const isPostOut = edge.from === activeCode;
      if (!isPreIn && !isPostOut) continue;

      const fromBoardEl = boardCardByCode.get(edge.from);
      const fromOptEl = optCardByCode.get(edge.from);
      const toBoardEl = boardCardByCode.get(edge.to);
      const toOptEl = optCardByCode.get(edge.to);

      const fromEl = fromOptEl ?? fromBoardEl;
      const toEl = toOptEl ?? toBoardEl;
      if (!fromEl || !toEl) continue;

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      if (fromRect.width === 0 || toRect.width === 0) continue;

      const fromInBoard = !fromOptEl && Boolean(fromBoardEl);
      const toInBoard = !toOptEl && Boolean(toBoardEl);
      if (fromInBoard && !isVisibleInViewport(fromRect)) continue;
      if (toInBoard && !isVisibleInViewport(toRect)) continue;

      let x1 = 0;
      let y1 = 0;
      let x2 = 0;
      let y2 = 0;
      let d = '';

      if (fromInBoard && !toInBoard) {
        // Obrigatória no quadro superior -> Optativa abaixo
        x1 = fromRect.left - stageRect.left + fromRect.width / 2;
        y1 = fromRect.bottom - stageRect.top;
        x2 = toRect.left - stageRect.left + toRect.width / 2;
        y2 = toRect.top - stageRect.top - 4;
        const dy = Math.max(36, Math.abs(y2 - y1) * 0.45);
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else if (!fromInBoard && toInBoard) {
        // Optativa abaixo -> Obrigatória superior
        x1 = fromRect.left - stageRect.left + fromRect.width / 2;
        y1 = fromRect.top - stageRect.top;
        x2 = toRect.left - stageRect.left + toRect.width / 2;
        y2 = toRect.bottom - stageRect.top + 4;
        const dy = Math.max(36, Math.abs(y2 - y1) * 0.45);
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 - dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 + dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        // Optativa <-> Optativa dentro da grade
        const cy1 = fromRect.top - stageRect.top + fromRect.height / 2;
        const cy2 = toRect.top - stageRect.top + toRect.height / 2;
        if (Math.abs(cy2 - cy1) < 36) {
          const leftToRight = fromRect.left <= toRect.left;
          x1 = (leftToRight ? fromRect.right : fromRect.left) - stageRect.left;
          y1 = cy1;
          x2 = (leftToRight ? toRect.left - 4 : toRect.right + 4) - stageRect.left;
          y2 = cy2;
          const dx = Math.max(20, Math.abs(x2 - x1) * 0.45) * (leftToRight ? 1 : -1);
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        } else {
          const topToBottom = cy1 < cy2;
          x1 = fromRect.left - stageRect.left + fromRect.width / 2;
          y1 = (topToBottom ? fromRect.bottom : fromRect.top) - stageRect.top;
          x2 = toRect.left - stageRect.left + toRect.width / 2;
          y2 = (topToBottom ? toRect.top - 4 : toRect.bottom + 4) - stageRect.top;
          const dy = Math.max(20, Math.abs(y2 - y1) * 0.45) * (topToBottom ? 1 : -1);
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }
      }

      let cls = 'edge-path';
      if (edge.kind === 'co') cls += ' is-co';
      cls += isPreIn ? ' is-prereq-in' : ' is-unlock-out';
      const marker = isPreIn ? 'url(#pc-stage-arrow-pre)' : 'url(#pc-stage-arrow-post)';
      paths.push(`<path class="${cls}" d="${d}" marker-end="${marker}" />`);
      dots.push(`<circle class="edge-anchor ${isPreIn ? 'is-prereq-in' : 'is-unlock-out'}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" />`);
    }

    stageSvg.innerHTML = `${stageDefs}${paths.join('')}${dots.join('')}`;
    return;
  }

  // Modo Obrigatória em foco: limpa stageSvg e traça apenas entre obrigatórias dentro de boardSvg
  if (stageSvg) stageSvg.innerHTML = '';
  if (!boardSvg || !canvas) return;

  const boardCardByCode = new Map<string, HTMLElement>();
  for (const card of canvas.querySelectorAll<HTMLElement>('.course-node[data-course-code]')) {
    const code = card.getAttribute('data-course-code');
    if (code) boardCardByCode.set(code, card);
  }

  const canvasRect = canvas.getBoundingClientRect();
  if (canvasRect.width === 0 || canvasRect.height === 0) {
    boardSvg.innerHTML = '';
    return;
  }

  boardSvg.setAttribute('width', `${Math.ceil(canvas.scrollWidth)}`);
  boardSvg.setAttribute('height', `${Math.ceil(canvas.scrollHeight)}`);

  const defs = `
    <defs>
      <marker id="pc-arrow-pre" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--warning)" />
      </marker>
      <marker id="pc-arrow-post" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--tertiary)" />
      </marker>
    </defs>
  `;

  const activePaths: string[] = [];
  const anchorDots: string[] = [];

  for (const edge of model.edges) {
    const isPreIn = edge.to === activeCode;
    const isUnlockOut = edge.from === activeCode;
    if (!isPreIn && !isUnlockOut) continue;

    const fromEl = boardCardByCode.get(edge.from);
    const toEl = boardCardByCode.get(edge.to);
    if (!fromEl || !toEl) continue;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    if (fromRect.width === 0 || toRect.width === 0) continue;

    const x1 = fromRect.right - canvasRect.left;
    const y1 = fromRect.top - canvasRect.top + fromRect.height / 2;
    const x2 = toRect.left - canvasRect.left - 3;
    const y2 = toRect.top - canvasRect.top + toRect.height / 2;

    const spanX = Math.abs(x2 - x1);
    const dx = Math.max(24, spanX * 0.44);
    const arcY = spanX > 240 && Math.abs(y2 - y1) < 28 ? (y1 % 2 < 1 ? -16 : 16) : 0;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${(y1 + arcY).toFixed(1)}, ${(x2 - dx).toFixed(1)} ${(y2 + arcY).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    let cls = 'edge-path';
    if (edge.kind === 'co') cls += ' is-co';

    if (isPreIn) {
      cls += ' is-prereq-in';
      activePaths.push(`<path class="${cls}" d="${d}" marker-end="url(#pc-arrow-pre)" />`);
      anchorDots.push(`<circle class="edge-anchor is-prereq-in" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" />`);
    } else {
      cls += ' is-unlock-out';
      activePaths.push(`<path class="${cls}" d="${d}" marker-end="url(#pc-arrow-post)" />`);
      anchorDots.push(`<circle class="edge-anchor is-unlock-out" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" />`);
    }
  }

  boardSvg.innerHTML = `${defs}${activePaths.join('')}${anchorDots.join('')}`;
}
