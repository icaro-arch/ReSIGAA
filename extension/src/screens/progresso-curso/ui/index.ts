import { triggerClick } from '@/src/core/jsf-bridge';
import { escHtml, ICONS, type ThemeName, UFC_LOGO_SVG } from '@/src/ui/design-tokens';
import { parseProgressoCurso } from '../parser';
import {
  createDefaultPlan,
  loadCurriculumCatalog,
  loadPlannerStore,
  mergeCatalogIntoModel,
  relabelSemesters,
  savePlannerStore,
  syncEstruturaCurricular,
} from '../curriculum-cache';
import { buildPlanStorageKey } from '../parser';
import {
  inferStartingSemester,
  pruneInvalidPlannedCourses,
  validateCoursePlacement,
  validateCourseRemoval,
  validatePlanAfterMove,
} from '../prereq-engine';
import type { PlannerStore, ProgressoCursoModel, SavedPlan } from '../types';
import {
  type FlowchartDensity,
  type FlowchartState,
  renderFlowchartView,
  type StatusFilter,
  updateFlowchartHighlightsAndEdges,
} from './flowchart-view';
import {
  findEarliestValidSemester,
  type PlannerCatalogTab,
  type PlannerUiState,
  renderPlannerView,
  updatePlannerHighlightsAndEdges,
} from './planner-view';
import { PROGRESSO_CURSO_CSS } from './styles';

interface PersistedUiState {
  activeTab: 'flowchart' | 'planner';
  fcState: FlowchartState;
  plannerUi: PlannerUiState;
}

const cleanupByShadow = new WeakMap<ShadowRoot, () => void>();
const persistedStateByShadow = new WeakMap<ShadowRoot, PersistedUiState>();

