/**
 * Gráfico SVG de desempenho e Calculadora de Notas persistida para o Boletim do AVA.
 */
import {
  type ExtraPointTarget,
  getCourseGradeCalc,
  type GradeCalcSlot,
  type GradeCalcState,
  resetCourseGradeCalc,
  saveCourseGradeCalc,
} from '@/src/core/course-meta';
import { escHtml } from '@/src/ui/design-tokens';
import type { AvaBoletim, AvaModel } from '../parser';

export interface GradeCalcSummary {
  filledCount: number;
  totalCount: number;
  baseAverage: number | null;
  filledAverage: number | null;
  bonusOnAverage: number;
  neededForSeven: number | null;
  neededForFour?: number | null;
  projectedMaxAverage?: number | null;
  projectedMinAverage?: number | null;
  afNeeded: number | null;
  classification?: 'empty' | 'approved_direct' | 'can_reach_seven' | 'af_only' | 'af_range' | 'fail_direct';
  statusLabel: string;
  statusTone: 'ok' | 'warn' | 'danger' | 'neutral';
}

function roundCalc(val: number): number {
  return Math.round(val * 1e6) / 1e6;
}

function parseExtraIndex(target: ExtraPointTarget | undefined, count: number): number | null {
  if (!target || target === 'media') return null;
  const idx = Number(target);
  return Number.isInteger(idx) && idx >= 0 && idx < count ? idx : null;
}

export function computeWeightedGradeSummary(
  slots: GradeCalcSlot[],
  extraPoints = 0,
  extraTarget: ExtraPointTarget = 'media',
): GradeCalcSummary {
  const safeExtra = Number.isFinite(extraPoints) && extraPoints > 0 ? Math.min(10, extraPoints) : 0;
  const targetIdx = parseExtraIndex(extraTarget, slots.length);

  let baseWeightedSum = 0;
  let effWeightedSum = 0;
  let filledWeight = 0;
  let totalWeight = 0;
  let filledCount = 0;

  slots.forEach((s, idx) => {
    const w = Number.isFinite(s.peso) && s.peso > 0 ? s.peso : 1;
    totalWeight += w;
    if (s.nota !== null && Number.isFinite(s.nota)) {
      const effNota = targetIdx === idx ? Math.min(10, s.nota + safeExtra) : s.nota;
      baseWeightedSum += s.nota * w;
      effWeightedSum += effNota * w;
      filledWeight += w;
      filledCount += 1;
    }
  });

  const baseAverage = filledWeight > 0 ? baseWeightedSum / filledWeight : null;
  const mediaBonus = targetIdx === null ? safeExtra : 0;
  const filledAverage =
    filledWeight > 0
      ? Math.min(10, effWeightedSum / filledWeight + mediaBonus)
      : null;
  const bonusOnAverage =
    baseAverage !== null && filledAverage !== null
      ? Math.max(0, filledAverage - baseAverage)
      : 0;
  const remainingWeight = Math.max(0, totalWeight - filledWeight);

  let neededForSeven: number | null = null;
  let neededForFour: number | null = null;
  if (remainingWeight > 0) {
    neededForSeven = ((7 - mediaBonus) * totalWeight - effWeightedSum) / remainingWeight;
    neededForFour = ((4 - mediaBonus) * totalWeight - effWeightedSum) / remainingWeight;
  }

  let afNeeded: number | null = null;
  let projectedMaxAverage: number | null = null;
  let projectedMinAverage: number | null = null;
  let classification: GradeCalcSummary['classification'] = 'empty';
  let statusLabel = 'Preencha ao menos uma nota para simular';
  let statusTone: GradeCalcSummary['statusTone'] = 'neutral';

  if (filledAverage !== null) {
    if (remainingWeight > 0) {
      projectedMaxAverage = Math.min(
        10,
        (effWeightedSum + 10 * remainingWeight) / totalWeight + mediaBonus,
      );
      projectedMinAverage = Math.min(10, effWeightedSum / totalWeight + mediaBonus);

      if (neededForSeven !== null && roundCalc(neededForSeven) <= 0) {
        classification = 'approved_direct';
        statusLabel = 'Aprovação direta já garantida nas notas preenchidas (≥ 7,00)';
        statusTone = 'ok';
      } else if (neededForSeven !== null && roundCalc(neededForSeven) <= 10) {
        classification = 'can_reach_seven';
        const clampedNeed = Math.max(0, neededForSeven);
        statusLabel = `Precisa de ${clampedNeed.toFixed(2)} de média nas notas restantes para 7,0`;
        statusTone = clampedNeed > 8 ? 'warn' : 'ok';
      } else if (roundCalc(projectedMaxAverage) < 4) {
        classification = 'fail_direct';
        afNeeded = null;
        statusLabel = `Reprovação direta inevitável: mesmo com 10 nas restantes, média máxima é ${projectedMaxAverage.toFixed(2)} (< 4,00)`;
        statusTone = 'danger';
      } else {
        classification = 'af_only';
        afNeeded = Math.max(4, 10 - projectedMaxAverage);
        if (roundCalc(projectedMinAverage) >= 4) {
          statusLabel = `Não alcança 7,0 (máx. ${projectedMaxAverage.toFixed(2)}), mas já garante faixa de AF (AF mín. ${afNeeded.toFixed(2)} com 10 nas restantes)`;
        } else {
          const reqFour = Math.max(0, neededForFour ?? 0);
          statusLabel = `Não alcança 7,0 (máx. ${projectedMaxAverage.toFixed(2)}); precisa de ${reqFour.toFixed(2)} nas restantes para ir à AF (≥ 4,0)`;
        }
        statusTone = 'warn';
      }
    } else {
      projectedMaxAverage = filledAverage;
      projectedMinAverage = filledAverage;
      if (roundCalc(filledAverage) >= 7) {
        classification = 'approved_direct';
        afNeeded = null;
        statusLabel = `Aprovado direto por média (${filledAverage.toFixed(2)} ≥ 7,00)`;
        statusTone = 'ok';
      } else if (roundCalc(filledAverage) >= 4) {
        classification = 'af_range';
        afNeeded = Math.max(4, 10 - filledAverage);
        statusLabel = `Avaliação Final (AF): precisa de ${afNeeded.toFixed(2)} na AF para fechar 5,0 (AF ≥ 4,0)`;
        statusTone = 'warn';
      } else {
        classification = 'fail_direct';
        afNeeded = null;
        statusLabel = `Reprovação direta: média ${filledAverage.toFixed(2)} < 4,00 (sem direito à AF)`;
        statusTone = 'danger';
      }
    }
  }

  return {
    filledCount,
    totalCount: slots.length,
    baseAverage,
    filledAverage,
    bonusOnAverage,
    neededForSeven,
    neededForFour,
    projectedMaxAverage,
    projectedMinAverage,
    afNeeded,
    classification,
    statusLabel,
    statusTone,
  };
}

