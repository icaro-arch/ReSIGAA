/**
 * Modal interativo do Mapa do Campus do Pici (UFC Fortaleza) no Portal do Discente.
 * Estética monocromática fosca baseada exclusivamente nos tokens CSS do Shadow DOM.
 */
import {
  CAMPUS_PICI_PLACES,
  type CampusPlace,
  buildGoogleMapsUrl,
  normalizeCampusText,
  parseLocationToCampusPin,
} from '@/src/core/campus-map';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import type { TurmaItem } from '../parser';

export const CAMPUS_MAP_MODAL_CSS = /* css */ `
  #campus-map-modal.modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 125;
    background: rgba(0, 0, 0, 0.68);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.25rem;
  }

  #campus-map-modal .campus-map-box {
    width: 100%;
    max-width: 1080px;
    max-height: 90vh;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  #campus-map-modal .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 1.2rem;
    border-bottom: 1px solid var(--border);
    background: var(--bg-app);
  }

  .campus-map-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .campus-map-title {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: var(--font-display);
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.02em;
  }

  .campus-map-sub {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  #campus-map-modal .campus-map-body {
    padding: 1rem 1.2rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .campus-map-layout {
    display: grid;
    grid-template-columns: minmax(250px, 300px) minmax(0, 1fr);
    gap: 1rem;
    align-items: stretch;
  }

  .campus-map-sidebar {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    min-width: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-app);
    padding: 0.75rem;
    max-height: 500px;
  }

  .campus-map-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .campus-map-search-icon {
    position: absolute;
    left: 0.65rem;
    color: var(--text-muted);
    display: inline-flex;
    pointer-events: none;
  }

  .campus-map-search-input {
    width: 100%;
    min-height: 34px;
    padding: 0.4rem 0.7rem 0.4rem 2.1rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    outline: none;
    transition: border-color 0.14s ease;
  }

  .campus-map-search-input::placeholder {
    color: var(--text-muted);
  }

  .campus-map-search-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .campus-map-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    overflow-y: auto;
    padding-right: 0.25rem;
    flex: 1;
    color-scheme: dark;
    scrollbar-width: thin;
    scrollbar-color: var(--border-strong) transparent;
  }

  :host([data-theme="light"]) .campus-map-list {
    color-scheme: light;
  }

  .campus-map-list::-webkit-scrollbar {
    width: 6px;
  }

  .campus-map-list::-webkit-scrollbar-track {
    background: transparent;
  }

  .campus-map-list::-webkit-scrollbar-thumb {
    background: var(--border-strong);
    border-radius: var(--radius-full);
  }

  .campus-map-group {
    display: flex;
    flex-direction: column;
  }

  .campus-map-group-title {
    margin: 0 0 0.35rem;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
  }

  .campus-map-item {
    width: 100%;
    min-height: 36px;
    text-align: left;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.48rem 0.55rem;
    border: 0;
    border-top: 1px solid var(--border);
    border-radius: var(--radius-xs);
    background: transparent;
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    cursor: pointer;
    transition: background-color 0.14s ease, color 0.14s ease;
  }

  .campus-map-item:first-of-type {
    border-top: 0;
  }

  .campus-map-item:hover {
    background: var(--bg-elevated);
  }

  .campus-map-item.is-active {
    background: var(--accent);
    color: var(--on-accent);
  }

  .campus-map-item-main {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
    min-width: 0;
  }

  .campus-map-item-title {
    font-weight: 600;
    font-size: var(--fs-xs);
    color: inherit;
    line-height: 1.3;
  }

  .campus-map-item-sub {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    line-height: 1.3;
    word-break: break-word;
  }

  .campus-map-item.is-active .campus-map-item-sub,
  .campus-map-item.is-active .campus-map-item-code {
    color: var(--on-accent);
  }

  .campus-map-item-code {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-muted);
    flex-shrink: 0;
    padding-top: 0.05rem;
  }

  .campus-map-empty {
    margin: 0;
    padding: 0.65rem 0.35rem;
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }

  .campus-map-stage {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    min-width: 0;
  }

  .campus-map-canvas-wrap {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-app);
    padding: 0.5rem;
    overflow: hidden;
  }

  .campus-map-svg {
    display: block;
    width: 100%;
    height: auto;
    max-height: 365px;
  }

  .map-zone {
    fill: var(--bg-surface);
    stroke: var(--border);
    stroke-width: 1;
  }

  .map-zone-label {
    fill: var(--text-muted);
    font-family: var(--font-sans);
    font-size: 13px;
    font-weight: 600;
  }

  .map-road {
    fill: none;
    stroke: var(--border-strong);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .map-road-central {
    fill: none;
    stroke: var(--border-strong);
    stroke-width: 3;
    stroke-dasharray: 8 6;
    stroke-linecap: round;
  }

  .map-road-label {
    fill: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: 12.5px;
    font-weight: 600;
  }

  .map-node {
    cursor: pointer;
    outline: none;
  }

  .map-node-ring {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    opacity: 0;
    transition: opacity 0.14s ease;
  }

  .map-node-box {
    fill: var(--bg-elevated);
    stroke: var(--border-strong);
    stroke-width: 1.5;
    transition: fill 0.14s ease, stroke 0.14s ease;
  }

  .map-node-code {
    fill: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    pointer-events: none;
    user-select: none;
  }

  .map-node-turma-dot {
    fill: var(--accent);
    pointer-events: none;
  }

  .map-node:hover .map-node-box {
    fill: var(--bg-surface);
    stroke: var(--accent);
  }

  .map-node:focus-visible .map-node-ring {
    opacity: 1;
  }

  .map-node.is-active .map-node-ring {
    opacity: 1;
  }

  .map-node.is-active .map-node-box {
    fill: var(--accent);
    stroke: var(--accent);
  }

  .map-node.is-active .map-node-code {
    fill: var(--on-accent);
    font-weight: 700;
  }

  .map-node.is-active .map-node-turma-dot {
    fill: var(--on-accent);
  }

  .campus-map-detail {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    padding: 0.85rem 1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.9rem;
    flex-wrap: wrap;
  }

  .campus-map-detail-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
    flex: 1 1 280px;
  }

  .campus-map-detail-head {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .campus-map-detail-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-base);
    font-weight: 700;
    color: var(--text-primary);
  }

  .campus-map-sector-tag {
    display: inline-flex;
    align-items: center;
    padding: 0.14rem 0.48rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    background: var(--bg-surface);
    color: var(--text-secondary);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
  }

  .campus-map-room-highlight {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-primary);
  }

  .campus-map-detail-hint {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    line-height: 1.45;
  }

  .campus-map-detail-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  #campus-map-modal .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-height: 32px;
    padding: 0.4rem 0.78rem;
    border-radius: var(--radius-sm);
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border-strong);
    background: var(--bg-elevated);
    color: var(--text-primary);
    text-decoration: none;
    white-space: nowrap;
  }

  #campus-map-modal .btn:hover {
    background: var(--bg-surface);
  }

  #campus-map-modal .btn-primary {
    background: var(--accent);
    color: var(--on-accent);
    border-color: var(--accent);
  }

  #campus-map-modal .btn-primary:hover {
    background: var(--accent);
    opacity: 0.92;
  }

  #campus-map-modal .btn:focus-visible,
  #campus-map-modal .campus-map-item:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (max-width: 768px) {
    #campus-map-modal.modal-backdrop {
      padding: 0.65rem;
    }

    .campus-map-layout {
      grid-template-columns: 1fr;
    }

    .campus-map-sidebar {
      max-height: 210px;
    }

    .campus-map-detail {
      flex-direction: column;
      align-items: stretch;
    }

    .campus-map-detail-actions {
      justify-content: flex-start;
    }
  }
`;

