/**
 * Decodificador de códigos de horário do SIGAA/UFC (ex.: 35M12, 24T34, 6N12, 246M34).
 * Baseado nos blocos horários oficiais da UFC observados no Portal do Discente.
 */

export type ShiftCode = 'M' | 'T' | 'N';
export type ShiftLabel = 'Manhã' | 'Tarde' | 'Noite';

export interface DecodedScheduleBlock {
  raw: string;
  days: string[];
  shift: ShiftLabel;
  timeRanges: Array<{ start: string; end: string }>;
  formatted: string;
}

export interface DecodedSchedule {
  code: string;
  blocks: DecodedScheduleBlock[];
  vigencia?: string;
  formatted: string;
}

const DAY_LABELS: Record<string, string> = {
  '1': 'Dom',
  '2': 'Seg',
  '3': 'Ter',
  '4': 'Qua',
  '5': 'Qui',
  '6': 'Sex',
  '7': 'Sáb',
};

const SHIFT_LABELS: Record<ShiftCode, ShiftLabel> = {
  M: 'Manhã',
  T: 'Tarde',
  N: 'Noite',
};

export const UFC_SLOT_TIMES: Record<ShiftCode, Record<string, readonly [string, string]>> = {
  M: {
    '1': ['08:00', '09:00'],
    '2': ['09:00', '10:00'],
    '3': ['10:00', '11:00'],
    '4': ['11:00', '12:00'],
    '5': ['12:00', '13:00'],
    '6': ['13:00', '14:00'],
  },
  T: {
    '1': ['14:00', '15:00'],
    '2': ['15:00', '16:00'],
    '3': ['16:00', '17:00'],
    '4': ['17:00', '18:00'],
    '5': ['18:00', '19:00'],
    '6': ['19:00', '20:00'],
  },
  N: {
    '1': ['18:00', '19:00'],
    '2': ['19:00', '20:00'],
    '3': ['20:00', '21:00'],
    '4': ['21:00', '22:00'],
    '5': ['22:00', '23:00'],
  },
};

const BLOCK_TOKEN_EXACT_RE = /^([2-7]{1,6})([MTN])([1-6]{1,6})$/i;
const BLOCK_TOKEN_DOM_RE = /\b([2-7]{1,6})([MTN])([1-6]{1,6})\b/g;
const VIGENCIA_RE = /\((\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4})\)/;

function decodeSingleBlock(token: string): DecodedScheduleBlock | null {
  const m = BLOCK_TOKEN_EXACT_RE.exec(token.trim());
  if (!m) return null;

  const dayDigits = m[1]!.split('');
  const shiftCode = m[2]!.toUpperCase() as ShiftCode;
  const slotDigits = m[3]!.split('');

  // Evita falsos positivos com dígitos repetidos
  if (new Set(dayDigits).size !== dayDigits.length) return null;
  if (new Set(slotDigits).size !== slotDigits.length) return null;

  const days = dayDigits.map((d) => DAY_LABELS[d]).filter((d): d is string => Boolean(d));
  if (days.length !== dayDigits.length) return null;

  const shiftTable = UFC_SLOT_TIMES[shiftCode];
  const sortedSlots = [...slotDigits].sort((a, b) => Number(a) - Number(b));
  const resolved: Array<{ num: number; start: string; end: string }> = [];

  for (const s of sortedSlots) {
    const pair = shiftTable[s];
    if (!pair) return null;
    resolved.push({ num: Number(s), start: pair[0], end: pair[1] });
  }

  // Agrupa blocos contíguos (ex.: M1 + M2 -> 08:00–10:00)
  const timeRanges: Array<{ start: string; end: string }> = [];
  for (const item of resolved) {
    const prev = timeRanges[timeRanges.length - 1];
    if (prev && prev.end === item.start) {
      prev.end = item.end;
    } else {
      timeRanges.push({ start: item.start, end: item.end });
    }
  }

  const shift = SHIFT_LABELS[shiftCode];
  const rangesText = timeRanges.map((r) => `${r.start}–${r.end}`).join(', ');
  const formatted = `${days.join(', ')} · ${shift} · ${rangesText}`;

  return {
    raw: `${dayDigits.join('')}${shiftCode}${slotDigits.join('')}`,
    days,
    shift,
    timeRanges,
    formatted,
  };
}

/**
 * Decodifica uma string de horário SIGAA (simples ou multi-bloco, com ou sem vigência).
 * Retorna `null` se a entrada não representar códigos de horário válidos.
 */
export function decodeScheduleCode(raw: string): DecodedSchedule | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const vigMatch = VIGENCIA_RE.exec(trimmed);
  const vigencia = vigMatch?.[1]?.replace(/\s*-\s*/, ' - ');
  const withoutVig = trimmed.replace(VIGENCIA_RE, ' ').trim();
  if (!withoutVig) return null;

  const tokens = withoutVig
    .split(/[\s,;/|]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!tokens.length) return null;

  const blocks: DecodedScheduleBlock[] = [];
  for (const tok of tokens) {
    const decoded = decodeSingleBlock(tok);
    if (!decoded) return null;
    blocks.push(decoded);
  }

  const baseFormatted = blocks.map((b) => b.formatted).join(' | ');
  const formatted = vigencia ? `${baseFormatted} (${vigencia})` : baseFormatted;

  return {
    code: blocks.map((b) => b.raw).join(' '),
    blocks,
    vigencia,
    formatted,
  };
}

