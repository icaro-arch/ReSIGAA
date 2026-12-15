/**
 * Builders de visualização do painel central do AVA (Boletim, Tópicos de Aula, Turma Vazia e Subpáginas).
 */
import { isTopicDone } from '@/src/core/course-meta';
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import type { AvaMaterialItem, AvaModel } from '../parser';
import { renderBoletimAnalyticsHtml } from './boletim-analytics';
import { buildParticipantesView, isParticipantesPage, type ParsedParticipantes } from './participantes';
import { buildDedicatedSubpageView } from './subpages';

function materialBadge(kind: AvaMaterialItem['kind']): { label: string; cls: string; cta: string } {
  switch (kind) {
    case 'pdf':
      return { label: 'PDF', cls: 'kind-pdf', cta: 'Abrir PDF' };
    case 'task':
      return { label: 'Tarefa', cls: 'kind-task', cta: 'Abrir tarefa' };
    case 'forum':
      return { label: 'Fórum', cls: 'kind-forum', cta: 'Abrir fórum' };
    case 'link':
      return { label: 'Link', cls: 'kind-link', cta: 'Acessar link' };
    default:
      return { label: 'Arquivo', cls: 'kind-file', cta: 'Baixar arquivo' };
  }
}

/** Normaliza horários do SIGAA sem zero à esquerda (ex.: `0h0` -> `00h00`, `8h5` -> `08h05`). */
function normalizeSigaaTimeText(text: string): string {
  return text.replace(/\b(\d{1,2})h(\d{1,2})\b/g, (_match, h: string, m: string) => {
    return `${h.padStart(2, '0')}h${m.padStart(2, '0')}`;
  });
}

/** Extrai texto limpo sem vazar conteúdo de <script>, <style> ou controles ocultos. */
function extractCleanText(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll('script, style, noscript, template, .sr-only, input, select, textarea').forEach((n) => n.remove());
  return normalizeSpace(clone.textContent);
}

