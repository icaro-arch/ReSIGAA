/**
 * Parsers e visões dedicadas para subpáginas do AVA:
 * Tarefas, Avaliações, Lista de Notícias, Plano de Curso, Conteúdo, Referências e Fórum.
 */
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';

export type AvaSubpageKind =
  | 'frequencia'
  | 'participantes'
  | 'noticia-view'
  | 'tarefas'
  | 'avaliacoes'
  | 'noticias'
  | 'plano-curso'
  | 'conteudo'
  | 'referencias'
  | 'forum'
  | 'generic';

export interface AvaSubpageDeadline {
  title: string;
  dateLabel: string;
  isoDate?: string;
}

export interface AvaSubpageBuildResult {
  kind: AvaSubpageKind;
  html: string;
  boundLinks: HTMLElement[];
}

interface ExtractedLink {
  element: HTMLElement;
  label: string;
  title: string;
  imgSrc: string;
  imgAlt: string;
  onclick: string;
  href: string;
}

const ACTION_SELECTOR =
  'a[onclick], a[href]:not([href="#"]), input[type="submit"], input[type="button"]';

function extractCleanText(el: Element | null | undefined): string {
  if (!el) return '';
  const clone = el.cloneNode(true) as Element;
  clone
    .querySelectorAll('script, style, noscript, template, .sr-only, input, select, textarea')
    .forEach((n) => n.remove());
  return normalizeSpace(clone.textContent);
}

function extractNonActionText(el: Element | null | undefined): string {
  if (!el) return '';
  const clone = el.cloneNode(true) as Element;
  clone
    .querySelectorAll(
      `script, style, noscript, template, .sr-only, input, select, textarea, ${ACTION_SELECTOR}`,
    )
    .forEach((n) => n.remove());
  return normalizeSpace(clone.textContent);
}

function extractEmptyMessage(conteudo: Element, fallback = 'Nenhum item foi encontrado.'): string {
  const emptyEl = conteudo.querySelector('p.empty-listing, p.vazio, .empty-listing');
  const emptyText = normalizeSpace(emptyEl?.textContent);
  if (emptyText) return emptyText;

  const pEls = Array.from(conteudo.querySelectorAll('p'));
  for (const p of pEls) {
    const t = normalizeSpace(p.textContent);
    if (t && /nenhum|vazio|sem\s+(itens|registros|tarefas|avalia|not[ií]cias|conte[uú]dos|refer[eê]ncias|mensagens|tópicos)/i.test(t)) {
      return t;
    }
  }
  return fallback;
}

function collectActionLinks(root: Element): ExtractedLink[] {
  const out: ExtractedLink[] = [];
  const rawEls = Array.from(root.querySelectorAll<HTMLElement>(ACTION_SELECTOR));
  for (const el of rawEls) {
    const img = el.querySelector('img');
    const imgSrc = (img?.getAttribute('data-img') ?? img?.getAttribute('src') ?? '').trim();
    const imgAlt = normalizeSpace(img?.getAttribute('alt'));
    const imgTitle = normalizeSpace(img?.getAttribute('title'));
    const title = normalizeSpace(el.getAttribute('title'));
    const text = normalizeSpace(el.textContent);
    const value = normalizeSpace(el.getAttribute('value'));
    const label = text || value || title || imgTitle || imgAlt || 'Abrir';
    out.push({
      element: el,
      label,
      title,
      imgSrc,
      imgAlt,
      onclick: el.getAttribute('onclick') ?? '',
      href: el.getAttribute('href') ?? '',
    });
  }
  return out;
}

