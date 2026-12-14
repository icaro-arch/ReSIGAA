/**
 * UI Moderna (Nível 3 / Shadow DOM) do Portal do Discente — Estética "Nocturne Dossier".
 * Preserva 100% da integridade JSF (ViewState + cliques delegados ao DOM oculto) e contratos de teste.
 */
import {
  addCustomEvent,
  adjustCourseAttendance,
  applyOfficialAttendance,
  computeWorkload,
  exportLocalBackupJson,
  getAvaDeadlinesForDate,
  getCourseAttendance,
  getCustomEventsForDate,
  importLocalBackup,
  inferCourseMeta,
  removeCustomEvent,
  resetCourseAttendanceOffset,
  setPendingAvaNotice,
  toIsoDate,
} from '@/src/core/course-meta';
import { downloadScheduleIcs, downloadTextFile } from '@/src/core/ics-export';
import { openTurmaVirtual, triggerClick, triggerPortalMenu } from '@/src/core/jsf-bridge';
import {
  fetchRuCardapio,
  getCachedRuCardapio,
  getSelectedRuCampus,
  setSelectedRuCampus,
} from '@/src/core/ru-cardapio';
import { decodeScheduleCode } from '@/src/core/schedule-decoder';
import { COURSE_PALETTE, escHtml } from '@/src/ui/design-tokens';
import {
  type PortalDiscenteModel,
  type Weekday,
  parsePortalDiscente,
} from '../parser';
import { setupAgendaModal } from './agenda-modal';
import { mountCampusMapModal } from './campus-map-modal';
import { setupMenuDrawerAndSearch } from './menu-controls';
import { setupNewsPopover } from './news-popover';
import { renderRuHubBody } from './ru-view';
import { renderPortalShell } from './template';
import {
  findMenuByKeywords,
  formatSessionCountdown,
  parseSessionSeconds,
  renderDailyTimeline,
  SESSION_WARNING_THRESHOLD_SEC,
} from './timeline';
import { JS_DAY_TO_WEEKDAY, renderTimetable, WEEKDAY_INDEX } from './timetable';

const ALL_WEEKDAYS: readonly Weekday[] = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];
const WEEKDAY_STRIP_LABELS: Record<Weekday, string> = {
  SEG: 'Seg',
  TER: 'Ter',
  QUA: 'Qua',
  QUI: 'Qui',
  SEX: 'Sex',
  SAB: 'Sáb',
};

interface PortalHubState {
  hubMode: 'ru' | 'day' | 'week';
  selectedDay: Weekday;
  weekOffset: number;
}

const PORTAL_HUB_STATE = new WeakMap<ShadowRoot, PortalHubState>();
const PORTAL_SESSION_TIMERS = new WeakMap<ShadowRoot, ReturnType<typeof setInterval>>();