/** Visão do Boletim de Desempenho (ava-notas). */
export function buildBoletimView(model: AvaModel): string {
  const boletim = model.boletim;
  if (!boletim) return '';
  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Notas e Situação na Disciplina</h2>
          <p style="margin:0.2rem 0 0;font-size:var(--fs-sm);color:var(--text-secondary);">${escHtml(
            boletim.turmaTitle.replace(/\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}(?:\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,})+)\b/g, (m) =>
              toTitleCase(m),
            ),
          )}</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" id="btn-back-ava">${ICONS.arrowLeft}<span>Voltar à turma</span></button>
          <button type="button" class="btn btn-sm" id="btn-print-boletim">${ICONS.print}<span>Imprimir</span></button>
        </div>
      </div>
      <div class="modern-table-wrap">
        <table class="modern-table">
          <thead>
            <tr>${boletim.headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${boletim.rows
              .map((r) => `<tr>${r.map((cell) => `<td>${escHtml(cell)}</td>`).join('')}</tr>`)
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
    ${renderBoletimAnalyticsHtml(model)}
  `;
}

/** Visão principal dos Tópicos de Aula e Materiais do AVA. */
export function buildTopicsView(model: AvaModel, allMaterials: AvaMaterialItem[]): string {
  return `
    <div class="ava-toolbar">
      <div class="ava-filter-wrap">
        <span class="search-icon">${ICONS.search}</span>
        <input type="search" id="topico-filter" class="search-input" placeholder="Filtrar tópicos ou materiais…" aria-label="Filtrar tópicos ou materiais" />
      </div>
      <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
        ${
          model.actions.imprimirTopicos
            ? `<button type="button" class="btn btn-sm" id="btn-print-topicos">${ICONS.print}<span>Imprimir tópicos</span></button>`
            : ''
        }
        <button type="button" class="btn btn-sm" id="btn-sort-topicos" data-sort-order="asc" title="Alternar ordem dos tópicos">
          <span>Ordem: 1º ao último</span>
        </button>
        <div class="collapse-toggle">
          <button type="button" class="collapse-btn active" id="btn-expand-all">Expandir tudo</button>
          <button type="button" class="collapse-btn" id="btn-collapse-all">Recolher</button>
        </div>
      </div>
    </div>

    <div class="topico-list">
      ${model.topicos
        .map((t, idx) => {
          const done = isTopicDone(model.codigoDisciplina, t.titulo);
          const numStr = String(idx + 1).padStart(2, '0');
          return `
            <article class="topico-card ${done ? 'is-done' : ''}" data-topico-card="${idx}" data-topico-order="${idx}" style="--topic-accent:var(--bg-hover);--topic-on-accent:var(--text-primary);">
              <div class="topico-head" data-topico-toggle="${idx}">
                <div class="topico-tab-group">
                  <span class="topico-tab">Aula ${numStr}${t.periodo ? ` · ${escHtml(t.periodo)}` : ''}</span>
                  <span class="topico-period">${t.materiais.length} ${t.materiais.length === 1 ? 'material' : 'materiais'}</span>
                </div>
                <div class="topico-head-actions">
                  <button type="button" class="done-btn ${done ? 'is-done' : ''}" data-topic-done="${idx}" title="Marcar tópico como revisado">
                    ${ICONS.checkCircle}
                  </button>
                  <span class="topico-chevron" aria-hidden="true">${ICONS.chevronDown}</span>
                </div>
              </div>

              <h3 class="topico-title" data-topico-toggle="${idx}" role="button" tabindex="0" aria-expanded="true">${escHtml(t.titulo)}</h3>

              <div class="topico-body">
                ${
                  t.bullets.length
                    ? `<ul class="topico-bullets">${t.bullets.map((b) => `<li>${escHtml(b)}</li>`).join('')}</ul>`
                    : ''
                }
                ${
                  t.materiais.length
                    ? `<div class="resource-box">
                        <div class="resource-box-title">Materiais (${t.materiais.length})</div>
                        ${t.materiais
                          .map((m) => {
                            const matIdx = allMaterials.indexOf(m);
                            const badge = materialBadge(m.kind);
                            return `
                              <div class="material-row">
                                <div class="material-left">
                                  <span class="kind-tag ${badge.cls}">${badge.label}</span>
                                  <div class="material-info">
                                    <span class="material-name">${escHtml(m.label)}</span>
                                    ${m.descricao ? `<span class="material-desc">${escHtml(normalizeSigaaTimeText(m.descricao))}</span>` : ''}
                                  </div>
                                </div>
                                <button type="button" class="material-btn ${m.kind === 'task' ? 'is-task' : ''}" data-mat-idx="${matIdx}">
                                  <span>${badge.cta}</span>
                                  ${ICONS.arrowUpRight}
                                </button>
                              </div>
                            `;
                          })
                          .join('')}
                      </div>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

/** Visão limpa para turmas cujo docente ainda não criou tópicos de aula no SIGAA. */
export function buildEmptyTopicsView(doc: Document): string {
  const solarLink = doc.querySelector<HTMLAnchorElement>('#conteudo a[href*="solar"]');
  return `
    <section class="card" style="text-align:center;padding:2.4rem 1.5rem;">
      <h2 class="card-title" style="justify-content:center;margin-bottom:0.55rem;font-size:1.25rem;">
        Nenhum tópico de aula cadastrado
      </h2>
      <p style="color:var(--text-secondary);font-size:0.86rem;max-width:520px;margin:0 auto 1.3rem;">
        O docente ainda não publicou tópicos ou materiais na Turma Virtual do SIGAA.
        Consulte as notícias ao lado ou utilize o menu lateral para ver notas, frequência e participantes.
      </p>
      ${
        solarLink
          ? `<a class="btn btn-primary" href="${escHtml(solarLink.href)}" target="_blank" rel="noopener">
              <span>Acessar ambiente SOLAR (UFC)</span>
              ${ICONS.arrowUpRight}
            </a>`
          : `<a class="btn btn-primary" href="https://solar.virtual.ufc.br/" target="_blank" rel="noopener">
              <span>Acessar ambiente SOLAR (UFC)</span>
              ${ICONS.arrowUpRight}
            </a>`
      }
    </section>
  `;
}

/** Normaliza grafia antiga do SIGAA ("Freqüência") para português atual ("Frequência"). */
function normalizeAvaSpelling(text: string): string {
  return text.replace(/freqü/g, 'frequ').replace(/Freqü/g, 'Frequ');
}

type FreqRowKind = 'present' | 'absent' | 'neutral';

interface ParsedFreqRow {
  cells: string[];
  kind: FreqRowKind;
  faltasCount: number;
}

function classifyFreqStatus(situacao: string): { kind: FreqRowKind; faltasCount: number } {
  const clean = situacao.trim();
  if (/^presente$/i.test(clean) || /presen[cç]a/i.test(clean)) {
    return { kind: 'present', faltasCount: 0 };
  }
  const m = /(\d+)\s*falta/i.exec(clean);
  if (m) {
    const count = Number(m[1]);
    return count > 0 ? { kind: 'absent', faltasCount: count } : { kind: 'present', faltasCount: 0 };
  }
  if (/falta|aus[eê]ncia/i.test(clean)) {
    return { kind: 'absent', faltasCount: 1 };
  }
  return { kind: 'neutral', faltasCount: 0 };
}

function buildFrequenciaView(conteudo: Element, model?: AvaModel): { html: string; boundLinks: HTMLElement[] } {
  const table = conteudo.querySelector<HTMLTableElement>('table.listing') ?? conteudo.querySelector<HTMLTableElement>('table');
  const rawHeaders = table
    ? Array.from(table.querySelectorAll('thead th, tr:first-child th')).map((th) => normalizeSpace(th.textContent))
    : [];
  const headers = rawHeaders.length ? rawHeaders : ['Data', 'Situação'];

  const rows: ParsedFreqRow[] = table
    ? Array.from(table.querySelectorAll('tbody tr, tr'))
        .filter((tr) => tr.querySelectorAll('td').length > 0)
        .map((tr) => {
          const cells = Array.from(tr.querySelectorAll(':scope > td')).map((td) => extractCleanText(td));
          const situacao = cells[1] ?? '';
          const { kind, faltasCount } = classifyFreqStatus(situacao);
          return { cells, kind, faltasCount };
        })
    : [];

  const fullText = normalizeSpace(conteudo.textContent);
  const totalMatch = /Total de Faltas:\s*(\d+)/i.exec(fullText);
  const maxMatch = /M[aá]ximo de Faltas Permitido:\s*(\d+)/i.exec(fullText);
  let summedRowFaltas = 0;
  for (const r of rows) {
    summedRowFaltas += r.faltasCount;
  }

  const totalFaltas =
    model?.frequencia?.totalFaltas ??
    (totalMatch ? Number(totalMatch[1]) : summedRowFaltas);
  const maxFaltas =
    model?.frequencia?.maxFaltas ??
    (maxMatch ? Number(maxMatch[1]) : null);

  const pctRaw = maxFaltas && maxFaltas > 0 ? (totalFaltas / maxFaltas) : null;
  const pctUsed = pctRaw !== null ? Math.round(pctRaw * 100) : null;
  const pctBar = pctUsed !== null ? Math.min(100, Math.max(0, pctUsed)) : 0;

  let tone: 'ok' | 'warn' | 'danger' | 'neutral' = 'neutral';
  let statusBadge = 'Acompanhamento registrado';
  let remainingLabel = 'Saldo de faltas';
  let remainingValue = '—';
  let remainingHint = 'Limite não informado';

  if (maxFaltas !== null && maxFaltas > 0 && pctRaw !== null) {
    const restantes = Math.max(0, maxFaltas - totalFaltas);
    const aulasRestantes = Math.floor(restantes / 2);
    const excedidas = Math.max(0, totalFaltas - maxFaltas);
    if (excedidas > 0) {
      tone = 'danger';
      statusBadge = `Limite de 25% atingido (+${excedidas}h)`;
      remainingLabel = 'Faltas excedidas';
      remainingValue = `+${excedidas}h`;
      remainingHint = 'Limite de 25% atingido';
    } else if (restantes === 0) {
      tone = 'danger';
      statusBadge = 'Limite de 25% atingido';
      remainingValue = '0 aulas (0h)';
      remainingHint = 'Limite de 25% atingido';
    } else if (pctRaw >= 0.9) {
      tone = 'danger';
      statusBadge = 'Zona crítica de faltas';
      remainingValue = aulasRestantes >= 1 ? `${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)` : `${restantes}h`;
      remainingHint =
        aulasRestantes >= 1
          ? `Restam ${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)`
          : `Resta ${restantes}h até o limite de 25%`;
    } else if (pctRaw >= 0.75) {
      tone = 'warn';
      statusBadge = 'Atenção ao limite';
      remainingValue = aulasRestantes >= 1 ? `${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)` : `${restantes}h`;
      remainingHint =
        aulasRestantes >= 1
          ? `Restam ${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)`
          : `Resta ${restantes}h até o limite de 25%`;
    } else {
      tone = 'ok';
      statusBadge = 'Frequência regular';
      remainingValue = aulasRestantes >= 1 ? `${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)` : `${restantes}h`;
      remainingHint =
        aulasRestantes >= 1
          ? `Restam ${aulasRestantes} ${aulasRestantes === 1 ? 'aula' : 'aulas'} (2h)`
          : `Resta ${restantes}h até o limite de 25%`;
    }
  }

  const presentCount = rows.filter((r) => r.kind === 'present').length;
  const absentCount = rows.filter((r) => r.kind === 'absent').length;

  const rowsHtml = rows
    .map((row) => {
      const dateCell = row.cells[0] ?? '—';
      const statusCell = row.cells[1] ?? '—';
      const extraCells = row.cells.slice(2);
      const badgeIcon =
        row.kind === 'present'
          ? ICONS.checkCircle
          : row.kind === 'absent'
            ? ICONS.alertTriangle
            : ICONS.clock;
      return `
        <tr class="freq-row is-${row.kind}" data-freq-kind="${row.kind}">
          <td class="freq-date-cell mono">${escHtml(dateCell)}</td>
          <td class="freq-status-cell">
            <span class="freq-badge is-${row.kind}">
              ${badgeIcon}
              <span>${escHtml(statusCell)}</span>
            </span>
          </td>
          ${extraCells.map((cell) => `<td>${escHtml(cell)}</td>`).join('')}
        </tr>
      `;
    })
    .join('');

  return {
    html: `
      <section class="card freq-shell">
        <div class="card-header freq-head">
          <div>
            <h2 class="card-title freq-title">Mapa de Frequências</h2>
          </div>
          <div class="freq-head-actions">
            <span class="freq-status-pill is-${tone}">${escHtml(statusBadge)}</span>
            <button type="button" class="btn btn-sm" id="btn-back-ava">${ICONS.arrowLeft}<span>Voltar à turma</span></button>
          </div>
        </div>

        <div class="freq-summary-band is-${tone}">
          <div class="freq-meter-wrap">
            <div class="freq-official-strip">
              <div class="freq-official-items">
                <span>Total de Faltas: <strong class="mono">${totalFaltas}</strong></span>
                ${
                  maxFaltas !== null
                    ? `<span>Máximo de Faltas Permitido: <strong class="mono">${maxFaltas}</strong></span>
                       <span>${escHtml(remainingLabel)}: <span class="freq-val-inline">${escHtml(remainingValue)}</span></span>`
                    : ''
                }
              </div>
              ${
                pctUsed !== null
                  ? `<span class="freq-meter-pct mono">${pctUsed}% do limite usado</span>`
                  : ''
              }
            </div>
            ${
              maxFaltas !== null && maxFaltas > 0
                ? `<div class="freq-meter-track" role="progressbar" aria-valuenow="${totalFaltas}" aria-valuemin="0" aria-valuemax="${maxFaltas}" aria-label="Total de Faltas: ${totalFaltas} de ${maxFaltas}">
                    <div class="freq-meter-fill is-${tone}" style="width:${pctBar}%;"></div>
                  </div>`
                : ''
            }
          </div>
        </div>

        ${
          rows.length
            ? `
              <div class="freq-toolbar">
                <div class="freq-counts-summary">
                  <span><strong>${rows.length}</strong> encontro(s)</span>
                  <span class="freq-dot-sep" aria-hidden="true">·</span>
                  <span class="is-present-txt"><strong>${presentCount}</strong> presença(s)</span>
                  <span class="freq-dot-sep" aria-hidden="true">·</span>
                  <span class="is-absent-txt"><strong>${absentCount}</strong> com falta</span>
                </div>
                <div class="collapse-toggle" role="group" aria-label="Filtrar registros de frequência">
                  <button type="button" class="collapse-btn active" data-freq-filter="all">Todos (${rows.length})</button>
                  <button type="button" class="collapse-btn" data-freq-filter="present">Presentes (${presentCount})</button>
                  <button type="button" class="collapse-btn" data-freq-filter="absent">Faltas (${absentCount})</button>
                </div>
              </div>

              <div class="modern-table-wrap freq-table-wrap">
                <table class="modern-table freq-table">
                  <thead>
                    <tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>${rowsHtml}</tbody>
                </table>
              </div>
              <div id="freq-filter-empty" class="freq-empty" hidden>Nenhum registro encontrado para este filtro.</div>
            `
            : `<p class="freq-empty">Nenhuma aula com chamada registrada até o momento.</p>`
        }
      </section>
    `,
    boundLinks: [],
  };
}

const ACTION_LINK_SELECTOR =
  'a[onclick], a[href]:not([href="#"]), input[type="submit"], input[type="button"]';

function extractNonActionText(td: Element): string {
  const clone = td.cloneNode(true) as Element;
  clone
    .querySelectorAll(
      `script, style, noscript, template, .sr-only, input, select, textarea, ${ACTION_LINK_SELECTOR}`,
    )
    .forEach((n) => n.remove());
  return normalizeSpace(clone.textContent);
}

function resolveActionLabel(link: HTMLElement, fallbackText: string): string {
  return (
    normalizeSpace(link.textContent) ||
    normalizeSpace(link.getAttribute('value')) ||
    normalizeSpace(link.getAttribute('title')) ||
    normalizeSpace(link.querySelector('img')?.getAttribute('title')) ||
    normalizeSpace(link.querySelector('img')?.getAttribute('alt')) ||
    fallbackText ||
    'Abrir'
  );
}

/**
 * Para subpáginas do AVA (Participantes, Conteúdo, Tarefas, Avaliações, Notícias, Frequência),
 * extrai tabelas e blocos de conteúdo mantendo referência aos links JSF originais.
 */
export function buildSubpageView(
  doc: Document,
  model?: AvaModel,
): { html: string; boundLinks: HTMLElement[]; participantes?: ParsedParticipantes } {
  const boundLinks: HTMLElement[] = [];
  const conteudo = doc.querySelector('#conteudo');
  if (!conteudo) {
    return { html: `<div class="card"><p>Conteúdo não encontrado.</p></div>`, boundLinks };
  }

  const headingEl = conteudo.querySelector('legend, caption, h2:not(.sr-only), h3:not(.sr-only), .titulo');
  const rawTitle = normalizeSpace(headingEl?.textContent) || 'Seção da Turma Virtual';
  const title = toTitleCase(normalizeAvaSpelling(rawTitle));

  if (
    /mapa\s+de\s+frequ[eê]ncias/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="FrequenciaAluno"]')) ||
    /Total de Faltas:/i.test(conteudo.textContent ?? '')
  ) {
    return buildFrequenciaView(conteudo, model);
  }

  if (isParticipantesPage(conteudo)) {
    const { html, parsed } = buildParticipantesView(conteudo);
    return { html, boundLinks, participantes: parsed };
  }

  // Visão dedicada para Visualização de Notícia (ul.form dentro de fieldset)
  if (/visualiza[cç][aã]o de not[ií]cia/i.test(title)) {
    const metaMap = new Map<string, string>();
    conteudo.querySelectorAll('ul.form > li').forEach((li) => {
      const lbl = normalizeSpace(li.querySelector('label')?.textContent).replace(/:$/, '').toLowerCase();
      const val = normalizeSpace(li.querySelector('span')?.textContent);
      if (lbl && val) metaMap.set(lbl, val);
    });
    const noticiaTitulo = metaMap.get('título') || metaMap.get('titulo') || 'Notícia da Turma';
    const noticiaData = metaMap.get('data') || '';
    const paragraphs = Array.from(conteudo.querySelectorAll('ul.form table td p'))
      .map((p) => normalizeSpace(p.textContent))
      .filter(Boolean);
    const bodyText = paragraphs.length
      ? paragraphs.map((p) => `<p style="margin:0 0 0.75rem;line-height:1.55;">${escHtml(p)}</p>`).join('')
      : `<p style="margin:0;line-height:1.55;">${escHtml(
          normalizeSpace(conteudo.querySelector('ul.form table td')?.textContent) || extractCleanText(conteudo),
        )}</p>`;
    const voltarBtn = conteudo.querySelector<HTMLElement>('.botoes-show input[type="submit"], input[value*="Voltar"]');
    const voltarIdx = voltarBtn ? boundLinks.push(voltarBtn) - 1 : -1;

    return {
      html: `
        <section class="card">
          <div class="card-header">
            <div>
              <div class="eyebrow">Visualização de notícia${noticiaData ? ` · ${escHtml(noticiaData)}` : ''}</div>
              <h2 class="card-title" style="margin-top:0.2rem;">${escHtml(noticiaTitulo)}</h2>
            </div>
            ${
              voltarIdx >= 0
                ? `<button type="button" class="btn btn-sm" data-sub-link="${voltarIdx}">${ICONS.arrowLeft}<span>Voltar</span></button>`
                : ''
            }
          </div>
          <div style="color:var(--text-primary);font-size:0.9rem;">
            ${bodyText}
          </div>
        </section>
      `,
      boundLinks,
    };
  }

  const dedicated = buildDedicatedSubpageView(doc);
  if (dedicated) {
    return {
      html: dedicated.html,
      boundLinks: dedicated.boundLinks,
    };
  }

  const hasEditableInputs = Boolean(
    conteudo.querySelector(
      'textarea, input[type="text"], input[type="file"], select, input[type="radio"], input[type="checkbox"], input:not([type])',
    ),
  );

  const tables = Array.from(conteudo.querySelectorAll('table')).filter(
    (t) => !t.querySelector('table') && extractCleanText(t).length > 0,
  );

  const tablesHtml = tables
    .map((table) => {
      const caption = normalizeSpace(table.querySelector('caption')?.textContent);
      const headers = Array.from(table.querySelectorAll('thead th, tr:first-child th')).map((th) =>
        normalizeSpace(th.textContent),
      );
      const rows = Array.from(table.querySelectorAll('tbody tr, tr'))
        .filter((tr) => tr.querySelectorAll('td').length > 0)
        .map((tr) => {
          const cells = Array.from(tr.querySelectorAll(':scope > td')).map((td) => {
            const links = Array.from(td.querySelectorAll<HTMLElement>(ACTION_LINK_SELECTOR));
            const text = extractCleanText(td);
            if (links.length > 0) {
              const nonActionText = extractNonActionText(td);
              const buttonsHtml = links
                .map((link) => {
                  const idx = boundLinks.push(link) - 1;
                  const btnLabel = resolveActionLabel(link, nonActionText ? '' : text);
                  return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(btnLabel)}</button>`;
                })
                .join('');
              if (nonActionText) {
                return `<td><div class="subpage-cell-stack"><span class="subpage-cell-text">${escHtml(nonActionText)}</span><div class="subpage-cell-actions">${buttonsHtml}</div></div></td>`;
              }
              if (links.length === 1) {
                return `<td>${buttonsHtml}</td>`;
              }
              return `<td><div class="subpage-cell-actions">${buttonsHtml}</div></td>`;
            }
            return `<td>${escHtml(text)}</td>`;
          });
          return `<tr>${cells.join('')}</tr>`;
        });

      return `
        <div style="margin-bottom:1.25rem;">
          ${caption ? `<h3 style="font-size:0.9rem;margin:0 0 0.5rem;color:var(--accent);font-family:var(--font-display);">${escHtml(caption)}</h3>` : ''}
          <div class="modern-table-wrap">
            <table class="modern-table">
              ${headers.length ? `<thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>` : ''}
              <tbody>${rows.join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    })
    .join('');

  let freeText = '';
  if (!tables.length) {
    const bodyClone = conteudo.cloneNode(true) as Element;
    bodyClone
      .querySelectorAll('script, style, noscript, template, .sr-only, input, select, textarea, legend, caption, h2:not(.sr-only), h3:not(.sr-only), .titulo')
      .forEach((n) => n.remove());
    freeText = normalizeSpace(bodyClone.textContent);
    if (rawTitle && freeText.toLowerCase().startsWith(rawTitle.toLowerCase())) {
      freeText = freeText.slice(rawTitle.length).replace(/^[\s:–—-]+/, '').trim();
    }
  }

  return {
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <h2 class="card-title">${escHtml(title)}</h2>
          ${
            hasEditableInputs
              ? `<button type="button" class="btn btn-primary btn-sm" id="btn-open-original-form">
                  Usar formulário nesta página
                </button>`
              : ''
          }
        </div>
        ${
          tablesHtml ||
          `<p class="ava-empty-msg">${escHtml(freeText || 'Nenhum registro listado nesta seção.')}</p>`
        }
      </section>
    `,
    boundLinks,
  };
}
