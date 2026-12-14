import type { CourseMeta } from '@/src/core/course-meta';

export type RawCourseStatus = 'cursado' | 'cursando' | 'a_cursar';
export type EffectiveCourseStatus = 'cursado' | 'cursando' | 'disponivel' | 'bloqueado';
export type CourseNature = 'OBRIGATORIA' | 'OPTATIVA';

export type PrereqExpr =
  | { type: 'code'; code: string; title?: string }
  | { type: 'and'; children: PrereqExpr[] }
  | { type: 'or'; children: PrereqExpr[] };

export interface CurriculumCourse {
  codigo: string;
  nome: string;
  displayName: string;
  ch: number;
  periodo: number;
  natureza: CourseNature;
  rawStatus: RawCourseStatus;
  effectiveStatus: EffectiveCourseStatus;
  svgId?: string;
  prereqRaw: string;
  coreqRaw: string;
  equivRaw: string;
  prereqExpr: PrereqExpr | null;
  coreqExpr: PrereqExpr | null;
  equivCodes: string[];
  prereqCodes: string[];
  coreqCodes: string[];
  areaMeta: CourseMeta;
}

export interface CatalogCourseItem {
  codigo: string;
  nome: string;
  displayName: string;
  ch: number;
  periodo: number;
  natureza: CourseNature;
  prereqRaw: string;
  coreqRaw: string;
  equivRaw: string;
}

export interface CurriculumGoals {
  totalMinimaCh?: number;
  obrigatoriaCh?: number;
  optativaMinimaCh?: number;
  atividadeEspecificaCh?: number;
  optativaLivreMaxCh?: number;
}

export interface CurriculumCatalogCache {
  key: string;
  codigoEstrutura: string;
  matrizCurricular: string;
  syncedAt: number;
  goals: CurriculumGoals;
  courses: CatalogCourseItem[];
}

export interface CurriculumEdge {
  from: string;
  to: string;
  kind: 'pre' | 'co';
}

export interface ProgressoCursoModel {
  student: {
    matricula: string;
    nome: string;
    curso: string;
    matriz: string;
    estrutura: string;
    portalHref: string | null;
  };
  periods: number[];
  courses: CurriculumCourse[];
  edges: CurriculumEdge[];
  goals: CurriculumGoals;
  catalogSyncedAt: number | null;
  stats: {
    obrigatoriaTotalCh: number;
    obrigatoriaConcluidaCh: number;
    obrigatoriaEmCursoCh: number;
    optativaConcluidaCh: number;
    optativaEmCursoCh: number;
  };
}

export interface PlannerSemester {
  id: string;
  label: string;
  courses: string[];
}

export interface SavedPlan {
  id: string;
  name: string;
  maxCh: number;
  updatedAt: number;
  startSemester?: number;
  failedCurrentCodes?: string[];
  semesters: PlannerSemester[];
}

export interface PlannerStore {
  version: 1;
  activePlanId: string;
  plans: SavedPlan[];
}

export interface PlacementValidation {
  ok: boolean;
  reason?: 'prereq' | 'coreq' | 'ch' | 'already_done' | 'duplicate' | 'missing_course';
  message?: string;
  missingPrereqs?: string[];
  missingCoreqs?: string[];
  nextCh?: number;
  maxCh?: number;
}

export interface RemovalCascadeError {
  courseCode: string;
  dependentCode: string;
  dependentSemesterIndex: number;
  kind: 'prereq' | 'coreq';
  message: string;
}

export interface FailureCascadeEdge {
  from: string;
  to: string;
  kind: 'pre' | 'co';
  wave: number;
}

export interface FailureCascadePeriodGroup {
  periodo: number;
  codes: string[];
  ch: number;
}

export interface FailureCascadeResult {
  failedCodes: string[];
  directCodes: string[];
  cascadeCodes: string[];
  allImpactedCodes: string[];
  depthByCode: Map<string, number>;
  maxDepth: number;
  totalAffectedCh: number;
  impactedByPeriod: FailureCascadePeriodGroup[];
  edges: FailureCascadeEdge[];
}