function parseBrDateToIso(brDate: string): string | undefined {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(brDate.trim());
  if (!m) return undefined;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function normalizeSigaaTimeText(text: string): string {
  return text.replace(/\b(\d{1,2})h(\d{1,2})\b/g, (_match, h: string, m: string) => {
    return `${h.padStart(2, '0')}h${m.padStart(2, '0')}`;
  });
}

function extractTaskDeadlineInfo(periodo: string): { dateLabel: string; isoDate?: string } {
  const clean = normalizeSigaaTimeText(normalizeSpace(periodo));
  if (!clean) return { dateLabel: '' };

  // Padrão SIGAA: "de 16/10/2026 às 00h00 a 23/10/2026 às 23h59"
  const rangeMatch = /\ba\s+(\d{2}\/\d{2}\/\d{4})(?:\s*(?:às|as)?\s*(\d{1,2}[h:]\d{2}))?/i.exec(clean);
  if (rangeMatch && rangeMatch[1]) {
    const datePart = rangeMatch[1];
    const timePart = rangeMatch[2] ? ` às ${rangeMatch[2]}` : '';
    return {
      dateLabel: `${datePart}${timePart}`,
      isoDate: parseBrDateToIso(datePart),
    };
  }

  const allDates = clean.match(/\d{2}\/\d{2}\/\d{4}/g);
  if (allDates && allDates.length > 0) {
    const lastDate = allDates[allDates.length - 1]!;
    return {
      dateLabel: lastDate,
      isoDate: parseBrDateToIso(lastDate),
    };
  }

  return { dateLabel: clean };
}

function sanitizeExternalHttpUrl(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return /^https?:\/\//i.test(trimmed) ? trimmed : undefined;
}

function getMainHeadingTitle(conteudo: Element): string {
  const headingEl = conteudo.querySelector('legend, caption, h2:not(.sr-only), h3:not(.sr-only), .titulo');
  return normalizeSpace(headingEl?.textContent);
}

/** Identifica qual subpágina específica do AVA está aberta em `#conteudo`. */
export function detectAvaSubpageKind(doc: Document): AvaSubpageKind {
  const conteudo = doc.querySelector('#conteudo');
  if (!conteudo) return 'generic';

  const rawTitle = getMainHeadingTitle(conteudo);
  const title = rawTitle.replace(/freqü/gi, (m) => (m[0] === 'F' ? 'Frequ' : 'frequ'));

  if (
    /mapa\s+de\s+freq[uü][eê]ncias/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="FrequenciaAluno"]')) ||
    /Total de Faltas:/i.test(conteudo.textContent ?? '')
  ) {
    return 'frequencia';
  }

  if (conteudo.querySelector('table.participantes') || /^participantes(\s*\(\d+\))?$/i.test(title)) {
    return 'participantes';
  }

  if (/visualiza[cç][aã]o de not[ií]cia/i.test(title)) {
    return 'noticia-view';
  }

  if (
    /^plano\s+de\s+curso$/i.test(title) ||
    Boolean(conteudo.querySelector('#listaTopicosAula, #listaAvaliacoes, form[action*="PlanoCurso"]'))
  ) {
    return 'plano-curso';
  }

  if (
    /^tarefas(\s*\(\d+\))?$/i.test(title) ||
    (Boolean(conteudo.querySelector('form[action*="TarefaTurma/listar"]')) &&
      !/enviar\s+tarefa/i.test(title))
  ) {
    return 'tarefas';
  }

  if (
    /^(datas\s+de\s+)?avalia[cç][oõ]es(\s*\(\d+\))?$/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="DataAvaliacao"]'))
  ) {
    return 'avaliacoes';
  }

  if (
    /^not[ií]cias(\s*\(\d+\))?$/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="NoticiaTurma"]'))
  ) {
    return 'noticias';
  }

  if (
    /^conte[uú]dos?(\s*\(\d+\))?$/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="ConteudoTurma"]'))
  ) {
    return 'conteudo';
  }

  if (
    /^(indica[cç][aã]o\s+de\s+)?refer[eê]ncias(\s*\(\d+\))?$/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="IndicacaoReferencia"]'))
  ) {
    return 'referencias';
  }

  if (
    /f[oó]ru(m|ns)/i.test(title) ||
    Boolean(conteudo.querySelector('form[action*="ForumMensagem"]'))
  ) {
    return 'forum';
  }

  return 'generic';
}

/** Verifica se o item de `.ava-nav` corresponde à subpágina atualmente exibida. */
export function matchesAvaNavLabel(
  kind: AvaSubpageKind,
  label: string,
  subpageTitle = '',
): boolean {
  const clean = normalizeSpace(label);
  switch (kind) {
    case 'frequencia':
      return /^frequ[eê]ncias?$/i.test(clean);
    case 'participantes':
      return /^participantes$/i.test(clean);
    case 'tarefas':
      return /^tarefas?$/i.test(clean);
    case 'avaliacoes':
      return /^(datas\s+de\s+)?avalia[cç][oõ]es$/i.test(clean);
    case 'noticias':
    case 'noticia-view':
      return /^not[ií]cias?$/i.test(clean);
    case 'plano-curso':
      return /^plano\s+de\s+curso$/i.test(clean);
    case 'conteudo':
      return /^conte[uú]dos?$/i.test(clean);
    case 'referencias':
      return /^(indica[cç][aã]o\s+de\s+)?refer[eê]ncias$/i.test(clean);
    case 'forum':
      return /^f[oó]ru(m|ns)$/i.test(clean);
    default:
      if (/enviar\s+tarefa/i.test(subpageTitle)) {
        return /^tarefas?$/i.test(clean);
      }
      return false;
  }
}

function getHeaderIndexMap(table: HTMLTableElement): Map<string, number> {
  const map = new Map<string, number>();
  const ths = Array.from(table.querySelectorAll('thead th, tr:first-child th'));
  for (let i = 0; i < ths.length; i++) {
    const key = normalizeSpace(ths[i]?.textContent).toLowerCase();
    if (key && !map.has(key)) map.set(key, i);
  }
  return map;
}

function findHeaderCol(map: Map<string, number>, pattern: RegExp, fallback: number): number {
  for (const [k, idx] of map.entries()) {
    if (pattern.test(k)) return idx;
  }
  return fallback;
}

