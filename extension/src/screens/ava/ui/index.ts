/**
 * Nível 3 — Interface Moderna da Turma Virtual / AVA (Shadow DOM) — Estética monocromática neutra.
 * Unifica Tópicos de Aula (ava-home), Boletim de Notas (ava-notas) e Subpáginas (ava-subpage).
 */
import {
  type AvaDeadlineItem,
  consumePendingAvaNotice,
  isTopicDone,
  saveAvaSnapshot,
  toggleTopicDone,
} from '@/src/core/course-meta';
import { switchAvaTurma, triggerClick } from '@/src/core/jsf-bridge';
import { enhanceLevel1ScheduleCodes } from '@/src/core/schedule-decoder';
import {
  getSessionTimerState,
  type SessionTimerState,
  watchSessionTimer,
} from '@/src/core/session-timer';
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import { type AvaMaterialItem, type AvaModel, parseAva } from '../parser';
import { AVA_CSS } from './styles';
import { setupBoletimAnalytics } from './boletim-analytics';
import {
  isParticipantesPage,
  type ParsedParticipantes,
  setupParticipantesInteractions,
} from './participantes';
import {
  type AvaSubpageKind,
  detectAvaSubpageKind,
  extractAvaSubpageDeadlines,
  matchesAvaNavLabel,
} from './subpages';
import {
  buildBoletimView,
  buildEmptyTopicsView,
  buildSubpageView,
  buildTopicsView,
} from './views';

const sessionWatchers = new WeakMap<ShadowRoot, () => void>();

function renderSessionWarning(state: SessionTimerState): string {
  if (!state.isExpiringSoon) return '';
  const text = state.isExpired
    ? 'Sessão expirada'
    : `Sessão: <strong class="mono">${escHtml(state.formatted)}</strong>`;
  return `
    <span class="ava-session-warning" id="ava-session-warning" role="status" aria-live="polite" title="Tempo restante da sessão no SIGAA">
      ${ICONS.clock}
      <span>${text}</span>
    </span>
  `;
}