const SKIP_ANCESTOR_SELECTOR =
  'input, select, textarea, script, style, noscript, [data-sigaa-sched], a[onclick], a[href*="jsf"], [name="javax.faces.ViewState"]';

/**
 * Varre com segurança nós de texto em tabelas Nível 1 do SIGAA e envolve códigos
 * de horário (ex.: `35M12`) em `<abbr class="sg-sched-code" title="...">` de forma idempotente,
 * além de adicionar dica inline em campos de busca de `Horário`.
 */
export function enhanceLevel1ScheduleCodes(doc: Document): number {
  let wrappedCount = 0;
  const cells = doc.querySelectorAll(
    'table.listagem td, table.visualizacao td, #turmas-portal td, table.tabelaRelatorio td',
  );

  cells.forEach((td) => {
    const walker = doc.createTreeWalker(td, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      if (current.nodeType === 3) {
        const parent = current.parentElement;
        if (parent && !parent.closest(SKIP_ANCESTOR_SELECTOR)) {
          textNodes.push(current as Text);
        }
      }
      current = walker.nextNode();
    }

    for (const node of textNodes) {
      const value = node.nodeValue ?? '';
      BLOCK_TOKEN_DOM_RE.lastIndex = 0;
      if (!BLOCK_TOKEN_DOM_RE.test(value)) continue;
      BLOCK_TOKEN_DOM_RE.lastIndex = 0;

      let lastIdx = 0;
      let match: RegExpExecArray | null;
      let changed = false;
      const frag = doc.createDocumentFragment();

      while ((match = BLOCK_TOKEN_DOM_RE.exec(value)) !== null) {
        const rawTok = match[0];
        const decoded = decodeSingleBlock(rawTok);
        if (!decoded) continue;

        if (match.index > lastIdx) {
          frag.appendChild(doc.createTextNode(value.slice(lastIdx, match.index)));
        }

        const abbr = doc.createElement('abbr');
        abbr.className = 'sg-sched-code';
        abbr.setAttribute('data-sigaa-sched', '1');
        abbr.setAttribute('title', decoded.formatted);
        abbr.textContent = rawTok;
        frag.appendChild(abbr);

        lastIdx = match.index + rawTok.length;
        changed = true;
        wrappedCount += 1;
      }

      if (changed) {
        if (lastIdx < value.length) {
          frag.appendChild(doc.createTextNode(value.slice(lastIdx)));
        }
        node.parentNode?.replaceChild(frag, node);
      }
    }
  });

  // Dica discreta em campos de busca por horário (ex.: Consulta Geral de Turmas)
  const TEXT_INPUT_SELECTOR =
    'input[type="text"], input[type="search"], input:not([type])';
  const BLOCKED_INPUT_TYPES = new Set(['checkbox', 'radio', 'hidden', 'submit', 'button', 'reset', 'image', 'file']);
  const candidateInputs = new Set<HTMLInputElement>();
  doc.querySelectorAll<HTMLTableRowElement>('tr').forEach((tr) => {
    const headerText = tr.querySelector('th, label')?.textContent ?? '';
    if (!/hor[aá]rio/i.test(headerText)) return;
    const inp = tr.querySelector<HTMLInputElement>(TEXT_INPUT_SELECTOR);
    if (inp && !BLOCKED_INPUT_TYPES.has((inp.type || '').toLowerCase())) {
      candidateInputs.add(inp);
    }
  });
  doc
    .querySelectorAll<HTMLInputElement>(
      'input[id*="horario" i]:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"]), input[name*="horario" i]:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="file"])',
    )
    .forEach((inp) => {
      if (!BLOCKED_INPUT_TYPES.has((inp.type || '').toLowerCase())) {
        candidateInputs.add(inp);
      }
    });

  for (const inp of candidateInputs) {
    if (BLOCKED_INPUT_TYPES.has((inp.type || '').toLowerCase())) continue;
    if (inp.hasAttribute('data-sigaa-sched-hint')) continue;
    const container = inp.closest('td') ?? inp.parentElement;
    if (container?.querySelector('.sg-sched-hint[data-sigaa-sched-hint]')) continue;
    inp.setAttribute('data-sigaa-sched-hint', '1');
    const hint = doc.createElement('span');
    hint.className = 'sg-sched-hint';
    hint.setAttribute('data-sigaa-sched-hint', '1');
    hint.textContent = 'Ex.: 35M12 (Ter, Qui · 08:00–10:00)';
    inp.insertAdjacentElement('afterend', hint);
  }

  return wrappedCount;
}