function isSendTaskAction(link: ExtractedLink): boolean {
  return (
    /enviar\s*tarefa/i.test(link.title) ||
    /enviar\s*tarefa/i.test(link.imgAlt) ||
    /enviar\s*tarefa/i.test(link.label) ||
    /enviar_tarefa/i.test(link.imgSrc)
  );
}

function isViewSentTaskAction(link: ExtractedLink): boolean {
  return (
    /visualizar\s*(tarefa\s*)?enviada/i.test(link.title) ||
    /visualizar\s*(tarefa\s*)?enviada/i.test(link.imgAlt) ||
    /visualizar\s*(tarefa\s*)?enviada/i.test(link.label) ||
    /note\.png/i.test(link.imgSrc)
  );
}

function isAttachmentLink(link: ExtractedLink): boolean {
  return (
    /anexo|baixar|download|arquivo/i.test(`${link.label} ${link.title} ${link.onclick} ${link.href}`) ||
    /pdf|disk|download|attach/i.test(link.imgSrc)
  );
}

interface ParsedTaskItem {
  title: string;
  periodo: string;
  deadlineLabel: string;
  deadlineIsoDate?: string;
  emGrupo: string;
  notaMax: string;
  envios: string;
  status: 'Pendente' | 'Enviada' | 'Encerrada';
  attachments: ExtractedLink[];
  actions: Array<{ link: ExtractedLink; label: string; isPrimary: boolean }>;
}

function parseTarefasList(conteudo: Element): ParsedTaskItem[] {
  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');
  if (!table) return [];

  const headerMap = getHeaderIndexMap(table);
  const titleIdx = findHeaderCol(headerMap, /t[ií]tulo|tarefa/i, 0);
  const periodoIdx = findHeaderCol(headerMap, /per[ií]odo|entrega|prazo/i, 1);
  const grupoIdx = findHeaderCol(headerMap, /grupo/i, 2);
  const notaIdx = findHeaderCol(headerMap, /nota/i, 3);
  const enviosIdx = findHeaderCol(headerMap, /envio/i, 4);

  const items: ParsedTaskItem[] = [];
  const rows = Array.from(table.querySelectorAll('tbody tr, tr')).filter(
    (tr) => tr.querySelectorAll('td').length > 0,
  );

  for (const tr of rows) {
    const tds = Array.from(tr.querySelectorAll(':scope > td'));
    const title = extractCleanText(tds[titleIdx]) || 'Tarefa sem título';
    const periodo = normalizeSigaaTimeText(extractCleanText(tds[periodoIdx]));
    const emGrupo = extractCleanText(tds[grupoIdx]);
    const notaMax = extractCleanText(tds[notaIdx]);
    const envios = extractCleanText(tds[enviosIdx]);
    const deadline = extractTaskDeadlineInfo(periodo);

    const allLinks = collectActionLinks(tr);
    let hasSend = false;
    let hasViewSent = false;
    const attachments: ExtractedLink[] = [];
    const actions: Array<{ link: ExtractedLink; label: string; isPrimary: boolean }> = [];

    for (const link of allLinks) {
      if (isSendTaskAction(link)) {
        hasSend = true;
        actions.push({ link, label: 'Enviar tarefa', isPrimary: true });
      } else if (isViewSentTaskAction(link)) {
        hasViewSent = true;
        actions.push({ link, label: 'Visualizar envio', isPrimary: false });
      } else if (isAttachmentLink(link)) {
        attachments.push(link);
      } else {
        actions.push({ link, label: link.label || 'Detalhes', isPrimary: false });
      }
    }

    const status: ParsedTaskItem['status'] = hasViewSent
      ? 'Enviada'
      : hasSend
        ? 'Pendente'
        : 'Encerrada';

    items.push({
      title,
      periodo,
      deadlineLabel: deadline.dateLabel,
      deadlineIsoDate: deadline.isoDate,
      emGrupo,
      notaMax,
      envios,
      status,
      attachments,
      actions,
    });
  }

  return items;
}