export function mountProgressoCursoUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: ThemeName,
  onToggleTheme: () => void,
  initialModel?: ProgressoCursoModel,
): void {
  cleanupByShadow.get(shadow)?.();
  shadow.host.setAttribute('data-theme', theme);

  let model: ProgressoCursoModel = initialModel ?? parseProgressoCurso(doc);
  const existingUi = persistedStateByShadow.get(shadow);
  let activeTab: 'flowchart' | 'planner' = existingUi?.activeTab ?? 'flowchart';
  let syncing = false;
  let syncFeedback: string | null = null;

  const fcState: FlowchartState = {
    search: existingUi?.fcState?.search ?? '',
    statusFilter: existingUi?.fcState?.statusFilter ?? 'all',
    density: existingUi?.fcState?.density ?? 'comfortable',
    selectedCode: existingUi?.fcState?.selectedCode ?? null,
    hoveredCode: existingUi?.fcState?.hoveredCode ?? null,
    simulatedFailedCodes: existingUi?.fcState?.simulatedFailedCodes ?? [],
  };

  const defaultStartSemester = inferStartingSemester(model.courses);
  const defaultPlan = createDefaultPlan('Plano principal', defaultStartSemester);
  let plannerStore: PlannerStore = {
    version: 1,
    activePlanId: defaultPlan.id,
    plans: [defaultPlan],
  };

  const plannerUi: PlannerUiState = existingUi?.plannerUi ?? {
    search: '',
    catalogTab: 'mandatory',
    armedCourseCode: null,
    hoveredPlannedCode: null,
    showCurrentSim: false,
    feedback: null,
  };

  const saveUiSnapshot = () => {
    persistedStateByShadow.set(shadow, { activeTab, fcState, plannerUi });
  };
  saveUiSnapshot();

  let draggingPayload: { code: string; fromSemIdx: number | null } | null = null;
  let destroyed = false;

  const planKey = buildPlanStorageKey(
    model.student.matricula,
    model.student.curso,
    model.student.estrutura,
  );

  function getActivePlan(): SavedPlan {
    return (
      plannerStore.plans.find((p) => p.id === plannerStore.activePlanId) ??
      plannerStore.plans[0] ??
      createDefaultPlan('Plano principal', defaultStartSemester)
    );
  }

  function updateActivePlan(updater: (plan: SavedPlan) => SavedPlan): void {
    const active = getActivePlan();
    const updated = { ...updater(active), updatedAt: Date.now() };
    plannerStore = {
      ...plannerStore,
      plans: plannerStore.plans.map((p) => (p.id === active.id ? updated : p)),
    };
    void savePlannerStore(planKey, plannerStore);
  }

  function render(preserveFocusSelector?: string, caretPos?: number | null): void {
    if (destroyed) return;
    saveUiSnapshot();
    const prevBoardScrollLeft =
      shadow.querySelector<HTMLElement>('[data-board-viewport]')?.scrollLeft ?? 0;
    const plan = getActivePlan();
    const obgGoal = model.goals.obrigatoriaCh ?? model.stats.obrigatoriaTotalCh;
    const optGoal = model.goals.optativaMinimaCh;
    const obgDonePct = obgGoal > 0 ? Math.min(100, Math.round((model.stats.obrigatoriaConcluidaCh / obgGoal) * 100)) : 0;
    const obgDoingPct =
      obgGoal > 0
        ? Math.min(100 - obgDonePct, Math.round((model.stats.obrigatoriaEmCursoCh / obgGoal) * 100))
        : 0;

    const optDone = model.stats.optativaConcluidaCh;
    const optDoing = model.stats.optativaEmCursoCh;
    const optDonePct = optGoal && optGoal > 0 ? Math.min(100, Math.round((optDone / optGoal) * 100)) : 0;
    const optDoingPct =
      optGoal && optGoal > 0
        ? Math.min(100 - optDonePct, Math.round((optDoing / optGoal) * 100))
        : 0;

    const subtitleParts = [model.student.curso, model.student.matriz, model.student.estrutura]
      .filter(Boolean)
      .join(' · ');

    const nextTheme = shadow.host.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

    shadow.innerHTML = `
      <style>${PROGRESSO_CURSO_CSS}</style>
      <div class="pc-shell">
        <header class="pc-topbar-wrap">
          <div class="pc-topbar">
            <div class="pc-brand">
              <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
              <span class="brand-divider" aria-hidden="true"></span>
              <div class="pc-title-group">
                <h1 class="pc-title">Progresso no Curso</h1>
                <p class="pc-subtitle">${escHtml(subtitleParts || 'Fluxograma e planejamento curricular')}</p>
              </div>
            </div>

            <nav class="pc-mode-tabs" role="tablist" aria-label="Modos de visualização">
              <button
                type="button"
                role="tab"
                class="pc-tab-btn${activeTab === 'flowchart' ? ' is-active' : ''}"
                aria-selected="${activeTab === 'flowchart' ? 'true' : 'false'}"
                data-view-tab="flowchart"
              >
                ${ICONS.layers}
                Fluxograma
              </button>
              <button
                type="button"
                role="tab"
                class="pc-tab-btn${activeTab === 'planner' ? ' is-active' : ''}"
                aria-selected="${activeTab === 'planner' ? 'true' : 'false'}"
                data-view-tab="planner"
              >
                ${ICONS.calendar}
                Novo planejamento
              </button>
            </nav>

            <div class="pc-actions">
              <button
                type="button"
                class="pc-btn pc-btn-icon"
                data-action="toggle-theme"
                aria-label="Alternar tema claro/escuro"
                title="Alternar tema"
              >
                ${nextTheme === 'dark' ? ICONS.sun : ICONS.moon}
              </button>
              <button type="button" class="pc-btn" data-action="go-portal">
                ${ICONS.arrowLeft}
                Portal do Discente
              </button>
            </div>
          </div>
        </header>

        <main class="pc-main">
          ${
            activeTab === 'flowchart'
              ? `<section class="pc-summary-bar" aria-label="Resumo de integralização curricular">
                  <div class="pc-metrics">
                    <div class="pc-metric">
                      <div class="pc-metric-label">
                        <span>Obrigatórias</span>
                        <span class="pc-metric-val">${model.stats.obrigatoriaConcluidaCh}h${model.stats.obrigatoriaEmCursoCh > 0 ? ` (+${model.stats.obrigatoriaEmCursoCh}h)` : ''} / ${obgGoal}h</span>
                      </div>
                      <div class="pc-bar-track" aria-hidden="true">
                        <div class="pc-bar-done" style="width: ${obgDonePct}%;"></div>
                        <div class="pc-bar-doing" style="width: ${obgDoingPct}%;"></div>
                      </div>
                    </div>

                    <div class="pc-metric">
                      <div class="pc-metric-label">
                        <span>Optativas</span>
                        <span class="pc-metric-val">${optDone}h${optDoing > 0 ? ` (+${optDoing}h)` : ''}${optGoal ? ` / ${optGoal}h` : ''}</span>
                      </div>
                      ${
                        optGoal
                          ? `<div class="pc-bar-track" aria-hidden="true">
                              <div class="pc-bar-done" style="width: ${optDonePct}%;"></div>
                              <div class="pc-bar-doing" style="width: ${optDoingPct}%;"></div>
                            </div>`
                          : `<span class="pc-sync-note">${model.catalogSyncedAt ? 'Sem meta definida' : 'Meta após sincronizar'}</span>`
                      }
                    </div>

                    <div class="pc-metric">
                      <div class="pc-metric-label">
                        <span>Disciplinas</span>
                      </div>
                      <span class="pc-metric-val">
                        ${model.courses.filter((c) => c.effectiveStatus === 'cursado').length} cursadas ·
                        ${model.courses.filter((c) => c.effectiveStatus === 'disponivel').length} disponíveis
                      </span>
                    </div>
                  </div>

                  <div class="pc-sync-box">
                    ${syncFeedback ? `<span class="pc-sync-note">${escHtml(syncFeedback)}</span>` : ''}
                    <button type="button" class="pc-btn" data-action="sync-catalog" ${syncing ? 'disabled' : ''}>
                      ${ICONS.refresh}
                      ${syncing ? 'Sincronizando...' : model.catalogSyncedAt ? 'Atualizar currículo' : 'Sincronizar optativas'}
                    </button>
                  </div>
                </section>`
              : ''
          }

          ${
            activeTab === 'flowchart'
              ? renderFlowchartView(model, fcState, syncing)
              : renderPlannerView(model, plan, plannerStore.plans, plannerUi, syncing)
          }
        </main>
      </div>
    `;

    if (activeTab === 'flowchart') {
      const vp = shadow.querySelector<HTMLElement>('[data-board-viewport]');
      if (vp && prevBoardScrollLeft > 0) {
        vp.scrollLeft = prevBoardScrollLeft;
      }
      updateFlowchartHighlightsAndEdges(shadow, model, fcState);
    } else {
      const planSelect = shadow.querySelector<HTMLSelectElement>('[data-plan-select]');
      if (planSelect) planSelect.value = plan.id;
      const startSelect = shadow.querySelector<HTMLSelectElement>('[data-start-sem-select]');
      if (startSelect) startSelect.value = String(plan.startSemester ?? defaultStartSemester);
      updatePlannerHighlightsAndEdges(shadow, model, plannerUi);
    }

    if (preserveFocusSelector) {
      const target = shadow.querySelector<HTMLInputElement>(preserveFocusSelector);
      if (target) {
        target.focus();
        if (typeof caretPos === 'number') {
          try {
            target.setSelectionRange(caretPos, caretPos);
          } catch {
            // Ignora inputs que não suportam selectionRange
          }
        }
      }
    }
  }

  async function runSync(): Promise<void> {
    if (syncing) return;
    syncing = true;
    syncFeedback = 'Sincronizando estrutura curricular...';
    render();
    try {
      const catalog = await syncEstruturaCurricular(model, {
        onStatus: (msg) => {
          syncFeedback = msg;
          const noteEl = shadow.querySelector('.pc-sync-box .pc-sync-note');
          if (noteEl) noteEl.textContent = msg;
        },
      });
      model = mergeCatalogIntoModel(model, catalog);
      const optTotal = model.courses.filter((c) => c.natureza === 'OPTATIVA').length;
      syncFeedback = `Catálogo sincronizado (${optTotal} optativas).`;
    } catch (err) {
      syncFeedback = err instanceof Error ? err.message : 'Falha ao sincronizar estrutura.';
    } finally {
      syncing = false;
      render();
    }
  }

  function tryAddCourseToSemester(code: string, targetSemIdx: number, fromSemIdx: number | null): void {
    const plan = getActivePlan();
    const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
    const failedSet = new Set(plan.failedCurrentCodes ?? []);

    const validation =
      fromSemIdx !== null
        ? validatePlanAfterMove({
            courseCode: code,
            fromSemesterIdx: fromSemIdx,
            toSemesterIdx: targetSemIdx,
            semesters: plan.semesters,
            coursesByCode: byCode,
            maxCh: plan.maxCh,
            failedCurrentCodes: failedSet,
          })
        : validateCoursePlacement({
            courseCode: code,
            targetSemesterIdx: targetSemIdx,
            semesters: plan.semesters,
            coursesByCode: byCode,
            maxCh: plan.maxCh,
            failedCurrentCodes: failedSet,
          });

    if (!validation.ok) {
      plannerUi.feedback = {
        kind: 'error',
        text: validation.message ?? 'Não foi possível alocar esta disciplina neste semestre.',
      };
      render();
      return;
    }

    const course = byCode.get(code);
    updateActivePlan((current) => ({
      ...current,
      semesters: current.semesters.map((sem, idx) => {
        const filtered =
          fromSemIdx !== null && idx === fromSemIdx
            ? sem.courses.filter((c) => c !== code)
            : sem.courses;
        if (idx === targetSemIdx) {
          return { ...sem, courses: [...filtered, code] };
        }
        return { ...sem, courses: filtered };
      }),
    }));

    const targetLabel = getActivePlan().semesters[targetSemIdx]?.label ?? 'semestre';
    plannerUi.feedback = {
      kind: 'success',
      text: `${code}${course ? ` (${course.displayName})` : ''} adicionada em ${targetLabel}.`,
    };
    render();
  }

  function tryRemoveCourseFromSemester(code: string, fromSemIdx: number): void {
    const plan = getActivePlan();
    const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
    const cascadeErr = validateCourseRemoval({
      courseCode: code,
      fromSemesterIdx: fromSemIdx,
      semesters: plan.semesters,
      coursesByCode: byCode,
      failedCurrentCodes: new Set(plan.failedCurrentCodes ?? []),
    });

    if (cascadeErr) {
      plannerUi.feedback = { kind: 'error', text: cascadeErr.message };
      render();
      return;
    }

    updateActivePlan((current) => ({
      ...current,
      semesters: current.semesters.map((sem, idx) =>
        idx === fromSemIdx ? { ...sem, courses: sem.courses.filter((c) => c !== code) } : sem,
      ),
    }));

    plannerUi.feedback = {
      kind: 'info',
      text: `${code} removida do planejamento.`,
    };
    render();
  }

  const onClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const viewTabBtn = target.closest<HTMLElement>('[data-view-tab]');
    if (viewTabBtn) {
      const next = viewTabBtn.getAttribute('data-view-tab');
      if (next === 'flowchart' || next === 'planner') {
        activeTab = next;
        render();
      }
      return;
    }

    const actionBtn = target.closest<HTMLElement>('[data-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-action');
      if (action === 'toggle-theme') {
        onToggleTheme();
        return;
      }
      if (action === 'go-portal') {
        const origPortal = doc.querySelector<HTMLAnchorElement>('a[href*="verPortalDiscente"]');
        if (origPortal) triggerClick(origPortal, 'Portal do Discente');
        else doc.location.assign('/sigaa/verPortalDiscente.do');
        return;
      }
      if (action === 'sync-catalog') {
        void runSync();
        return;
      }
      if (action === 'close-inspector') {
        fcState.selectedCode = null;
        render();
        return;
      }
      if (action === 'toggle-failure-sim') {
        const code = actionBtn.getAttribute('data-course-code') ?? '';
        if (code) {
          const exists = fcState.simulatedFailedCodes.includes(code);
          fcState.simulatedFailedCodes = exists
            ? fcState.simulatedFailedCodes.filter((c) => c !== code)
            : [...fcState.simulatedFailedCodes, code];
          render();
        }
        return;
      }
      if (action === 'remove-failure-sim') {
        const code = actionBtn.getAttribute('data-course-code') ?? '';
        if (code) {
          fcState.simulatedFailedCodes = fcState.simulatedFailedCodes.filter((c) => c !== code);
          render();
        }
        return;
      }
      if (action === 'clear-failure-sim') {
        fcState.simulatedFailedCodes = [];
        render();
        return;
      }
      if (action === 'plan-this-course') {
        const code = actionBtn.getAttribute('data-course-code') ?? '';
        const course = model.courses.find((c) => c.codigo === code);
        activeTab = 'planner';
        plannerUi.catalogTab = course?.natureza === 'OPTATIVA' ? 'optative' : 'all';
        plannerUi.search = code;
        plannerUi.armedCourseCode = code || null;
        plannerUi.feedback = null;
        render();
        return;
      }
      if (action === 'dismiss-feedback') {
        plannerUi.feedback = null;
        render();
        return;
      }
      if (action === 'scroll-left' || action === 'scroll-right') {
        const vp = shadow.querySelector<HTMLElement>('[data-board-viewport]');
        if (vp) {
          vp.scrollBy({ left: action === 'scroll-left' ? -360 : 360, behavior: 'smooth' });
        }
        return;
      }
      if (action === 'add-semester') {
        updateActivePlan((plan) => {
          const start = plan.startSemester ?? defaultStartSemester;
          return {
            ...plan,
            semesters: relabelSemesters(
              [
                ...plan.semesters,
                {
                  id: `${plan.id}_s_${Date.now().toString(36)}`,
                  label: `${start + plan.semesters.length}º semestre`,
                  courses: [],
                },
              ],
              start,
            ),
          };
        });
        plannerUi.feedback = null;
        render();
        return;
      }
      if (action === 'new-plan') {
        const num = plannerStore.plans.length + 1;
        const nextPlan = createDefaultPlan(`Plano ${num}`, defaultStartSemester);
        plannerStore = {
          ...plannerStore,
          activePlanId: nextPlan.id,
          plans: [...plannerStore.plans, nextPlan],
        };
        void savePlannerStore(planKey, plannerStore);
        plannerUi.armedCourseCode = null;
        plannerUi.hoveredPlannedCode = null;
        plannerUi.feedback = { kind: 'info', text: `${nextPlan.name} criado.` };
        render();
        return;
      }
      if (action === 'delete-plan') {
        if (plannerStore.plans.length <= 1) return;
        const active = getActivePlan();
        const remainingPlans = plannerStore.plans.filter((p) => p.id !== active.id);
        const fallback = remainingPlans[0] ?? createDefaultPlan('Plano principal', defaultStartSemester);
        plannerStore = {
          ...plannerStore,
          activePlanId: fallback.id,
          plans: remainingPlans.length > 0 ? remainingPlans : [fallback],
        };
        void savePlannerStore(planKey, plannerStore);
        plannerUi.armedCourseCode = null;
        plannerUi.hoveredPlannedCode = null;
        plannerUi.feedback = { kind: 'info', text: `${active.name} excluído.` };
        render();
        return;
      }
      if (action === 'toggle-current-sim') {
        plannerUi.showCurrentSim = !plannerUi.showCurrentSim;
        render();
        return;
      }
      if (action === 'clear-plan') {
        updateActivePlan((plan) => ({
          ...plan,
          failedCurrentCodes: [],
          semesters: plan.semesters.map((s) => ({ ...s, courses: [] })),
        }));
        plannerUi.armedCourseCode = null;
        plannerUi.hoveredPlannedCode = null;
        plannerUi.feedback = null;
        render();
        return;
      }
    }

    const densityBtn = target.closest<HTMLElement>('[data-density]');
    if (densityBtn) {
      const d = densityBtn.getAttribute('data-density') as FlowchartDensity | null;
      if (d === 'comfortable' || d === 'compact' || d === 'fit') {
        fcState.density = d;
        render();
      }
      return;
    }

    const statusBtn = target.closest<HTMLElement>('[data-status-filter]');
    if (statusBtn) {
      const f = statusBtn.getAttribute('data-status-filter') as StatusFilter | null;
      if (f) {
        fcState.statusFilter = f;
        render();
      }
      return;
    }

    const catalogTabBtn = target.closest<HTMLElement>('[data-catalog-tab]');
    if (catalogTabBtn) {
      const tab = catalogTabBtn.getAttribute('data-catalog-tab') as PlannerCatalogTab | null;
      if (tab) {
        plannerUi.catalogTab = tab;
        render();
      }
      return;
    }

    const jumpBtn = target.closest<HTMLElement>('[data-jump-course]');
    if (jumpBtn) {
      const code = jumpBtn.getAttribute('data-jump-course');
      if (code) {
        fcState.selectedCode = code;
        fcState.hoveredCode = null;
        render();
        shadow.querySelector<HTMLElement>(`.course-node[data-course-code="${CSS.escape(code)}"]`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
      return;
    }

    const cardBtn = target.closest<HTMLElement>('.course-node[data-course-code]');
    if (cardBtn) {
      const code = cardBtn.getAttribute('data-course-code');
      if (code) {
        fcState.selectedCode = fcState.selectedCode === code ? null : code;
        render();
      }
      return;
    }

    const quickAddBtn = target.closest<HTMLElement>('[data-quick-add-btn]');
    if (quickAddBtn) {
      const code = quickAddBtn.getAttribute('data-quick-add-btn') ?? '';
      if (!code) return;
      const plan = getActivePlan();
      const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
      const earliestIdx = findEarliestValidSemester(code, plan, byCode);
      plannerUi.armedCourseCode = null;
      if (earliestIdx !== null) {
        tryAddCourseToSemester(code, earliestIdx, null);
      } else {
        // Dispara mensagem explícita de bloqueio avaliando contra o último semestre disponível
        tryAddCourseToSemester(code, Math.max(0, plan.semesters.length - 1), null);
      }
      return;
    }

    const armBtn = target.closest<HTMLElement>('[data-arm-course]');
    if (armBtn) {
      const code = armBtn.getAttribute('data-arm-course') ?? '';
      if (code) {
        plannerUi.armedCourseCode = plannerUi.armedCourseCode === code ? null : code;
        render();
      }
      return;
    }

    const placeBtn = target.closest<HTMLElement>('[data-place-in-sem]');
    if (placeBtn) {
      const idx = Number.parseInt(placeBtn.getAttribute('data-place-in-sem') ?? '-1', 10);
      const code = plannerUi.armedCourseCode;
      if (code && idx >= 0) {
        plannerUi.armedCourseCode = null;
        tryAddCourseToSemester(code, idx, null);
      }
      return;
    }

    const toggleFailBtn = target.closest<HTMLElement>('[data-toggle-fail-course]');
    if (toggleFailBtn) {
      const code = toggleFailBtn.getAttribute('data-toggle-fail-course') ?? '';
      if (!code) return;
      const active = getActivePlan();
      const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
      const nextFailed = new Set(active.failedCurrentCodes ?? []);
      const markingFail = !nextFailed.has(code);
      if (markingFail) nextFailed.add(code);
      else nextFailed.delete(code);

      const { semesters: prunedSemesters, removedCodes } = pruneInvalidPlannedCourses(
        active.semesters,
        byCode,
        nextFailed,
      );
      updateActivePlan((current) => ({
        ...current,
        failedCurrentCodes: [...nextFailed],
        semesters: prunedSemesters,
      }));
      plannerUi.armedCourseCode = null;
      const courseName = byCode.get(code)?.displayName ?? code;
      if (markingFail) {
        plannerUi.feedback = {
          kind: removedCodes.length > 0 ? 'info' : 'success',
          text:
            removedCodes.length > 0
              ? `${code} (${courseName}) marcada para refazer. Removidas da grade por dependência: ${removedCodes.join(', ')}.`
              : `${code} (${courseName}) marcada para refazer e liberada na bandeja.`,
        };
      } else {
        plannerUi.feedback = {
          kind: 'info',
          text:
            removedCodes.length > 0
              ? `${code} (${courseName}) restaurada como aprovada em curso (removida da grade planejada).`
              : `${code} (${courseName}) restaurada como em curso normal.`,
        };
      }
      render();
      return;
    }

    const removeSemBtn = target.closest<HTMLElement>('[data-remove-semester]');
    if (removeSemBtn) {
      const idx = Number.parseInt(removeSemBtn.getAttribute('data-remove-semester') ?? '-1', 10);
      const plan = getActivePlan();
      const targetSem = plan.semesters[idx];
      if (targetSem && plan.semesters.length > 1) {
        if (targetSem.courses.length > 0) {
          plannerUi.feedback = {
            kind: 'error',
            text: `Remova ou mova as disciplinas de "${targetSem.label}" antes de excluir este semestre.`,
          };
          render();
          return;
        }
        updateActivePlan((current) => ({
          ...current,
          semesters: relabelSemesters(
            current.semesters.filter((_, sIdx) => sIdx !== idx),
            current.startSemester ?? defaultStartSemester,
          ),
        }));
        plannerUi.feedback = null;
        render();
      }
      return;
    }

    const moveBtn = target.closest<HTMLElement>('[data-move-course]');
    if (moveBtn) {
      const code = moveBtn.getAttribute('data-move-course') ?? '';
      const fromSem = Number.parseInt(moveBtn.getAttribute('data-from-sem') ?? '-1', 10);
      const toSem = Number.parseInt(moveBtn.getAttribute('data-to-sem') ?? '-1', 10);
      if (code && fromSem >= 0 && toSem >= 0) {
        tryAddCourseToSemester(code, toSem, fromSem);
      }
      return;
    }

    const removeCourseBtn = target.closest<HTMLElement>('[data-remove-course]');
    if (removeCourseBtn) {
      const code = removeCourseBtn.getAttribute('data-remove-course') ?? '';
      const fromSem = Number.parseInt(removeCourseBtn.getAttribute('data-from-sem') ?? '-1', 10);
      if (code && fromSem >= 0) {
        tryRemoveCourseFromSemester(code, fromSem);
      }
    }
  };

  const onInput = (e: Event) => {
    const target = e.target as HTMLInputElement | null;
    if (!target) return;

    if (target.matches('[data-fc-search]')) {
      fcState.search = target.value;
      render('[data-fc-search]', target.selectionStart);
      return;
    }
    if (target.matches('[data-planner-search]')) {
      plannerUi.search = target.value;
      render('[data-planner-search]', target.selectionStart);
      return;
    }
  };

  const onChange = (e: Event) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement | null;
    if (!target) return;

    if (target.matches('[data-plan-select]')) {
      const nextId = target.value;
      if (plannerStore.plans.some((p) => p.id === nextId)) {
        plannerStore = { ...plannerStore, activePlanId: nextId };
        void savePlannerStore(planKey, plannerStore);
        plannerUi.armedCourseCode = null;
        plannerUi.hoveredPlannedCode = null;
        plannerUi.feedback = null;
        render();
      }
      return;
    }

    if (target.matches('[data-start-sem-select]')) {
      const parsed = Number.parseInt(target.value, 10);
      const nextStart = Number.isFinite(parsed) && parsed >= 1 && parsed <= 12 ? parsed : 1;
      updateActivePlan((plan) => ({
        ...plan,
        startSemester: nextStart,
        semesters: relabelSemesters(plan.semesters, nextStart),
      }));
      plannerUi.feedback = null;
      render();
      return;
    }

    if (target.matches('[data-max-ch-input]')) {
      const parsed = Number.parseInt(target.value, 10);
      const nextMax = Number.isFinite(parsed) ? Math.max(64, Math.min(960, parsed)) : 384;
      updateActivePlan((plan) => ({ ...plan, maxCh: nextMax }));
      plannerUi.feedback = { kind: 'info', text: `Limite por semestre ajustado para ${nextMax}h.` };
      render();
    }
  };

  const onMouseOver = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (activeTab === 'flowchart') {
      const card = target?.closest<HTMLElement>('.course-node[data-course-code]');
      const nextHover = card?.getAttribute('data-course-code') ?? null;
      if (nextHover && nextHover !== fcState.hoveredCode) {
        fcState.hoveredCode = nextHover;
        updateFlowchartHighlightsAndEdges(shadow, model, fcState);
      }
      return;
    }

    const plannedCard = target?.closest<HTMLElement>('.plan-node[data-planned-code]');
    const nextHover = plannedCard?.getAttribute('data-planned-code') ?? null;
    if (nextHover && nextHover !== plannerUi.hoveredPlannedCode) {
      plannerUi.hoveredPlannedCode = nextHover;
      updatePlannerHighlightsAndEdges(shadow, model, plannerUi);
    }
  };

  const onMouseOut = (e: Event) => {
    const mouseEvt = e as MouseEvent;
    const related = mouseEvt.relatedTarget as HTMLElement | null;

    if (activeTab === 'flowchart') {
      if (!fcState.hoveredCode) return;
      if (related?.closest?.('.course-node[data-course-code]')) return;
      fcState.hoveredCode = null;
      updateFlowchartHighlightsAndEdges(shadow, model, fcState);
      return;
    }

    if (!plannerUi.hoveredPlannedCode) return;
    if (related?.closest?.('.plan-node[data-planned-code]')) return;
    plannerUi.hoveredPlannedCode = null;
    updatePlannerHighlightsAndEdges(shadow, model, plannerUi);
  };

  const resetDropPreviews = () => {
    for (const el of shadow.querySelectorAll('.sem-col')) {
      el.classList.remove('is-drop-valid', 'is-drop-invalid');
      const preview = el.querySelector<HTMLElement>('[data-drop-preview]');
      if (preview) preview.textContent = 'Arraste um bloco para cá';
    }
  };

  const onDragStart = (e: Event) => {
    const dragEvt = e as DragEvent;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-drag-course]');
    if (!target) return;
    const code = target.getAttribute('data-drag-course') ?? '';
    const fromAttr = target.getAttribute('data-from-sem-idx');
    const fromSemIdx = fromAttr !== null ? Number.parseInt(fromAttr, 10) : null;
    if (!code) return;
    draggingPayload = { code, fromSemIdx };
    if (dragEvt.dataTransfer) {
      dragEvt.dataTransfer.effectAllowed = 'move';
      dragEvt.dataTransfer.setData('text/plain', JSON.stringify(draggingPayload));
    }
  };

  const onDragOver = (e: Event) => {
    const dragEvt = e as DragEvent;
    const col = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-semester-drop]');
    if (!col || !draggingPayload) return;
    dragEvt.preventDefault();

    const targetSemIdx = Number.parseInt(col.getAttribute('data-semester-drop') ?? '-1', 10);
    if (targetSemIdx < 0) return;

    const plan = getActivePlan();
    const byCode = new Map(model.courses.map((c) => [c.codigo, c]));
    const failedSet = new Set(plan.failedCurrentCodes ?? []);
    const check =
      draggingPayload.fromSemIdx !== null
        ? validatePlanAfterMove({
            courseCode: draggingPayload.code,
            fromSemesterIdx: draggingPayload.fromSemIdx,
            toSemesterIdx: targetSemIdx,
            semesters: plan.semesters,
            coursesByCode: byCode,
            maxCh: plan.maxCh,
            failedCurrentCodes: failedSet,
          })
        : validateCoursePlacement({
            courseCode: draggingPayload.code,
            targetSemesterIdx: targetSemIdx,
            semesters: plan.semesters,
            coursesByCode: byCode,
            maxCh: plan.maxCh,
            failedCurrentCodes: failedSet,
          });

    col.classList.toggle('is-drop-valid', check.ok);
    col.classList.toggle('is-drop-invalid', !check.ok);

    const preview = col.querySelector<HTMLElement>('[data-drop-preview]');
    if (preview) {
      if (check.ok) {
        const courseCh = Number(byCode.get(draggingPayload.code)?.ch) || 0;
        let currentCh = 0;
        for (const c of plan.semesters[targetSemIdx]?.courses ?? []) {
          currentCh += Number(byCode.get(c)?.ch) || 0;
        }
        preview.textContent = `+${courseCh}h → ${currentCh + courseCh}h / ${plan.maxCh}h · Soltar aqui`;
      } else {
        preview.textContent = check.message ?? 'Não permitido neste semestre';
      }
    }
  };

  const onDragLeave = (e: Event) => {
    const col = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-semester-drop]');
    if (!col) return;
    const dragEvt = e as DragEvent;
    const related = dragEvt.relatedTarget as Node | null;
    if (related && col.contains(related)) return;
    col.classList.remove('is-drop-valid', 'is-drop-invalid');
    const preview = col.querySelector<HTMLElement>('[data-drop-preview]');
    if (preview) preview.textContent = 'Arraste um bloco para cá';
  };

  const onDrop = (e: Event) => {
    const dragEvt = e as DragEvent;
    const col = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-semester-drop]');
    resetDropPreviews();
    if (!col) return;
    dragEvt.preventDefault();

    let payload = draggingPayload;
    if (!payload && dragEvt.dataTransfer) {
      try {
        payload = JSON.parse(dragEvt.dataTransfer.getData('text/plain'));
      } catch {
        payload = null;
      }
    }
    draggingPayload = null;
    if (!payload) return;

    const targetSemIdx = Number.parseInt(col.getAttribute('data-semester-drop') ?? '-1', 10);
    if (targetSemIdx < 0) return;
    if (payload.fromSemIdx === targetSemIdx) return;

    plannerUi.armedCourseCode = null;
    tryAddCourseToSemester(payload.code, targetSemIdx, payload.fromSemIdx);
  };

  const onDragEnd = () => {
    draggingPayload = null;
    resetDropPreviews();
  };

  const onScroll = (e: Event) => {
    if (activeTab !== 'flowchart') return;
    const target = e.target as HTMLElement | null;
    if (target?.matches?.('[data-board-viewport]')) {
      updateFlowchartHighlightsAndEdges(shadow, model, fcState);
    }
  };

  shadow.addEventListener('click', onClick);
  shadow.addEventListener('input', onInput);
  shadow.addEventListener('change', onChange);
  shadow.addEventListener('mouseover', onMouseOver);
  shadow.addEventListener('mouseout', onMouseOut);
  shadow.addEventListener('dragstart', onDragStart);
  shadow.addEventListener('dragover', onDragOver);
  shadow.addEventListener('dragleave', onDragLeave);
  shadow.addEventListener('drop', onDrop);
  shadow.addEventListener('dragend', onDragEnd);
  shadow.addEventListener('scroll', onScroll, true);

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      if (activeTab === 'flowchart') {
        updateFlowchartHighlightsAndEdges(shadow, model, fcState);
      } else {
        updatePlannerHighlightsAndEdges(shadow, model, plannerUi);
      }
    });
    resizeObserver.observe(shadow.host);
  }

  cleanupByShadow.set(shadow, () => {
    destroyed = true;
    resizeObserver?.disconnect();
    shadow.removeEventListener('click', onClick);
    shadow.removeEventListener('input', onInput);
    shadow.removeEventListener('change', onChange);
    shadow.removeEventListener('mouseover', onMouseOver);
    shadow.removeEventListener('mouseout', onMouseOut);
    shadow.removeEventListener('dragstart', onDragStart);
    shadow.removeEventListener('dragover', onDragOver);
    shadow.removeEventListener('dragleave', onDragLeave);
    shadow.removeEventListener('drop', onDrop);
    shadow.removeEventListener('dragend', onDragEnd);
    shadow.removeEventListener('scroll', onScroll, true);
  });

  render();

  // Hidrata cache local do currículo e planejamentos salvos assincronamente
  void Promise.all([
    loadCurriculumCatalog(model.student.curso, model.student.matriz, model.student.estrutura),
    loadPlannerStore(planKey, defaultStartSemester),
  ]).then(([cachedCatalog, loadedPlanner]) => {
    if (destroyed) return;
    if (cachedCatalog) {
      model = mergeCatalogIntoModel(model, cachedCatalog);
    }
    plannerStore = loadedPlanner;
    render();
  });
}
