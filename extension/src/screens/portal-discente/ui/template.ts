/**
 * Template HTML principal do Portal do Discente (Topbar, Schedule Hub, Passport, Turmas e Mural).
 */
import {
  type computeWorkload,
  getAvaSnapshot,
  getCourseAttendance,
  type inferCourseMeta,
} from '@/src/core/course-meta';
import { UFC_EXTERNAL_LINKS } from '@/src/core/freshman-guide';
import { decodeScheduleCode } from '@/src/core/schedule-decoder';
import { escHtml, ICONS, toTitleCase, UFC_LOGO_SVG } from '@/src/ui/design-tokens';
import type { PortalDiscenteModel, PortalMenuItem, Weekday } from '../parser';
import { PORTAL_CSS } from './styles';
import {
  formatLocationDisplay,
  formatSessionCountdown,
  initials,
  parseSessionSeconds,
  renderDailyTimeline,
  SESSION_WARNING_THRESHOLD_SEC,
  shortUserName,
} from './timeline';
import { summarizeSchedule } from './timetable';

export interface PortalShellParams {
  model: PortalDiscenteModel;
  theme: 'dark' | 'light';
  now: Date;
  selectedDay: Weekday;
  selectedDate: Date;
  formattedDate: string;
  dayStripHtml: string;
  allWeekdays: readonly Weekday[];
  colorMap: Map<string, string>;
  workloads: Map<string, ReturnType<typeof computeWorkload>>;
  metas: Map<string, ReturnType<typeof inferCourseMeta>>;
  totalWeeklyHours: number;
  quickSpecs: Array<{ label: string; item: PortalMenuItem | undefined }>;
}