function buildTarefasView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const items = parseTarefasList(conteudo);
  const emptyMsg = extractEmptyMessage(conteudo);

  if (items.length === 0) {
    return {
      kind: 'tarefas',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Tarefas</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(emptyMsg)}</p>
        </section>
      `,
      boundLinks,
    };
  }

  let pendingCount = 0;
  let sentCount = 0;
  for (const item of items) {
    if (item.status === 'Pendente') pendingCount += 1;
    else if (item.status === 'Enviada') sentCount += 1;
  }

  const rowsHtml = items
    .map((item) => {
      const statusCls =
        item.status === 'Enviada'
          ? 'is-done'
          : item.status === 'Pendente'
            ? 'is-pending'
            : 'is-closed';

      const metaParts: string[] = [];
      if (item.emGrupo) {
        metaParts.push(/^sim$/i.test(item.emGrupo) ? 'Em grupo' : 'Individual');
      }
      if (item.notaMax) {
        metaParts.push(`Nota máx.: ${item.notaMax}`);
      }
      if (item.envios) {
        const n = Number(item.envios);
        metaParts.push(
          Number.isFinite(n)
            ? `${n} ${n === 1 ? 'envio' : 'envios'}`
            : `Envios: ${item.envios}`,
        );
      }

      const attachmentsHtml = item.attachments.length
        ? `<div class="ava-sub-attachments">
            ${item.attachments
              .map((att) => {
                const idx = boundLinks.push(att.element) - 1;
                return `<button type="button" class="btn btn-sm ava-attach-btn" data-sub-link="${idx}">${ICONS.paperclip}<span>${escHtml(att.label)}</span></button>`;
              })
              .join('')}
          </div>`
        : '';

      const actionsHtml = item.actions.length
        ? `<div class="ava-sub-row-actions">
            ${item.actions
              .map((act) => {
                const idx = boundLinks.push(act.link.element) - 1;
                const cls = act.isPrimary && item.status === 'Pendente' ? 'btn btn-sm btn-primary' : 'btn btn-sm';
                return `<button type="button" class="${cls}" data-sub-link="${idx}">${escHtml(act.label)}</button>`;
              })
              .join('')}
          </div>`
        : '';

      return `
        <article class="ava-sub-row">
          <div class="ava-sub-row-main">
            <div class="ava-sub-row-top">
              <h3 class="ava-sub-row-title">${escHtml(item.title)}</h3>
              <span class="ava-status-tag ${statusCls}">${escHtml(item.status)}</span>
            </div>
            ${
              item.deadlineLabel || item.periodo
                ? `<div class="ava-sub-deadline">
                    ${ICONS.calendar}
                    <span class="mono">${escHtml(item.deadlineLabel ? `Prazo: ${item.deadlineLabel}` : item.periodo)}</span>
                    ${
                      item.periodo && item.deadlineLabel && item.periodo !== item.deadlineLabel
                        ? `<span class="ava-sub-period-full">(${escHtml(item.periodo)})</span>`
                        : ''
                    }
                  </div>`
                : ''
            }
            ${
              metaParts.length
                ? `<div class="ava-sub-meta">${metaParts.map((m) => `<span>${escHtml(m)}</span>`).join('<span aria-hidden="true">·</span>')}</div>`
                : ''
            }
            ${attachmentsHtml}
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  const summaryParts = [`${items.length} ${items.length === 1 ? 'tarefa' : 'tarefas'}`];
  if (pendingCount > 0) summaryParts.push(`${pendingCount} ${pendingCount === 1 ? 'pendente' : 'pendentes'}`);
  if (sentCount > 0) summaryParts.push(`${sentCount} ${sentCount === 1 ? 'enviada' : 'enviadas'}`);

  return {
    kind: 'tarefas',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Tarefas</h2>
            <p class="ava-sub-subtitle">${escHtml(summaryParts.join(' · '))}</p>
          </div>
        </div>
        <div class="ava-sub-list">${rowsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildAvaliacoesView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');

  const rows = table
    ? Array.from(table.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('td').length > 0)
    : [];

  if (!table || rows.length === 0) {
    return {
      kind: 'avaliacoes',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Datas de Avaliações</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo))}</p>
        </section>
      `,
      boundLinks,
    };
  }

  const headerMap = getHeaderIndexMap(table);
  const dateIdx = findHeaderCol(headerMap, /data/i, 0);
  const timeIdx = findHeaderCol(headerMap, /hora/i, 1);
  const descIdx = findHeaderCol(headerMap, /descri/i, 2);

  const itemsHtml = rows
    .map((tr) => {
      const tds = Array.from(tr.querySelectorAll(':scope > td'));
      const data = extractCleanText(tds[dateIdx]) || '—';
      const hora = extractCleanText(tds[timeIdx]);
      const descricao = extractCleanText(tds[descIdx]) || 'Avaliação';
      const actions = collectActionLinks(tr);

      const actionsHtml = actions.length
        ? `<div class="ava-sub-row-actions">
            ${actions
              .map((act) => {
                const idx = boundLinks.push(act.element) - 1;
                return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(act.label)}</button>`;
              })
              .join('')}
          </div>`
        : '';

      return `
        <article class="ava-sub-row">
          <div class="ava-sub-row-main">
            <div class="ava-sub-row-top">
              <h3 class="ava-sub-row-title">${escHtml(descricao)}</h3>
            </div>
            <div class="ava-sub-meta">
              <span class="ava-sub-inline-ico mono">${ICONS.calendar}<span>${escHtml(data)}</span></span>
              ${hora ? `<span class="ava-sub-inline-ico mono">${ICONS.clock}<span>${escHtml(hora)}</span></span>` : ''}
            </div>
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  return {
    kind: 'avaliacoes',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Datas de Avaliações</h2>
            <p class="ava-sub-subtitle">${rows.length} ${rows.length === 1 ? 'avaliação agendada' : 'avaliações agendadas'}</p>
          </div>
        </div>
        <div class="ava-sub-list">${itemsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildNoticiasListView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');

  const rows = table
    ? Array.from(table.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('td').length > 0)
    : [];

  if (!table || rows.length === 0) {
    return {
      kind: 'noticias',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Notícias da Turma</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo))}</p>
        </section>
      `,
      boundLinks,
    };
  }

  const headerMap = getHeaderIndexMap(table);
  const titleIdx = findHeaderCol(headerMap, /t[ií]tulo|assunto/i, 0);
  const dateIdx = findHeaderCol(headerMap, /data/i, 1);
  const notifIdx = findHeaderCol(headerMap, /notifica/i, 2);
  const resumoIdx = findHeaderCol(headerMap, /resumo|texto|conte[uú]do|descri/i, -1);

  const itemsHtml = rows
    .map((tr) => {
      const tds = Array.from(tr.querySelectorAll(':scope > td'));
      const titulo = extractCleanText(tds[titleIdx]) || 'Notícia sem título';
      const data = extractCleanText(tds[dateIdx]);
      const notif = notifIdx >= 0 ? extractCleanText(tds[notifIdx]) : '';
      const resumo = resumoIdx >= 0 ? extractCleanText(tds[resumoIdx]) : '';
      const actions = collectActionLinks(tr);

      const actionsHtml = actions.length
        ? `<div class="ava-sub-row-actions">
            ${actions
              .map((act) => {
                const idx = boundLinks.push(act.element) - 1;
                const label = act.label === 'Visualizar' || act.label === 'Abrir' ? 'Ler notícia' : act.label;
                return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(label)}</button>`;
              })
              .join('')}
          </div>`
        : '';

      return `
        <article class="ava-sub-row">
          <div class="ava-sub-row-main">
            <div class="ava-sub-row-top">
              <h3 class="ava-sub-row-title">${escHtml(titulo)}</h3>
              ${
                /^sim$/i.test(notif)
                  ? `<span class="ava-status-tag is-neutral">Notificada</span>`
                  : ''
              }
            </div>
            ${
              data
                ? `<div class="ava-sub-meta">
                    <span class="ava-sub-inline-ico mono">${ICONS.calendar}<span>${escHtml(data)}</span></span>
                  </div>`
                : ''
            }
            ${resumo ? `<p class="ava-sub-desc">${escHtml(resumo)}</p>` : ''}
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  return {
    kind: 'noticias',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Notícias da Turma</h2>
            <p class="ava-sub-subtitle">${rows.length} ${rows.length === 1 ? 'notícia publicada' : 'notícias publicadas'}</p>
          </div>
        </div>
        <div class="ava-sub-list">${itemsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildPlanoCursoView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const tables = Array.from(conteudo.querySelectorAll<HTMLTableElement>('table.listagem, table.listing, table')).filter(
    (t) => !t.querySelector('table') && extractCleanText(t).length > 0,
  );
  const descricaoOp = extractCleanText(conteudo.querySelector('.descricaoOperacao'));

  if (tables.length === 0) {
    return {
      kind: 'plano-curso',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Plano de Curso</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo, 'Esta turma ainda não possui um plano cadastrado.'))}</p>
        </section>
      `,
      boundLinks,
    };
  }

  const sectionsHtml = tables
    .map((table) => {
      const caption = normalizeSpace(table.querySelector('caption')?.textContent);
      const isKvTable = Array.from(table.querySelectorAll('tbody tr, tr')).every((tr) => {
        const ths = tr.querySelectorAll(':scope > th');
        const tds = tr.querySelectorAll(':scope > td');
        return ths.length === 1 && tds.length === 1;
      });

      if (isKvTable) {
        const kvRows = Array.from(table.querySelectorAll('tbody tr, tr'))
          .map((tr) => {
            const label = normalizeSpace(tr.querySelector('th')?.textContent).replace(/:$/, '');
            const val = extractCleanText(tr.querySelector('td'));
            if (!label && !val) return '';
            return `
              <div class="ava-plan-kv-row">
                <dt>${escHtml(label)}</dt>
                <dd>${escHtml(val || '—')}</dd>
              </div>
            `;
          })
          .filter(Boolean)
          .join('');

        return `
          <div class="ava-plan-section">
            ${caption ? `<h3 class="ava-plan-heading">${escHtml(toTitleCase(caption))}</h3>` : ''}
            <dl class="ava-plan-kv">${kvRows}</dl>
          </div>
        `;
      }

      const headers = Array.from(table.querySelectorAll('thead th, tr:first-child th')).map((th) =>
        normalizeSpace(th.textContent),
      );
      const dataRows = Array.from(table.querySelectorAll('tbody tr, tr')).filter(
        (tr) => tr.querySelectorAll('td').length > 0,
      );

      const rowsHtml = dataRows
        .map((tr) => {
          const tds = Array.from(tr.querySelectorAll(':scope > td'));
          const cellsHtml = tds
            .map((td, idx) => {
              const header = headers[idx] ?? '';
              const isDateCol = /data|in[ií]cio|fim/i.test(header);
              const text = extractCleanText(td);
              const actions = collectActionLinks(td);
              if (actions.length > 0) {
                const btns = actions
                  .map((act) => {
                    const bIdx = boundLinks.push(act.element) - 1;
                    return `<button type="button" class="btn btn-sm" data-sub-link="${bIdx}">${escHtml(act.label)}</button>`;
                  })
                  .join('');
                return `<td>${text ? `<div class="subpage-cell-stack"><span class="subpage-cell-text">${escHtml(text)}</span><div class="subpage-cell-actions">${btns}</div></div>` : `<div class="subpage-cell-actions">${btns}</div>`}</td>`;
              }
              return `<td${isDateCol ? ' class="mono"' : ''}>${escHtml(text || '—')}</td>`;
            })
            .join('');
          return `<tr>${cellsHtml}</tr>`;
        })
        .join('');

      return `
        <div class="ava-plan-section">
          ${caption ? `<h3 class="ava-plan-heading">${escHtml(toTitleCase(caption))}</h3>` : ''}
          <div class="modern-table-wrap">
            <table class="modern-table">
              ${headers.length ? `<thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>` : ''}
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    })
    .join('');

  return {
    kind: 'plano-curso',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Plano de Curso</h2>
            ${descricaoOp ? `<p class="ava-sub-subtitle">${escHtml(descricaoOp)}</p>` : ''}
          </div>
        </div>
        <div class="ava-plan-stack">${sectionsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildConteudoView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');

  const rows = table
    ? Array.from(table.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('td').length > 0)
    : [];

  if (!table || rows.length === 0) {
    return {
      kind: 'conteudo',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Conteúdos</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo))}</p>
        </section>
      `,
      boundLinks,
    };
  }

  const headerMap = getHeaderIndexMap(table);
  const titleIdx = findHeaderCol(headerMap, /t[ií]tulo|nome|conte[uú]do/i, 0);
  const dateIdx = findHeaderCol(headerMap, /data|aula|t[oó]pico/i, 1);

  const itemsHtml = rows
    .map((tr) => {
      const tds = Array.from(tr.querySelectorAll(':scope > td'));
      const titulo = extractCleanText(tds[titleIdx]) || 'Conteúdo';
      const metaCells: string[] = [];
      for (let i = 0; i < tds.length; i++) {
        if (i === titleIdx) continue;
        const txt = extractNonActionText(tds[i]);
        if (txt) metaCells.push(txt);
      }
      const actions = collectActionLinks(tr);
      const actionsHtml = actions.length
        ? `<div class="ava-sub-row-actions">
            ${actions
              .map((act) => {
                const idx = boundLinks.push(act.element) - 1;
                return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(act.label)}</button>`;
              })
              .join('')}
          </div>`
        : '';

      const dateText = dateIdx !== titleIdx ? extractCleanText(tds[dateIdx]) : '';

      return `
        <article class="ava-sub-row">
          <div class="ava-sub-row-main">
            <div class="ava-sub-row-top">
              <h3 class="ava-sub-row-title">${escHtml(titulo)}</h3>
            </div>
            ${
              metaCells.length || dateText
                ? `<div class="ava-sub-meta">${metaCells.map((m) => `<span>${escHtml(m)}</span>`).join('<span aria-hidden="true">·</span>')}</div>`
                : ''
            }
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  return {
    kind: 'conteudo',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Conteúdos</h2>
            <p class="ava-sub-subtitle">${rows.length} ${rows.length === 1 ? 'item publicado' : 'itens publicados'}</p>
          </div>
        </div>
        <div class="ava-sub-list">${itemsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildReferenciasView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');

  const rows = table
    ? Array.from(table.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('td').length > 0)
    : [];

  if (!table || rows.length === 0) {
    return {
      kind: 'referencias',
      html: `
        <section class="card ava-subpage-card">
          <div class="card-header">
            <h2 class="card-title">Referências</h2>
          </div>
          <p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo))}</p>
        </section>
      `,
      boundLinks,
    };
  }

  const headerMap = getHeaderIndexMap(table);
  const nameIdx = findHeaderCol(headerMap, /nome|t[ií]tulo|descri/i, 0);
  const tipoIdx = findHeaderCol(headerMap, /tipo/i, 1);
  const urlIdx = findHeaderCol(headerMap, /url|link|endere/i, 2);

  const itemsHtml = rows
    .map((tr) => {
      const tds = Array.from(tr.querySelectorAll(':scope > td'));
      const nome = extractCleanText(tds[nameIdx]) || 'Referência';
      const tipo = extractCleanText(tds[tipoIdx]);
      const urlTd = tds[urlIdx];
      const rawUrl =
        urlTd?.querySelector('a')?.getAttribute('href') ??
        extractCleanText(urlTd);
      const safeUrl = sanitizeExternalHttpUrl(rawUrl);
      const actions = collectActionLinks(tr).filter((act) => {
        if (!safeUrl) return true;
        return act.href !== safeUrl;
      });

      const actionsHtml =
        safeUrl || actions.length
          ? `<div class="ava-sub-row-actions">
              ${
                safeUrl
                  ? `<a class="btn btn-sm" href="${escHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.arrowUpRight}<span>Acessar</span></a>`
                  : ''
              }
              ${actions
                .map((act) => {
                  const idx = boundLinks.push(act.element) - 1;
                  return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(act.label)}</button>`;
                })
                .join('')}
            </div>`
          : '';

      return `
        <article class="ava-sub-row">
          <div class="ava-sub-row-main">
            <div class="ava-sub-row-top">
              <h3 class="ava-sub-row-title">${escHtml(nome)}</h3>
              ${tipo ? `<span class="ava-status-tag is-neutral">${escHtml(tipo)}</span>` : ''}
            </div>
            ${
              rawUrl && !safeUrl && rawUrl !== '—'
                ? `<div class="ava-sub-meta"><span>${escHtml(rawUrl)}</span></div>`
                : safeUrl
                  ? `<div class="ava-sub-meta"><span class="ava-sub-url">${escHtml(safeUrl)}</span></div>`
                  : ''
            }
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  return {
    kind: 'referencias',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Referências</h2>
            <p class="ava-sub-subtitle">${rows.length} ${rows.length === 1 ? 'referência indicada' : 'referências indicadas'}</p>
          </div>
        </div>
        <div class="ava-sub-list">${itemsHtml}</div>
      </section>
    `,
    boundLinks,
  };
}