export function mountAvaUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: 'dark' | 'light',
  onToggleTheme: () => void,
  _onShowOriginal: () => void,
) {
  sessionWatchers.get(shadow)?.();
  sessionWatchers.delete(shadow);

  const model: AvaModel = parseAva(doc);
  shadow.host.setAttribute('data-theme', theme);

  // Salva snapshot local desta turma (incluindo prazos extraídos de Tarefas/Avaliações/Plano) para a Home
  const subKind = detectAvaSubpageKind(doc);
  const subDeadlines: AvaDeadlineItem[] = extractAvaSubpageDeadlines(doc).map((d) => ({
    title: d.title,
    dateLabel: d.dateLabel,
    isoDate: d.isoDate,
    source: subKind === 'tarefas' ? 'tarefa' : 'avaliacao',
  }));
  saveAvaSnapshot(model, subDeadlines);

  const allMenuItems = model.menuGroups.flatMap((g) => g.items);
  const allMaterials: AvaMaterialItem[] = model.topicos.flatMap((t) => t.materiais);
  const initialSession = getSessionTimerState(doc);

  let centerHtml = '';
  let subpageLinks: HTMLElement[] = [];
  let participantesParsed: ParsedParticipantes | undefined;
  const subpageTitleText = normalizeSpace(
    doc.querySelector('#conteudo legend, #conteudo caption, #conteudo h2:not(.sr-only), #conteudo h3:not(.sr-only)')
      ?.textContent,
  );
  const isTopicsHome = Boolean(!model.boletim && (model.topicos.length > 0 || doc.querySelector('#formAva')));
  const subpageKind: AvaSubpageKind = !model.boletim && !isTopicsHome ? detectAvaSubpageKind(doc) : 'generic';
  const isFreqPage = Boolean(
    !model.boletim &&
      !isTopicsHome &&
      (subpageKind === 'frequencia' ||
        doc.querySelector('#conteudo form[action*="FrequenciaAluno"]') ||
        /mapa\s+de\s+freq[uü][eê]ncias/i.test(subpageTitleText) ||
        /Total de Faltas:/i.test(doc.querySelector('#conteudo')?.textContent ?? '')),
  );
  const isPartPage = Boolean(
    !model.boletim &&
      !isTopicsHome &&
      (subpageKind === 'participantes' ||
        isParticipantesPage(doc.querySelector('#conteudo')) ||
        /^participantes(\s*\(\d+\))?$/i.test(subpageTitleText)),
  );

  if (model.boletim) {
    centerHtml = buildBoletimView(model);
  } else if (model.topicos.length) {
    centerHtml = buildTopicsView(model, allMaterials);
  } else if (doc.querySelector('#formAva')) {
    centerHtml = buildEmptyTopicsView(doc);
  } else {
    const sub = buildSubpageView(doc, model);
    centerHtml = sub.html;
    subpageLinks = sub.boundLinks;
    participantesParsed = sub.participantes;
  }

  const isSubpageOrBoletim = Boolean(model.boletim || (!model.topicos.length && !doc.querySelector('#formAva')));
  const hasLeft = model.menuGroups.length > 0;
  const hasRight = model.noticias.length > 0 || model.atividadesRecentes.length > 0;
  const layoutClass = !hasLeft ? 'ava-layout single-col' : hasRight ? 'ava-layout' : 'ava-layout no-right';
  const doneCount = model.topicos.filter((t) => isTopicDone(model.codigoDisciplina, t.titulo)).length;
  const pctDone = model.topicos.length ? Math.round((doneCount / model.topicos.length) * 100) : 0;

  shadow.innerHTML = `
    <style>${AVA_CSS}</style>
    <div class="app-shell">
      <header class="ava-topbar">
        <div class="ava-topbar-inner">
          <div class="ava-topbar-left">
            <button type="button" class="btn btn-sm" id="btn-portal">${ICONS.arrowLeft}<span>Voltar ao portal</span></button>
            ${
              isSubpageOrBoletim && model.actions.avaHome
                ? `<button type="button" class="btn btn-sm btn-ghost ava-topics-shortcut" id="btn-topbar-topics" title="Voltar aos tópicos da turma">${ICONS.book}<span>Tópicos</span></button>`
                : ''
            }
            <span class="v-sep" aria-hidden="true"></span>
            <span class="ava-code-tag mono">${escHtml(model.codigoDisciplina)}</span>
            <div class="ava-course-copy">
              <h1 class="ava-course-title">${escHtml(toTitleCase(model.nomeDisciplina))}</h1>
              ${
                model.subtituloTurma || model.semestreAtual
                  ? `<p class="ava-course-sub">${escHtml(model.subtituloTurma || model.semestreAtual)}</p>`
                  : ''
              }
            </div>
          </div>

          <div class="ava-topbar-right">
            <span id="ava-session-warning-slot">${renderSessionWarning(initialSession)}</span>
            ${
              model.turmasDisponiveis.length > 1
                ? `<select id="turma-select" class="turma-switcher" title="Trocar rapidamente de Turma Virtual">
                    <option value="">Trocar turma (${model.turmasDisponiveis.length})…</option>
                    ${model.turmasDisponiveis
                      .map(
                        (t) =>
                          `<option value="${escHtml(t.idTurma)}" ${
                            model.fullTitle.includes(t.codigo) ? 'selected' : ''
                          }>${escHtml(t.codigo)} — ${escHtml(toTitleCase(t.nome))}</option>`,
                      )
                      .join('')}
                  </select>`
                : ''
            }
            <button type="button" class="btn btn-icon" id="btn-theme" title="Alternar tema">
              ${theme === 'dark' ? ICONS.sun : ICONS.moon}
            </button>
            ${
              model.actions.sair
                ? `<button type="button" class="btn btn-sm" id="btn-sair">${ICONS.logout}<span>Sair</span></button>`
                : ''
            }
          </div>
        </div>
      </header>

      <div class="ava-wrap">
        <div class="${layoutClass}">
          ${
            hasLeft
              ? `<aside class="ava-nav">
                  <div class="rail-head">
                    <span>Índice do AVA</span>
                  </div>
                  ${model.menuGroups
                    .map(
                      (g) => `
                        <div class="nav-group">
                          <h4 class="nav-group-title">${escHtml(g.title)}</h4>
                          ${g.items
                            .map((it) => {
                              const idx = allMenuItems.indexOf(it);
                              const labelTrim = it.label.trim();
                              const isPrincipal = idx === 0 && model.topicos.length > 0 && !model.boletim;
                              const isBoletimItem = Boolean(model.boletim) && /^(ver\s+)?notas|boletim$/i.test(labelTrim);
                              const isFreqItem = isFreqPage && /^frequ[eê]ncias?$/i.test(labelTrim);
                              const isPartItem = isPartPage && /^participantes$/i.test(labelTrim);
                              const isDedicatedSubItem =
                                !model.boletim &&
                                !isTopicsHome &&
                                matchesAvaNavLabel(subpageKind, labelTrim, subpageTitleText);
                              const isActiveItem =
                                isPrincipal || isBoletimItem || isFreqItem || isPartItem || isDedicatedSubItem;
                              return `
                                <button type="button" class="nav-item ${isActiveItem ? 'is-active' : ''}" data-ava-menu="${idx}">
                                  <span>${escHtml(it.label)}</span>
                                </button>
                              `;
                            })
                            .join('')}
                        </div>
                      `,
                    )
                    .join('')}
                </aside>`
              : ''
          }

          <main>${centerHtml}</main>

          ${
            hasRight
              ? `<aside class="ava-right">
                  ${
                    model.noticias.length
                      ? `<section class="side-box">
                          <div class="side-box-head">
                            <span style="display:inline-flex;align-items:center;gap:0.35rem;">${ICONS.megaphone}<span>Quadro de avisos</span></span>
                            <span style="color:var(--accent);">${model.noticias.length} ativos</span>
                          </div>
                          ${model.noticias
                            .map(
                              (n, idx) => `
                                <div class="side-notice">
                                  <div class="side-date">${escHtml(n.data)}</div>
                                  <button type="button" class="side-link" data-ava-news="${idx}">${escHtml(n.titulo)}</button>
                                </div>
                              `,
                            )
                            .join('')}
                        </section>`
                      : ''
                  }
                  ${
                    model.atividadesRecentes.length
                      ? `<section class="side-box">
                          <div class="side-box-head">
                            <span style="display:inline-flex;align-items:center;gap:0.35rem;">${ICONS.history}<span>Atualizações recentes</span></span>
                          </div>
                          <div class="telemetry-list">
                            ${model.atividadesRecentes
                              .map(
                                (a) => `
                                  <div class="telemetry-item">
                                    <span class="telemetry-dot"></span>
                                    <div class="telemetry-date">${escHtml(a.data)}</div>
                                    <div class="telemetry-desc">${escHtml(a.descricao)}</div>
                                  </div>
                                `,
                              )
                              .join('')}
                          </div>
                        </section>`
                      : ''
                  }
                  ${
                    model.topicos.length
                      ? `<div class="progress-mini">
                          <div>
                            <div class="eyebrow">Revisão pessoal</div>
                            <div class="mono" style="font-size:0.76rem;font-weight:700;margin-top:0.15rem;" id="ava-progress-label">
                              ${doneCount} de ${model.topicos.length} tópicos
                            </div>
                          </div>
                          <div class="progress-pct" id="ava-progress-pct">${pctDone}%</div>
                        </div>`
                      : ''
                  }
                </aside>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  // Listeners
  shadow.getElementById('btn-theme')?.addEventListener('click', onToggleTheme);
  shadow.getElementById('btn-sair')?.addEventListener('click', () => triggerClick(model.actions.sair, 'Saindo...'));
  shadow.getElementById('btn-portal')?.addEventListener('click', () => {
    if (model.actions.portalDiscente) {
      triggerClick(model.actions.portalDiscente, 'Voltando ao Portal...');
    } else {
      location.href = '/sigaa/verPortalDiscente.do';
    }
  });

  shadow.getElementById('btn-back-ava')?.addEventListener('click', () => {
    if (model.actions.avaHome) triggerClick(model.actions.avaHome, 'Voltando à Turma...');
    else history.back();
  });
  shadow.getElementById('btn-topbar-topics')?.addEventListener('click', () => {
    if (model.actions.avaHome) triggerClick(model.actions.avaHome, 'Voltando aos tópicos...');
  });

  const sessionSlot = shadow.getElementById('ava-session-warning-slot');
  if (sessionSlot) {
    const stopSessionWatch = watchSessionTimer(doc, (nextSession) => {
      sessionSlot.innerHTML = renderSessionWarning(nextSession);
    });
    sessionWatchers.set(shadow, stopSessionWatch);
  }
  shadow.getElementById('btn-print-boletim')?.addEventListener('click', () => window.print());
  shadow.getElementById('btn-print-topicos')?.addEventListener('click', () =>
    triggerClick(model.actions.imprimirTopicos, 'Imprimindo...'),
  );
  shadow.getElementById('btn-open-original-form')?.addEventListener('click', () => {
    doc.documentElement.classList.remove('sigaa-level3-active', 'sigaa-preload');
    doc.documentElement.classList.add('sigaa-level1-active');
    const rootHost = doc.getElementById('sigaa-modern-root');
    if (rootHost) rootHost.hidden = true;
    if (shadow.host instanceof HTMLElement) shadow.host.hidden = true;
    enhanceLevel1ScheduleCodes(doc);
  });

  // Expandir / Recolher todos os tópicos + toggle individual + ordenação
  const btnExpandAll = shadow.getElementById('btn-expand-all');
  const btnCollapseAll = shadow.getElementById('btn-collapse-all');
  const btnSortTopicos = shadow.getElementById('btn-sort-topicos');
  const topicoList = shadow.querySelector<HTMLElement>('.topico-list');

  const syncCollapseButtons = () => {
    const allBodies = Array.from(shadow.querySelectorAll<HTMLElement>('.topico-body'));
    const allCollapsed = allBodies.length > 0 && allBodies.every((b) => b.hidden);
    const allExpanded = allBodies.length > 0 && allBodies.every((b) => !b.hidden);
    btnExpandAll?.classList.toggle('active', allExpanded);
    btnCollapseAll?.classList.toggle('active', allCollapsed);
  };

  const setAllTopicsCollapsed = (collapsed: boolean) => {
    shadow.querySelectorAll<HTMLElement>('[data-topico-card]').forEach((card) => {
      card.classList.toggle('is-collapsed', collapsed);
      const body = card.querySelector<HTMLElement>('.topico-body');
      if (body) body.hidden = collapsed;
      card.querySelector<HTMLElement>('.topico-title')?.setAttribute('aria-expanded', String(!collapsed));
    });
    syncCollapseButtons();
  };

  const toggleTopicCard = (card: HTMLElement) => {
    const body = card.querySelector<HTMLElement>('.topico-body');
    if (!body) return;
    const nextHidden = !body.hidden;
    body.hidden = nextHidden;
    card.classList.toggle('is-collapsed', nextHidden);
    card.querySelector<HTMLElement>('.topico-title')?.setAttribute('aria-expanded', String(!nextHidden));
    syncCollapseButtons();
  };

  btnExpandAll?.addEventListener('click', () => setAllTopicsCollapsed(false));
  btnCollapseAll?.addEventListener('click', () => setAllTopicsCollapsed(true));

  shadow.querySelectorAll<HTMLElement>('[data-topico-toggle]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if ((e.target as Element | null)?.closest('[data-topic-done]')) return;
      const card = trigger.closest<HTMLElement>('[data-topico-card]');
      if (card) toggleTopicCard(card);
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if ((e.target as Element | null)?.closest('[data-topic-done]')) return;
      e.preventDefault();
      const card = trigger.closest<HTMLElement>('[data-topico-card]');
      if (card) toggleTopicCard(card);
    });
  });

  btnSortTopicos?.addEventListener('click', () => {
    const nextOrder = btnSortTopicos.getAttribute('data-sort-order') === 'desc' ? 'asc' : 'desc';
    btnSortTopicos.setAttribute('data-sort-order', nextOrder);
    btnSortTopicos.classList.toggle('active', nextOrder === 'desc');
    const labelSpan = btnSortTopicos.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = nextOrder === 'desc' ? 'Ordem: último ao 1º' : 'Ordem: 1º ao último';
    }
    if (topicoList) {
      const cards = Array.from(topicoList.querySelectorAll<HTMLElement>('[data-topico-card]'));
      cards.sort((a, b) => {
        const ia = Number(a.getAttribute('data-topico-order') ?? 0);
        const ib = Number(b.getAttribute('data-topico-order') ?? 0);
        return nextOrder === 'desc' ? ib - ia : ia - ib;
      });
      for (const card of cards) {
        topicoList.appendChild(card);
      }
    }
  });

  // Checkboxes locais de revisão por tópico
  shadow.querySelectorAll<HTMLElement>('[data-topic-done]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-topic-done'));
      const topic = model.topicos[idx];
      if (!topic) return;
      const nowDone = toggleTopicDone(model.codigoDisciplina, topic.titulo);
      btn.classList.toggle('is-done', nowDone);
      btn.closest('.topico-card')?.classList.toggle('is-done', nowDone);

      const total = model.topicos.length;
      const doneNow = model.topicos.filter((tp) => isTopicDone(model.codigoDisciplina, tp.titulo)).length;
      const lbl = shadow.getElementById('ava-progress-label');
      const pct = shadow.getElementById('ava-progress-pct');
      if (lbl) lbl.textContent = `${doneNow} de ${total} tópicos`;
      if (pct) pct.textContent = `${total ? Math.round((doneNow / total) * 100) : 0}%`;
    });
  });

  // Seletor de troca de turma
  const turmaSelect = shadow.getElementById('turma-select') as HTMLSelectElement | null;
  turmaSelect?.addEventListener('change', () => {
    if (turmaSelect.value) switchAvaTurma(doc, turmaSelect.value);
  });

  // Helper uniforme para disparar cliques mapeados por índice de atributo
  function bindIndexedClicks<T>(selector: string, attr: string, list: T[], onItem: (item: T, btn: HTMLElement) => void) {
    shadow.querySelectorAll<HTMLElement>(selector).forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute(attr));
        const item = list[idx];
        if (item !== undefined) onItem(item, btn);
      });
    });
  }

  bindIndexedClicks('[data-ava-menu]', 'data-ava-menu', allMenuItems, (item) => triggerClick(item.element, item.label));
  bindIndexedClicks('[data-mat-idx]', 'data-mat-idx', allMaterials, (mat) => triggerClick(mat.element, mat.label));
  bindIndexedClicks('[data-ava-news]', 'data-ava-news', model.noticias, (news) => triggerClick(news.element, news.titulo));
  bindIndexedClicks('[data-sub-link]', 'data-sub-link', subpageLinks, (link, btn) =>
    triggerClick(link, normalizeSpace(btn.textContent)),
  );

  // Filtro de tópicos de aula
  const filterInput = shadow.getElementById('topico-filter') as HTMLInputElement | null;
  filterInput?.addEventListener('input', () => {
    const q = filterInput.value.trim().toLowerCase();
    shadow.querySelectorAll<HTMLElement>('[data-topico-card]').forEach((card) => {
      const text = (card.textContent ?? '').toLowerCase();
      card.hidden = Boolean(q && !text.includes(q));
    });
  });

  // Filtros do Mapa de Frequências
  const freqFilterBtns = Array.from(shadow.querySelectorAll<HTMLElement>('[data-freq-filter]'));
  if (freqFilterBtns.length) {
    const freqRows = Array.from(shadow.querySelectorAll<HTMLElement>('.freq-table tbody tr[data-freq-kind]'));
    const freqEmpty = shadow.getElementById('freq-filter-empty');
    const freqWrap = shadow.querySelector<HTMLElement>('.freq-table-wrap');
    freqFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-freq-filter') ?? 'all';
        freqFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        let visibleCount = 0;
        freqRows.forEach((row) => {
          const kind = row.getAttribute('data-freq-kind');
          const visible = mode === 'all' || kind === mode;
          row.hidden = !visible;
          if (visible) visibleCount += 1;
        });
        if (freqWrap) freqWrap.hidden = visibleCount === 0;
        if (freqEmpty) freqEmpty.hidden = visibleCount > 0;
      });
    });
  }

  if (model.boletim) {
    setupBoletimAnalytics(shadow, model);
  }

  if (participantesParsed) {
    setupParticipantesInteractions(doc, shadow, participantesParsed);
  }

  // Deep-link automático para Visualização de Notícia quando disparado pelo card do Portal
  if (!model.boletim && model.noticias.length > 0) {
    const pendingNotice = consumePendingAvaNotice(model.codigoDisciplina);
    if (pendingNotice) {
      const targetNoticia =
        model.noticias.find(
          (n) =>
            (pendingNotice.noticeId && n.id === pendingNotice.noticeId) ||
            (pendingNotice.noticeTitle && n.titulo === pendingNotice.noticeTitle),
        ) ?? model.noticias[0];
      if (targetNoticia) {
        triggerClick(targetNoticia.element, targetNoticia.titulo);
      }
    }
  }
}