interface TurmaLocationEntry {
  turma: TurmaItem;
  place: CampusPlace | null;
  blockLabel: string;
  roomLabel: string;
}

function renderSvgNode(place: CampusPlace, hasTurma: boolean): string {
  const width = Math.max(52, place.code.length * 8.5 + 20);
  const height = 30;
  const x0 = place.x - width / 2;
  const y0 = place.y - height / 2;

  return `
    <g
      class="map-node"
      data-map-place="${escHtml(place.id)}"
      role="button"
      tabindex="0"
      aria-label="${escHtml(place.name)}"
      aria-pressed="false"
    >
      <title>${escHtml(place.name)}</title>
      <rect x="${x0 - 4}" y="${y0 - 4}" width="${width + 8}" height="${height + 8}" rx="9" class="map-node-ring" />
      <rect x="${x0}" y="${y0}" width="${width}" height="${height}" rx="6" class="map-node-box" />
      <text x="${place.x}" y="${place.y + 4.5}" text-anchor="middle" class="map-node-code">${escHtml(place.code)}</text>
      ${hasTurma ? `<circle cx="${x0 + width - 6}" cy="${y0 + 6}" r="3" class="map-node-turma-dot" />` : ''}
    </g>
  `;
}

function renderSchematicSvg(turmaPlaceIds: Set<string>): string {
  return `
    <svg
      id="campus-map-svg"
      class="campus-map-svg"
      viewBox="0 0 1000 620"
      role="img"
      aria-label="Mapa esquemático do Campus do Pici da UFC"
    >
      <!-- Zonas setoriais sutis -->
      <rect x="44" y="216" width="465" height="368" rx="12" class="map-zone" />
      <text x="64" y="242" class="map-zone-label">Centro de Ciências (CC)</text>

      <rect x="545" y="88" width="358" height="278" rx="12" class="map-zone" />
      <text x="564" y="114" class="map-zone-label">Centro de Tecnologia (CT)</text>

      <rect x="245" y="88" width="286" height="202" rx="12" class="map-zone" />
      <text x="262" y="114" class="map-zone-label">Serviços e Convivência</text>

      <!-- Vias principais do Campus do Pici -->
      <path d="M 36 46 L 944 46" class="map-road" />
      <text x="64" y="32" class="map-road-label">Av. Mister Hull</text>

      <path d="M 928 46 L 928 588" class="map-road" />
      <text x="958" y="340" text-anchor="middle" transform="rotate(-90 958 340)" class="map-road-label">Av. Humberto Monte</text>

      <path d="M 48 302 L 518 302 Q 552 302 558 258 L 558 148 Q 558 76 626 76 L 928 76" class="map-road-central" />
      <text x="268" y="324" class="map-road-label">Via Central do Pici</text>

      <!-- Blocos e Serviços -->
      ${CAMPUS_PICI_PLACES.map((place) => renderSvgNode(place, turmaPlaceIds.has(place.id))).join('')}
    </svg>
  `;
}

