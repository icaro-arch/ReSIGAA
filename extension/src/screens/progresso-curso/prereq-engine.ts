export { toTitleCase as formatCourseDisplayName } from '@/src/ui/design-tokens';
import type {
  CurriculumCourse,
  EffectiveCourseStatus,
  FailureCascadeEdge,
  FailureCascadePeriodGroup,
  FailureCascadeResult,
  PlacementValidation,
  PlannerSemester,
  PrereqExpr,
  RemovalCascadeError,
} from './types';

type Token =
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'and' }
  | { type: 'or' }
  | { type: 'code'; value: string };

const CODE_RE = /^[A-Z]{2,6}\d{3,5}[A-Z]?$/;

function tokenizeRequirement(raw: string): Token[] {
  const cleaned = raw
    .replace(/\u00a0/g, ' ')
    .replace(/\(/g, ' ( ')
    .replace(/\)/g, ' ) ')
    .replace(/,/g, ' ')
    .trim();
  if (!cleaned) return [];

  const parts = cleaned.split(/\s+/);
  const tokens: Token[] = [];
  for (const part of parts) {
    const upper = part.toUpperCase();
    if (upper === '(') {
      tokens.push({ type: 'lparen' });
    } else if (upper === ')') {
      tokens.push({ type: 'rparen' });
    } else if (upper === 'E' || upper === 'AND' || upper === '&' || upper === '&&') {
      tokens.push({ type: 'and' });
    } else if (upper === 'OU' || upper === 'OR' || upper === '|' || upper === '||') {
      tokens.push({ type: 'or' });
    } else if (CODE_RE.test(upper)) {
      tokens.push({ type: 'code', value: upper });
    }
  }
  return tokens;
}

/**
 * Faz o parse de expressões booleanas do SIGAA, como `( CK0211 E CK0181 )` ou `( A OU B ) E C`.
 */
export function parseRequirementExpr(
  raw: string,
  titlesByCode?: ReadonlyMap<string, string>,
): PrereqExpr | null {
  const tokens = tokenizeRequirement(raw);
  if (tokens.length === 0) return null;

  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseOr(): PrereqExpr | null {
    const items: PrereqExpr[] = [];
    const first = parseAnd();
    if (!first) return null;
    items.push(first);
    while (peek()?.type === 'or') {
      consume();
      const next = parseAnd();
      if (next) items.push(next);
    }
    return items.length === 1 ? (items[0] ?? null) : { type: 'or', children: flattenSame('or', items) };
  }

  function parseAnd(): PrereqExpr | null {
    const items: PrereqExpr[] = [];
    const first = parsePrimary();
    if (!first) return null;
    items.push(first);
    while (true) {
      const nextTok = peek();
      if (nextTok?.type === 'and') {
        consume();
        const next = parsePrimary();
        if (next) items.push(next);
      } else if (nextTok?.type === 'code' || nextTok?.type === 'lparen') {
        // Fallback implícito caso SIGAA separe códigos apenas por espaço
        const next = parsePrimary();
        if (next) items.push(next);
      } else {
        break;
      }
    }
    return items.length === 1 ? (items[0] ?? null) : { type: 'and', children: flattenSame('and', items) };
  }

  function parsePrimary(): PrereqExpr | null {
    const tok = peek();
    if (!tok) return null;
    if (tok.type === 'lparen') {
      consume();
      const inner = parseOr();
      if (peek()?.type === 'rparen') consume();
      return inner;
    }
    if (tok.type === 'code') {
      consume();
      const title = titlesByCode?.get(tok.value);
      return title ? { type: 'code', code: tok.value, title } : { type: 'code', code: tok.value };
    }
    // Ignora tokens órfãos malformados
    consume();
    return parsePrimary();
  }

  return parseOr();
}

function flattenSame(kind: 'and' | 'or', items: PrereqExpr[]): PrereqExpr[] {
  const out: PrereqExpr[] = [];
  for (const item of items) {
    if (item.type === kind) out.push(...item.children);
    else out.push(item);
  }
  return out;
}