export function mountPortalDiscenteUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: 'dark' | 'light',
  onToggleTheme: () => void,
) {
  const model: PortalDiscenteModel = parsePortalDiscente(doc);
  shadow.host.setAttribute('data-theme', theme);

  const now = new Date();
  const mondayBase = new Date(now);
  const diffToMon = (now.getDay() + 6) % 7;
  mondayBase.setDate(now.getDate() - diffToMon);

  const savedHubState = PORTAL_HUB_STATE.get(shadow);
  let weekOffset = savedHubState?.weekOffset ?? 0;

  function getWeekDate(offset: number, wd: Weekday): Date {
    const idx = ALL_WEEKDAYS.indexOf(wd);
    const d = new Date(mondayBase);
    d.setDate(mondayBase.getDate() + offset * 7 + (idx >= 0 ? idx : 0));
    return d;
  }

  function formatPtDate(d: Date): string {
    const raw = d.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  const todayWd = JS_DAY_TO_WEEKDAY[now.getDay()] ?? 'SEG';
  let selectedDay: Weekday = savedHubState?.selectedDay ?? todayWd;
  let hubMode: 'ru' | 'day' | 'week' = savedHubState?.hubMode ?? 'day';
  let selectedDate = getWeekDate(weekOffset, selectedDay);

  function persistHubState() {
    PORTAL_HUB_STATE.set(shadow, { hubMode, selectedDay, weekOffset });
  }
  persistHubState();

  function renderDayStripHtml(): string {
    return ALL_WEEKDAYS.map((key) => {
      const dateObj = getWeekDate(weekOffset, key);
      const hasClass =
        model.turmas.some((t) => t.slots.some((s) => s.dia === key)) ||
        getCustomEventsForDate(dateObj, key).length > 0 ||
        getAvaDeadlinesForDate(dateObj, model.turmas).length > 0;
      const isActive = key === selectedDay;
      return `
        <button type="button" class="day-pill ${isActive ? 'active' : ''} ${hasClass ? 'has-class' : ''}" data-day-btn="${key}" title="${escHtml(formatPtDate(dateObj))}">
          <span class="day-pill-face">
            <span class="day-abbr">${WEEKDAY_STRIP_LABELS[key]}</span>
            <span class="day-num">${dateObj.getDate()}</span>
          </span>
          <span class="day-dot"></span>
        </button>
      `;
    }).join('');
  }

  const colorMap = new Map<string, string>();
  const workloads = new Map<string, ReturnType<typeof computeWorkload>>();
  const metas = new Map<string, ReturnType<typeof inferCourseMeta>>();
  let totalWeeklyHours = 0;

  model.turmas.forEach((t, idx) => {
    const meta = inferCourseMeta(t.codigoDisciplina, t.nomeDisciplina);
    const wl = computeWorkload(t.slots);
    metas.set(t.idTurma, meta);
    workloads.set(t.idTurma, wl);
    totalWeeklyHours += wl.weeklyHours;
    colorMap.set(t.idTurma, meta.color || COURSE_PALETTE[idx % COURSE_PALETTE.length]!);
  });

  // Atalhos rápidos na topbar e no Passaporte
  const atestadoItem = findMenuByKeywords(model.allMenuItems, ['Atestado de Matrícula']);
  const quickSpecs = [
    { label: 'Histórico', item: findMenuByKeywords(model.allMenuItems, ['Histórico Escolar']) },
    { label: 'Comprovante', item: findMenuByKeywords(model.allMenuItems, ['Comprovante de Solicitações']) },
    { label: 'Atestado', item: atestadoItem },
  ].filter((q) => q.item !== undefined);

  shadow.innerHTML = renderPortalShell({
    model,
    theme,
    now,
    selectedDay,
    selectedDate,
    formattedDate: formatPtDate(selectedDate),
    dayStripHtml: renderDayStripHtml(),
    allWeekdays: ALL_WEEKDAYS,
    colorMap,
    workloads,
    metas,
    totalWeeklyHours,
    quickSpecs,
  });

  // Mapa do Campus do Pici (modal interativo)
  const campusMap = mountCampusMapModal(shadow, model.turmas, model.student.unidade);

  function bindLocationTriggers(root: ParentNode) {
    root.querySelectorAll<HTMLElement>('[data-open-map-location]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rawLoc = btn.getAttribute('data-open-map-location') ?? '';
        campusMap.open(rawLoc);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.stopPropagation();
        e.preventDefault();
        const rawLoc = btn.getAttribute('data-open-map-location') ?? '';
        campusMap.open(rawLoc);
      });
    });
  }

  // Bind de botões e cards [data-open-turma] (usado inicialmente e após re-render do Schedule Hub)
  function bindTurmaTriggers(root: ParentNode) {
    bindLocationTriggers(root);
    root.querySelectorAll<HTMLElement>('[data-open-turma]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            '.attendance-controls, .att-count-btn, .att-sync-btn, [data-att-reset], [data-att-sync], .snapshot-link, [data-open-notice], .loc-pill, .card-loc-btn, [data-open-map-location]',
          )
        ) {
          return;
        }
        const id = el.getAttribute('data-open-turma');
        if (id) openTurmaVirtual(doc, id);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            '.attendance-controls, .att-count-btn, .att-sync-btn, [data-att-reset], [data-att-sync], .snapshot-link, [data-open-notice], .loc-pill, .card-loc-btn, [data-open-map-location]',
          )
        ) {
          return;
        }
        e.preventDefault();
        const id = el.getAttribute('data-open-turma');
        if (id) openTurmaVirtual(doc, id);
      });
    });
  }
  bindTurmaTriggers(shadow);

  // Clique direto na última notícia do cartão abre o AVA já redirecionando para Visualização de Notícia
  shadow.querySelectorAll<HTMLElement>('[data-open-notice]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idTurma = btn.getAttribute('data-open-notice');
      const code = btn.getAttribute('data-notice-code') ?? '';
      const noticeId = btn.getAttribute('data-notice-id') ?? '';
      const noticeTitle = btn.getAttribute('data-notice-title') ?? '';
      if (!idTurma) return;
      if (code) setPendingAvaNotice(code, noticeId, noticeTitle);
      openTurmaVirtual(doc, idTurma);
    });
  });

  // Controle manual discreto de faltas (-2/+2 por aula), reset e sincronização oficial opcional
  function bindSyncButton(btn: HTMLElement) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.getAttribute('data-att-sync');
      if (!code) return;
      const row = btn.closest<HTMLElement>('[data-att-card]');
      const fallbackMax = Number(row?.getAttribute('data-att-max') || '16');
      applyAttendanceRowUpdate(row, applyOfficialAttendance(code, fallbackMax));
    });
  }

  function applyAttendanceRowUpdate(row: HTMLElement | null, view: ReturnType<typeof adjustCourseAttendance>) {
    if (!row) return;
    row.classList.remove('is-ok', 'is-warn', 'is-danger');
    row.classList.add(`is-${view.level}`);
    const textEl = row.querySelector<HTMLElement>('[data-att-text]');
    const fillEl = row.querySelector<HTMLElement>('[data-att-fill]');
    const hintEl = row.querySelector<HTMLElement>('[data-att-hint]');
    const resetEl = row.querySelector<HTMLElement>('[data-att-reset]');
    if (textEl) textEl.textContent = `${view.totalFaltas}/${view.maxFaltas}`;
    if (fillEl) fillEl.style.width = `${Math.round(view.ratio * 100)}%`;
    if (hintEl) hintEl.textContent = view.statusHint;
    if (resetEl) {
      const canReset = view.totalFaltas > 0;
      resetEl.classList.toggle('is-resettable', canReset);
      resetEl.title = canReset ? 'Clique para zerar faltas' : 'Faltas em horas-aula (limite de 25%)';
    }

    const metaRow = row.querySelector<HTMLElement>('.attendance-meta-row');
    const existingSyncBtn = row.querySelector<HTMLElement>('[data-att-sync]');
    if (view.hasOfficialDiff && view.officialFaltas !== null) {
      const label = `AVA: ${view.officialFaltas}h · Sincronizar`;
      if (existingSyncBtn) {
        existingSyncBtn.textContent = label;
        existingSyncBtn.title = `Sincronizar faltas registradas no AVA (${view.officialFaltas}h)`;
      } else if (metaRow) {
        const code = row.getAttribute('data-att-card') ?? '';
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'att-sync-btn';
        btn.setAttribute('data-att-sync', code);
        btn.title = `Sincronizar faltas registradas no AVA (${view.officialFaltas}h)`;
        btn.textContent = label;
        bindSyncButton(btn);
        metaRow.appendChild(btn);
      }
    } else if (existingSyncBtn) {
      existingSyncBtn.remove();
    }
  }

  shadow.querySelectorAll<HTMLElement>('[data-att-sync]').forEach(bindSyncButton);

  shadow.querySelectorAll<HTMLElement>('[data-att-dec], [data-att-inc]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const decCode = btn.getAttribute('data-att-dec');
      const code = decCode ?? btn.getAttribute('data-att-inc');
      if (!code) return;
      const delta = decCode ? -2 : 2;
      const row = btn.closest<HTMLElement>('[data-att-card]');
      const fallbackMax = Number(row?.getAttribute('data-att-max') || '16');
      applyAttendanceRowUpdate(row, adjustCourseAttendance(code, delta, fallbackMax));
    });
  });

  shadow.querySelectorAll<HTMLElement>('[data-att-reset]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.getAttribute('data-att-reset');
      if (!code) return;
      const row = btn.closest<HTMLElement>('[data-att-card]');
      const fallbackMax = Number(row?.getAttribute('data-att-max') || '16');
      const currentText = row?.querySelector('[data-att-text]')?.textContent ?? '';
      if (currentText.startsWith('0/')) return;
      applyAttendanceRowUpdate(row, resetCourseAttendanceOffset(code, fallbackMax));
    });
  });

  // Schedule Hub: seletor de dias, navegação de semanas, eventos customizados e switch RU <-> Roteiro <-> Matriz
  const hubBody = shadow.getElementById('hub-body')!;
  const hubDateTitle = shadow.getElementById('hub-date-title')!;
  const dayRow = shadow.getElementById('hub-day-row')!;
  const dayStrip = shadow.getElementById('hub-day-strip')!;
  const btnPrevWeek = shadow.getElementById('day-prev-week')!;
  const btnNextWeek = shadow.getElementById('day-next-week')!;
  const btnModeRu = shadow.getElementById('hub-mode-ru')!;
  const btnModeDay = shadow.getElementById('hub-mode-day')!;
  const btnModeWeek = shadow.getElementById('hub-mode-week')!;
  const addEventBar = shadow.getElementById('add-event-bar');

  function bindEventDeleteTriggers(root: ParentNode) {
    root.querySelectorAll<HTMLElement>('[data-del-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-event');
        if (!id) return;
        removeCustomEvent(id);
        updateHubView();
      });
    });
  }

  function syncEventFormDaySelection() {
    const activePills = shadow.querySelectorAll('#ev-days-group .day-check-pill.active');
    if (!activePills.length) {
      shadow.querySelectorAll<HTMLElement>('[data-ev-day]').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-ev-day') === selectedDay);
      });
    }
  }

  function syncDayStrip() {
    dayStrip.querySelectorAll<HTMLElement>('[data-day-btn]').forEach((btn) => {
      const key = btn.getAttribute('data-day-btn') as Weekday | null;
      if (!key) return;
      const dateObj = getWeekDate(weekOffset, key);
      const hasClass =
        model.turmas.some((t) => t.slots.some((s) => s.dia === key)) ||
        getCustomEventsForDate(dateObj, key).length > 0 ||
        getAvaDeadlinesForDate(dateObj, model.turmas).length > 0;
      btn.classList.toggle('active', key === selectedDay);
      btn.classList.toggle('has-class', hasClass);
      btn.title = formatPtDate(dateObj);
      const numEl = btn.querySelector('.day-num');
      if (numEl) numEl.textContent = String(dateObj.getDate());
    });
  }

  let ruRequestId = 0;

  function loadRuIntoHubBody(date: Date) {
    const iso = toIsoDate(date);
    const campus = getSelectedRuCampus();
    const cached = getCachedRuCardapio(iso, campus);
    if (cached) {
      hubBody.innerHTML = renderRuHubBody(date, now, cached, false, false, campus);
      return;
    }
    const reqId = ++ruRequestId;
    hubBody.innerHTML = renderRuHubBody(date, now, null, true, false, campus);
    void fetchRuCardapio(iso, campus)
      .then((data) => {
        if (
          reqId !== ruRequestId ||
          hubMode !== 'ru' ||
          toIsoDate(selectedDate) !== iso ||
          getSelectedRuCampus() !== campus
        ) {
          return;
        }
        hubBody.innerHTML = renderRuHubBody(date, now, data, false, false, campus);
      })
      .catch(() => {
        if (
          reqId !== ruRequestId ||
          hubMode !== 'ru' ||
          toIsoDate(selectedDate) !== iso ||
          getSelectedRuCampus() !== campus
        ) {
          return;
        }
        hubBody.innerHTML = renderRuHubBody(date, now, null, false, true, campus);
      });
  }

  hubBody.addEventListener('change', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.id !== 'ru-campus-select') return;
    const select = target as HTMLSelectElement;
    setSelectedRuCampus(select.value);
    if (hubMode === 'ru') {
      loadRuIntoHubBody(selectedDate);
    }
  });

  hubBody.addEventListener('click', (e) => {
    const retryBtn = (e.target as HTMLElement | null)?.closest<HTMLElement>('#ru-retry-btn');
    if (retryBtn && hubMode === 'ru') {
      loadRuIntoHubBody(selectedDate);
    }
  });

  function updateHubView() {
    persistHubState();
    selectedDate = getWeekDate(weekOffset, selectedDay);
    hubDateTitle.textContent = formatPtDate(selectedDate);

    btnModeRu.classList.toggle('active', hubMode === 'ru');
    btnModeRu.classList.toggle('is-active', hubMode === 'ru');
    btnModeDay.classList.toggle('active', hubMode === 'day');
    btnModeDay.classList.toggle('is-active', hubMode === 'day');
    btnModeWeek.classList.toggle('active', hubMode === 'week');
    btnModeWeek.classList.toggle('is-active', hubMode === 'week');
    dayRow.hidden = hubMode === 'week';
    if (addEventBar) addEventBar.hidden = hubMode !== 'day';

    syncDayStrip();

    if (hubMode === 'ru') {
      loadRuIntoHubBody(selectedDate);
      return;
    }

    if (hubMode === 'day') {
      hubBody.innerHTML = renderDailyTimeline(selectedDay, selectedDate, model.turmas, colorMap, now);
    } else {
      hubBody.innerHTML = renderTimetable(model.turmas, colorMap, { showExportIcs: true });
      hubBody.querySelector('#btn-export-ics')?.addEventListener('click', () => {
        downloadScheduleIcs(model.turmas, { semesterLabel: model.student.semestreAtual });
      });
    }
    bindTurmaTriggers(hubBody);
    bindEventDeleteTriggers(hubBody);
  }

  if (hubMode !== 'day') {
    updateHubView();
  }

  bindEventDeleteTriggers(hubBody);

  dayStrip.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-day-btn]');
    if (!btn) return;
    const d = btn.getAttribute('data-day-btn') as Weekday | null;
    if (!d || !(d in WEEKDAY_INDEX)) return;
    selectedDay = d;
    if (hubMode === 'week') hubMode = 'day';
    updateHubView();
  });

  btnPrevWeek.addEventListener('click', () => {
    const idx = ALL_WEEKDAYS.indexOf(selectedDay);
    if (idx <= 0) {
      weekOffset -= 1;
      selectedDay = ALL_WEEKDAYS[ALL_WEEKDAYS.length - 1] ?? 'SAB';
    } else {
      selectedDay = ALL_WEEKDAYS[idx - 1] ?? 'SEG';
    }
    if (hubMode === 'week') hubMode = 'day';
    updateHubView();
  });

  btnNextWeek.addEventListener('click', () => {
    const idx = ALL_WEEKDAYS.indexOf(selectedDay);
    if (idx === -1 || idx >= ALL_WEEKDAYS.length - 1) {
      weekOffset += 1;
      selectedDay = ALL_WEEKDAYS[0] ?? 'SEG';
    } else {
      selectedDay = ALL_WEEKDAYS[idx + 1] ?? 'SAB';
    }
    if (hubMode === 'week') hubMode = 'day';
    updateHubView();
  });

  btnModeRu.addEventListener('click', () => {
    hubMode = 'ru';
    updateHubView();
  });
  btnModeDay.addEventListener('click', () => {
    hubMode = 'day';
    updateHubView();
  });
  btnModeWeek.addEventListener('click', () => {
    hubMode = 'week';
    updateHubView();
  });

  // Formulário "+ Adicionar evento ou atividade"
  const btnAddEvent = shadow.getElementById('btn-add-event');
  const addEventForm = shadow.getElementById('add-event-form');
  const btnCancelEvent = shadow.getElementById('btn-cancel-event');
  const btnSaveEvent = shadow.getElementById('btn-save-event');
  const evTitulo = shadow.getElementById('ev-titulo') as HTMLInputElement | null;
  const evInicio = shadow.getElementById('ev-inicio') as HTMLInputElement | null;
  const evFim = shadow.getElementById('ev-fim') as HTMLInputElement | null;
  const evTurma = shadow.getElementById('ev-turma') as HTMLInputElement | null;
  const evSala = shadow.getElementById('ev-sala') as HTMLInputElement | null;
  const evBloco = shadow.getElementById('ev-bloco') as HTMLInputElement | null;
  const evRecorrente = shadow.getElementById('ev-recorrente') as HTMLInputElement | null;
  const evDaysGroup = shadow.getElementById('ev-days-group');

  btnAddEvent?.addEventListener('click', () => {
    if (!addEventForm) return;
    addEventForm.hidden = !addEventForm.hidden;
    if (!addEventForm.hidden) {
      shadow.querySelectorAll<HTMLElement>('[data-ev-day]').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-ev-day') === selectedDay);
      });
      evTitulo?.focus();
    }
  });

  btnCancelEvent?.addEventListener('click', () => {
    if (addEventForm) addEventForm.hidden = true;
  });

  evRecorrente?.addEventListener('change', () => {
    if (evDaysGroup) {
      evDaysGroup.hidden = !evRecorrente.checked;
    }
  });

  evDaysGroup?.querySelectorAll<HTMLElement>('[data-ev-day]').forEach((pill) => {
    pill.addEventListener('click', () => {
      pill.classList.toggle('active');
    });
  });

  btnSaveEvent?.addEventListener('click', () => {
    const titulo = evTitulo?.value.trim() ?? '';
    const inicio = evInicio?.value.trim() ?? '';
    const fim = evFim?.value.trim() ?? '';
    if (!titulo || !inicio || !fim) {
      evTitulo?.focus();
      return;
    }

    const recorrente = Boolean(evRecorrente?.checked);
    syncEventFormDaySelection();
    const diasSemana = Array.from(
      shadow.querySelectorAll<HTMLElement>('#ev-days-group .day-check-pill.active'),
    )
      .map((p) => p.getAttribute('data-ev-day') as Weekday | null)
      .filter((d): d is Weekday => Boolean(d && d in WEEKDAY_INDEX));

    addCustomEvent({
      titulo,
      inicio,
      fim,
      turma: evTurma?.value.trim() || undefined,
      sala: evSala?.value.trim() || undefined,
      bloco: evBloco?.value.trim() || undefined,
      recorrente,
      diasSemana: recorrente ? (diasSemana.length ? diasSemana : [selectedDay]) : [selectedDay],
      dataUnica: recorrente ? undefined : toIsoDate(getWeekDate(weekOffset, selectedDay)),
    });

    if (evTitulo) evTitulo.value = '';
    if (evTurma) evTurma.value = '';
    if (evSala) evSala.value = '';
    if (evBloco) evBloco.value = '';
    if (addEventForm) addEventForm.hidden = true;

    updateHubView();
  });

  // Popover do Usuário (#user-popover) e Mapa do Campus (#btn-campus-map)
  const userBtn = shadow.getElementById('btn-user-menu');
  const userPopover = shadow.getElementById('user-popover');

  function closeUserPopover() {
    if (!userPopover || userPopover.hidden) return;
    userPopover.hidden = true;
    userBtn?.setAttribute('aria-expanded', 'false');
  }

  userBtn?.addEventListener('click', () => {
    if (!userPopover) return;
    const willOpen = userPopover.hidden;
    if (willOpen) {
      closeOverlays();
      newsPopover.close();
      userPopover.hidden = false;
      userBtn.setAttribute('aria-expanded', 'true');
    } else {
      closeUserPopover();
    }
  });

  shadow.getElementById('btn-campus-map')?.addEventListener('click', () => {
    closeUserPopover();
    newsPopover.close();
    closeOverlays();
    campusMap.open();
  });

  const bellBtn = shadow.getElementById('btn-news-bell');
  const newsPopoverEl = shadow.getElementById('news-popover');

  shadow.addEventListener('click', (e) => {
    const path = e.composedPath();
    if (userPopover && !userPopover.hidden) {
      if (!path.includes(userPopover) && e.target !== userBtn && !userBtn?.contains(e.target as Node)) {
        closeUserPopover();
      }
    }
    if (newsPopover.isOpen() && newsPopoverEl) {
      if (!path.includes(newsPopoverEl) && e.target !== bellBtn && !bellBtn?.contains(e.target as Node)) {
        newsPopover.close();
      }
    }
  });

  // Event Listeners Gerais
  shadow.getElementById('btn-theme')?.addEventListener('click', onToggleTheme);
  shadow.getElementById('btn-sair')?.addEventListener('click', () => {
    closeUserPopover();
    triggerClick(model.actions.sair, 'Saindo...');
  });
  shadow.getElementById('btn-dados')?.addEventListener('click', () => {
    closeUserPopover();
    triggerClick(model.actions.meusDadosPessoais, 'Abrindo Dados Pessoais...');
  });
  shadow.getElementById('btn-foto')?.addEventListener('click', () => {
    closeUserPopover();
    triggerClick(model.actions.atualizarFoto, 'Abrindo Perfil...');
  });
  shadow.getElementById('btn-senha')?.addEventListener('click', () => {
    closeUserPopover();
    triggerClick(model.actions.alterarSenha, 'Alterar Senha');
  });
  shadow.getElementById('btn-turmas-ant')?.addEventListener('click', () => {
    closeUserPopover();
    triggerClick(model.actions.turmasAnteriores, 'Turmas Anteriores...');
  });

  const guiaModal = shadow.getElementById('guia-modal');
  const guiaBtn = shadow.getElementById('btn-guia-academico');
  const guiaClose = shadow.getElementById('guia-close');
  const guiaSchedInput = shadow.getElementById('guia-sched-input') as HTMLInputElement | null;
  const guiaSchedOutput = shadow.getElementById('guia-sched-output');

  function updateGuiaScheduleOutput(raw: string) {
    if (!guiaSchedOutput) return;
    const trimmed = raw.trim();
    if (!trimmed) {
      guiaSchedOutput.textContent = 'Digite um código SIGAA (ex.: 35M12, 24T34, 6N12).';
      return;
    }
    const decoded = decodeScheduleCode(trimmed);
    guiaSchedOutput.textContent = decoded
      ? decoded.formatted
      : 'Código inválido. Use dias (2–7), turno (M/T/N) e horários (1–6), ex.: 35M12.';
  }

  function openGuideModal() {
    if (!guiaModal) return;
    closeUserPopover();
    newsPopover.close();
    guiaModal.hidden = false;
    updateGuiaScheduleOutput(guiaSchedInput?.value ?? '35M12');
    guiaSchedInput?.focus();
  }

  function closeGuideIfOpen(): boolean {
    if (!guiaModal || guiaModal.hidden) return false;
    guiaModal.hidden = true;
    return true;
  }

  guiaBtn?.addEventListener('click', openGuideModal);
  guiaClose?.addEventListener('click', () => {
    if (guiaModal) guiaModal.hidden = true;
  });
  guiaModal?.addEventListener('click', (e) => {
    if (e.target === guiaModal) guiaModal.hidden = true;
  });
  guiaSchedInput?.addEventListener('input', () => {
    updateGuiaScheduleOutput(guiaSchedInput.value);
  });
  shadow.querySelectorAll<HTMLElement>('[data-sched-example]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-sched-example') ?? '';
      if (guiaSchedInput) guiaSchedInput.value = code;
      updateGuiaScheduleOutput(code);
    });
  });

  const newsPopover = setupNewsPopover(shadow, model.noticiasPortalToken, {
    onBeforeOpen: () => {
      closeUserPopover();
      closeOverlays();
    },
  });

  const { closeIfOpen: closeAgendaIfOpen } = setupAgendaModal(shadow, model, colorMap, bindTurmaTriggers);
  const { focusSearch, closeOverlays } = setupMenuDrawerAndSearch(shadow, doc, model, {
    onOpenGuide: openGuideModal,
    onOpenRu: () => {
      hubMode = 'ru';
      updateHubView();
    },
    onOpenCampusMap: () => {
      closeUserPopover();
      newsPopover.close();
      campusMap.open();
    },
    onOpenNews: () => {
      newsPopover.open({ focusSearch: true });
    },
    onCloseUserPopover: closeUserPopover,
    onCloseNewsPopover: () => newsPopover.close(),
    minhaBibliotecaUrl: model.minhaBibliotecaUrl,
  });

  // Backup local JSON (#user-popover)
  const backupStatusEl = shadow.getElementById('backup-status');
  const backupFileInput = shadow.getElementById('backup-file-input') as HTMLInputElement | null;

  function showBackupStatus(msg: string, isError = false) {
    if (!backupStatusEl) return;
    backupStatusEl.hidden = false;
    backupStatusEl.classList.toggle('is-error', isError);
    backupStatusEl.textContent = msg;
  }

  shadow.getElementById('btn-export-backup')?.addEventListener('click', () => {
    const json = exportLocalBackupJson();
    downloadTextFile(`resigaa-backup-${toIsoDate(new Date())}.json`, json, 'application/json;charset=utf-8');
    showBackupStatus('Backup JSON exportado.');
  });

  shadow.getElementById('btn-import-backup')?.addEventListener('click', () => {
    backupFileInput?.click();
  });

  backupFileInput?.addEventListener('change', async () => {
    const file = backupFileInput.files?.[0];
    if (!file) return;
    try {
      const rawText = typeof file.text === 'function' ? await file.text() : await new Response(file).text();
      const result = importLocalBackup(rawText);
      if (!result.ok) {
        showBackupStatus(`Falha ao importar: ${result.error}`, true);
        return;
      }
      updateHubView();
      shadow.querySelectorAll<HTMLElement>('[data-att-card]').forEach((row) => {
        const code = row.getAttribute('data-att-card');
        if (!code) return;
        const fallbackMax = Number(row.getAttribute('data-att-max') || '16');
        applyAttendanceRowUpdate(row, getCourseAttendance(code, fallbackMax));
      });
      const { customEvents, favoriteNews, attendance, topicsDone } = result.counts;
      showBackupStatus(
        `Backup restaurado (${customEvents} eventos, ${favoriteNews} avisos, ${attendance} faltas, ${topicsDone} tópicos).`,
      );
    } catch {
      showBackupStatus('Não foi possível ler o arquivo selecionado.', true);
    } finally {
      backupFileInput.value = '';
    }
  });

  // Countdown leve da sessão SIGAA (#spanRelogio)
  const prevTimer = PORTAL_SESSION_TIMERS.get(shadow);
  if (prevTimer !== undefined) {
    clearInterval(prevTimer);
    PORTAL_SESSION_TIMERS.delete(shadow);
  }
  const initialSessionSec = parseSessionSeconds(model.student.tempoSessao);
  const popoverTimerEl = shadow.getElementById('user-session-timer');
  const warningBarEl = shadow.getElementById('session-warning-bar');
  const warningTextEl = shadow.getElementById('session-warning-text');

  if (initialSessionSec !== null) {
    const targetEndMs = Date.now() + initialSessionSec * 1000;
    const renderCountdown = () => {
      const rem = Math.max(0, Math.ceil((targetEndMs - Date.now()) / 1000));
      const formatted = formatSessionCountdown(rem);
      if (popoverTimerEl) popoverTimerEl.textContent = formatted;
      if (warningBarEl) warningBarEl.hidden = !(rem < SESSION_WARNING_THRESHOLD_SEC);
      if (warningTextEl) {
        warningTextEl.textContent =
          rem === 0
            ? 'Sessão do SIGAA expirada — recarregue a página ou faça login novamente.'
            : `Sessão do SIGAA expira em ${formatted}.`;
      }
      return rem;
    };

    if (initialSessionSec > 0) {
      const intervalId = setInterval(() => {
        if (!shadow.host.isConnected) {
          clearInterval(intervalId);
          PORTAL_SESSION_TIMERS.delete(shadow);
          return;
        }
        const rem = renderCountdown();
        if (rem <= 0) {
          clearInterval(intervalId);
          PORTAL_SESSION_TIMERS.delete(shadow);
        }
      }, 1000);
      PORTAL_SESSION_TIMERS.set(shadow, intervalId);
    }
  }

  // Atalhos rápidos
  shadow.querySelectorAll<HTMLElement>('[data-quick-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeUserPopover();
      const idx = Number(btn.getAttribute('data-quick-idx'));
      const item = quickSpecs[idx]?.item;
      if (item) triggerPortalMenu(doc, item.element, item.label);
    });
  });

  // Atalhos de teclado: Escape fecha modais/drawers/popovers; Ctrl/Cmd+K foca busca
  doc.addEventListener('keydown', (e) => {
    if (!shadow.host.isConnected) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      focusSearch();
      return;
    }
    if (e.key !== 'Escape') return;
    if (closeGuideIfOpen()) return;
    if (closeAgendaIfOpen()) return;
    closeUserPopover();
    newsPopover.close();
    closeOverlays();
  });
}