export function renderCampusMapModalHtml(turmaPlaceIds: Set<string> = new Set()): string {
  return `
    <div id="campus-map-modal" class="modal-backdrop" hidden>
      <div class="modal-box campus-map-box" role="dialog" aria-modal="true" aria-label="Mapa do Campus do Pici">
        <div class="modal-head">
          <div class="campus-map-title-wrap">
            <h2 class="campus-map-title">${ICONS.pin}<span>Mapa do Campus do Pici</span></h2>
            <p class="campus-map-sub">UFC Fortaleza · Blocos do CT, CC, bibliotecas e restaurantes</p>
          </div>
          <button type="button" class="btn btn-sm" id="campus-map-close" aria-label="Fechar mapa">${ICONS.close}<span>Fechar</span></button>
        </div>
        <div class="modal-body campus-map-body">
          <div class="campus-map-layout">
            <aside class="campus-map-sidebar" aria-label="Lista de salas e blocos do Campus do Pici">
              <div class="campus-map-search-wrap">
                <span class="campus-map-search-icon" aria-hidden="true">${ICONS.search}</span>
                <input
                  type="search"
                  id="campus-map-search"
                  class="campus-map-search-input"
                  placeholder="Buscar bloco ou serviço..."
                  aria-label="Buscar bloco, departamento ou serviço no Campus do Pici"
                  autocomplete="off"
                />
              </div>
              <div id="campus-map-list" class="campus-map-list"></div>
            </aside>
            <div class="campus-map-stage">
              <div class="campus-map-canvas-wrap">
                ${renderSchematicSvg(turmaPlaceIds)}
              </div>
              <div id="campus-map-detail" class="campus-map-detail" aria-live="polite"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function mountCampusMapModal(
  shadow: ShadowRoot,
  turmas: TurmaItem[],
  fallbackDept?: string,
): { open(rawLocation?: string): void; close(): void } {
  const turmaEntries: TurmaLocationEntry[] = turmas
    .filter((t) => t.local.trim().length > 0)
    .map((turma) => {
      const match = parseLocationToCampusPin(turma.local, fallbackDept);
      return {
        turma,
        place: match.place,
        blockLabel: match.blockLabel,
        roomLabel: match.roomLabel,
      };
    });

  const turmaPlaceIds = new Set<string>(
    turmaEntries.map((entry) => entry.place?.id).filter((id): id is string => Boolean(id)),
  );

  if (!shadow.getElementById('campus-map-modal')) {
    const doc = shadow.ownerDocument;
    const hostWrap = doc.createElement('div');
    hostWrap.setAttribute('data-campus-map-wrapper', 'true');
    hostWrap.innerHTML = `<style>${CAMPUS_MAP_MODAL_CSS}</style>${renderCampusMapModalHtml(turmaPlaceIds)}`;
    shadow.appendChild(hostWrap);
  }

  const modal = shadow.getElementById('campus-map-modal') as HTMLElement;
  const closeBtn = shadow.getElementById('campus-map-close') as HTMLButtonElement | null;
  const searchInput = shadow.getElementById('campus-map-search') as HTMLInputElement | null;
  const listEl = shadow.getElementById('campus-map-list') as HTMLElement | null;
  const svgEl = shadow.getElementById('campus-map-svg') as SVGSVGElement | null;
  const detailEl = shadow.getElementById('campus-map-detail') as HTMLElement | null;

  let selectedPlace: CampusPlace | null =
    turmaEntries.find((e) => e.place !== null)?.place ?? CAMPUS_PICI_PLACES[0] ?? null;
  let activeTurmaId: string | null = null;
  let activeRoomLabel = '';
  let activeRawLocation = '';

  function syncSvgActiveState() {
    if (!svgEl) return;
    svgEl.querySelectorAll<HTMLElement>('[data-map-place]').forEach((node) => {
      const id = node.getAttribute('data-map-place');
      const isActive = Boolean(selectedPlace && id === selectedPlace.id);
      node.classList.toggle('is-active', isActive);
      node.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function renderDetail() {
    if (!detailEl) return;
    const place = selectedPlace;
    const mapsUrl = buildGoogleMapsUrl(place, activeRawLocation);

    if (!place) {
      const displayLoc = activeRawLocation || 'Local não identificado';
      detailEl.innerHTML = `
        <div class="campus-map-detail-info">
          <div class="campus-map-detail-head">
            <h3 class="campus-map-detail-name">${escHtml(displayLoc)}</h3>
            <span class="campus-map-sector-tag">Local externo ou não mapeado</span>
          </div>
          ${
            activeRoomLabel && activeRoomLabel !== displayLoc
              ? `<div class="campus-map-room-highlight">${ICONS.arrowRight}<span>${escHtml(activeRoomLabel)}</span></div>`
              : ''
          }
          <p class="campus-map-detail-hint">Bloco não localizado no esquema do Campus do Pici. Use a busca ao lado ou abra diretamente no Google Maps.</p>
        </div>
        <div class="campus-map-detail-actions">
          <a
            class="btn btn-primary"
            href="${escHtml(mapsUrl)}"
            target="_blank"
            rel="noopener noreferrer"
          >${ICONS.external}<span>Abrir no Google Maps</span></a>
        </div>
      `;
      return;
    }

    const matchingTurmas = turmaEntries.filter((e) => e.place?.id === place.id);
    const rawRoomText =
      activeRoomLabel ||
      (matchingTurmas.length === 1 && matchingTurmas[0]?.roomLabel ? matchingTurmas[0].roomLabel : '');
    const roomText = rawRoomText.replace(/^[\s·\-–—|/,;:]+|[\s·\-–—|/,;:]+$/g, '').trim();

    detailEl.innerHTML = `
      <div class="campus-map-detail-info">
        <div class="campus-map-detail-head">
          <h3 class="campus-map-detail-name">${escHtml(place.name)}</h3>
          <span class="campus-map-sector-tag">${escHtml(place.sector)}</span>
        </div>
        ${
          roomText
            ? `<div class="campus-map-room-highlight">${ICONS.pin}<span>Sala destacada: ${escHtml(roomText)}</span></div>`
            : ''
        }
        <p class="campus-map-detail-hint">${escHtml(place.hint)}</p>
      </div>
      <div class="campus-map-detail-actions">
        <a
          class="btn btn-primary"
          href="${escHtml(mapsUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >${ICONS.external}<span>Abrir no Google Maps</span></a>
      </div>
    `;
  }

  function renderSidebar() {
    if (!listEl) return;
    const query = normalizeCampusText(searchInput?.value ?? '');

    const filteredTurmas = turmaEntries.filter((entry) => {
      if (!query) return true;
      const haystack = normalizeCampusText(
        [
          entry.turma.codigoDisciplina,
          entry.turma.nomeDisciplina,
          entry.turma.local,
          entry.place?.name ?? '',
          entry.place?.code ?? '',
          entry.place?.sector ?? '',
        ].join(' '),
      );
      return haystack.includes(query);
    });

    const filteredPlaces = CAMPUS_PICI_PLACES.filter((place) => {
      if (!query) return true;
      const haystack = normalizeCampusText(
        [place.code, place.name, place.sector, place.hint, ...place.keywords].join(' '),
      );
      return haystack.includes(query);
    });

    const parts: string[] = [];

    if (filteredTurmas.length) {
      parts.push(`
        <section class="campus-map-group" aria-label="Suas salas neste semestre">
          <h3 class="campus-map-group-title">Suas salas neste semestre</h3>
          ${filteredTurmas
            .map((entry, idx) => {
              const isActive =
                activeTurmaId === entry.turma.idTurma ||
                (!activeTurmaId && Boolean(selectedPlace && entry.place?.id === selectedPlace.id && activeRoomLabel === entry.roomLabel));
              const courseTitle = `${entry.turma.codigoDisciplina} · ${toTitleCase(entry.turma.nomeDisciplina)}`;
              const badge = entry.place ? entry.place.code : 'Outro';
              return `
                <button
                  type="button"
                  class="campus-map-item ${isActive ? 'is-active' : ''}"
                  data-map-turma-idx="${idx}"
                  data-map-turma-id="${escHtml(entry.turma.idTurma)}"
                >
                  <span class="campus-map-item-main">
                    <span class="campus-map-item-title">${escHtml(courseTitle)}</span>
                    <span class="campus-map-item-sub">${escHtml(entry.turma.local)}</span>
                  </span>
                  <span class="campus-map-item-code">${escHtml(badge)}</span>
                </button>
              `;
            })
            .join('')}
        </section>
      `);
    }

    if (filteredPlaces.length) {
      parts.push(`
        <section class="campus-map-group" aria-label="Blocos e Serviços do Pici">
          <h3 class="campus-map-group-title">Blocos e Serviços do Pici</h3>
          ${filteredPlaces
            .map((place) => {
              const isActive = Boolean(selectedPlace && selectedPlace.id === place.id && !activeTurmaId);
              return `
                <button
                  type="button"
                  class="campus-map-item ${isActive ? 'is-active' : ''}"
                  data-map-list-place="${escHtml(place.id)}"
                >
                  <span class="campus-map-item-main">
                    <span class="campus-map-item-title">${escHtml(place.name)}</span>
                    <span class="campus-map-item-sub">${escHtml(place.sector)}</span>
                  </span>
                  <span class="campus-map-item-code">${escHtml(place.code)}</span>
                </button>
              `;
            })
            .join('')}
        </section>
      `);
    }

    if (!parts.length) {
      parts.push(
        `<p class="campus-map-empty">Nenhum bloco ou sala encontrado para "${escHtml(searchInput?.value.trim() ?? '')}".</p>`,
      );
    }

    listEl.innerHTML = parts.join('');

    listEl.querySelectorAll<HTMLElement>('[data-map-turma-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-map-turma-id');
        const entry = turmaEntries.find((e) => e.turma.idTurma === id);
        if (!entry) return;
        selectedPlace = entry.place;
        activeTurmaId = entry.turma.idTurma;
        activeRoomLabel = entry.roomLabel || entry.turma.local;
        activeRawLocation = entry.turma.local;
        updateView();
      });
    });

    listEl.querySelectorAll<HTMLElement>('[data-map-list-place]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-map-list-place');
        const place = CAMPUS_PICI_PLACES.find((p) => p.id === id) ?? null;
        if (!place) return;
        selectedPlace = place;
        activeTurmaId = null;
        activeRoomLabel = '';
        activeRawLocation = '';
        updateView();
      });
    });
  }

  function updateView() {
    syncSvgActiveState();
    renderDetail();
    renderSidebar();
  }

  function selectPlaceById(placeId: string) {
    const place = CAMPUS_PICI_PLACES.find((p) => p.id === placeId) ?? null;
    if (!place) return;
    selectedPlace = place;
    activeTurmaId = null;
    activeRoomLabel = '';
    activeRawLocation = '';
    updateView();
  }

  svgEl?.querySelectorAll<HTMLElement>('[data-map-place]').forEach((node) => {
    node.addEventListener('click', () => {
      const id = node.getAttribute('data-map-place');
      if (id) selectPlaceById(id);
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = node.getAttribute('data-map-place');
        if (id) selectPlaceById(id);
      }
    });
  });

  searchInput?.addEventListener('input', () => {
    renderSidebar();
  });

  function close() {
    if (!modal) return;
    modal.hidden = true;
  }

  function open(rawLocation?: string) {
    if (!modal) return;
    if (searchInput) searchInput.value = '';

    if (rawLocation && rawLocation.trim()) {
      const match = parseLocationToCampusPin(rawLocation, fallbackDept);
      selectedPlace = match.place;
      activeRawLocation = match.rawLocation;
      activeRoomLabel = match.roomLabel || (match.place ? '' : match.rawLocation);
      const matchingEntry = turmaEntries.find(
        (e) => normalizeCampusText(e.turma.local) === normalizeCampusText(rawLocation),
      );
      activeTurmaId = matchingEntry ? matchingEntry.turma.idTurma : null;
    } else {
      const firstTurma = turmaEntries.find((e) => e.place !== null);
      if (firstTurma) {
        selectedPlace = firstTurma.place;
        activeTurmaId = firstTurma.turma.idTurma;
        activeRoomLabel = firstTurma.roomLabel || firstTurma.turma.local;
        activeRawLocation = firstTurma.turma.local;
      } else {
        selectedPlace = CAMPUS_PICI_PLACES[0] ?? null;
        activeTurmaId = null;
        activeRoomLabel = '';
        activeRawLocation = '';
      }
    }

    modal.hidden = false;
    updateView();
    searchInput?.focus();
  }

  closeBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !modal.hidden) {
      close();
    }
  };
  modal?.addEventListener('keydown', handleEscape);
  shadow.ownerDocument.addEventListener('keydown', handleEscape);

  return { open, close };
}