export function extractExprCodes(expr: PrereqExpr | null): string[] {
  if (!expr) return [];
  const seen = new Set<string>();
  const visit = (node: PrereqExpr) => {
    if (node.type === 'code') seen.add(node.code);
    else node.children.forEach(visit);
  };
  visit(expr);
  return [...seen];
}

export function formatRequirementExpr(expr: PrereqExpr | null): string {
  if (!expr) return 'Nenhum';
  if (expr.type === 'code') return expr.code;
  const sep = expr.type === 'and' ? ' e ' : ' ou ';
  return expr.children
    .map((child) => (child.type !== 'code' && child.type !== expr.type ? `(${formatRequirementExpr(child)})` : formatRequirementExpr(child)))
    .join(sep);
}

/**
 * Expande um conjunto de códigos satisfeitos com 1 salto de equivalência
 * (sem ciclos e sem transitividade encadeada) usando o mapa de equivalências.
 */
function expandWithEquivalences(
  satisfiedCodes: ReadonlySet<string>,
  equivByCode: ReadonlyMap<string, string[]>,
): Set<string> {
  const expanded = new Set(satisfiedCodes);
  for (const [courseCode, eqList] of equivByCode) {
    if (expanded.has(courseCode)) continue;
    if (eqList.some((eq) => satisfiedCodes.has(eq))) {
      expanded.add(courseCode);
    }
  }
  return expanded;
}

export interface EvalResult {
  satisfied: boolean;
  missingBranches: string[];
}

export function evaluateRequirement(
  expr: PrereqExpr | null,
  satisfiedCodes: ReadonlySet<string>,
  equivByCode?: ReadonlyMap<string, string[]>,
): EvalResult {
  if (!expr) return { satisfied: true, missingBranches: [] };
  const effective = equivByCode ? expandWithEquivalences(satisfiedCodes, equivByCode) : satisfiedCodes;
  return evalNode(expr, effective);
}

function evalNode(expr: PrereqExpr, effective: ReadonlySet<string>): EvalResult {
  if (expr.type === 'code') {
    return effective.has(expr.code)
      ? { satisfied: true, missingBranches: [] }
      : { satisfied: false, missingBranches: [expr.code] };
  }
  if (expr.type === 'and') {
    const missing: string[] = [];
    for (const child of expr.children) {
      const res = evalNode(child, effective);
      if (!res.satisfied) missing.push(...res.missingBranches);
    }
    return { satisfied: missing.length === 0, missingBranches: [...new Set(missing)] };
  }
  // OR: basta um filho satisfeito
  const branchText: string[] = [];
  for (const child of expr.children) {
    const res = evalNode(child, effective);
    if (res.satisfied) return { satisfied: true, missingBranches: [] };
    branchText.push(res.missingBranches.join(' + '));
  }
  return {
    satisfied: false,
    missingBranches: branchText.length > 1 ? [branchText.join(' ou ')] : branchText,
  };
}

/**
 * Calcula `effectiveStatus` para cada disciplina considerando:
 * - `cursado` e `cursando` satisfazem pré-requisitos de disciplinas futuras no fluxograma
 * - `a_cursar` com pré-requisitos e correquisitos atendidos -> `disponivel`, senão `bloqueado`
 */
export function computeEffectiveStatuses(courses: CurriculumCourse[]): CurriculumCourse[] {
  const completedOrEnrolled = new Set<string>();
  const equivByCode = new Map<string, string[]>();

  for (const c of courses) {
    if (c.rawStatus === 'cursado' || c.rawStatus === 'cursando') {
      completedOrEnrolled.add(c.codigo);
    }
    if (c.equivCodes.length > 0) {
      equivByCode.set(c.codigo, c.equivCodes);
    }
  }

  return courses.map((course) => {
    let effectiveStatus: EffectiveCourseStatus;
    if (course.rawStatus === 'cursado') {
      effectiveStatus = 'cursado';
    } else if (course.rawStatus === 'cursando') {
      effectiveStatus = 'cursando';
    } else {
      const preEval = evaluateRequirement(course.prereqExpr, completedOrEnrolled, equivByCode);
      // Para o status no fluxograma, correquisito também pode estar em curso ou disponível;
      // se exigir correquisito de disciplina não cursada/cursando nem no mesmo semestre, verifica aqui
      const coEval = evaluateRequirement(course.coreqExpr, completedOrEnrolled, equivByCode);
      const coCodesAvailable =
        coEval.satisfied ||
        course.coreqCodes.every((code) => {
          const target = courses.find((x) => x.codigo === code);
          return target ? target.rawStatus !== 'a_cursar' || evaluateRequirement(target.prereqExpr, completedOrEnrolled, equivByCode).satisfied : true;
        });
      effectiveStatus = preEval.satisfied && coCodesAvailable ? 'disponivel' : 'bloqueado';
    }
    return { ...course, effectiveStatus };
  });
}