export function renderPortalShell(params: PortalShellParams): string {
  const {
    model,
    theme,
    now,
    selectedDay,
    selectedDate,
    formattedDate,
    dayStripHtml,
    allWeekdays,
    colorMap,
    workloads,
    metas,
    totalWeeklyHours,
    quickSpecs,
  } = params;

  const fullUserName = toTitleCase(model.student.nome);
  const compactUserName = shortUserName(model.student.nome);
  const sessionSec = parseSessionSeconds(model.student.tempoSessao);
  const sessionFormatted =
    sessionSec !== null ? formatSessionCountdown(sessionSec) : (model.student.tempoSessao || '--:--');
  const sessionExpiring = sessionSec !== null && sessionSec < SESSION_WARNING_THRESHOLD_SEC;
  const sessionWarningText =
    sessionSec === 0
      ? 'Sessão do SIGAA expirada — recarregue a página ou faça login novamente.'
      : `Sessão do SIGAA expira em ${sessionFormatted}.`;

  return `
    <style>${PORTAL_CSS}</style>
    <div class="app-shell">
      <!-- TOPBAR MONOCROMÁTICA EM LINHA ÚNICA -->
      <div class="topbar-wrap">
        <header class="topbar">
          <div class="topbar-main">
            <div class="brand">
              <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
              <span class="brand-divider" aria-hidden="true"></span>
              <div class="brand-copy">
                <h1 class="brand-title">SIGAA</h1>
                <p class="brand-sub">Portal Acadêmico</p>
              </div>
            </div>

            <div class="search-box">
              <span class="search-icon" aria-hidden="true">${ICONS.search}</span>
              <input
                type="search"
                id="menu-search"
                class="search-input"
                placeholder="Buscar ações, disciplinas ou documentos..."
                aria-label="Buscar ações, disciplinas ou documentos"
                autocomplete="off"
              />
              <span class="search-kbd" aria-hidden="true">⌘K</span>
              <div id="search-results" class="search-results" hidden></div>
            </div>

            <div class="topbar-right">
              ${
                model.menuCategories.length
                  ? `<button type="button" class="btn btn-sm topbar-menu-btn" id="btn-menu-dropdown" aria-expanded="false" aria-controls="cat-drawer">${ICONS.menu}<span>Menu</span>${ICONS.chevronDown}</button>`
                  : ''
              }
              <button type="button" class="btn btn-sm topbar-map-btn" id="btn-campus-map">
                ${ICONS.map}
                <span>Mapa do Campus</span>
              </button>
              <button
                type="button"
                class="btn btn-icon topbar-news-btn"
                id="btn-news-bell"
                title="Avisos do Portal Discente"
                aria-label="Avisos do Portal Discente"
                aria-expanded="false"
                aria-controls="news-popover"
              >
                ${ICONS.bell}
                <span class="news-unread-badge" id="news-unread-badge" hidden aria-hidden="true"></span>
              </button>
              <button
                type="button"
                class="btn btn-icon topbar-theme-btn"
                id="btn-theme"
                title="Alternar tema claro/escuro"
                aria-label="Alternar tema claro/escuro"
              >
                ${theme === 'dark' ? ICONS.sun : ICONS.moon}
              </button>
              <button
                type="button"
                class="user-trigger-btn"
                id="btn-user-menu"
                aria-expanded="false"
                aria-controls="user-popover"
                title="${escHtml(fullUserName)}"
              >
                <span class="user-avatar-sm">
                  ${
                    model.student.fotoUrl
                      ? `<img src="${escHtml(model.student.fotoUrl)}" alt="Foto do discente" />`
                      : escHtml(initials(model.student.nome))
                  }
                </span>
                <span class="user-trigger-name">${escHtml(compactUserName)}</span>
                <span class="user-trigger-chevron" aria-hidden="true">${ICONS.chevronDown}</span>
              </button>
            </div>
          </div>
        </header>

        <div id="drawer-backdrop" class="drawer-backdrop" hidden></div>
        <div class="drawer-wrap">
          <div id="cat-drawer" class="cat-drawer" hidden>
            ${
              model.menuCategories.length
                ? `
              <div class="cat-drawer-tabs" role="tablist" aria-label="Menu Principal do Discente">
                ${model.menuCategories
                  .map(
                    (c, idx) =>
                      `<button type="button" class="cat-btn" data-cat-idx="${idx}" aria-expanded="false" aria-controls="cat-drawer-panel"><span class="cat-btn-label">${escHtml(c.title)}</span></button>`,
                  )
                  .join('')}
              </div>
              <div id="cat-drawer-panel"></div>
            `
                : ''
            }
          </div>
        </div>

        <div class="user-popover-wrap">
          <div
            id="news-popover"
            class="news-popover"
            hidden
            role="region"
            aria-label="Avisos do Portal Discente"
          ></div>
          <div id="user-popover" class="user-popover" hidden>
            <aside class="passport-card">
              <div class="passport-head">
                <span class="eyebrow">Registro discente · ${escHtml(toTitleCase(model.student.status || 'Ativo'))}</span>
                <span class="passport-status">${escHtml(toTitleCase(model.student.nivel || 'Graduação'))}</span>
              </div>

              <div class="profile-head">
                <div class="avatar-wrap">
                  <div class="avatar">
                    ${
                      model.student.fotoUrl
                        ? `<img src="${escHtml(model.student.fotoUrl)}" alt="Foto do discente" />`
                        : escHtml(initials(model.student.nome))
                    }
                  </div>
                </div>
                <div style="min-width:0;flex:1;">
                  <h2 class="profile-name" title="${escHtml(fullUserName)}">${escHtml(fullUserName)}</h2>
                  <p class="profile-course" title="${escHtml(toTitleCase(model.student.curso))}">${escHtml(toTitleCase(model.student.curso))}</p>
                  <p class="profile-unit" title="${escHtml(toTitleCase(model.student.unidade || 'Universidade Federal do Ceará'))}">${escHtml(toTitleCase(model.student.unidade || 'Universidade Federal do Ceará'))}</p>
                </div>
              </div>

              <div class="kv-grid">
                <div class="kv-box">
                  <span class="kv-label">Matrícula</span>
                  <span class="kv-value">${escHtml(model.student.matricula)}</span>
                </div>
                <div class="kv-box">
                  <span class="kv-label">Ingresso</span>
                  <span class="kv-value">${escHtml(model.student.entrada || '—')}</span>
                  <span class="kv-sub">Semestre ${escHtml(model.student.semestreAtual)}</span>
                </div>
                <div class="kv-box">
                  <span class="kv-label">Carga Semestre</span>
                  <span class="kv-value">${totalWeeklyHours}h / sem</span>
                  <span class="kv-sub">${model.turmas.length} turmas ativas</span>
                </div>
                <div class="kv-box">
                  <span class="kv-label">CH Curricular</span>
                  <span class="kv-value">${escHtml(model.student.chExigida || '—')}h</span>
                  <span class="kv-sub">Carga exigida</span>
                </div>
              </div>

              <div class="passport-session" id="user-session-row">
                ${ICONS.clock}
                <span>Sessão SIGAA: <strong class="mono" id="user-session-timer">${escHtml(sessionFormatted)}</strong></span>
              </div>

              <div class="passport-actions">
                ${
                  model.actions.meusDadosPessoais
                    ? `<button type="button" class="btn btn-sm" id="btn-dados">${ICONS.user}<span>Meus Dados</span></button>`
                    : ''
                }
                ${
                  model.actions.alterarSenha
                    ? `<button type="button" class="btn btn-sm" id="btn-senha">${ICONS.lock}<span>Alterar Senha</span></button>`
                    : ''
                }
                ${
                  model.actions.turmasAnteriores
                    ? `<button type="button" class="btn btn-sm" id="btn-turmas-ant">${ICONS.history}<span>Turmas Anteriores</span></button>`
                    : ''
                }
                ${
                  model.actions.atualizarFoto
                    ? `<button type="button" class="btn btn-sm" id="btn-foto">${ICONS.sliders}<span>Atualizar Foto</span></button>`
                    : ''
                }
                ${quickSpecs
                  .map(
                    (q, idx) =>
                      `<button type="button" class="btn btn-sm" data-quick-idx="${idx}">${ICONS.fileText}<span>${escHtml(q.label)}</span></button>`,
                  )
                  .join('')}
                <button type="button" class="btn btn-sm" id="btn-guia-academico">
                  ${ICONS.graduation}
                  <span>Guia Acadêmico</span>
                </button>
                <a
                  class="btn btn-sm passport-lib-btn"
                  id="btn-biblioteca"
                  href="${escHtml(model.minhaBibliotecaUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ${ICONS.book}
                  <span>Minha Biblioteca Online</span>
                  ${ICONS.arrowUpRight}
                </a>
                ${
                  model.actions.sair
                    ? `<button type="button" class="btn btn-sm passport-logout-btn" id="btn-sair">${ICONS.logout}<span>Sair</span></button>`
                    : ''
                }
              </div>

              <div class="passport-backup-bar">
                <button type="button" class="btn btn-sm" id="btn-export-backup">${ICONS.download}<span>Exportar backup</span></button>
                <button type="button" class="btn btn-sm" id="btn-import-backup">${ICONS.upload}<span>Importar backup</span></button>
                <input type="file" id="backup-file-input" accept="application/json,.json" hidden />
              </div>
              <div class="passport-backup-status" id="backup-status" role="status" aria-live="polite" hidden></div>
            </aside>
          </div>
        </div>
      </div>

      <main class="container">
        <div class="session-warning-bar" id="session-warning-bar" role="status" aria-live="polite" ${sessionExpiring ? '' : 'hidden'}>
          ${ICONS.clock}
          <span id="session-warning-text">${escHtml(sessionWarningText)}</span>
        </div>
        <div class="semester-pill"><span class="sem-dot"></span>Semestre ${escHtml(model.student.semestreAtual)}</div>

        <!-- 1. SCHEDULE HUB CARD -->
        <section class="hub-card">
          <div class="hub-header">
            <h2 class="hub-title" id="hub-date-title">${escHtml(formattedDate)}</h2>

            <div class="segmented-switch" role="tablist" aria-label="Modo de visualização da agenda">
              <button type="button" class="seg-btn active is-active" id="hub-mode-day">Hoje</button>
              <button type="button" class="seg-btn" id="hub-mode-week">Semana</button>
              <button type="button" class="seg-btn" id="btn-agenda">Calendário</button>
              <button type="button" class="seg-btn" id="hub-mode-ru">${ICONS.utensils}<span>Cardápio do RU</span></button>
            </div>
          </div>

          <div class="day-strip-row" id="hub-day-row">
            <button type="button" class="day-nav-arrow" id="day-prev-week" title="Dia anterior" aria-label="Dia anterior">${ICONS.chevronLeft}</button>
            <div class="day-strip" id="hub-day-strip">
              ${dayStripHtml}
            </div>
            <button type="button" class="day-nav-arrow" id="day-next-week" title="Próximo dia" aria-label="Próximo dia">${ICONS.chevronRight}</button>
          </div>

          <div id="hub-body">
            ${renderDailyTimeline(selectedDay, selectedDate, model.turmas, colorMap, now)}
          </div>

          <div class="add-event-bar" id="add-event-bar">
            <button type="button" class="btn btn-sm add-event-trigger" id="btn-add-event">
              ${ICONS.plus}
              <span>Adicionar evento ou atividade</span>
            </button>

            <div id="add-event-form" class="add-event-form" hidden>
              <div class="event-form-grid">
                <div class="event-field span-3">
                  <label for="ev-titulo">Atividade ou Evento *</label>
                  <input id="ev-titulo" type="text" class="event-input" placeholder="Ex: Monitoria, Grupo de Estudos, Laboratório..." />
                </div>
                <div class="event-field">
                  <label for="ev-inicio">Início *</label>
                  <input id="ev-inicio" type="time" class="event-input" value="14:00" />
                </div>
                <div class="event-field">
                  <label for="ev-fim">Término *</label>
                  <input id="ev-fim" type="time" class="event-input" value="16:00" />
                </div>
                <div class="event-field">
                  <label for="ev-turma">Turma (opcional)</label>
                  <input id="ev-turma" type="text" class="event-input" placeholder="Ex: 01A" />
                </div>
                <div class="event-field span-3">
                  <label for="ev-sala">Sala (opcional)</label>
                  <input id="ev-sala" type="text" class="event-input" placeholder="Ex: Sala 14" />
                </div>
                <div class="event-field span-3">
                  <label for="ev-bloco">Bloco (opcional)</label>
                  <input id="ev-bloco" type="text" class="event-input" placeholder="Ex: Bloco 710" />
                </div>
              </div>

              <div class="event-recurrence-row">
                <label class="event-check-label">
                  <input type="checkbox" id="ev-recorrente" checked />
                  <span>Evento recorrente (repetir toda semana nos dias marcados)</span>
                </label>
                <div class="day-check-group" id="ev-days-group">
                  ${allWeekdays
                    .map(
                      (d) =>
                        `<button type="button" class="day-check-pill ${d === selectedDay ? 'active' : ''}" data-ev-day="${d}">${d}</button>`,
                    )
                    .join('')}
                </div>
              </div>

              <div class="event-form-actions">
                <button type="button" class="btn btn-sm" id="btn-cancel-event">Cancelar</button>
                <button type="button" class="btn btn-sm btn-primary" id="btn-save-event">Salvar evento</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 2. COURSE CARDS GRID -->
        <section>
          <div class="section-head">
            <h2 class="section-title">Suas Disciplinas <span class="section-sem">· ${escHtml(model.student.semestreAtual)}</span></h2>
          </div>

          <div class="turmas-grid">
            ${
              model.turmas.length
                ? model.turmas
                    .map((t) => {
                      const meta = metas.get(t.idTurma)!;
                      const wl = workloads.get(t.idTurma)!;
                      const snap = getAvaSnapshot(t.codigoDisciplina);
                      const schedSummary = summarizeSchedule(t);

                      const noticiaTexto = snap?.ultimoAviso
                        ? snap.ultimoAvisoData
                          ? `${snap.ultimoAvisoData} · ${snap.ultimoAviso}`
                          : snap.ultimoAviso
                        : undefined;

                      const hasSnapContent = Boolean(
                        snap && (snap.ultimoMaterial || snap.ultimoAviso || snap.proximaAtividade),
                      );
                      const snapshotHtml =
                        hasSnapContent && snap
                          ? `
                          <div class="snapshot-box">
                            ${
                              snap.ultimoMaterial
                                ? `<div class="snapshot-pill">${ICONS.fileText}<span class="snapshot-val" title="${escHtml(snap.ultimoMaterial)}">Último material: <strong>${escHtml(snap.ultimoMaterial)}</strong></span></div>`
                                : noticiaTexto && snap.ultimoAviso
                                  ? `<button
                                      type="button"
                                      class="snapshot-pill snapshot-link"
                                      data-open-notice="${escHtml(t.idTurma)}"
                                      data-notice-code="${escHtml(t.codigoDisciplina)}"
                                      data-notice-id="${escHtml(snap.ultimoAvisoId ?? '')}"
                                      data-notice-title="${escHtml(snap.ultimoAviso)}"
                                      title="Abrir notícia: ${escHtml(snap.ultimoAviso)}"
                                    >${ICONS.megaphone}<span class="snapshot-val">Última notícia: <strong>${escHtml(noticiaTexto)}</strong></span></button>`
                                  : snap.proximaAtividade
                                    ? `<div class="snapshot-pill">${ICONS.calendar}<span class="snapshot-val" title="${escHtml(snap.proximaAtividade)}">Atividade: <strong>${escHtml(snap.proximaAtividade)}</strong></span></div>`
                                    : ''
                            }
                          </div>
                        `
                          : '';

                      const fallbackMaxFaltas = Math.max(4, Math.round(wl.semesterHours * 0.25));
                      const att = getCourseAttendance(t.codigoDisciplina, fallbackMaxFaltas);
                      const attPct = Math.round(att.ratio * 100);
                      const rawLoc = t.local.trim();
                      const locDisplay = formatLocationDisplay(rawLoc);
                      const schedSegs = schedSummary.split(' / ');
                      const schedHtml =
                        schedSegs.length > 1
                          ? schedSegs
                              .map(
                                (seg, i) =>
                                  `<span class="sched-seg">${escHtml(seg)}${i < schedSegs.length - 1 ? ' /' : ''}</span>`,
                              )
                              .join(' ')
                          : escHtml(schedSummary);

                      return `
                        <article
                          class="turma-card"
                          role="link"
                          tabindex="0"
                          data-open-turma="${escHtml(t.idTurma)}"
                        >
                          <div class="turma-card-top">
                            <div class="turma-card-head">
                              <h3 class="turma-name">${escHtml(toTitleCase(t.nomeDisciplina))}</h3>
                              <span class="turma-open-hint" aria-hidden="true">${ICONS.arrowUpRight}</span>
                            </div>
                            <div class="turma-sub">Turma ${escHtml(t.codigoTurma)} · ${escHtml(meta.dept)}</div>

                            <div class="turma-meta-lines">
                              <div class="inset-line">
                                ${ICONS.clock}
                                <span class="mono sched-wrap">${schedHtml}</span>
                              </div>
                              ${
                                rawLoc
                                  ? `<button type="button" class="card-loc-btn" data-open-map-location="${escHtml(rawLoc)}" title="Ver ${escHtml(locDisplay)} no Mapa do Campus">
                                      ${ICONS.pin}
                                      <span>${escHtml(locDisplay)}</span>
                                    </button>`
                                  : `<div class="inset-line">
                                      ${ICONS.pin}
                                      <span>Local a definir</span>
                                    </div>`
                              }
                            </div>

                            ${snapshotHtml}
                          </div>

                          <div
                            class="attendance-row is-${att.level}"
                            data-att-card="${escHtml(t.codigoDisciplina)}"
                            data-att-max="${fallbackMaxFaltas}"
                          >
                            <div class="attendance-top-row">
                              <div class="attendance-bar-track" title="Faltas em horas-aula (limite de 25% = ${att.maxFaltas}h)">
                                <div class="attendance-bar-fill" data-att-fill style="width:${attPct}%"></div>
                              </div>
                              <button
                                type="button"
                                class="att-count-btn ${att.totalFaltas > 0 ? 'is-resettable' : ''}"
                                data-att-reset="${escHtml(t.codigoDisciplina)}"
                                title="${att.totalFaltas > 0 ? 'Clique para zerar faltas' : 'Faltas em horas-aula (limite de 25%)'}"
                              ><span data-att-text>${att.totalFaltas}/${att.maxFaltas}</span>h</button>
                              <div class="attendance-controls">
                                <button
                                  type="button"
                                  class="att-btn"
                                  data-att-dec="${escHtml(t.codigoDisciplina)}"
                                  title="Diminuir 2 faltas"
                                  aria-label="Diminuir 2 faltas de ${escHtml(t.codigoDisciplina)}"
                                >${ICONS.minus}</button>
                                <button
                                  type="button"
                                  class="att-btn"
                                  data-att-inc="${escHtml(t.codigoDisciplina)}"
                                  title="Registrar 2 faltas"
                                  aria-label="Aumentar 2 faltas de ${escHtml(t.codigoDisciplina)}"
                                >${ICONS.plus}</button>
                              </div>
                            </div>
                            <div class="attendance-meta-row">
                              <div class="attendance-hint" data-att-hint>
                                ${escHtml(att.statusHint)}
                              </div>
                              ${
                                att.hasOfficialDiff && att.officialFaltas !== null
                                  ? `<button
                                      type="button"
                                      class="att-sync-btn"
                                      data-att-sync="${escHtml(t.codigoDisciplina)}"
                                      title="Sincronizar faltas registradas no AVA (${att.officialFaltas}h)"
                                    >AVA: ${att.officialFaltas}h · Sincronizar</button>`
                                  : ''
                              }
                            </div>
                          </div>
                        </article>
                      `;
                    })
                    .join('')
                : `<p style="color:var(--text-muted)">Nenhuma turma matriculada encontrada neste semestre.</p>`
            }
          </div>
        </section>
      </main>
    </div>

    <!-- Modal Moderno da Agenda -->
    <div id="agenda-modal" class="modal-backdrop" hidden>
      <div class="modal-box" role="dialog" aria-modal="true" aria-label="Agenda de Turmas">
        <div class="modal-head">
          <div>
            <h2 style="margin:0;font-family:var(--font-display);font-size:1.1rem;font-weight:700;">Agenda de Turmas</h2>
            <p style="margin:0.15rem 0 0;font-size:0.75rem;color:var(--text-secondary);">
              ${escHtml(model.student.nome)} · Matrícula ${escHtml(model.student.matricula)}
            </p>
          </div>
          <button type="button" class="btn btn-sm" id="agenda-close">${ICONS.close}<span>Fechar</span></button>
        </div>
        <div class="modal-body" id="agenda-body"></div>
      </div>
    </div>

    <!-- Modal Discreto: Guia acadêmico e Tradutor de horários -->
    <div id="guia-modal" class="modal-backdrop" hidden>
      <div class="modal-box" style="max-width:760px;" role="dialog" aria-modal="true" aria-label="Guia acadêmico">
        <div class="modal-head">
          <div>
            <h2 style="margin:0;font-family:var(--font-display);font-size:1.1rem;font-weight:700;">Guia acadêmico UFC</h2>
            <p style="margin:0.15rem 0 0;font-size:var(--fs-xs);color:var(--text-secondary);">
              Regras essenciais de aprovação, frequência, IRA e tradutor de horários do SIGAA
            </p>
          </div>
          <button type="button" class="btn btn-sm" id="guia-close">${ICONS.close}<span>Fechar</span></button>
        </div>
        <div class="modal-body" style="display:flex;flex-direction:column;gap:1.15rem;">
          <section style="background:var(--bg-surface-low);border:1px solid var(--border);border-radius:var(--radius-md);padding:0.95rem 1.05rem;">
            <div style="display:flex;align-items:center;gap:0.45rem;font-weight:700;font-size:var(--fs-sm);color:var(--text-primary);margin-bottom:0.5rem;">
              ${ICONS.clock}
              <span>Tradutor de horários</span>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
              <input
                type="text"
                id="guia-sched-input"
                class="event-input"
                style="flex:1;min-width:210px;background:var(--bg-field);border-color:var(--border-field);"
                value="35M12"
                placeholder="Digite um código (ex.: 35M12, 24T34, 6N12)"
                aria-label="Código de horário do SIGAA"
              />
              <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                ${['35M12', '24T34', '6N12', '246M34']
                  .map(
                    (code) =>
                      `<button type="button" class="btn btn-sm mono" data-sched-example="${code}">${code}</button>`,
                  )
                  .join('')}
              </div>
            </div>
            <div
              id="guia-sched-output"
              class="mono"
              style="margin-top:0.65rem;padding:0.55rem 0.75rem;border-radius:var(--radius-sm);background:var(--bg-surface);border:1px solid var(--border);font-size:var(--fs-sm);color:var(--text-primary);"
            >${escHtml(decodeScheduleCode('35M12')?.formatted ?? '')}</div>
          </section>

          <section style="display:flex;flex-direction:column;gap:0;">
            <div style="padding:0.7rem 0;border-top:1px solid var(--border);">
              <strong style="font-size:var(--fs-sm);color:var(--text-primary);">Aprovação e Avaliação Final (AF)</strong>
              <p style="margin:0.22rem 0 0;font-size:var(--fs-sm);color:var(--text-secondary);line-height:1.45;">
                Média parcial <span class="mono">≥ 7,0</span> garante aprovação direta. Com <span class="mono">4,0 ≤ Média &lt; 7,0</span>, você realiza a Avaliação Final (AF) e precisa de <span class="mono">AF ≥ 4,0</span> e <span class="mono">(Média + AF) / 2 ≥ 5,0</span>. Média abaixo de <span class="mono">4,0</span> reprova por nota.
              </p>
            </div>
            <div style="padding:0.7rem 0;border-top:1px solid var(--border);">
              <strong style="font-size:var(--fs-sm);color:var(--text-primary);">Limite de 25% de faltas</strong>
              <p style="margin:0.22rem 0 0;font-size:var(--fs-sm);color:var(--text-secondary);line-height:1.45;">
                O SIGAA registra faltas em <strong>horas-aula</strong>, não em dias. Uma disciplina de <span class="mono">64h</span> permite no máximo <span class="mono">16h</span> de falta (<span class="mono">8 aulas</span> de 2h). Exceder 25% resulta em reprovação por falta (RF).
              </p>
            </div>
            <div style="padding:0.7rem 0;border-top:1px solid var(--border);">
              <strong style="font-size:var(--fs-sm);color:var(--text-primary);">IRA (Individual e Geral)</strong>
              <p style="margin:0.22rem 0 0;font-size:var(--fs-sm);color:var(--text-secondary);line-height:1.45;">
                O <strong>IRA Individual</strong> resume seu desempenho acumulado ponderado pela carga horária (0 a 10). O <strong>IRA Geral</strong> compara seu rendimento dentro do curso, sendo usado em editais de bolsas, monitoria e prioridade de matrícula.
              </p>
            </div>
          </section>

          <section style="padding-top:0.6rem;border-top:1px solid var(--border);">
            <div style="font-weight:700;font-size:var(--fs-sm);color:var(--text-primary);margin-bottom:0.55rem;">Links úteis da UFC</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0.6rem;">
              ${UFC_EXTERNAL_LINKS.map(
                (lnk) => `
                  <a
                    href="${escHtml(lnk.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn"
                    style="justify-content:space-between;text-align:left;padding:0.6rem 0.75rem;white-space:normal;"
                    title="${escHtml(lnk.description)}"
                  >
                    <span style="display:flex;flex-direction:column;gap:0.12rem;">
                      <span style="font-size:var(--fs-sm);font-weight:600;color:var(--text-primary);">${escHtml(lnk.label)}</span>
                      <span style="font-size:var(--fs-xs);font-weight:400;color:var(--text-muted);">${escHtml(lnk.description)}</span>
                    </span>
                    ${ICONS.arrowUpRight}
                  </a>
                `,
              ).join('')}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}