function buildForumView(conteudo: Element): AvaSubpageBuildResult {
  const boundLinks: HTMLElement[] = [];
  const rawTitle = getMainHeadingTitle(conteudo);
  const title = rawTitle ? toTitleCase(rawTitle) : 'Fórum';

  const newTopicAnchor = conteudo.querySelector<HTMLElement>(
    '.menu-css3-botoes a, a.botao-css3-medio',
  );
  const newTopicIdx = newTopicAnchor ? boundLinks.push(newTopicAnchor) - 1 : -1;
  const newTopicLabel = normalizeSpace(newTopicAnchor?.textContent) || 'Cadastrar novo tópico';

  const table =
    conteudo.querySelector<HTMLTableElement>('table.listing') ??
    conteudo.querySelector<HTMLTableElement>('table.listagem') ??
    conteudo.querySelector<HTMLTableElement>('table');
  const rows = table
    ? Array.from(table.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('td').length > 0)
    : [];

  const bodyHtml =
    rows.length === 0
      ? `<p class="ava-empty-msg">${escHtml(extractEmptyMessage(conteudo))}</p>`
      : `<div class="ava-sub-list">
          ${rows
            .map((tr) => {
              const tds = Array.from(tr.querySelectorAll(':scope > td'));
              const headerMap = table ? getHeaderIndexMap(table) : new Map<string, number>();
              const topicIdx = findHeaderCol(headerMap, /t[ií]tulo|t[oó]pico|assunto|mensagem/i, 0);
              const topicTitle = extractCleanText(tds[topicIdx]) || 'Tópico do fórum';

              const metaParts: string[] = [];
              for (let i = 0; i < tds.length; i++) {
                if (i === topicIdx) continue;
                const txt = extractNonActionText(tds[i]);
                if (txt) metaParts.push(txt);
              }

              const actions = collectActionLinks(tr);
              const actionsHtml = actions.length
                ? `<div class="ava-sub-row-actions">
                    ${actions
                      .map((act) => {
                        const idx = boundLinks.push(act.element) - 1;
                        return `<button type="button" class="btn btn-sm" data-sub-link="${idx}">${escHtml(act.label)}</button>`;
                      })
                      .join('')}
                  </div>`
                : '';

              return `
                <article class="ava-sub-row">
                  <div class="ava-sub-row-main">
                    <div class="ava-sub-row-top">
                      <h3 class="ava-sub-row-title">${escHtml(topicTitle)}</h3>
                    </div>
                    ${
                      metaParts.length
                        ? `<div class="ava-sub-meta">${metaParts.map((m) => `<span>${escHtml(m)}</span>`).join('<span aria-hidden="true">·</span>')}</div>`
                        : ''
                    }
                  </div>
                  ${actionsHtml}
                </article>
              `;
            })
            .join('')}
        </div>`;

  return {
    kind: 'forum',
    html: `
      <section class="card ava-subpage-card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escHtml(title)}</h2>
            ${
              rows.length > 0
                ? `<p class="ava-sub-subtitle">${rows.length} ${rows.length === 1 ? 'tópico' : 'tópicos'}</p>`
                : ''
            }
          </div>
          ${
            newTopicIdx >= 0
              ? `<button type="button" class="btn btn-sm btn-primary" data-sub-link="${newTopicIdx}">${ICONS.plus}<span>${escHtml(newTopicLabel)}</span></button>`
              : ''
          }
        </div>
        ${bodyHtml}
      </section>
    `,
    boundLinks,
  };
}