function buildEquivMap(coursesByCode: ReadonlyMap<string, CurriculumCourse>): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const [code, course] of coursesByCode) {
    if (course.equivCodes.length > 0) map.set(code, course.equivCodes);
  }
  return map;
}

function formatCodeList(codes: string[], coursesByCode: ReadonlyMap<string, CurriculumCourse>): string {
  return codes
    .map((label) => {
      if (label.includes(' ou ') || label.includes(' + ')) return label;
      const found = coursesByCode.get(label);
      return found ? `${found.codigo} (${found.displayName})` : label;
    })
    .join(', ');
}

export function isCourseSatisfiedForPlan(
  course: CurriculumCourse,
  failedCurrentCodes?: ReadonlySet<string>,
): boolean {
  if (course.rawStatus === 'cursado') return true;
  if (course.rawStatus === 'cursando') {
    return !failedCurrentCodes?.has(course.codigo);
  }
  return false;
}

/**
 * Infere o próximo semestre planejável do discente a partir das disciplinas em curso/cursadas.
 */
export function inferStartingSemester(courses: CurriculumCourse[]): number {
  let maxDoing = 0;
  let maxDone = 0;
  for (const c of courses) {
    if (c.natureza !== 'OBRIGATORIA' || c.periodo <= 0) continue;
    if (c.rawStatus === 'cursando' && c.periodo > maxDoing) {
      maxDoing = c.periodo;
    } else if (c.rawStatus === 'cursado' && c.periodo > maxDone) {
      maxDone = c.periodo;
    }
  }
  if (maxDoing > 0) return maxDoing + 1;
  if (maxDone > 0) return maxDone + 1;
  return 1;
}

/**
 * Valida se uma disciplina pode ser alocada no semestre `targetSemesterIdx` do planejador.
 */