function formatChartLabel(raw: string): string {
  const shortened = raw
    .trim()
    .replace(/\bAvalia[cç][aã]o\b/gi, 'Aval.')
    .replace(/\bUnidade\b/gi, 'Unid.')
    .replace(/\bReposi[cç][aã]o\b/gi, 'Repos.');
  return shortened.length > 12 ? `${shortened.slice(0, 11)}…` : shortened;
}

export function renderBoletimSvgChart(
  slots: GradeCalcSlot[],
  summary: GradeCalcSummary,
  extraPoints = 0,
  extraTarget: ExtraPointTarget = 'media',
): string {
  const safeExtra = Number.isFinite(extraPoints) && extraPoints > 0 ? Math.min(10, extraPoints) : 0;
  const targetIdx = parseExtraIndex(extraTarget, slots.length);

  const width = 460;
  const height = 220;
  const padL = 36;
  const padR = 18;
  const padT = 22;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const yOf = (val: number) => padT + plotH - (Math.min(10, Math.max(0, val)) / 10) * plotH;

  const items: Array<{
    label: string;
    fullLabel: string;
    baseValue: number | null;
    totalValue: number | null;
    color: string;
    isAvg?: boolean;
  }> = [
    ...slots.map((s, idx) => {
      const baseVal = s.nota;
      const totalVal =
        baseVal !== null
          ? targetIdx === idx
            ? Math.min(10, baseVal + safeExtra)
            : baseVal
          : null;
      return {
        label: formatChartLabel(s.label),
        fullLabel: s.label,
        baseValue: baseVal,
        totalValue: totalVal,
        color: s.fromSigaa ? 'var(--secondary)' : 'var(--dept-ck)',
      };
    }),
    {
      label: 'Média',
      fullLabel: 'Média ponderada',
      baseValue: summary.baseAverage,
      totalValue: summary.filledAverage,
      color:
        summary.filledAverage === null
          ? 'var(--text-muted)'
          : summary.filledAverage >= 7
            ? 'var(--secondary)'
            : summary.filledAverage >= 4
              ? 'var(--warning)'
              : 'var(--danger)',
      isAvg: true,
    },
  ];

  const colStep = plotW / items.length;
  const barW = Math.min(34, Math.max(18, colStep * 0.56));

  const y7 = yOf(7);
  const y5 = yOf(5);
  const y0 = yOf(0);
  const y10 = yOf(10);

  const barsSvg = items
    .map((item, idx) => {
      const cx = padL + colStep * idx + colStep / 2;
      const x = cx - barW / 2;
      const val = item.totalValue;
      const baseVal = item.baseValue;
      const hasExtraSlice =
        val !== null && baseVal !== null && val - baseVal > 0.001;
      const h = val !== null ? Math.max(2, y0 - yOf(val)) : 0;
      const y = val !== null ? y0 - h : y0 - 4;
      const labelY = height - 12;
      const valText = val !== null ? val.toFixed(1) : '—';

      let barGraphic = `<rect x="${x.toFixed(1)}" y="${(y0 - 4).toFixed(1)}" width="${barW.toFixed(1)}" height="4" rx="2" fill="currentColor" fill-opacity="0.16" />`;
      if (val !== null) {
        if (hasExtraSlice && baseVal !== null) {
          const ySplit = yOf(baseVal);
          const hBase = Math.max(0, y0 - ySplit);
          const hExtra = Math.max(2, ySplit - y);
          barGraphic = `
            ${
              hBase > 0.5
                ? `<rect x="${x.toFixed(1)}" y="${ySplit.toFixed(1)}" width="${barW.toFixed(1)}" height="${hBase.toFixed(1)}" rx="3" fill="${item.color}" fill-opacity="${item.isAvg ? '0.92' : '0.82'}" />`
                : ''
            }
            <rect data-extra-bar="true" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${hExtra.toFixed(1)}" rx="4" fill="var(--accent)" fill-opacity="0.95" />
            <line data-extra-divider="true" x1="${x.toFixed(1)}" y1="${ySplit.toFixed(1)}" x2="${(x + barW).toFixed(1)}" y2="${ySplit.toFixed(1)}" stroke="var(--bg-surface)" stroke-width="2" />
          `;
        } else {
          barGraphic = `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${item.color}" fill-opacity="${item.isAvg ? '0.92' : '0.82'}" />`;
        }
      }

      return `
        <g>
          <title>${escHtml(item.fullLabel)}</title>
          ${barGraphic}
          <text x="${cx.toFixed(1)}" y="${Math.max(12, y - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="${item.isAvg ? '700' : '600'}" fill="${val !== null ? 'var(--text-primary)' : 'var(--text-muted)'}">${escHtml(valText)}</text>
          <text x="${cx.toFixed(1)}" y="${labelY}" text-anchor="middle" font-size="9.5" font-weight="${item.isAvg ? '700' : '500'}" fill="${item.isAvg ? 'var(--text-primary)' : 'var(--text-secondary)'}">${escHtml(item.label)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg class="boletim-svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Gráfico de notas e média da disciplina">
      <line x1="${padL}" y1="${y10.toFixed(1)}" x2="${width - padR}" y2="${y10.toFixed(1)}" stroke="var(--border-subtle)" stroke-width="1" />
      <line x1="${padL}" y1="${y0.toFixed(1)}" x2="${width - padR}" y2="${y0.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1" />
      <line x1="${padL}" y1="${y7.toFixed(1)}" x2="${width - padR}" y2="${y7.toFixed(1)}" stroke="var(--secondary)" stroke-opacity="0.7" stroke-dasharray="4 4" stroke-width="1.2" />
      <line x1="${padL}" y1="${y5.toFixed(1)}" x2="${width - padR}" y2="${y5.toFixed(1)}" stroke="var(--warning)" stroke-opacity="0.65" stroke-dasharray="4 4" stroke-width="1.2" />
      <text x="${padL - 6}" y="${(y10 + 3).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">10</text>
      <text x="${padL - 6}" y="${(y7 + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--secondary)">7,0</text>
      <text x="${padL - 6}" y="${(y5 + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--warning)">5,0</text>
      <text x="${padL - 6}" y="${(y0 + 3).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">0</text>
      ${barsSvg}
    </svg>
  `;
}

function renderSummaryBox(summary: GradeCalcSummary, boletim: AvaBoletim): string {
  const avgStr = summary.filledAverage !== null ? summary.filledAverage.toFixed(2) : '—';
  const extraPill =
    summary.bonusOnAverage > 0.001
      ? `<span class="calc-meta-pill is-extra">+${summary.bonusOnAverage.toFixed(2)} extra</span>`
      : '';
  const faltasMeta =
    boletim.faltas !== null ? `<span class="calc-meta-pill">Faltas registradas: ${boletim.faltas}</span>` : '';
  const ufcRuleNote =
    summary.classification === 'fail_direct'
      ? 'Regra UFC: Média < 4,0 resulta em reprovação direta, sem direito à AF (mín. 4,0 para ir à AF; ≥ 7,0 aprova direto; na AF exige AF ≥ 4,0 e (Média + AF) / 2 ≥ 5,0).'
      : summary.afNeeded !== null
        ? `Regra AF (UFC): com 4,0 ≤ Média < 7,0, exige AF ≥ 4,0 e (Média + AF) / 2 ≥ 5,0 (AF mínima calculada: ${summary.afNeeded.toFixed(2)}). Abaixo de 4,0 reprova direto.`
        : 'Regra UFC: Média ≥ 7,0 aprova direto · 4,0 ≤ Média < 7,0 vai para AF (exige AF ≥ 4,0 e (Média + AF) / 2 ≥ 5,0) · Média < 4,0 reprova direto.';

  return `
    <div class="calc-summary is-${summary.statusTone}">
      <div class="calc-summary-top">
        <div>
          <div class="calc-summary-label">Média Ponderada (${summary.filledCount}/${summary.totalCount})</div>
          <div class="calc-summary-value">${escHtml(avgStr)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;justify-content:flex-end;">
          ${extraPill}
          ${faltasMeta}
        </div>
      </div>
      <div class="calc-summary-msg">${escHtml(summary.statusLabel)}</div>
      <details class="af-rule-hint">
        <summary>Regra da Avaliação Final (UFC)</summary>
        <p>${escHtml(ufcRuleNote)}</p>
      </details>
    </div>
  `;
}

function renderExtraTargetOptions(
  slots: GradeCalcSlot[],
  extraTarget: ExtraPointTarget,
): string {
  return [
    `<option value="media" ${extraTarget === 'media' ? 'selected' : ''}>Média Final</option>`,
    ...slots.map((s, idx) => {
      const val = String(idx);
      return `<option value="${val}" ${extraTarget === val ? 'selected' : ''}>${escHtml(s.label)}</option>`;
    }),
  ].join('');
}

function renderCalcRows(slots: GradeCalcSlot[]): string {
  return slots
    .map((s, idx) => {
      const valStr = s.nota !== null ? String(s.nota) : '';
      return `
        <div class="calc-row" data-calc-row="${idx}">
          <div class="calc-row-name">
            <span>${escHtml(s.label)}</span>
            ${s.fromSigaa ? '<span class="calc-sigaa-tag">SIGAA</span>' : ''}
          </div>
          <label class="calc-field">
            <span>Nota</span>
            <input type="number" min="0" max="10" step="0.1" placeholder="—" value="${escHtml(valStr)}" data-calc-grade="${idx}" />
          </label>
          <label class="calc-field is-weight">
            <span>Peso</span>
            <input type="number" min="0.5" max="10" step="0.5" value="${escHtml(String(s.peso))}" data-calc-weight="${idx}" />
          </label>
        </div>
      `;
    })
    .join('');
}

export function renderBoletimAnalyticsHtml(model: AvaModel): string {
  const boletim = model.boletim;
  if (!boletim) return '';
  const state = getCourseGradeCalc(model.codigoDisciplina, boletim.avaliacoes);
  const extraPoints = state.extraPoints ?? 0;
  const extraTarget = state.extraTarget ?? 'media';
  const summary = computeWeightedGradeSummary(state.slots, extraPoints, extraTarget);

  return `
    <section class="boletim-analytics-grid" id="boletim-analytics">
      <div class="card boletim-panel">
        <div class="boletim-panel-head">
          <div>
            <h3 class="card-title">Gráfico de Notas</h3>
          </div>
          <div class="boletim-chart-legend">
            <span><i style="background:var(--secondary);"></i>Oficial</span>
            <span><i style="background:var(--dept-ck);"></i>Simulada</span>
            <span><i style="background:var(--accent);"></i>Ponto Extra</span>
          </div>
        </div>
        <div id="boletim-svg-host">
          ${renderBoletimSvgChart(state.slots, summary, extraPoints, extraTarget)}
        </div>
      </div>

      <div class="card boletim-panel">
        <div class="boletim-panel-head">
          <div>
            <h3 class="card-title">Calculadora de Notas</h3>
          </div>
          <label class="calc-count-wrap">
            <span>Notas</span>
            <select id="calc-count-select" aria-label="Quantidade de notas da disciplina">
              ${[2, 3, 4, 5, 6]
                .map((n) => `<option value="${n}" ${state.count === n ? 'selected' : ''}>${n}</option>`)
                .join('')}
            </select>
          </label>
        </div>

        <div id="calc-rows" class="calc-rows">
          ${renderCalcRows(state.slots)}
        </div>

        <div class="calc-extra-bar">
          <div class="calc-extra-title">Ponto Extra</div>
          <label class="calc-field calc-extra-target-field">
            <span>Aplicar em</span>
            <select id="calc-extra-target" aria-label="Aplicar ponto extra em">
              ${renderExtraTargetOptions(state.slots, extraTarget)}
            </select>
          </label>
          <label class="calc-field is-extra-pts">
            <span>Pontos</span>
            <input type="number" id="calc-extra-points" min="0" max="10" step="0.1" placeholder="0.0" value="${extraPoints ? escHtml(String(extraPoints)) : ''}" />
          </label>
        </div>

        <div class="calc-toolbar">
          <button type="button" class="btn btn-sm" id="calc-equal-weights">Pesos iguais</button>
          <button type="button" class="btn btn-sm" id="calc-reset-sigaa">Sincronizar Boletim</button>
        </div>

        <div id="calc-summary-host">
          ${renderSummaryBox(summary, boletim)}
        </div>
      </div>
    </section>
  `;
}

export function setupBoletimAnalytics(shadow: ShadowRoot, model: AvaModel): void {
  const boletim = model.boletim;
  if (!boletim) return;

  const rowsHost = shadow.getElementById('calc-rows');
  const svgHost = shadow.getElementById('boletim-svg-host');
  const summaryHost = shadow.getElementById('calc-summary-host');
  const countSelect = shadow.getElementById('calc-count-select') as HTMLSelectElement | null;
  const extraTargetSelect = shadow.getElementById('calc-extra-target') as HTMLSelectElement | null;
  const extraPointsInput = shadow.getElementById('calc-extra-points') as HTMLInputElement | null;
  if (!rowsHost || !svgHost || !summaryHost || !countSelect) return;

  let state: GradeCalcState = getCourseGradeCalc(model.codigoDisciplina, boletim.avaliacoes);

  const readExtraInputs = (): { extraPoints: number; extraTarget: ExtraPointTarget } => {
    const rawPts = extraPointsInput ? extraPointsInput.value.trim().replace(',', '.') : '';
    const parsedPts = rawPts === '' ? 0 : Number(rawPts);
    const extraPoints = Number.isFinite(parsedPts) && parsedPts > 0 ? Math.min(10, parsedPts) : 0;
    const extraTarget: ExtraPointTarget = extraTargetSelect?.value || state.extraTarget || 'media';
    return { extraPoints, extraTarget };
  };

  const refreshOutputs = () => {
    const extraPoints = state.extraPoints ?? 0;
    const extraTarget = state.extraTarget ?? 'media';
    const summary = computeWeightedGradeSummary(state.slots, extraPoints, extraTarget);
    svgHost.innerHTML = renderBoletimSvgChart(state.slots, summary, extraPoints, extraTarget);
    summaryHost.innerHTML = renderSummaryBox(summary, boletim);
  };

  const bindRowInputs = () => {
    rowsHost.querySelectorAll<HTMLInputElement>('[data-calc-grade]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.getAttribute('data-calc-grade'));
        const slot = state.slots[idx];
        if (!slot) return;
        const raw = inp.value.trim().replace(',', '.');
        const parsed = raw === '' ? null : Number(raw);
        slot.nota = parsed !== null && Number.isFinite(parsed) ? Math.min(10, Math.max(0, parsed)) : null;
        slot.fromSigaa = false;
        const { extraPoints, extraTarget } = readExtraInputs();
        state = saveCourseGradeCalc(model.codigoDisciplina, state.count, state.slots, extraPoints, extraTarget);
        refreshOutputs();
      });
    });

    rowsHost.querySelectorAll<HTMLInputElement>('[data-calc-weight]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.getAttribute('data-calc-weight'));
        const slot = state.slots[idx];
        if (!slot) return;
        const parsed = Number(inp.value.trim().replace(',', '.'));
        slot.peso = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
        const { extraPoints, extraTarget } = readExtraInputs();
        state = saveCourseGradeCalc(model.codigoDisciplina, state.count, state.slots, extraPoints, extraTarget);
        refreshOutputs();
      });
    });
  };

  const renderAll = () => {
    const extraPoints = state.extraPoints ?? 0;
    const extraTarget = state.extraTarget ?? 'media';
    countSelect.value = String(state.count);
    rowsHost.innerHTML = renderCalcRows(state.slots);
    if (extraTargetSelect) {
      extraTargetSelect.innerHTML = renderExtraTargetOptions(state.slots, extraTarget);
      extraTargetSelect.value = extraTarget;
    }
    if (extraPointsInput) {
      extraPointsInput.value = extraPoints ? String(extraPoints) : '';
    }
    bindRowInputs();
    refreshOutputs();
  };

  extraPointsInput?.addEventListener('input', () => {
    const { extraPoints, extraTarget } = readExtraInputs();
    state = saveCourseGradeCalc(model.codigoDisciplina, state.count, state.slots, extraPoints, extraTarget);
    refreshOutputs();
  });

  extraTargetSelect?.addEventListener('change', () => {
    const { extraPoints, extraTarget } = readExtraInputs();
    state = saveCourseGradeCalc(model.codigoDisciplina, state.count, state.slots, extraPoints, extraTarget);
    refreshOutputs();
  });

  countSelect.addEventListener('change', () => {
    const nextCount = Math.min(6, Math.max(2, Number(countSelect.value) || 3));
    const nextSlots: GradeCalcSlot[] = [];
    for (let i = 0; i < nextCount; i++) {
      const existing = state.slots[i];
      const official = boletim.avaliacoes[i];
      nextSlots.push(
        existing ?? {
          label: official?.label || `Avaliação ${i + 1}`,
          nota: official?.valor ?? null,
          peso: 1,
          fromSigaa: official ? official.valor !== null : false,
        },
      );
    }
    const { extraPoints, extraTarget } = readExtraInputs();
    state = saveCourseGradeCalc(model.codigoDisciplina, nextCount, nextSlots, extraPoints, extraTarget);
    renderAll();
  });

  shadow.getElementById('calc-equal-weights')?.addEventListener('click', () => {
    const { extraPoints, extraTarget } = readExtraInputs();
    state = saveCourseGradeCalc(
      model.codigoDisciplina,
      state.count,
      state.slots.map((s) => ({ ...s, peso: 1 })),
      extraPoints,
      extraTarget,
    );
    renderAll();
  });

  shadow.getElementById('calc-reset-sigaa')?.addEventListener('click', () => {
    state = resetCourseGradeCalc(model.codigoDisciplina, boletim.avaliacoes);
    renderAll();
  });

  bindRowInputs();
}