/** Constrói a visão dedicada quando a subpágina do AVA possui layout especializado. */
export function buildDedicatedSubpageView(doc: Document): AvaSubpageBuildResult | null {
  const conteudo = doc.querySelector('#conteudo');
  if (!conteudo) return null;

  const kind = detectAvaSubpageKind(doc);
  switch (kind) {
    case 'tarefas':
      return buildTarefasView(conteudo);
    case 'avaliacoes':
      return buildAvaliacoesView(conteudo);
    case 'noticias':
      return buildNoticiasListView(conteudo);
    case 'plano-curso':
      return buildPlanoCursoView(conteudo);
    case 'conteudo':
      return buildConteudoView(conteudo);
    case 'referencias':
      return buildReferenciasView(conteudo);
    case 'forum':
      return buildForumView(conteudo);
    default:
      return null;
  }
}

/**
 * Extrai prazos estruturados das subpáginas do AVA (Tarefas, Avaliações e Plano de Curso #listaAvaliacoes).
 */
export function extractAvaSubpageDeadlines(doc: Document): AvaSubpageDeadline[] {
  const conteudo = doc.querySelector('#conteudo');
  if (!conteudo) return [];

  const deadlines: AvaSubpageDeadline[] = [];
  const seen = new Set<string>();

  const pushDeadline = (title: string, dateLabel: string, isoDate?: string) => {
    const cleanTitle = normalizeSpace(title);
    const cleanDate = normalizeSpace(dateLabel);
    if (!cleanTitle || !cleanDate) return;
    const key = `${cleanTitle.toLowerCase()}|${isoDate ?? cleanDate}`;
    if (seen.has(key)) return;
    seen.add(key);
    deadlines.push(
      isoDate ? { title: cleanTitle, dateLabel: cleanDate, isoDate } : { title: cleanTitle, dateLabel: cleanDate },
    );
  };

  const kind = detectAvaSubpageKind(doc);
  if (kind === 'tarefas') {
    const tasks = parseTarefasList(conteudo);
    for (const task of tasks) {
      if (!task.deadlineLabel) continue;
      pushDeadline(task.title, task.deadlineLabel, task.deadlineIsoDate);
    }
  }

  if (kind === 'avaliacoes') {
    const table =
      conteudo.querySelector<HTMLTableElement>('table.listing') ??
      conteudo.querySelector<HTMLTableElement>('table.listagem') ??
      conteudo.querySelector<HTMLTableElement>('table');
    if (table) {
      const headerMap = getHeaderIndexMap(table);
      const dateIdx = findHeaderCol(headerMap, /data/i, 0);
      const timeIdx = findHeaderCol(headerMap, /hora/i, 1);
      const descIdx = findHeaderCol(headerMap, /descri/i, 2);
      const rows = Array.from(table.querySelectorAll('tbody tr, tr')).filter(
        (tr) => tr.querySelectorAll('td').length > 0,
      );
      for (const tr of rows) {
        const tds = Array.from(tr.querySelectorAll(':scope > td'));
        const dateStr = extractCleanText(tds[dateIdx]);
        const timeStr = extractCleanText(tds[timeIdx]);
        const desc = extractCleanText(tds[descIdx]);
        const isoDate = parseBrDateToIso(dateStr);
        const dateLabel = timeStr ? `${dateStr} · ${timeStr}` : dateStr;
        if (desc && dateStr) {
          pushDeadline(desc, dateLabel, isoDate);
        }
      }
    }
  }

  const planAvalTable = conteudo.querySelector<HTMLTableElement>('#listaAvaliacoes');
  if (planAvalTable) {
    const headerMap = getHeaderIndexMap(planAvalTable);
    const dateIdx = findHeaderCol(headerMap, /data/i, 0);
    const descIdx = findHeaderCol(headerMap, /descri/i, 1);
    const rows = Array.from(planAvalTable.querySelectorAll('tbody tr, tr')).filter(
      (tr) => tr.querySelectorAll('td').length > 0,
    );
    for (const tr of rows) {
      const tds = Array.from(tr.querySelectorAll(':scope > td'));
      const dateStr = extractCleanText(tds[dateIdx]);
      const desc = extractCleanText(tds[descIdx]);
      const isoDate = parseBrDateToIso(dateStr);
      if (desc && dateStr) {
        pushDeadline(desc, dateStr, isoDate);
      }
    }
  }

  return deadlines;
}