export function validateCoursePlacement(params: {
  courseCode: string;
  targetSemesterIdx: number;
  semesters: PlannerSemester[];
  coursesByCode: ReadonlyMap<string, CurriculumCourse>;
  maxCh: number;
  movingFromSemesterIdx?: number | null;
  failedCurrentCodes?: ReadonlySet<string>;
}): PlacementValidation {
  const {
    courseCode,
    targetSemesterIdx,
    semesters,
    coursesByCode,
    maxCh,
    movingFromSemesterIdx,
    failedCurrentCodes,
  } = params;
  const course = coursesByCode.get(courseCode);
  if (!course) {
    return {
      ok: false,
      reason: 'missing_course',
      message: `Componente ${courseCode} não encontrado na matriz.`,
    };
  }

  if (isCourseSatisfiedForPlan(course, failedCurrentCodes)) {
    return {
      ok: false,
      reason: 'already_done',
      message: `${course.codigo} (${course.displayName}) já está ${course.rawStatus === 'cursado' ? 'cursada' : 'em curso'}.`,
    };
  }

  const targetSem = semesters[targetSemesterIdx];
  if (!targetSem) {
    return { ok: false, reason: 'missing_course', message: 'Semestre de destino inválido.' };
  }

  // Checa duplicata em qualquer outro semestre (exceto o de origem se estiver movendo)
  for (let i = 0; i < semesters.length; i++) {
    const sem = semesters[i];
    if (!sem) continue;
    if (movingFromSemesterIdx != null && i === movingFromSemesterIdx) continue;
    if (sem.courses.includes(courseCode)) {
      return {
        ok: false,
        reason: 'duplicate',
        message: `${course.codigo} já está planejada em ${sem.label}.`,
      };
    }
  }

  const equivByCode = buildEquivMap(coursesByCode);

  // Coleta disciplinas cursadas/em curso (não reprovadas) + planejadas em semestres ANTERIORES
  const satisfiedBefore = new Set<string>();
  for (const [, c] of coursesByCode) {
    if (isCourseSatisfiedForPlan(c, failedCurrentCodes)) {
      satisfiedBefore.add(c.codigo);
    }
  }
  for (let i = 0; i < targetSemesterIdx; i++) {
    const prevSem = semesters[i];
    if (!prevSem) continue;
    for (const code of prevSem.courses) {
      if (movingFromSemesterIdx === i && code === courseCode) continue;
      satisfiedBefore.add(code);
    }
  }

  // Valida pré-requisitos (devem estar cursados, em curso ou em semestre anterior)
  const preEval = evaluateRequirement(course.prereqExpr, satisfiedBefore, equivByCode);
  if (!preEval.satisfied) {
    return {
      ok: false,
      reason: 'prereq',
      missingPrereqs: preEval.missingBranches,
      message: `Bloqueado em ${targetSem.label}: falta cursar o pré-requisito ${formatCodeList(preEval.missingBranches, coursesByCode)} em semestre anterior.`,
    };
  }

  // Valida correquisitos (podem estar em semestre anterior OU no mesmo semestre)
  const satisfiedSameOrBefore = new Set(satisfiedBefore);
  for (const code of targetSem.courses) {
    satisfiedSameOrBefore.add(code);
  }
  const coEval = evaluateRequirement(course.coreqExpr, satisfiedSameOrBefore, equivByCode);
  if (!coEval.satisfied) {
    return {
      ok: false,
      reason: 'coreq',
      missingCoreqs: coEval.missingBranches,
      message: `Bloqueado em ${targetSem.label}: correquisito ${formatCodeList(coEval.missingBranches, coursesByCode)} precisa estar neste semestre ou em anterior.`,
    };
  }

  // Valida limite de CH do semestre destino
  let currentCh = 0;
  for (const code of targetSem.courses) {
    if (movingFromSemesterIdx === targetSemesterIdx && code === courseCode) continue;
    currentCh += Number(coursesByCode.get(code)?.ch) || 0;
  }
  const nextCh = currentCh + course.ch;
  if (maxCh > 0 && nextCh > maxCh) {
    return {
      ok: false,
      reason: 'ch',
      nextCh,
      maxCh,
      message: `Limite excedido em ${targetSem.label}: ${nextCh}h ultrapassa o máximo de ${maxCh}h configuradas.`,
    };
  }

  return { ok: true, nextCh, maxCh };
}

/**
 * Verifica se remover `courseCode` do semestre `fromSemesterIdx` quebraria pré-requisitos
 * ou correquisitos de disciplinas já planejadas em semestres seguintes (ou no mesmo, para correq).
 */
export function validateCourseRemoval(params: {
  courseCode: string;
  fromSemesterIdx: number;
  semesters: PlannerSemester[];
  coursesByCode: ReadonlyMap<string, CurriculumCourse>;
  failedCurrentCodes?: ReadonlySet<string>;
}): RemovalCascadeError | null {
  const { courseCode, fromSemesterIdx, semesters, coursesByCode, failedCurrentCodes } = params;
  const equivByCode = buildEquivMap(coursesByCode);

  const withoutCourseSemesters = semesters.map((sem, idx) =>
    idx === fromSemesterIdx ? { ...sem, courses: sem.courses.filter((c) => c !== courseCode) } : sem,
  );

  const baseDone = new Set<string>();
  for (const [, c] of coursesByCode) {
    if (isCourseSatisfiedForPlan(c, failedCurrentCodes)) baseDone.add(c.codigo);
  }

  const runningBefore = new Set(baseDone);
  for (let semIdx = 0; semIdx < withoutCourseSemesters.length; semIdx++) {
    const sem = withoutCourseSemesters[semIdx];
    if (!sem) continue;
    const runningSameOrBefore = new Set(runningBefore);
    for (const c of sem.courses) runningSameOrBefore.add(c);

    for (const depCode of sem.courses) {
      const dep = coursesByCode.get(depCode);
      if (!dep) continue;
      if (semIdx > fromSemesterIdx) {
        const preEval = evaluateRequirement(dep.prereqExpr, runningBefore, equivByCode);
        if (!preEval.satisfied) {
          return {
            courseCode,
            dependentCode: dep.codigo,
            dependentSemesterIndex: semIdx,
            kind: 'prereq',
            message: `Não é possível remover ${courseCode}: ${dep.codigo} (${dep.displayName}) em ${sem.label} depende dela.`,
          };
        }
      }
      if (semIdx >= fromSemesterIdx) {
        const coEval = evaluateRequirement(dep.coreqExpr, runningSameOrBefore, equivByCode);
        if (!coEval.satisfied) {
          return {
            courseCode,
            dependentCode: dep.codigo,
            dependentSemesterIndex: semIdx,
            kind: 'coreq',
            message: `Não é possível remover ${courseCode}: ${dep.codigo} (${dep.displayName}) em ${sem.label} exige como correquisito.`,
          };
        }
      }
    }

    for (const c of sem.courses) runningBefore.add(c);
  }

  return null;
}

