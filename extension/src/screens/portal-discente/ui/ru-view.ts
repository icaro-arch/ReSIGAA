/**
 * Renderização do cardápio do Restaurante Universitário (RU UFC) no Schedule Hub.
 */
import { toIsoDate } from '@/src/core/course-meta';
import {
  buildRuUrl,
  getDefaultRuMeal,
  getRuCampusShortLabel,
  getSelectedRuCampus,
  RU_CAMPUSES,
  type RuDayCardapio,
  type RuMealKey,
} from '@/src/core/ru-cardapio';
import { escHtml, ICONS } from '@/src/ui/design-tokens';

function formatRuItem(item: string): string {
  return escHtml(item)
    .replace(/\(Contém Lactose\)/gi, '<span class="ru-tag lactose">Lactose</span>')
    .replace(/\(Contém Glúten\)/gi, '<span class="ru-tag gluten">Glúten</span>');
}

export function renderRuHubBody(
  date: Date,
  now: Date,
  cardapio: RuDayCardapio | null,
  loading: boolean,
  failed = false,
  campus = getSelectedRuCampus(),
): string {
  const extUrl = buildRuUrl(toIsoDate(date), campus);
  const shortLabel = getRuCampusShortLabel(campus);
  const campusOptionsHtml = RU_CAMPUSES.map(
    (c) =>
      `<option value="${escHtml(c.slug)}" ${c.slug === campus ? 'selected' : ''}>${escHtml(c.shortLabel)}</option>`,
  ).join('');

  const footerHtml = `
    <div class="gap-row" style="flex-wrap:wrap;gap:0.5rem 0.75rem;">
      <div class="gap-left" style="flex-wrap:wrap;gap:0.45rem;">
        ${ICONS.coffee}
        <label for="ru-campus-select">Restaurante Universitário</label>
        <select
          id="ru-campus-select"
          aria-label="Selecionar campus do Restaurante Universitário"
          style="background:var(--bg-field);color:var(--text-primary);border:1px solid var(--border-field);border-radius:var(--radius-sm);padding:0.2rem 0.5rem;font-family:var(--font-sans);font-size:var(--fs-xs);font-weight:600;cursor:pointer;"
        >${campusOptionsHtml}</select>
      </div>
      <a id="ru-ext-link" class="ru-footer-link" href="${escHtml(extUrl)}" target="_blank" rel="noopener noreferrer">
        <span>Abrir cardápio oficial (RU ${escHtml(shortLabel)})</span>
        ${ICONS.external}
      </a>
    </div>
  `;

  if (loading) {
    return `
      <div class="timeline-list">
        <div class="gap-row" style="justify-content:center;padding:1.4rem;">
          <span>Carregando cardápio do RU de ${escHtml(shortLabel)}…</span>
        </div>
        ${footerHtml}
      </div>
    `;
  }

  if (failed || !cardapio) {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const msg = isWeekend
      ? 'Restaurante Universitário sem cardápio publicado para este fim de semana.'
      : `Não foi possível consultar o cardápio do RU de ${shortLabel} agora.`;
    return `
      <div class="timeline-list">
        <div class="gap-row" style="justify-content:center;flex-wrap:wrap;gap:0.6rem;padding:1.4rem;">
          <span>${escHtml(msg)}</span>
          <button type="button" class="btn btn-sm" id="ru-retry-btn">${ICONS.refresh}<span>Tentar novamente</span></button>
        </div>
        ${footerHtml}
      </div>
    `;
  }

  if (cardapio.empty) {
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const emptyText = isWeekend
      ? 'Restaurante Universitário sem cardápio publicado para este fim de semana.'
      : `Sem cardápio publicado para o RU de ${shortLabel} nesta data (${cardapio.date}).`;
    return `
      <div class="timeline-list">
        <div class="gap-row" style="justify-content:center;padding:1.4rem;">
          <span>${escHtml(emptyText)}</span>
        </div>
        ${footerHtml}
      </div>
    `;
  }

  const activeMeal = getDefaultRuMeal(now);
  const isToday = toIsoDate(date) === toIsoDate(now);
  const mealMeta: Array<{ key: RuMealKey; label: string; color: string }> = [
    { key: 'desjejum', label: 'Café da Manhã', color: 'var(--warning)' },
    { key: 'almoco', label: 'Almoço', color: 'var(--secondary)' },
    { key: 'jantar', label: 'Jantar', color: 'var(--dept-ck)' },
  ];

  // Ordem circular começando pela refeição do turno atual (ou Café -> Almoço -> Jantar se outra data)
  const startIdx = isToday ? Math.max(0, mealMeta.findIndex((m) => m.key === activeMeal)) : 0;
  const orderedMeals = mealMeta.map((_, offset) => mealMeta[(startIdx + offset) % mealMeta.length]!);

  const primary = orderedMeals[0]!;
  const others = orderedMeals.slice(1);

  const renderRowsHtml = (rows: typeof cardapio.meals.desjejum) =>
    rows.length
      ? `<div class="ru-meal-grid">
          ${rows
            .map(
              (r) => `
                <div class="ru-row">
                  <span class="ru-cat">${escHtml(r.categoria)}</span>
                  <div class="ru-items">${r.itens.map(formatRuItem).join(' · ')}</div>
                </div>
              `,
            )
            .join('')}
        </div>`
      : `<div class="slot-meta">Refeição não listada para esta data.</div>`;

  const primaryRows = cardapio.meals[primary.key] ?? [];
  const primaryState = isToday ? 'Refeição Atual / Próxima' : 'Principal';
  const primaryHtml = `
    <div class="timeline-slot ru-meal-slot ${isToday ? 'is-ongoing' : ''}" style="--slot-color:${primary.color}" data-ru-section="${primary.key}">
      <div class="slot-time-col" style="min-width:120px;">
        <span class="slot-time" style="color:${primary.color};">${primary.label}</span>
        <span class="slot-state">
          <span>${primaryState}</span>
        </span>
      </div>
      <div class="ru-slot-main">
        ${renderRowsHtml(primaryRows)}
      </div>
    </div>
  `;

  const collapsedHtml = others
    .map((m) => {
      const rows = cardapio.meals[m.key] ?? [];
      return `
        <details class="ru-meal-collapsible" data-ru-section="${m.key}">
          <summary class="ru-collapsible-summary">
            <span class="ru-collapsible-title" style="color:${m.color};">Ver ${m.label}</span>
            <span class="ru-collapsible-meta">${rows.length ? `${rows.length} itens` : 'Não listado'}</span>
          </summary>
          <div class="ru-collapsible-body">
            ${renderRowsHtml(rows)}
          </div>
        </details>
      `;
    })
    .join('');

  return `<div class="timeline-list">${primaryHtml}${collapsedHtml}${footerHtml}</div>`;
}
