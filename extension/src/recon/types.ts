/** Configurações do modo Recon (persistidas em storage.local). */
export interface ReconSettings {
  /** Liga/desliga a interface moderna do SIGAA. */
  uiEnabled: boolean;
  /** Tema de cores da interface moderna. */
  theme: 'dark' | 'light';
  /** Liga/desliga o modo Recon por completo. */
  enabled: boolean;
  /** Captura automaticamente a cada carregamento de página / atualização A4J. */
  autoCapture: boolean;
  /** Linhas mantidas por tabela/select repetitivo antes de truncar. */
  maxRows: number;
  /** Termos extras a anonimizar (seu nome, nomes de professores etc.). */
  redactTerms: string[];
}

export const DEFAULT_SETTINGS: ReconSettings = {
  uiEnabled: true,
  theme: 'dark',
  enabled: true,
  autoCapture: true,
  maxRows: 5,
  redactTerms: [],
};

/** Descrição semântica de um elemento clicado (o que levou à próxima tela). */
export interface ActionDescriptor {
  kind: 'click' | 'submit';
  tag: string;
  text: string;
  title?: string;
  img?: string;
  formId?: string;
  jsf?: { form?: string; params?: Record<string, string> };
  a4j?: { form?: string; params?: Record<string, string> };
  href?: string;
  at: number;
  fromCaptureId?: string;
  fromScreen?: string;
}

export interface TableFingerprint {
  className: string;
  caption: string;
  headers: string[];
}

export interface FormFingerprint {
  id: string;
  /** Nomes de campos não voláteis (j_id normalizado para *). */
  fields: string[];
}

/** Fingerprint provisório gerado pelo Recon para tela desconhecida. */
export interface ScreenFingerprint {
  title: string;
  titleSource: string;
  slug: string;
  hash: string;
  headings: string[];
  legends: string[];
  forms: FormFingerprint[];
  tables: TableFingerprint[];
  hasA4J: boolean;
}

export interface CaptureMeta {
  id: string;
  session: string;
  kind: 'load' | 'ajax' | 'manual';
  capturedAt: string;
  url: string;
  documentTitle: string;
  fingerprint: ScreenFingerprint;
  cameFrom?: ActionDescriptor;
  stats: { originalBytes: number; cleanBytes: number; ratio: number; removed: Record<string, number> };
  contentHash: string;
  sanitizerVersion: string;
}

export interface CapturePayload {
  meta: CaptureMeta;
  html: string;
}

export interface FlowEdge {
  session: string;
  at: string;
  from?: { captureId?: string; screen?: string };
  action: ActionDescriptor;
  to: { captureId: string; screen: string; kind: CaptureMeta['kind'] };
}

/** Item da fila (IndexedDB) aguardando gravação em disco pelo Dashboard. */
export type QueueItem =
  | { type: 'capture'; payload: CapturePayload }
  | { type: 'flow'; payload: FlowEdge };

export type Message =
  | { type: 'recon:capture'; payload: CapturePayload; edge?: FlowEdge }
  | { type: 'recon:capture-now' }
  | { type: 'recon:queue-updated'; count: number }
  | { type: 'recon:queue-count' }
  | { type: 'ru:fetch-cardapio'; date: string; campus?: string }
  | { type: 'noticias:fetch-portal'; portal?: string };