/**
 * Revalida um plano inteiro após mover um curso entre semestres (caso mova para frente e quebre dependentes).
 */
export function validatePlanAfterMove(params: {
  courseCode: string;
  fromSemesterIdx: number;
  toSemesterIdx: number;
  semesters: PlannerSemester[];
  coursesByCode: ReadonlyMap<string, CurriculumCourse>;
  maxCh: number;
  failedCurrentCodes?: ReadonlySet<string>;
}): PlacementValidation {
  const {
    courseCode,
    fromSemesterIdx,
    toSemesterIdx,
    semesters,
    coursesByCode,
    maxCh,
    failedCurrentCodes,
  } = params;
  const direct = validateCoursePlacement({
    courseCode,
    targetSemesterIdx: toSemesterIdx,
    semesters,
    coursesByCode,
    maxCh,
    movingFromSemesterIdx: fromSemesterIdx,
    failedCurrentCodes,
  });
  if (!direct.ok) return direct;

  if (toSemesterIdx > fromSemesterIdx) {
    const simulated = semesters.map((sem, idx) => {
      if (idx === fromSemesterIdx) return { ...sem, courses: sem.courses.filter((c) => c !== courseCode) };
      if (idx === toSemesterIdx) return { ...sem, courses: [...sem.courses, courseCode] };
      return sem;
    });
    const equivByCode = buildEquivMap(coursesByCode);
    const runningBefore = new Set<string>();
    for (const [, c] of coursesByCode) {
      if (isCourseSatisfiedForPlan(c, failedCurrentCodes)) runningBefore.add(c.codigo);
    }
    for (let i = 0; i < simulated.length; i++) {
      const sem = simulated[i];
      if (!sem) continue;
      const targetLabel = simulated[toSemesterIdx]?.label ?? 'semestre';
      const sameOrBefore = new Set(runningBefore);
      for (const c of sem.courses) sameOrBefore.add(c);
      for (const code of sem.courses) {
        const c = coursesByCode.get(code);
        if (!c) continue;
        const preEval = evaluateRequirement(c.prereqExpr, runningBefore, equivByCode);
        if (!preEval.satisfied) {
          return {
            ok: false,
            reason: 'prereq',
            message: `Mover ${courseCode} para ${targetLabel} quebraria o pré-requisito de ${c.codigo} (${c.displayName}) em ${sem.label}.`,
          };
        }
        const coEval = evaluateRequirement(c.coreqExpr, sameOrBefore, equivByCode);
        if (!coEval.satisfied) {
          return {
            ok: false,
            reason: 'coreq',
            message: `Mover ${courseCode} para ${targetLabel} quebraria o correquisito de ${c.codigo} (${c.displayName}) em ${sem.label}.`,
          };
        }
      }
      for (const c of sem.courses) runningBefore.add(c);
    }
  }

  return { ok: true };
}

/**
 * Remove disciplinas planejadas cujos pré-requisitos/correquisitos deixaram de ser atendidos
 * (ou que já estão aprovadas/em curso sem simulação de reprovação).
 */
