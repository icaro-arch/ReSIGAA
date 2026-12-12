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
import { COURSE_PALETTE, escHtml, ICONS, toTitleCase, UFC_BRASAO_SVG } from '@/src/ui/design-tokens';
import type { PortalDiscenteModel, PortalMenuItem, Weekday } from '../parser';
import { PORTAL_CSS } from './styles';
import { initials, renderDailyTimeline } from './timeline';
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
  areaCounts: Map<string, { label: string; count: number }>;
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
    areaCounts,
  } = params;

  return `
    <style>${PORTAL_CSS}</style>
    <div class="app-shell">
      <!-- TOPBAR INSTITUCIONAL -->
      <div class="topbar-wrap">
        <header class="topbar">
          <div class="topbar-main">
            <div class="brand">
              <div class="brand-logo" aria-label="UFC">${UFC_BRASAO_SVG}</div>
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
                placeholder="Buscar ação no SIGAA..."
                aria-label="Buscar ação no SIGAA"
                autocomplete="off"
              />
              <span class="search-kbd" aria-hidden="true">⌘K</span>
              <div id="search-results" class="search-results" hidden></div>
            </div>

            <div class="topbar-right">
              <div class="quick-links" aria-label="Atalhos de documentos e guia">
                ${quickSpecs
                  .map(
                    (q, idx) =>
                      `<button type="button" class="quick-pill" data-quick-idx="${idx}">${escHtml(q.label)}</button>`,
                  )
                  .join('')}
                <button type="button" class="quick-pill" id="btn-guia-academico">Guia acadêmico</button>
              </div>
              <span class="topbar-sep" aria-hidden="true"></span>
              <button
                type="button"
                class="btn btn-icon topbar-theme-btn"
                id="btn-theme"
                title="Alternar tema claro/escuro"
                aria-label="Alternar tema claro/escuro"
              >
                ${theme === 'dark' ? ICONS.sun : ICONS.moon}
              </button>
              ${
                model.actions.sair
                  ? `<button type="button" class="btn btn-sm topbar-logout-btn" id="btn-sair">${ICONS.logout}<span>Sair</span></button>`
                  : ''
              }
            </div>
          </div>

          ${
            model.menuCategories.length
              ? `
          <div class="topbar-nav-row">
            <nav class="nav-strip" aria-label="Menu Principal do Discente">
              ${model.menuCategories
                .map(
                  (c, idx) =>
                    `<button type="button" class="cat-btn" data-cat-idx="${idx}" aria-expanded="false" aria-controls="cat-drawer"><span class="cat-btn-label">${escHtml(c.title)}</span><span class="cat-chevron">${ICONS.chevronDown}</span></button>`,
                )
                .join('')}
            </nav>
          </div>`
              : ''
          }
        </header>
        <div class="drawer-wrap">
          <div id="cat-drawer" class="cat-drawer" hidden></div>
        </div>
      </div>

      <main class="container">
        <!-- 1. HERO SPLIT: SCHEDULE HUB + PRIVACY-FIRST STUDENT PASSPORT -->
        <section class="hero-grid">
          <div class="hub-card">
            <div class="hub-header">
              <div>
                <div class="eyebrow">Semestre ${escHtml(model.student.semestreAtual)}</div>
                <div class="hub-title-row">
                  <h2 class="hub-title" id="hub-date-title">${escHtml(formattedDate)}</h2>
                </div>
              </div>

              <div class="segmented-switch" role="tablist" aria-label="Modo de visualização da agenda">
                <button type="button" class="seg-btn" id="hub-mode-ru">Cardápio do RU</button>
                <button type="button" class="seg-btn active" id="hub-mode-day">Hoje</button>
                <button type="button" class="seg-btn" id="hub-mode-week">Semana</button>
                <button type="button" class="seg-btn" id="btn-agenda">
                  ${ICONS.calendar}
                  <span>Calendário mensal</span>
                </button>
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
                <span>+ Adicionar evento ou atividade</span>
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
          </div>

          <!-- PRIVACY-FIRST STUDENT PASSPORT (Sem IRA e sem barra de integralização) -->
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
                <span class="avatar-badge" title="Vínculo ativo">${ICONS.check}</span>
              </div>
              <div style="min-width:0;flex:1;">
                <h2 class="profile-name" title="${escHtml(toTitleCase(model.student.nome))}">${escHtml(toTitleCase(model.student.nome))}</h2>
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

            <div class="passport-actions">
              ${
                model.actions.meusDadosPessoais
                  ? `<button type="button" class="btn btn-sm" id="btn-dados">Meus Dados</button>`
                  : ''
              }
              ${
                model.actions.alterarSenha
                  ? `<button type="button" class="btn btn-sm" id="btn-senha">Alterar Senha</button>`
                  : ''
              }
              ${
                model.actions.turmasAnteriores
                  ? `<button type="button" class="btn btn-sm" id="btn-turmas-ant">Turmas Anteriores</button>`
                  : ''
              }
              ${
                model.actions.atualizarFoto
                  ? `<button type="button" class="btn btn-sm" id="btn-foto">Atualizar Foto</button>`
                  : ''
              }
              <a
                class="btn btn-sm passport-lib-btn"
                id="btn-biblioteca"
                href="${escHtml(model.minhaBibliotecaUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                style="grid-column:span 2;"
              >
                ${ICONS.book}
                <span>Minha Biblioteca Online</span>
                ${ICONS.arrowUpRight}
              </a>
            </div>
          </aside>
        </section>

        <!-- 2. COURSE DOSSIER FOLDERS -->
        <section>
          <div class="section-head">
            <div>
              <h2 class="section-title">Suas Disciplinas · ${escHtml(model.student.semestreAtual)}</h2>
            </div>

            <div class="filter-pills" role="group" aria-label="Filtrar disciplinas por área">
              <button type="button" class="filter-pill active" data-filter-area="all">Todas (${model.turmas.length})</button>
              ${Array.from(areaCounts.entries())
                .map(
                  ([key, info]) =>
                    `<button type="button" class="filter-pill" data-filter-area="${escHtml(key)}">${escHtml(info.label)} (${info.count})</button>`,
                )
                .join('')}
            </div>
          </div>

          <div class="turmas-grid">
            ${
              model.turmas.length
                ? model.turmas
                    .map((t) => {
                      const meta = metas.get(t.idTurma)!;
                      const wl = workloads.get(t.idTurma)!;
                      const snap = getAvaSnapshot(t.codigoDisciplina);
                      const color = colorMap.get(t.idTurma) ?? COURSE_PALETTE[0];
                      const schedSummary = summarizeSchedule(t);

                      const noticiaTexto = snap?.ultimoAviso
                        ? snap.ultimoAvisoData
                          ? `${snap.ultimoAvisoData} · ${snap.ultimoAviso}`
                          : snap.ultimoAviso
                        : undefined;

                      const snapshotHtml = snap
                        ? `
                          <div class="snapshot-box">
                            <div class="snapshot-status">
                              <span>Sincronizado via AVA (${snap.topicosCount} tópicos)</span>
                            </div>
                            ${
                              snap.ultimoMaterial
                                ? `<div class="snapshot-row"><span class="snapshot-label">Último material:</span><span class="snapshot-val" title="${escHtml(snap.ultimoMaterial)}">${escHtml(snap.ultimoMaterial)}</span></div>`
                                : ''
                            }
                            ${
                              noticiaTexto && snap.ultimoAviso
                                ? `<div class="snapshot-row">
                                    <span class="snapshot-label">Última notícia:</span>
                                    <button
                                      type="button"
                                      class="snapshot-val snapshot-link"
                                      data-open-notice="${escHtml(t.idTurma)}"
                                      data-notice-code="${escHtml(t.codigoDisciplina)}"
                                      data-notice-id="${escHtml(snap.ultimoAvisoId ?? '')}"
                                      data-notice-title="${escHtml(snap.ultimoAviso)}"
                                      title="Abrir notícia: ${escHtml(snap.ultimoAviso)}"
                                    >${escHtml(noticiaTexto)}</button>
                                  </div>`
                                : snap.proximaAtividade
                                  ? `<div class="snapshot-row"><span class="snapshot-label">Atividade:</span><span class="snapshot-val" title="${escHtml(snap.proximaAtividade)}">${escHtml(snap.proximaAtividade)}</span></div>`
                                  : ''
                            }
                          </div>
                        `
                        : `
                          <div class="snapshot-box">
                            <div class="snapshot-status is-idle">
                              <span>AVA ainda não sincronizado</span>
                            </div>
                            <div class="snapshot-row">
                              <span>Abra a turma no AVA para carregar materiais e avisos.</span>
                            </div>
                          </div>
                        `;

                      const fallbackMaxFaltas = Math.max(4, Math.round(wl.semesterHours * 0.25));
                      const att = getCourseAttendance(t.codigoDisciplina, fallbackMaxFaltas);
                      const attPct = Math.round(att.ratio * 100);

                      return `
                        <article
                          class="turma-card"
                          role="link"
                          tabindex="0"
                          data-open-turma="${escHtml(t.idTurma)}"
                          style="--turma-color: ${color}"
                          data-area="${escHtml(meta.filterKey)}"
                        >
                          <div>
                            <div class="folder-tab-row">
                              <div class="folder-tab" style="background:${meta.bgBadge};color:${meta.textBadge};">
                                ${escHtml(t.codigoDisciplina)} · ${escHtml(meta.area)}
                              </div>
                              <div style="display:flex;align-items:center;gap:0.4rem;">
                                <span class="folder-workload">${escHtml(wl.badgeLabel)}</span>
                                <span class="turma-open-hint" aria-hidden="true">${ICONS.arrowUpRight}</span>
                              </div>
                            </div>

                            <h3 class="turma-name">${escHtml(toTitleCase(t.nomeDisciplina))}</h3>
                            <div class="turma-sub">Turma ${escHtml(t.codigoTurma)} · ${escHtml(meta.dept)}</div>

                            <div class="turma-inset">
                              <div class="inset-line">
                                ${ICONS.clock}
                                <span class="mono">${escHtml(schedSummary)}</span>
                              </div>
                              <div class="inset-line">
                                ${ICONS.pin}
                                <span>${escHtml(t.local || 'Local a definir')}</span>
                              </div>
                            </div>

                            ${snapshotHtml}
                          </div>

                          <div
                            class="attendance-row is-${att.level}"
                            data-att-card="${escHtml(t.codigoDisciplina)}"
                            data-att-max="${fallbackMaxFaltas}"
                          >
                            <div class="attendance-meta" title="Faltas em horas-aula (limite de 25% = ${att.maxFaltas}h)">
                              <div class="attendance-label-row">
                                <span>Faltas (h)</span>
                                <span style="display:inline-flex;align-items:center;gap:0.35rem;">
                                  <button
                                    type="button"
                                    class="att-reset-btn"
                                    data-att-reset="${escHtml(t.codigoDisciplina)}"
                                    title="Zerar registro manual de faltas"
                                    ${att.totalFaltas > 0 ? '' : 'hidden'}
                                  >Zerar</button>
                                  <span><strong data-att-text>${att.totalFaltas}/${att.maxFaltas}</strong>h</span>
                                </span>
                              </div>
                              <div class="attendance-bar-track">
                                <div class="attendance-bar-fill" data-att-fill style="width:${attPct}%"></div>
                              </div>
                              <div style="font-size:var(--fs-xs);color:var(--text-muted);line-height:1.25;" data-att-hint>
                                ${escHtml(att.statusHint)}
                              </div>
                            </div>
                            <div class="attendance-controls">
                              <button
                                type="button"
                                class="att-btn"
                                data-att-dec="${escHtml(t.codigoDisciplina)}"
                                title="Diminuir 2 faltas"
                                aria-label="Diminuir 2 faltas de ${escHtml(t.codigoDisciplina)}"
                              >−</button>
                              <button
                                type="button"
                                class="att-btn"
                                data-att-inc="${escHtml(t.codigoDisciplina)}"
                                title="Registrar 2 faltas"
                                aria-label="Aumentar 2 faltas de ${escHtml(t.codigoDisciplina)}"
                              >+</button>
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

        <!-- 3. BOTTOM SECTION: COORDINATION NOTICEBOARD -->
        <section class="bottom-split">
          <div class="card bottom-full">
            <div class="card-header">
              <div>
                <h3 class="card-title">Mural da Coordenação</h3>
              </div>
            </div>
            <div class="notices-stack">
              ${
                model.noticias.length
                  ? model.noticias
                      .map(
                        (n, idx) => `
                          <div class="notice-card">
                            <div class="notice-meta">
                              <span class="notice-tag">Comunicado Oficial</span>
                              <span>Portal Discente</span>
                            </div>
                            <button type="button" class="notice-title" data-news-idx="${idx}">${escHtml(n.titulo)}</button>
                            ${n.resumo ? `<p class="notice-desc">${escHtml(n.resumo)}</p>` : ''}
                          </div>
                        `,
                      )
                      .join('')
                  : `<div class="notice-card"><p class="notice-desc">Nenhum comunicado institucional listado no momento.</p></div>`
              }
            </div>
            <div class="activities-strip">
              <div class="eyebrow" style="margin-bottom:0.25rem;">Minhas atividades</div>
              <div>${escHtml(model.atividadesTexto || 'Sem atividades pendentes reportadas.')}</div>
            </div>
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
