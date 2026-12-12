import { escHtml, ICONS } from '@/src/ui/design-tokens';
import { formatRequirementExpr, validateCoursePlacement } from '../prereq-engine';
import type { CurriculumCourse, ProgressoCursoModel, SavedPlan } from '../types';

export type PlannerCatalogTab = 'mandatory' | 'optative' | 'all';

export interface PlannerUiState {
  search: string;
  catalogTab: PlannerCatalogTab;
  armedCourseCode: string | null;
  hoveredPlannedCode: string | null;
  showCurrentSim: boolean;
  feedback: { kind: 'info' | 'error' | 'success'; text: string } | null;
}

export function findEarliestValidSemester(
  courseCode: string,
  plan: SavedPlan,
  coursesByCode: ReadonlyMap<string, CurriculumCourse>,
): number | null {
  const failedSet = new Set(plan.failedCurrentCodes ?? []);
  for (let i = 0; i < plan.semesters.length; i++) {
    const res = validateCoursePlacement({
      courseCode,
      targetSemesterIdx: i,
      semesters: plan.semesters,
      coursesByCode,
      maxCh: plan.maxCh,
      failedCurrentCodes: failedSet,
    });
    if (res.ok) return i;
  }
  return null;
}

interface TrayMeta {
  cls: 'is-ready' | 'is-plan-ready' | 'is-opt-ready' | 'is-retake' | 'is-locked' | 'is-planned';
  hint: string;
  marker: 'cursado' | 'cursando' | 'disponivel' | 'bloqueado';
  rank: number;
}

function resolveTrayMeta(
  course: CurriculumCourse,
  plan: SavedPlan,
  coursesByCode: ReadonlyMap<string, CurriculumCourse>,
  plannedLabel: string | undefined,
  failedSet: ReadonlySet<string>,
): TrayMeta {
  if (plannedLabel) {
    return {
      cls: 'is-planned',
      hint: `Alocada no ${plannedLabel}`,
      marker: course.effectiveStatus,
      rank: 5,
    };
  }

  const isRetake = course.rawStatus === 'cursando' && failedSet.has(course.codigo);
  const earliest = findEarliestValidSemester(course.codigo, plan, coursesByCode);
  if (earliest !== null) {
    const semLabel = plan.semesters[earliest]?.label ?? `${earliest + 1}º semestre`;
    if (isRetake) {
      return {
        cls: 'is-retake',
        hint: earliest === 0 ? 'Refazer · Disponível agora' : `Refazer · ${semLabel}`,
        marker: 'disponivel',
        rank: 0,
      };
    }
    if (course.natureza === 'OPTATIVA') {
      return {
        cls: 'is-opt-ready',
        hint: earliest === 0 ? 'Optativa pronta' : `Optativa · ${semLabel}`,
        marker: 'disponivel',
        rank: earliest === 0 ? 2 : 3,
      };
    }
    if (earliest === 0) {
      return {
        cls: 'is-ready',
        hint: 'Disponível agora',
        marker: 'disponivel',
        rank: 1,
      };
    }
    return {
      cls: 'is-plan-ready',
      hint: `Pronta no ${semLabel}`,
      marker: 'disponivel',
      rank: 2,
    };
  }

  // Semestre de referência (último disponível no plano) para resumir motivo real do bloqueio
  const checkIdx = Math.max(0, plan.semesters.length - 1);
  const check = validateCoursePlacement({
    courseCode: course.codigo,
    targetSemesterIdx: checkIdx,
    semesters: plan.semesters,
    coursesByCode,
    maxCh: plan.maxCh,
    failedCurrentCodes: failedSet,
  });

  if (check.reason === 'ch') {
    return {
      cls: 'is-locked',
      hint: `Semestres cheios (${plan.maxCh}h)`,
      marker: 'bloqueado',
      rank: 4,
    };
  }
  if (check.missingPrereqs && check.missingPrereqs.length > 0) {
    return {
      cls: 'is-locked',
      hint: `Falta: ${check.missingPrereqs.join(', ')}`,
      marker: 'bloqueado',
      rank: 4,
    };
  }
  if (check.missingCoreqs && check.missingCoreqs.length > 0) {
    return {
      cls: 'is-locked',
      hint: `Correq.: ${check.missingCoreqs.join(', ')}`,
      marker: 'bloqueado',
      rank: 4,
    };
  }

  const fallbackPre = course.prereqExpr ? `Pré: ${formatRequirementExpr(course.prereqExpr)}` : 'Bloqueada';
  return {
    cls: 'is-locked',
    hint: fallbackPre,
    marker: 'bloqueado',
    rank: 4,
  };
}