export function pruneInvalidPlannedCourses(
  semesters: PlannerSemester[],
  coursesByCode: ReadonlyMap<string, CurriculumCourse>,
  failedCurrentCodes?: ReadonlySet<string>,
): { semesters: PlannerSemester[]; removedCodes: string[] } {
  const equivByCode = buildEquivMap(coursesByCode);
  const runningBefore = new Set<string>();
  for (const [, c] of coursesByCode) {
    if (isCourseSatisfiedForPlan(c, failedCurrentCodes)) runningBefore.add(c.codigo);
  }

  const removedCodes: string[] = [];
  const nextSemesters: PlannerSemester[] = [];

  for (const sem of semesters) {
    let surviving = [...sem.courses];
    let changed = true;
    while (changed) {
      changed = false;
      const sameOrBefore = new Set(runningBefore);
      for (const code of surviving) sameOrBefore.add(code);

      const kept: string[] = [];
      for (const code of surviving) {
        const c = coursesByCode.get(code);
        if (!c || isCourseSatisfiedForPlan(c, failedCurrentCodes)) {
          removedCodes.push(code);
          changed = true;
          continue;
        }
        const preOk = evaluateRequirement(c.prereqExpr, runningBefore, equivByCode).satisfied;
        const coOk = evaluateRequirement(c.coreqExpr, sameOrBefore, equivByCode).satisfied;
        if (!preOk || !coOk) {
          removedCodes.push(code);
          changed = true;
          continue;
        }
        kept.push(code);
      }
      surviving = kept;
    }

    for (const code of surviving) runningBefore.add(code);
    nextSemesters.push({ ...sem, courses: surviving });
  }

  return { semesters: nextSemesters, removedCodes };
}

/**
 * Simula a reprovação de uma ou mais disciplinas e calcula:
 * - Wave 1 (`depth === 1`): disciplinas bloqueadas diretamente
 * - Waves >= 2 (`depth >= 2`): efeito em cascata transitivo nos períodos seguintes
 * Usa `evaluateRequirement` com álgebra booleana (AND/OR) e não usa `Array.prototype.reduce`
 * por compatibilidade com Prototype.js no DOM do SIGAA.
 */
