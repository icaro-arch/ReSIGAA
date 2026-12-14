import { normalizeSpace } from '@/src/recon/util';
import { triggerClick } from '@/src/core/jsf-bridge';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';

export type ParticipantRole = 'professor' | 'student' | 'other';

export interface ParticipantItem {
  id: string;
  role: ParticipantRole;
  sectionTitle: string;
  name: string;
  rawName: string;
  initials: string;
  photoUrl: string;
  hasCustomPhoto: boolean;
  isOnline: boolean;
  situacao?: string;
  departamento?: string;
  formacao?: string;
  curso?: string;
  matricula?: string;
  email?: string;
  turma?: string;
  publicSiteUrl?: string;
  perfilElement: HTMLElement | null;
  messageElement: HTMLElement | null;
}

export interface ParticipantSection {
  title: string;
  role: ParticipantRole;
  items: ParticipantItem[];
}

export interface ParsedParticipantes {
  sections: ParticipantSection[];
  allItems: ParticipantItem[];
  printElement: HTMLElement | null;
  courses: string[];
  onlineCount: number;
  totalCount: number;
}

export function isParticipantesPage(conteudo: Element | null | undefined): boolean {
  return Boolean(conteudo?.querySelector('table.participantes'));
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function computeInitials(name: string): string {
  const parts = normalizeSpace(name).split(' ').filter(Boolean);
  if (parts.length === 0) return 'PA';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.charAt(0)}${parts[parts.length - 1]!.charAt(0)}`.toUpperCase();
}

function classifyRole(sectionTitle: string): ParticipantRole {
  const norm = normalizeSearch(sectionTitle);
  if (/professor|docente/.test(norm)) return 'professor';
  if (/aluno|discente/.test(norm)) return 'student';
  return 'other';
}

function cleanLegendTitle(rawLegend: string): string {
  const cleaned = normalizeSpace(rawLegend).replace(/\s*\(\d+\)\s*$/, '').trim();
  return cleaned ? toTitleCase(cleaned) : 'Participantes';
}

function sanitizeHttpUrl(rawUrl: string | null | undefined): string | undefined {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return undefined;
  return /^https?:\/\//i.test(trimmed) ? trimmed : undefined;
}

function extractInlineMetadata(infoTd: Element): Record<string, string> {
  const meta: Record<string, string> = {};
  let pendingLabel = '';

  for (const node of Array.from(infoTd.childNodes)) {
    if (node.nodeType === 3) {
      const text = normalizeSpace(node.textContent);
      const match = text.match(/([A-Za-zÀ-ÿ()/\-\s]+):\s*$/);
      if (match && match[1]) {
        pendingLabel = normalizeSearch(match[1]);
      }
    } else if (node instanceof Element) {
      if (node.tagName === 'EM' && pendingLabel) {
        const val = normalizeSpace(node.textContent);
        if (val) meta[pendingLabel] = val;
        pendingLabel = '';
      } else if (node.tagName === 'BR') {
        pendingLabel = '';
      }
    }
  }

  return meta;
}

function findMetadataValue(meta: Record<string, string>, pattern: RegExp): string | undefined {
  for (const [key, val] of Object.entries(meta)) {
    if (pattern.test(key) && val) return val;
  }
  return undefined;
}

function parseParticipantTriplet(
  photoTd: Element,
  infoTd: Element,
  actionTd: Element | undefined,
  role: ParticipantRole,
  sectionTitle: string,
  index: number,
): ParticipantItem | null {
  const strongEl = infoTd.querySelector('strong');
  const strongClone = strongEl ? (strongEl.cloneNode(true) as Element) : null;
  let publicSiteUrl: string | undefined;

  if (strongClone) {
    for (const anchor of Array.from(strongClone.querySelectorAll('a'))) {
      const candidateUrl = sanitizeHttpUrl(anchor.getAttribute('href'));
      if (candidateUrl && normalizeSpace(anchor.textContent)) {
        publicSiteUrl = candidateUrl;
      } else {
        anchor.remove();
      }
    }
    strongClone.querySelectorAll('span.situacao, img').forEach((n) => n.remove());
  }

  const rawName = normalizeSpace(strongClone?.textContent) || normalizeSpace(strongEl?.textContent);
  if (!rawName) return null;

  const name = toTitleCase(rawName);
  const photoUrl = photoTd.querySelector('img')?.getAttribute('src')?.trim() ?? '';
  const hasCustomPhoto = Boolean(photoUrl && !/no_picture/i.test(photoUrl));

  const statusImg = infoTd.querySelector('img[src*="online"], img[src*="offline"]');
  const statusSrc = statusImg?.getAttribute('src') ?? '';
  const statusTitle = statusImg?.getAttribute('title') ?? '';
  const isOnline =
    (/online/i.test(statusSrc) && !/offline/i.test(statusSrc)) ||
    (/on-?line/i.test(statusTitle) && !/off-?line/i.test(statusTitle));

  const rawSituacao = normalizeSpace(infoTd.querySelector('.situacao')?.textContent)
    .replace(/^\((.*)\)$/, '$1')
    .trim();
  const situacao = rawSituacao ? toTitleCase(rawSituacao) : undefined;

  const meta = extractInlineMetadata(infoTd);
  const depRaw = findMetadataValue(meta, /departamento/);
  const formacaoRaw = findMetadataValue(meta, /formac/);
  const cursoRaw = findMetadataValue(meta, /curso/);
  const matriculaRaw = findMetadataValue(meta, /matricula/);
  const emailRaw = findMetadataValue(meta, /e-?mail/);
  const turmaRaw = findMetadataValue(meta, /turma/);

  const perfilElement =
    infoTd.querySelector<HTMLElement>('a[title*="Perfil" i], a[onclick*="bVisualizarPerfil"]') ?? null;
  const messageElement =
    actionTd?.querySelector<HTMLElement>(
      'a[onclick*="Mensagem.show"], a[title*="Mensagem" i], a[onclick], a',
    ) ??
    infoTd.querySelector<HTMLElement>('a[onclick*="Mensagem.show"], a[title*="Mensagem" i]') ??
    null;

  return {
    id: `${role}-${index}`,
    role,
    sectionTitle,
    name,
    rawName,
    initials: computeInitials(name),
    photoUrl,
    hasCustomPhoto,
    isOnline,
    situacao,
    departamento: depRaw ? toTitleCase(depRaw) : undefined,
    formacao: formacaoRaw ? toTitleCase(formacaoRaw) : undefined,
    curso: cursoRaw ? toTitleCase(cursoRaw) : undefined,
    matricula: matriculaRaw || undefined,
    email: emailRaw ? emailRaw.toLowerCase() : undefined,
    turma: turmaRaw || undefined,
    publicSiteUrl,
    perfilElement,
    messageElement,
  };
}

export function parseParticipantes(conteudo: Element): ParsedParticipantes {
  const printElement =
    Array.from(
      conteudo.querySelectorAll<HTMLElement>('a, button, input[type="button"], input[type="submit"]'),
    ).find((el) =>
      /imprim/i.test(`${el.textContent ?? ''} ${el.getAttribute('title') ?? ''} ${el.getAttribute('value') ?? ''}`),
    ) ?? null;

  const sections: ParticipantSection[] = [];
  const allItems: ParticipantItem[] = [];
  const courseSet = new Set<string>();
  const seenTables = new Set<HTMLTableElement>();
  let onlineCount = 0;

  const pushTable = (table: HTMLTableElement, rawTitle: string) => {
    if (seenTables.has(table)) return;
    seenTables.add(table);

    const sectionTitle = cleanLegendTitle(rawTitle);
    const role = classifyRole(sectionTitle);
    const items: ParticipantItem[] = [];

    for (const tr of Array.from(table.querySelectorAll('tr'))) {
      const tds = Array.from(tr.children).filter((el) => el.tagName === 'TD');
      for (let i = 0; i + 1 < tds.length; i += 3) {
        const photoTd = tds[i]!;
        const infoTd = tds[i + 1]!;
        const actionTd = tds[i + 2];
        const item = parseParticipantTriplet(photoTd, infoTd, actionTd, role, sectionTitle, allItems.length);
        if (!item) continue;
        items.push(item);
        allItems.push(item);
        if (item.isOnline) onlineCount += 1;
        if (item.curso) courseSet.add(item.curso);
      }
    }

    if (items.length > 0) {
      sections.push({ title: sectionTitle, role, items });
    }
  };

  for (const fieldset of Array.from(conteudo.querySelectorAll('fieldset'))) {
    const table = fieldset.querySelector<HTMLTableElement>('table.participantes');
    if (!table) continue;
    const legend = fieldset.querySelector(':scope > legend')?.textContent ?? '';
    pushTable(table, legend);
  }

  for (const table of Array.from(conteudo.querySelectorAll<HTMLTableElement>('table.participantes'))) {
    if (seenTables.has(table)) continue;
    const fallbackTitle = table.previousElementSibling?.textContent ?? 'Participantes';
    pushTable(table, fallbackTitle);
  }

  const courses = Array.from(courseSet).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return {
    sections,
    allItems,
    printElement,
    courses,
    onlineCount,
    totalCount: allItems.length,
  };
}

function renderAvatar(item: ParticipantItem, sizeClass: 'lg' | 'md'): string {
  const statusClass = item.isOnline ? 'is-online' : 'is-offline';
  const statusTitle = item.isOnline ? 'Online no SIGAA' : 'Offline no SIGAA';
  return `
    <div class="part-avatar part-avatar-${sizeClass}" title="${escHtml(statusTitle)}">
      <span class="part-avatar-fallback" aria-hidden="true">${escHtml(item.initials)}</span>
      ${
        item.hasCustomPhoto
          ? `<img class="part-avatar-img" src="${escHtml(item.photoUrl)}" alt="${escHtml(item.name)}" loading="lazy" />`
          : ''
      }
      <span class="part-presence ${statusClass}" aria-hidden="true"></span>
    </div>
  `;
}

function renderEmailChip(email?: string): string {
  if (!email) return '';
  return `
    <button
      type="button"
      class="part-email-btn"
      data-copy-email="${escHtml(email)}"
      title="Copiar e-mail"
      aria-label="Copiar e-mail ${escHtml(email)}"
    >
      ${ICONS.copy}
      <span class="part-email-text">${escHtml(email)}</span>
    </button>
  `;
}

function renderParticipantRow(item: ParticipantItem, idx: number): string {
  const searchHaystack = normalizeSearch(
    [
      item.name,
      item.matricula,
      item.curso,
      item.departamento,
      item.formacao,
      item.email,
      item.turma,
      item.situacao,
    ]
      .filter(Boolean)
      .join(' '),
  );

  if (item.role === 'professor') {
    const metaParts = [
      item.departamento,
      item.formacao,
      item.turma ? `Turma ${item.turma}` : '',
    ].filter(Boolean);

    return `
      <article
        class="part-prof-row"
        data-part-idx="${idx}"
        data-part-role="${escHtml(item.role)}"
        data-part-course="${escHtml(normalizeSearch(item.curso ?? ''))}"
        data-part-search="${escHtml(searchHaystack)}"
      >
        ${renderAvatar(item, 'lg')}
        <div class="part-prof-main">
          <div class="part-name-line">
            <h3 class="part-name">${escHtml(item.name)}</h3>
            ${
              item.publicSiteUrl
                ? `<a
                    class="part-ext-link"
                    href="${escHtml(item.publicSiteUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir página pública do docente"
                  >
                    <span>Página pública</span>
                    ${ICONS.arrowUpRight}
                  </a>`
                : ''
            }
          </div>
          ${
            metaParts.length
              ? `<p class="part-meta-line">${escHtml(metaParts.join(' · '))}</p>`
              : ''
          }
          ${item.email ? `<div class="part-contact-line">${renderEmailChip(item.email)}</div>` : ''}
        </div>
        <div class="part-actions">
          ${
            item.perfilElement
              ? `<button type="button" class="btn btn-sm" data-part-profile="${idx}" aria-label="Visualizar perfil de ${escHtml(item.name)}">
                  ${ICONS.user}
                  <span>Perfil</span>
                </button>`
              : ''
          }
          ${
            item.messageElement
              ? `<button type="button" class="btn btn-sm" data-part-msg="${idx}" aria-label="Enviar mensagem para ${escHtml(item.name)}">
                  ${ICONS.mail}
                  <span>Mensagem</span>
                </button>`
              : ''
          }
        </div>
      </article>
    `;
  }

  const subParts = [
    item.curso,
    item.matricula ? `Mat. ${item.matricula}` : '',
    item.turma ? `Turma ${item.turma}` : '',
  ].filter(Boolean);

  return `
    <article
      class="part-student-row"
      data-part-idx="${idx}"
      data-part-role="${escHtml(item.role)}"
      data-part-course="${escHtml(normalizeSearch(item.curso ?? ''))}"
      data-part-search="${escHtml(searchHaystack)}"
    >
      ${renderAvatar(item, 'md')}
      <div class="part-student-main">
        <div class="part-name-line">
          <h3 class="part-name">${escHtml(item.name)}</h3>
          ${item.situacao ? `<span class="part-status-tag">${escHtml(item.situacao)}</span>` : ''}
        </div>
        ${
          subParts.length
            ? `<p class="part-meta-line">${escHtml(subParts.join(' · '))}</p>`
            : ''
        }
        ${item.email ? `<div class="part-contact-line">${renderEmailChip(item.email)}</div>` : ''}
      </div>
      <div class="part-actions">
        ${
          item.perfilElement
            ? `<button type="button" class="btn btn-sm part-btn-compact" data-part-profile="${idx}" title="Visualizar perfil" aria-label="Visualizar perfil de ${escHtml(item.name)}">
                ${ICONS.user}
                <span>Perfil</span>
              </button>`
            : ''
        }
        ${
          item.messageElement
            ? `<button type="button" class="btn btn-sm part-btn-compact" data-part-msg="${idx}" title="Enviar mensagem" aria-label="Enviar mensagem para ${escHtml(item.name)}">
                ${ICONS.mail}
                <span class="part-msg-label">Mensagem</span>
              </button>`
            : ''
        }
      </div>
    </article>
  `;
}

function pluralizeSectionSummary(title: string, count: number): string {
  const lower = title.toLowerCase();
  if (count === 1) {
    if (lower === 'professores') return '1 professor';
    if (lower === 'alunos') return '1 aluno';
    if (lower === 'monitores') return '1 monitor';
    if (lower === 'tutores') return '1 tutor';
  }
  return `${count} ${lower}`;
}

export function buildParticipantesView(conteudo: Element): {
  html: string;
  parsed: ParsedParticipantes;
} {
  const parsed = parseParticipantes(conteudo);
  const summaryParts = parsed.sections.map((s) => pluralizeSectionSummary(s.title, s.items.length));
  if (parsed.onlineCount > 0) {
    summaryParts.push(`${parsed.onlineCount} online`);
  }

  let globalIdx = 0;
  const sectionsHtml = parsed.sections
    .map((sec) => {
      const itemsHtml = sec.items
        .map((it) => {
          const row = renderParticipantRow(it, globalIdx);
          globalIdx += 1;
          return row;
        })
        .join('');

      const listClass = sec.role === 'professor' ? 'part-prof-list' : 'part-student-grid';
      return `
        <section class="part-section" data-part-section="${escHtml(sec.role)}">
          <div class="part-section-head">
            <h3 class="part-section-title">${escHtml(sec.title)}</h3>
            <span class="part-section-count mono">${sec.items.length}</span>
          </div>
          <div class="${listClass}">
            ${itemsHtml}
          </div>
        </section>
      `;
    })
    .join('');

  const html = `
    <div class="part-shell">
      <div class="part-head">
        <div class="part-head-copy">
          <h2 class="part-title">Participantes</h2>
          <p class="part-summary mono">${escHtml(summaryParts.join(' · ') || '0 participantes')}</p>
        </div>
        ${
          parsed.printElement
            ? `<button type="button" class="btn btn-sm" id="part-print-btn">
                ${ICONS.print}
                <span>Imprimir lista</span>
              </button>`
            : ''
        }
      </div>

      ${
        parsed.totalCount > 0
          ? `<div class="part-toolbar">
              <div class="part-search-wrap">
                ${ICONS.search}
                <input
                  id="part-search"
                  class="part-search-input"
                  type="search"
                  placeholder="Buscar por nome, matrícula, curso ou e-mail..."
                  aria-label="Buscar participantes"
                />
              </div>
              <div class="part-filters-row">
                ${
                  parsed.sections.length > 1
                    ? `<div class="part-role-tabs" role="tablist" aria-label="Filtrar por categoria">
                        <button type="button" class="part-tab is-active" data-part-role="all" role="tab" aria-selected="true">
                          Todos <span class="mono">${parsed.totalCount}</span>
                        </button>
                        ${parsed.sections
                          .map(
                            (sec) => `
                              <button type="button" class="part-tab" data-part-role="${escHtml(sec.role)}" role="tab" aria-selected="false">
                                ${escHtml(sec.title)} <span class="mono">${sec.items.length}</span>
                              </button>
                            `,
                          )
                          .join('')}
                      </div>`
                    : ''
                }
                ${
                  parsed.courses.length > 1
                    ? `<select id="part-course-filter" class="part-course-select" aria-label="Filtrar por curso">
                        <option value="all">Todos os cursos (${parsed.courses.length})</option>
                        ${parsed.courses
                          .map((c) => `<option value="${escHtml(normalizeSearch(c))}">${escHtml(c)}</option>`)
                          .join('')}
                      </select>`
                    : ''
                }
                <span class="part-visible-count mono" id="part-visible-count" aria-live="polite">
                  ${parsed.totalCount} ${parsed.totalCount === 1 ? 'participante' : 'participantes'}
                </span>
              </div>
            </div>`
          : ''
      }

      <div id="part-sections-wrap">
        ${sectionsHtml}
      </div>

      <div class="part-empty" id="part-empty" hidden>
        <p class="part-empty-text">Nenhum participante encontrado para este filtro.</p>
        <button type="button" class="btn btn-sm" id="part-clear-filters">Limpar filtros</button>
      </div>
    </div>

    <div class="part-modal-backdrop" id="part-profile-modal" hidden>
      <div
        class="part-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="part-modal-name"
      >
        <div class="part-modal-head">
          <div class="part-modal-identity" id="part-modal-identity"></div>
          <button
            type="button"
            class="btn btn-icon part-modal-close"
            id="part-profile-close"
            title="Fechar"
            aria-label="Fechar perfil"
          >
            ${ICONS.close}
          </button>
        </div>
        <div class="part-modal-body" id="part-modal-body"></div>
        <div class="part-modal-foot">
          <button type="button" class="btn btn-sm" id="part-profile-msg" hidden>
            ${ICONS.mail}
            <span>Enviar mensagem</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="part-profile-done">Fechar</button>
        </div>
      </div>
    </div>
  `;

  return { html, parsed };
}

function extractBioFromLegacyProfile(basePanel: Element | null): string {
  if (!basePanel) return 'Perfil não informado.';
  const clone = basePanel.cloneNode(true) as Element;
  clone.querySelectorAll('script, style, input, button').forEach((n) => n.remove());

  const h1List = Array.from(clone.querySelectorAll('h1'));
  const perfilH1 = h1List.find((h) => /^perfil$/i.test(normalizeSpace(h.textContent)));
  if (perfilH1) {
    const chunks: string[] = [];
    let cursor: Node | null = perfilH1.nextSibling;
    while (cursor) {
      if (cursor instanceof Element && cursor.tagName === 'H1') break;
      const chunk = normalizeSpace(cursor.textContent);
      if (chunk) chunks.push(chunk);
      cursor = cursor.nextSibling;
    }
    const bio = chunks.join(' ').trim();
    return bio || 'Perfil não informado.';
  }

  return normalizeSpace(clone.textContent) || 'Perfil não informado.';
}

function positionLegacyMessageDialog(doc: Document): void {
  const win = doc.defaultView;
  const msgWin = doc.getElementById('mensagem');
  if (!win || !msgWin) return;
  const style = msgWin.getAttribute('style') ?? '';
  if (!msgWin.classList.contains('x-window') || /visibility\s*:\s*hidden/i.test(style)) return;

  const rect = msgWin.getBoundingClientRect();
  const vw = win.innerWidth || 1280;
  const vh = win.innerHeight || 720;
  const boxW = Math.min(rect.width >= 320 ? rect.width : 700, vw - 24);
  const boxH = Math.min(rect.height >= 160 ? rect.height : 280, vh - 24);

  if (rect.width < 320) {
    msgWin.style.width = `${boxW}px`;
    const msgBody = msgWin.querySelector<HTMLElement>('.x-window-body');
    if (msgBody) {
      msgBody.style.width = `${Math.max(280, boxW - 14)}px`;
    }
  }

  const outOfView =
    rect.width < 320 || rect.right > vw - 8 || rect.left < 8 || rect.top < 8 || rect.bottom > vh - 8;

  if (outOfView) {
    const left = Math.max(12, Math.round((vw - boxW) / 2));
    const top = Math.max(12, Math.round((vh - boxH) / 2));
    msgWin.style.left = `${left}px`;
    msgWin.style.top = `${top}px`;
    msgWin.style.maxWidth = `${vw - 24}px`;

    for (const shadowEl of Array.from(doc.querySelectorAll<HTMLElement>('.x-shadow'))) {
      shadowEl.style.left = `${left - 4}px`;
      shadowEl.style.top = `${top + 3}px`;
      shadowEl.style.width = `${boxW + 8}px`;
    }
  }
}

export function setupParticipantesInteractions(
  doc: Document,
  shadow: ShadowRoot,
  parsed: ParsedParticipantes,
): void {
  // Fallback de imagens quebradas sem usar atributos inline
  for (const img of Array.from(shadow.querySelectorAll<HTMLImageElement>('.part-avatar-img'))) {
    img.addEventListener('error', () => {
      img.hidden = true;
    });
  }

  // Botão imprimir lista
  shadow.getElementById('part-print-btn')?.addEventListener('click', () => {
    if (parsed.printElement) {
      triggerClick(parsed.printElement, 'Imprimindo lista...');
    }
  });

  // Filtros e busca
  const searchInput = shadow.getElementById('part-search') as HTMLInputElement | null;
  const courseSelect = shadow.getElementById('part-course-filter') as HTMLSelectElement | null;
  const roleTabs = Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-role]')).filter((el) =>
    el.classList.contains('part-tab'),
  );
  const countEl = shadow.getElementById('part-visible-count');
  const emptyEl = shadow.getElementById('part-empty');
  const sectionsWrap = shadow.getElementById('part-sections-wrap');

  let activeRole = 'all';
  let activeCourse = 'all';
  let activeQuery = '';

  const applyFilters = () => {
    const q = normalizeSearch(activeQuery);
    const cards = Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-idx]'));
    let visibleTotal = 0;

    for (const card of cards) {
      const role = card.getAttribute('data-part-role') ?? '';
      const course = card.getAttribute('data-part-course') ?? '';
      const hay = card.getAttribute('data-part-search') ?? '';
      const matchRole = activeRole === 'all' || role === activeRole;
      const matchCourse = activeCourse === 'all' || course === activeCourse;
      const matchQuery = !q || hay.includes(q);
      const show = matchRole && matchCourse && matchQuery;
      card.hidden = !show;
      if (show) visibleTotal += 1;
    }

    for (const secEl of Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-section]'))) {
      const hasVisible = Array.from(secEl.querySelectorAll<HTMLElement>('[data-part-idx]')).some(
        (c) => !c.hidden,
      );
      secEl.hidden = !hasVisible;
    }

    if (sectionsWrap) sectionsWrap.hidden = visibleTotal === 0;
    if (emptyEl) emptyEl.hidden = visibleTotal > 0;

    if (countEl) {
      if (visibleTotal === parsed.totalCount) {
        countEl.textContent = `${parsed.totalCount} ${parsed.totalCount === 1 ? 'participante' : 'participantes'}`;
      } else {
        countEl.textContent = `Exibindo ${visibleTotal} de ${parsed.totalCount}`;
      }
    }
  };

  searchInput?.addEventListener('input', () => {
    activeQuery = searchInput.value;
    applyFilters();
  });

  courseSelect?.addEventListener('change', () => {
    activeCourse = courseSelect.value;
    applyFilters();
  });

  for (const tab of roleTabs) {
    tab.addEventListener('click', () => {
      activeRole = tab.getAttribute('data-part-role') ?? 'all';
      for (const other of roleTabs) {
        const isCurrent = other === tab;
        other.classList.toggle('is-active', isCurrent);
        other.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      }
      applyFilters();
    });
  }

  shadow.getElementById('part-clear-filters')?.addEventListener('click', () => {
    activeRole = 'all';
    activeCourse = 'all';
    activeQuery = '';
    if (searchInput) searchInput.value = '';
    if (courseSelect) courseSelect.value = 'all';
    for (const tab of roleTabs) {
      const isAll = tab.getAttribute('data-part-role') === 'all';
      tab.classList.toggle('is-active', isAll);
      tab.setAttribute('aria-selected', isAll ? 'true' : 'false');
    }
    applyFilters();
  });

  // Copiar e-mail
  for (const btn of Array.from(shadow.querySelectorAll<HTMLElement>('[data-copy-email]'))) {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const email = btn.getAttribute('data-copy-email') ?? '';
      if (!email) return;
      try {
        await doc.defaultView?.navigator?.clipboard?.writeText(email);
      } catch {
        /* fallback silencioso quando clipboard API está bloqueada */
      }
      const textSpan = btn.querySelector('.part-email-text');
      const prev = textSpan?.textContent ?? email;
      if (textSpan) textSpan.textContent = 'Copiado';
      btn.classList.add('is-copied');
      setTimeout(() => {
        if (textSpan) textSpan.textContent = prev;
        btn.classList.remove('is-copied');
      }, 1400);
    });
  }

  // Abrir diálogo nativo de mensagem do SIGAA (ExtJS)
  const openMessageDialog = (item: ParticipantItem) => {
    if (!item.messageElement) return;
    item.messageElement.click();
    setTimeout(() => positionLegacyMessageDialog(doc), 120);
    setTimeout(() => positionLegacyMessageDialog(doc), 450);
  };

  for (const btn of Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-msg]'))) {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-part-msg'));
      const item = parsed.allItems[idx];
      if (item) openMessageDialog(item);
    });
  }

  // Modal de Perfil no Shadow DOM sincronizado com AJAX real do SIGAA
  const modal = shadow.getElementById('part-profile-modal');
  const modalIdentity = shadow.getElementById('part-modal-identity');
  const modalBody = shadow.getElementById('part-modal-body');
  const modalMsgBtn = shadow.getElementById('part-profile-msg');
  let activeModalItem: ParticipantItem | null = null;
  let profileObserver: MutationObserver | null = null;
  let profileTimeout: ReturnType<typeof setTimeout> | undefined;

  const stopProfileWatch = () => {
    profileObserver?.disconnect();
    profileObserver = null;
    if (profileTimeout) {
      clearTimeout(profileTimeout);
      profileTimeout = undefined;
    }
  };

  const closeProfileModal = () => {
    stopProfileWatch();
    activeModalItem = null;
    if (modal) modal.hidden = true;
    doc.getElementById('bFecharPerfil')?.click();
  };

  const openProfileModal = (item: ParticipantItem) => {
    if (!modal || !modalIdentity || !modalBody) return;
    stopProfileWatch();
    activeModalItem = item;

    const statusLabel = item.isOnline ? 'Online no SIGAA' : 'Offline no SIGAA';
    modalIdentity.innerHTML = `
      ${renderAvatar(item, 'lg')}
      <div class="part-modal-title-wrap">
        <h3 class="part-modal-name" id="part-modal-name">${escHtml(item.name)}</h3>
        <p class="part-modal-sub">${escHtml(statusLabel)}${item.situacao ? ` · ${escHtml(item.situacao)}` : ''}</p>
      </div>
    `;
    modalIdentity.querySelector<HTMLImageElement>('.part-avatar-img')?.addEventListener('error', (ev) => {
      (ev.currentTarget as HTMLImageElement).hidden = true;
    });

    const details: Array<[string, string]> = [];
    if (item.curso) details.push(['Curso', item.curso]);
    if (item.departamento) details.push(['Departamento', item.departamento]);
    if (item.formacao) details.push(['Formação', item.formacao]);
    if (item.matricula) details.push(['Matrícula', item.matricula]);
    if (item.turma) details.push(['Turma', item.turma]);
    if (item.email) details.push(['E-mail', item.email]);

    modalBody.innerHTML = `
      <dl class="part-modal-dl">
        ${details
          .map(
            ([label, val]) => `
              <div class="part-modal-dl-row">
                <dt>${escHtml(label)}</dt>
                <dd class="${label === 'Matrícula' ? 'mono' : ''}">${escHtml(val)}</dd>
              </div>
            `,
          )
          .join('')}
      </dl>
      <div class="part-modal-bio-box">
        <span class="part-modal-bio-label">Perfil informado no SIGAA</span>
        <p class="part-modal-bio-text" id="part-profile-bio">${
          item.perfilElement ? 'Carregando perfil...' : 'Perfil não informado.'
        }</p>
      </div>
    `;

    if (modalMsgBtn) {
      modalMsgBtn.hidden = !item.messageElement;
    }

    modal.hidden = false;

    if (item.perfilElement) {
      const basePanel = doc.getElementById('basePanelPerfil');
      const finishBio = () => {
        stopProfileWatch();
        const bioEl = shadow.getElementById('part-profile-bio');
        if (bioEl) bioEl.textContent = extractBioFromLegacyProfile(doc.getElementById('basePanelPerfil'));
        doc.getElementById('bFecharPerfil')?.click();
      };

      if (basePanel && typeof MutationObserver !== 'undefined') {
        profileObserver = new MutationObserver(() => {
          setTimeout(finishBio, 40);
        });
        profileObserver.observe(basePanel, { childList: true, subtree: true, characterData: true });
      }
      profileTimeout = setTimeout(finishBio, 3500);
      item.perfilElement.click();
    }
  };

  for (const btn of Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-profile]'))) {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-part-profile'));
      const item = parsed.allItems[idx];
      if (item) openProfileModal(item);
    });
  }

  shadow.getElementById('part-profile-close')?.addEventListener('click', closeProfileModal);
  shadow.getElementById('part-profile-done')?.addEventListener('click', closeProfileModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeProfileModal();
  });
  modalMsgBtn?.addEventListener('click', () => {
    const target = activeModalItem;
    closeProfileModal();
    if (target) openMessageDialog(target);
  });
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeProfileModal();
    }
  });
}