export function renderPlannerView(
  model: ProgressoCursoModel,
  plan: SavedPlan,
  allPlans: SavedPlan[],
  uiState: PlannerUiState,
  syncing: boolean,
): string {
  const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
  const failedSet = new Set(plan.failedCurrentCodes ?? []);
  const startSemester = plan.startSemester ?? 1;
  const plannedSemesterByCode = new Map<string, string>();
  let totalPlannedCh = 0;
  let totalObgPlanned = 0;
  let totalOptPlanned = 0;

  for (const sem of plan.semesters) {
    for (const code of sem.courses) {
      plannedSemesterByCode.set(code, sem.label);
      const c = byCode.get(code);
      totalPlannedCh += c?.ch ?? 0;
      if (c?.natureza === 'OPTATIVA') totalOptPlanned++;
      else totalObgPlanned++;
    }
  }

  const emCursoCourses = model.courses
    .filter((c) => c.rawStatus === 'cursando')
    .sort((a, b) => a.periodo - b.periodo || a.codigo.localeCompare(b.codigo));
  const cursadasCount = model.courses.filter((c) => c.rawStatus === 'cursado').length;
  const failedCount = emCursoCourses.filter((c) => failedSet.has(c.codigo)).length;
  const passingCount = emCursoCourses.length - failedCount;

  // Inclui a_cursar + disciplinas em curso que o aluno marcou para refazer
  const remaining = model.courses.filter(
    (c) => c.rawStatus === 'a_cursar' || (c.rawStatus === 'cursando' && failedSet.has(c.codigo)),
  );
  const query = uiState.search.trim().toLowerCase();

  const trayEntries = remaining
    .filter((c) => {
      if (uiState.catalogTab === 'mandatory' && c.natureza !== 'OBRIGATORIA') return false;
      if (uiState.catalogTab === 'optative' && c.natureza !== 'OPTATIVA') return false;
      if (!query) return true;
      return (
        c.codigo.toLowerCase().includes(query) ||
        c.displayName.toLowerCase().includes(query) ||
        c.nome.toLowerCase().includes(query)
      );
    })
    .map((course) => ({
      course,
      meta: resolveTrayMeta(course, plan, byCode, plannedSemesterByCode.get(course.codigo), failedSet),
    }))
    .sort(
      (a, b) =>
        a.meta.rank - b.meta.rank ||
        a.course.periodo - b.course.periodo ||
        a.course.codigo.localeCompare(b.course.codigo),
    );

  const readyCount = trayEntries.filter((e) => e.meta.rank <= 3).length;
  const optCount = remaining.filter((c) => c.natureza === 'OPTATIVA').length;

  const feedbackHtml = uiState.feedback
    ? `<div class="planner-feedback${uiState.feedback.kind === 'error' ? ' is-error' : uiState.feedback.kind === 'success' ? ' is-success' : ''}" role="status" aria-live="polite">
        <span class="planner-feedback-body">
          ${uiState.feedback.kind === 'error' ? ICONS.alertTriangle : uiState.feedback.kind === 'success' ? ICONS.check : ICONS.sliders}
          <span>${escHtml(uiState.feedback.text)}</span>
        </span>
        <button type="button" class="mini-icon-btn" data-action="dismiss-feedback" aria-label="Fechar aviso">
          ${ICONS.close}
        </button>
      </div>`
    : '';

  const startOptions = Array.from({ length: 12 }, (_, idx) => {
    const num = idx + 1;
    return `<option value="${num}"${num === startSemester ? ' selected' : ''}>${num}º semestre</option>`;
  }).join('');

  const currentSimPanelHtml =
    uiState.showCurrentSim && emCursoCourses.length > 0
      ? `<section class="current-sim-panel" aria-label="Simular reprovação nas disciplinas em curso">
          <div class="current-sim-head">
            <span>O SIGAA mostra ${emCursoCourses.length} disciplina${emCursoCourses.length > 1 ? 's' : ''} em curso. Clique se precisar simular reprovação e replanejar:</span>
            <button type="button" class="mini-icon-btn" data-action="toggle-current-sim" aria-label="Fechar simulação do semestre atual">
              ${ICONS.close}
            </button>
          </div>
          <div class="sim-chips-grid">
            ${emCursoCourses
              .map((c) => {
                const isFailing = failedSet.has(c.codigo);
                return `
                  <button
                    type="button"
                    class="sim-course-chip${isFailing ? ' is-failing' : ''}"
                    data-toggle-fail-course="${escHtml(c.codigo)}"
                    aria-pressed="${isFailing ? 'true' : 'false'}"
                  >
                    <span class="sim-chip-info">
                      <span class="course-name">${escHtml(c.displayName)}</span>
                      <span class="course-code">${escHtml(c.codigo)} · ${c.ch}h</span>
                    </span>
                    <span class="sim-chip-state">
                      ${isFailing ? ICONS.close : ICONS.check}
                      ${isFailing ? 'Refazer' : 'Passando'}
                    </span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const baseSigaaText = `Base SIGAA: ${cursadasCount} cursadas · ${passingCount} em curso${failedCount > 0 ? ` · ${failedCount} para refazer` : ''}`;
  const legendSummary = uiState.armedCourseCode
    ? `Bloco ${uiState.armedCourseCode} selecionado — escolha um semestre abaixo para encaixar.`
    : `${baseSigaaText} — arraste blocos ou clique em + para montar a partir do ${startSemester}º semestre.`;

  return `
    <div class="planner-toolbar">
      <div class="planner-toolbar-group">
        <label class="planner-ch-field">
          <span>Plano:</span>
          <select class="pc-select" data-plan-select aria-label="Selecionar planejamento salvo">
            ${allPlans
              .map(
                (p) =>
                  `<option value="${escHtml(p.id)}"${p.id === plan.id ? ' selected' : ''}>${escHtml(p.name)}</option>`,
              )
              .join('')}
          </select>
        </label>

        <button type="button" class="pc-btn" data-action="new-plan">
          ${ICONS.plus}
          Novo
        </button>

        <button
          type="button"
          class="pc-btn"
          data-action="delete-plan"
          ${allPlans.length <= 1 ? 'disabled title="Mantenha pelo menos 1 plano salvo"' : 'title="Excluir plano atual"'}
        >
          ${ICONS.trash}
          Excluir
        </button>

        <button type="button" class="pc-btn" data-action="clear-plan">
          Limpar
        </button>
      </div>

      <div class="planner-toolbar-group">
        <label class="planner-ch-field">
          <span>A partir do:</span>
          <select class="pc-select" data-start-sem-select aria-label="Semestre inicial do planejamento">
            ${startOptions}
          </select>
        </label>

        ${
          emCursoCourses.length > 0
            ? `<button
                type="button"
                class="pc-btn${failedCount > 0 ? ' pc-btn-danger' : uiState.showCurrentSim ? ' pc-btn-primary' : ''}"
                data-action="toggle-current-sim"
                aria-expanded="${uiState.showCurrentSim ? 'true' : 'false'}"
              >
                ${ICONS.sliders}
                ${failedCount > 0 ? `Refazer (${failedCount})` : `Em curso (${emCursoCourses.length})`}
              </button>`
            : ''
        }

        <span class="planner-summary-pill">${totalPlannedCh}h · ${totalObgPlanned} obrig. · ${totalOptPlanned} opt.</span>

        <label class="planner-ch-field">
          <span>Máx./sem.:</span>
          <input
            type="number"
            class="pc-input planner-ch-input"
            data-max-ch-input
            min="64"
            max="960"
            step="16"
            value="${plan.maxCh}"
            aria-label="Carga horária máxima por semestre"
          />
          <span>h</span>
        </label>

        <button type="button" class="pc-btn" data-action="sync-catalog" ${syncing ? 'disabled' : ''}>
          ${ICONS.refresh}
          ${syncing ? 'Sincronizando...' : model.catalogSyncedAt ? 'Atualizar optativas' : 'Carregar optativas'}
        </button>
      </div>
    </div>

    ${currentSimPanelHtml}
    ${feedbackHtml}

    <div class="planner-layout">
      <aside class="planner-sidebar" aria-label="Blocos de disciplinas para arrastar">
        <div class="pc-search-wrap">
          ${ICONS.search}
          <input
            type="search"
            class="pc-input"
            style="width: 100%;"
            data-planner-search
            placeholder="Buscar bloco ou código..."
            value="${escHtml(uiState.search)}"
            aria-label="Filtrar blocos para planejar"
          />
        </div>

        <div class="pc-filter-group" role="tablist" aria-label="Tipo de bloco">
          <button type="button" class="pc-chip-btn${uiState.catalogTab === 'mandatory' ? ' is-active' : ''}" data-catalog-tab="mandatory">Obrigatórias</button>
          <button type="button" class="pc-chip-btn${uiState.catalogTab === 'optative' ? ' is-active' : ''}" data-catalog-tab="optative">Optativas (${optCount})</button>
          <button type="button" class="pc-chip-btn${uiState.catalogTab === 'all' ? ' is-active' : ''}" data-catalog-tab="all">Todas</button>
        </div>

        <div class="planner-tray-meta">
          <span>${trayEntries.length} disciplinas</span>
          <span>${readyCount} prontas para encaixar</span>
        </div>

        ${
          uiState.catalogTab === 'optative' && optCount === 0
            ? `<div style="display:flex; flex-direction:column; gap:8px; padding:6px 2px;">
                <span class="pc-sync-note">As optativas ainda não foram carregadas para esta matriz.</span>
                <button type="button" class="pc-btn" data-action="sync-catalog" ${syncing ? 'disabled' : ''}>
                  ${ICONS.refresh}
                  ${syncing ? 'Sincronizando...' : 'Carregar optativas da matriz'}
                </button>
              </div>`
            : ''
        }

        <div class="planner-catalog-list">
          ${
            trayEntries.length > 0
              ? trayEntries
                  .map(({ course, meta }) =>
                    renderTrayCard(course, meta, uiState.armedCourseCode === course.codigo),
                  )
                  .join('')
              : `<p class="pc-sync-note" style="padding: 12px 4px; margin: 0;">Nenhuma disciplina encontrada para este filtro.</p>`
          }
        </div>
      </aside>

      <section class="planner-board-frame" aria-label="Grade de semestres no estilo fluxograma">
        <div class="board-legend">
          <span class="board-legend-summary" data-planner-legend-summary>${escHtml(legendSummary)}</span>
          <div class="board-legend-items" aria-hidden="true">
            <span class="legend-pill"><span class="legend-swatch is-ready"></span>Obrigatória</span>
            <span class="legend-pill"><span class="legend-swatch is-plan-ready"></span>Liberada no plano</span>
            <span class="legend-pill"><span class="legend-swatch is-opt"></span>Optativa</span>
            <span class="legend-pill"><span class="legend-swatch is-locked"></span>Bloqueada</span>
          </div>
        </div>

        <div class="planner-board-viewport">
          <div class="planner-board-canvas" data-planner-canvas>
            <svg class="edges-svg" data-planner-edges-svg aria-hidden="true"></svg>
            <div class="planner-columns">
              ${plan.semesters
                .map((sem, idx) =>
                  renderSemesterColumn(sem, idx, plan.semesters.length, plan, byCode, uiState.armedCourseCode),
                )
                .join('')}
              <button type="button" class="sem-add-col" data-action="add-semester">
                ${ICONS.plus}
                <span>Adicionar semestre</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderTrayCard(
  course: CurriculumCourse,
  meta: TrayMeta,
  isArmed: boolean,
): string {
  const isPlanned = meta.cls === 'is-planned';
  const chText = course.ch > 0 ? `${course.ch}h` : '—';
  return `
    <div
      class="tray-card ${meta.cls}${isArmed ? ' is-armed' : ''}"
      draggable="${isPlanned ? 'false' : 'true'}"
      data-drag-course="${escHtml(course.codigo)}"
    >
      <div class="tray-card-top">
        <button
          type="button"
          class="tray-arm-trigger"
          data-arm-course="${escHtml(course.codigo)}"
          ${isPlanned ? 'disabled' : ''}
          aria-pressed="${isArmed ? 'true' : 'false'}"
          title="Clique para selecionar e escolher o semestre, ou arraste para a grade"
        >
          <span class="tray-grip" aria-hidden="true">${ICONS.grip}</span>
          <span class="course-name">${escHtml(course.displayName)}</span>
        </button>
        ${
          !isPlanned
            ? `<button
                type="button"
                class="mini-icon-btn"
                data-quick-add-btn="${escHtml(course.codigo)}"
                aria-label="Encaixar ${escHtml(course.codigo)} automaticamente"
                title="Encaixar no primeiro semestre válido"
              >
                ${ICONS.plus}
              </button>`
            : ''
        }
      </div>
      <div class="course-meta-row">
        <span class="course-code-group">
          <span class="course-marker is-${meta.marker}" aria-hidden="true"></span>
          <span class="course-code">${escHtml(course.codigo)}</span>
        </span>
        <span class="course-ch">${chText} · ${course.natureza === 'OPTATIVA' ? 'Opt.' : `${course.periodo}º per.`}</span>
      </div>
      <div class="tray-card-foot">
        <span class="tray-status-label">${escHtml(meta.hint)}</span>
      </div>
    </div>
  `;
}

function renderSemesterColumn(
  sem: SavedPlan['semesters'][number],
  semIdx: number,
  totalSemesters: number,
  plan: SavedPlan,
  byCode: ReadonlyMap<string, CurriculumCourse>,
  armedCourseCode: string | null,
): string {
  let semCh = 0;
  for (const code of sem.courses) {
    semCh += Number(byCode.get(code)?.ch) || 0;
  }
  const ratio = plan.maxCh > 0 ? Math.min(100, Math.round((semCh / plan.maxCh) * 100)) : 0;
  const isOver = plan.maxCh > 0 && semCh > plan.maxCh;

  let dropZoneHtml = `<div class="sem-drop-zone" data-drop-preview="${semIdx}">Arraste um bloco para cá</div>`;
  if (armedCourseCode) {
    const check = validateCoursePlacement({
      courseCode: armedCourseCode,
      targetSemesterIdx: semIdx,
      semesters: plan.semesters,
      coursesByCode: byCode,
      maxCh: plan.maxCh,
      failedCurrentCodes: new Set(plan.failedCurrentCodes ?? []),
    });
    const armedCh = byCode.get(armedCourseCode)?.ch ?? 0;
    const btnText = check.ok
      ? `Colocar ${armedCourseCode} (${semCh + armedCh}h / ${plan.maxCh}h)`
      : check.reason === 'ch'
        ? `Excede ${plan.maxCh}h`
        : 'Falta pré-requisito';
    dropZoneHtml = `
      <button
        type="button"
        class="sem-place-btn"
        data-place-in-sem="${semIdx}"
        ${check.ok ? '' : `disabled title="${escHtml(check.message ?? '')}"`}
      >
        ${btnText}
      </button>
    `;
  }

  return `
    <article
      class="sem-col"
      data-semester-drop="${semIdx}"
      aria-label="${escHtml(sem.label)}"
    >
      <header class="sem-col-head">
        <div>
          <h3 class="sem-col-title">${escHtml(sem.label)}</h3>
          <span class="sem-ch-pill${isOver ? ' is-over' : ''}">${semCh}h / ${plan.maxCh}h</span>
        </div>
        ${
          totalSemesters > 1
            ? `<button
                type="button"
                class="mini-icon-btn"
                data-remove-semester="${semIdx}"
                aria-label="Remover ${escHtml(sem.label)}"
                title="Remover semestre"
              >
                ${ICONS.trash}
              </button>`
            : ''
        }
      </header>

      <div class="pc-bar-track" aria-hidden="true">
        <div class="${isOver ? 'pc-bar-doing' : 'pc-bar-done'}" style="width: ${ratio}%;"></div>
      </div>

      ${
        sem.courses.length > 0
          ? `<div class="sem-course-list">
              ${sem.courses
                .map((code) => renderPlannedNode(code, semIdx, totalSemesters, sem.label, byCode.get(code)))
                .join('')}
            </div>`
          : ''
      }

      ${dropZoneHtml}
    </article>
  `;
}

function renderPlannedNode(
  code: string,
  semIdx: number,
  totalSemesters: number,
  semLabel: string,
  course: CurriculumCourse | undefined,
): string {
  const displayName = course?.displayName ?? code;
  const ch = course?.ch ?? 0;
  const optClass = course?.natureza === 'OPTATIVA' ? ' is-optativa' : '';

  return `
    <div
      class="plan-node${optClass}"
      draggable="true"
      data-planned-code="${escHtml(code)}"
      data-drag-course="${escHtml(code)}"
      data-from-sem-idx="${semIdx}"
    >
      <span class="course-rel-tag" data-rel-tag></span>
      <div class="plan-node-top">
        <div class="plan-node-title">
          <span class="tray-grip" aria-hidden="true">${ICONS.grip}</span>
          <div class="course-name">${escHtml(displayName)}</div>
        </div>
        <div class="plan-node-controls">
          <button
            type="button"
            class="mini-icon-btn"
            data-move-course="${escHtml(code)}"
            data-from-sem="${semIdx}"
            data-to-sem="${semIdx - 1}"
            ${semIdx === 0 ? 'disabled' : ''}
            aria-label="Mover ${escHtml(code)} para o semestre anterior"
            title="Semestre anterior"
          >
            ${ICONS.chevronLeft}
          </button>
          <button
            type="button"
            class="mini-icon-btn"
            data-move-course="${escHtml(code)}"
            data-from-sem="${semIdx}"
            data-to-sem="${semIdx + 1}"
            ${semIdx >= totalSemesters - 1 ? 'disabled' : ''}
            aria-label="Mover ${escHtml(code)} para o próximo semestre"
            title="Próximo semestre"
          >
            ${ICONS.chevronRight}
          </button>
          <button
            type="button"
            class="mini-icon-btn"
            data-remove-course="${escHtml(code)}"
            data-from-sem="${semIdx}"
            aria-label="Remover ${escHtml(code)} de ${escHtml(semLabel)}"
            title="Remover do semestre"
          >
            ${ICONS.close}
          </button>
        </div>
      </div>
      <div class="course-meta-row">
        <span class="course-code">${escHtml(code)}</span>
        <span class="course-ch">${ch}h</span>
      </div>
    </div>
  `;
}

/**
 * Destaca dependências diretas e desenha setas SVG entre quadradinhos planejados no hover.
 */
export function updatePlannerHighlightsAndEdges(
  shadow: ShadowRoot,
  model: ProgressoCursoModel,
  uiState: PlannerUiState,
): void {
  const activeCode = uiState.hoveredPlannedCode;
  const canvas = shadow.querySelector<HTMLElement>('[data-planner-canvas]');
  const svg = shadow.querySelector<SVGSVGElement>('[data-planner-edges-svg]');
  if (!canvas || !svg) return;

  const nodeByCode = new Map<string, HTMLElement>();
  for (const el of canvas.querySelectorAll<HTMLElement>('.plan-node[data-planned-code]')) {
    const code = el.getAttribute('data-planned-code');
    if (code) nodeByCode.set(code, el);
  }

  const relatedPre = new Set<string>();
  const relatedPost = new Set<string>();
  if (activeCode) {
    for (const edge of model.edges) {
      if (!nodeByCode.has(edge.from) || !nodeByCode.has(edge.to)) continue;
      if (edge.to === activeCode) relatedPre.add(edge.from);
      if (edge.from === activeCode) relatedPost.add(edge.to);
    }
  }

  for (const [code, el] of nodeByCode) {
    el.classList.remove('is-selected', 'is-related-pre', 'is-related-post', 'is-graph-dimmed');
    const tagEl = el.querySelector<HTMLElement>('[data-rel-tag]');
    if (!activeCode) {
      if (tagEl) tagEl.textContent = '';
      continue;
    }
    if (code === activeCode) {
      el.classList.add('is-selected');
      if (tagEl) tagEl.textContent = 'Em foco';
    } else if (relatedPre.has(code)) {
      el.classList.add('is-related-pre');
      if (tagEl) tagEl.textContent = 'Pré-req.';
    } else if (relatedPost.has(code)) {
      el.classList.add('is-related-post');
      if (tagEl) tagEl.textContent = 'Libera';
    } else {
      el.classList.add('is-graph-dimmed');
      if (tagEl) tagEl.textContent = '';
    }
  }

  if (!activeCode) {
    svg.innerHTML = '';
    return;
  }

  const canvasRect = canvas.getBoundingClientRect();
  if (canvasRect.width === 0 || canvasRect.height === 0) {
    svg.innerHTML = '';
    return;
  }

  svg.setAttribute('width', `${Math.ceil(canvas.scrollWidth)}`);
  svg.setAttribute('height', `${Math.ceil(canvas.scrollHeight)}`);

  const defs = `
    <defs>
      <marker id="pc-plan-arrow-pre" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--warning)" />
      </marker>
      <marker id="pc-plan-arrow-post" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--tertiary)" />
      </marker>
    </defs>
  `;

  const paths: string[] = [];
  const dots: string[] = [];
  for (const edge of model.edges) {
    const isPreIn = edge.to === activeCode;
    const isPostOut = edge.from === activeCode;
    if (!isPreIn && !isPostOut) continue;

    const fromEl = nodeByCode.get(edge.from);
    const toEl = nodeByCode.get(edge.to);
    if (!fromEl || !toEl) continue;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    if (fromRect.width === 0 || toRect.width === 0) continue;

    const x1 = fromRect.right - canvasRect.left;
    const y1 = fromRect.top - canvasRect.top + fromRect.height / 2;
    const x2 = toRect.left - canvasRect.left - 3;
    const y2 = toRect.top - canvasRect.top + toRect.height / 2;
    const dx = Math.max(20, Math.abs(x2 - x1) * 0.44);
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    const cls = isPreIn ? 'is-prereq-in' : 'is-unlock-out';
    const marker = isPreIn ? 'url(#pc-plan-arrow-pre)' : 'url(#pc-plan-arrow-post)';
    paths.push(`<path class="edge-path ${cls}" d="${d}" marker-end="${marker}" />`);
    dots.push(`<circle class="edge-anchor ${cls}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.8" />`);
  }

  svg.innerHTML = `${defs}${paths.join('')}${dots.join('')}`;
}