export function simulateFailureCascade(
  courses: CurriculumCourse[],
  failedCodesInput: Iterable<string>,
): FailureCascadeResult {
  const byCode = new Map<string, CurriculumCourse>();
  const equivByCode = new Map<string, string[]>();
  const universeCodes = new Set<string>();

  for (const c of courses) {
    byCode.set(c.codigo, c);
    universeCodes.add(c.codigo);
    if (c.equivCodes.length > 0) {
      equivByCode.set(c.codigo, c.equivCodes);
    }
  }

  // Inclui códigos externos referenciados em pré/correquisitos (não listados na matriz)
  // para não gerar bloqueios falsos de pré-requisitos desconhecidos.
  // Não inclui `equivCodes`, pois equivalências externas não devem burlar uma reprovação simulada.
  for (const c of courses) {
    for (const pre of c.prereqCodes) {
      if (!byCode.has(pre)) universeCodes.add(pre);
    }
    for (const co of c.coreqCodes) {
      if (!byCode.has(co)) universeCodes.add(co);
    }
  }

  const failedSet = new Set<string>();
  for (const code of failedCodesInput) {
    if (byCode.has(code)) failedSet.add(code);
  }

  const failedCodes = [...failedSet];
  if (failedCodes.length === 0) {
    return {
      failedCodes: [],
      directCodes: [],
      cascadeCodes: [],
      allImpactedCodes: [],
      depthByCode: new Map(),
      maxDepth: 0,
      totalAffectedCh: 0,
      impactedByPeriod: [],
      edges: [],
    };
  }

  const blocked = new Set<string>(failedCodes);
  const depthByCode = new Map<string, number>();
  for (const code of failedCodes) {
    depthByCode.set(code, 0);
  }

  const maxWaves = courses.length;
  for (let wave = 1; wave <= maxWaves; wave++) {
    const availablePool = new Set<string>();
    for (const code of universeCodes) {
      if (!blocked.has(code)) availablePool.add(code);
    }

    // Expande equivalências apenas uma vez garantindo que nenhum código bloqueado reapareça
    const effectivePool = expandWithEquivalences(availablePool, equivByCode);
    for (const b of blocked) {
      effectivePool.delete(b);
    }

    const nextWave: string[] = [];
    for (const c of courses) {
      if (blocked.has(c.codigo)) continue;
      // Disciplina já aprovada/cursada no histórico não perde conclusão retroativamente
      if (c.rawStatus === 'cursado') continue;

      const preOk = evaluateRequirement(c.prereqExpr, effectivePool).satisfied;
      const coOk = evaluateRequirement(c.coreqExpr, effectivePool).satisfied;
      if (!preOk || !coOk) {
        nextWave.push(c.codigo);
      }
    }

    if (nextWave.length === 0) break;
    for (const code of nextWave) {
      blocked.add(code);
      depthByCode.set(code, wave);
    }
  }

  const compareCourses = (aCode: string, bCode: string): number => {
    const da = depthByCode.get(aCode) ?? 99;
    const db = depthByCode.get(bCode) ?? 99;
    if (da !== db) return da - db;
    const ca = byCode.get(aCode);
    const cb = byCode.get(bCode);
    const oa = ca?.natureza === 'OPTATIVA' ? 1 : 0;
    const ob = cb?.natureza === 'OPTATIVA' ? 1 : 0;
    if (oa !== ob) return oa - ob;
    const pa = ca?.periodo ?? 99;
    const pb = cb?.periodo ?? 99;
    if (pa !== pb) return pa - pb;
    return aCode.localeCompare(bCode);
  };

  const directCodes: string[] = [];
  const cascadeCodes: string[] = [];
  let maxDepth = 0;

  for (const [code, depth] of depthByCode) {
    if (depth === 1) directCodes.push(code);
    else if (depth >= 2) cascadeCodes.push(code);
    if (depth > maxDepth) maxDepth = depth;
  }

  directCodes.sort(compareCourses);
  cascadeCodes.sort(compareCourses);
  const allImpactedCodes = [...directCodes, ...cascadeCodes];

  let totalAffectedCh = 0;
  const periodMap = new Map<number, { codes: string[]; ch: number }>();
  for (const code of allImpactedCodes) {
    const course = byCode.get(code);
    const ch = Number(course?.ch) || 0;
    totalAffectedCh += ch;

    const p = course?.natureza === 'OPTATIVA' ? 0 : (course?.periodo ?? 0);
    let group = periodMap.get(p);
    if (!group) {
      group = { codes: [], ch: 0 };
      periodMap.set(p, group);
    }
    group.codes.push(code);
    group.ch += ch;
  }

  const impactedByPeriod: FailureCascadePeriodGroup[] = [...periodMap.entries()]
    .sort((a, b) => {
      if (a[0] === 0) return 1;
      if (b[0] === 0) return -1;
      return a[0] - b[0];
    })
    .map(([periodo, data]) => ({ periodo, codes: data.codes, ch: data.ch }));

  const edges: FailureCascadeEdge[] = [];
  const seenEdge = new Set<string>();
  for (const c of courses) {
    const depth = depthByCode.get(c.codigo);
    if (depth === undefined || depth < 1) continue;

    for (const pre of c.prereqCodes) {
      const preDepth = depthByCode.get(pre);
      if (preDepth !== undefined && preDepth < depth) {
        const key = `${pre}->${c.codigo}:pre`;
        if (!seenEdge.has(key)) {
          seenEdge.add(key);
          edges.push({ from: pre, to: c.codigo, kind: 'pre', wave: depth });
        }
      }
    }

    for (const co of c.coreqCodes) {
      const coDepth = depthByCode.get(co);
      if (coDepth !== undefined && coDepth < depth) {
        const key = `${co}->${c.codigo}:co`;
        if (!seenEdge.has(key)) {
          seenEdge.add(key);
          edges.push({ from: co, to: c.codigo, kind: 'co', wave: depth });
        }
      }
    }
  }

  return {
    failedCodes,
    directCodes,
    cascadeCodes,
    allImpactedCodes,
    depthByCode,
    maxDepth,
    totalAffectedCh,
    impactedByPeriod,
    edges,
  };
}
