export type SigaaMessageSeverity = 'error' | 'warning' | 'info' | 'success';

export interface SigaaFeedbackMessage {
  id: string;
  severity: SigaaMessageSeverity;
  text: string;
}

export const DISMISSED_MESSAGES_SESSION_KEY = 'sigaa_dismissed_feedback_v1';
const LAST_ACTION_SESSION_KEY = 'sigaa_last_feedback_action_v1';

interface DismissedMessageMeta {
  sourceAction: string;
  dismissedAt: number;
}

let fallbackDismissedMap: Record<string, DismissedMessageMeta> = {};
let fallbackLastAction = '';
let bridgeDispatchDepth = 0;
const installedDocs = new WeakSet<Document>();

const SEVERITY_ORDER: Record<SigaaMessageSeverity, number> = {
  error: 0,
  warning: 1,
  success: 2,
  info: 3,
};

function stableMessageHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Remove textos de controle legados do SIGAA (ex.: "(x) fechar mensagens")
 * e normaliza espaços e marcadores iniciais de lista.
 */
export function cleanSigaaMessageText(raw: string): string {
  return raw
    .replace(/\u00a0/g, ' ')
    .replace(/\(\s*x\s*\)\s*fechar\s+mensagens?/gi, '')
    .replace(/fechar\s+mensagens?/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/^[•·\-*]+\s*/, '')
    .trim();
}

function isModernUiElement(el: Element): boolean {
  return Boolean(
    el.closest('#sigaa-modern-root, #sigaa-control-pill, #sigaa-feedback-banner-slot'),
  );
}

/**
 * Verifica apenas ocultamento explícito feito pelo JS legado do SIGAA
 * (ex.: `$('painel-erros').hide()` -> `style="display: none"`), sem consultar
 * `getComputedStyle` porque `html.sigaa-level3-active` oculta o DOM legado inteiro.
 */
function isLegacyHidden(el: Element): boolean {
  let cur: Element | null = el;
  while (cur) {
    if ((cur as HTMLElement).hidden) return true;
    const inlineStyle = (cur.getAttribute('style') ?? '').toLowerCase();
    if (/display\s*:\s*none/.test(inlineStyle) || /visibility\s*:\s*hidden/.test(inlineStyle)) {
      return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function classifyContainerSeverity(
  el: Element,
  itemEl?: Element,
): SigaaMessageSeverity {
  const combined = `${el.className} ${itemEl?.className ?? ''}`.toLowerCase();
  if (/\b(erros?|msgerro|rich-messages-label-error|error)\b/.test(combined)) return 'error';
  if (/\b(warning|alert|aviso)\b/.test(combined)) return 'warning';
  if (/\b(sucesso|success)\b/.test(combined)) return 'success';
  return 'info';
}

function extractEntriesFromContainer(container: Element): Array<{ severity: SigaaMessageSeverity; text: string }> {
  const clone = container.cloneNode(true) as Element;
  for (const noise of Array.from(
    clone.querySelectorAll('script, style, #fechar-painel-erros, a[onclick*="painel-erros"]'),
  )) {
    noise.remove();
  }

  const out: Array<{ severity: SigaaMessageSeverity; text: string }> = [];
  const listItems = Array.from(clone.querySelectorAll('li'));
  if (listItems.length > 0) {
    for (const li of listItems) {
      const text = cleanSigaaMessageText(li.textContent ?? '');
      if (text) {
        out.push({
          severity: classifyContainerSeverity(clone, li),
          text,
        });
      }
    }
    return out;
  }

  const dtItems = Array.from(clone.querySelectorAll('.rich-messages-label'));
  if (dtItems.length > 0) {
    for (const item of dtItems) {
      const text = cleanSigaaMessageText(item.textContent ?? '');
      if (text) {
        out.push({
          severity: classifyContainerSeverity(clone, item),
          text,
        });
      }
    }
    return out;
  }

  const text = cleanSigaaMessageText(clone.textContent ?? '');
  if (text) {
    out.push({
      severity: classifyContainerSeverity(clone),
      text,
    });
  }
  return out;
}

/**
 * Extrai mensagens nativas de erro, aviso, informação e sucesso do DOM do SIGAA
 * (`#painel-erros`, `ul.erros`, `ul.warning`, `ul.alert`, `ul.info`, `ul.success`, `.rich-messages`).
 */
export function extractSigaaMessages(doc: Document): SigaaFeedbackMessage[] {
  const selectors = [
    '#painel-erros ul.erros',
    '#painel-erros ul.warning',
    '#painel-erros ul.alert',
    '#painel-erros ul.info',
    '#painel-erros ul.success',
    '#painel-erros ul.sucesso',
    'ul.erros',
    'ul.warning',
    'ul.alert',
    'ul.info',
    'ul.success',
    'ul.sucesso',
    'div.erro',
    'div.erros',
    'div.warning',
    'div.info',
    'div.sucesso',
    '.msgErro',
    '.rich-messages',
  ];

  const seenContainers = new Set<Element>();
  const matchedContainers: Element[] = [];
  for (const sel of selectors) {
    for (const el of Array.from(doc.querySelectorAll(sel))) {
      if (seenContainers.has(el)) continue;
      if (isModernUiElement(el) || isLegacyHidden(el)) continue;
      seenContainers.add(el);
      matchedContainers.push(el);
    }
  }

  // Remove contêineres filhos caso um contêiner pai já tenha sido selecionado
  const topContainers = matchedContainers.filter((el) => {
    let parent = el.parentElement;
    while (parent) {
      if (seenContainers.has(parent)) return false;
      parent = parent.parentElement;
    }
    return true;
  });

  const messages: SigaaFeedbackMessage[] = [];
  const dedup = new Set<string>();

  for (const container of topContainers) {
    const entries = extractEntriesFromContainer(container);
    for (const entry of entries) {
      const key = `${entry.severity}|${entry.text.toLowerCase()}`;
      if (dedup.has(key)) continue;
      dedup.add(key);
      messages.push({
        id: stableMessageHash(key),
        severity: entry.severity,
        text: entry.text,
      });
    }
  }

  return messages.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}

export function sigaaMessagesSignature(messages: readonly SigaaFeedbackMessage[]): string {
  return messages.map((m) => `${m.id}:${m.severity}:${m.text}`).join('\n');
}

/**
 * Monitora dinamicamente o DOM legado (ex.: respostas AJAX/A4J ou fechamento nativo)
 * e notifica sempre que o conjunto de mensagens ativas mudar.
 */
export function observeSigaaMessages(
  doc: Document,
  onChange: (messages: SigaaFeedbackMessage[]) => void,
): () => void {
  let prevSig = sigaaMessagesSignature(extractSigaaMessages(doc));
  let timer: ReturnType<typeof setTimeout> | undefined;

  const notify = () => {
    const next = extractSigaaMessages(doc);
    const nextSig = sigaaMessagesSignature(next);
    if (nextSig !== prevSig) {
      prevSig = nextSig;
      onChange(next);
    }
  };

  const target = doc.body ?? doc.documentElement;
  if (!target || typeof MutationObserver === 'undefined') {
    return () => {};
  }

  const observer = new MutationObserver((mutations) => {
    const hasLegacyMutation = mutations.some((m) => {
      const node = m.target;
      if (!(node instanceof Element)) return true;
      return !isModernUiElement(node);
    });
    if (!hasLegacyMutation) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(notify, 80);
  });

  observer.observe(target, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class', 'hidden'],
  });

  return () => {
    if (timer) clearTimeout(timer);
    observer.disconnect();
  };
}

function getSessionStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) return window.sessionStorage;
    if (typeof sessionStorage !== 'undefined') return sessionStorage;
  } catch {
    /* ignore */
  }
  return null;
}

function readDismissedMap(): Record<string, DismissedMessageMeta> {
  const store = getSessionStorage();
  if (!store) return { ...fallbackDismissedMap };
  try {
    const raw = store.getItem(DISMISSED_MESSAGES_SESSION_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, DismissedMessageMeta> = {};
    for (const [id, meta] of Object.entries(parsed as Record<string, unknown>)) {
      if (!id) continue;
      if (meta && typeof meta === 'object' && !Array.isArray(meta)) {
        const rec = meta as Record<string, unknown>;
        out[id] = {
          sourceAction: typeof rec.sourceAction === 'string' ? rec.sourceAction : '',
          dismissedAt: typeof rec.dismissedAt === 'number' ? rec.dismissedAt : 0,
        };
      } else {
        out[id] = { sourceAction: '', dismissedAt: 0 };
      }
    }
    fallbackDismissedMap = out;
    return out;
  } catch {
    return { ...fallbackDismissedMap };
  }
}

function writeDismissedMap(map: Record<string, DismissedMessageMeta>): void {
  fallbackDismissedMap = { ...map };
  const store = getSessionStorage();
  if (!store) return;
  try {
    if (Object.keys(map).length === 0) {
      store.removeItem(DISMISSED_MESSAGES_SESSION_KEY);
    } else {
      store.setItem(DISMISSED_MESSAGES_SESSION_KEY, JSON.stringify(map));
    }
  } catch {
    /* ignore */
  }
}

function getLastActionKey(): string {
  const store = getSessionStorage();
  if (!store) return fallbackLastAction;
  try {
    return store.getItem(LAST_ACTION_SESSION_KEY) ?? fallbackLastAction;
  } catch {
    return fallbackLastAction;
  }
}

function setLastActionKey(actionKey: string): void {
  fallbackLastAction = actionKey;
  const store = getSessionStorage();
  if (!store) return;
  try {
    if (!actionKey) store.removeItem(LAST_ACTION_SESSION_KEY);
    else store.setItem(LAST_ACTION_SESSION_KEY, actionKey);
  } catch {
    /* ignore */
  }
}

export function normalizeActionKey(raw?: string | null): string {
  return (raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^abrindo\s+/, '')
    .replace(/(\.\.\.|…)+$/g, '')
    .trim();
}

export function isReturnToPortalAction(el?: Element | null, label?: string): boolean {
  const href = el?.getAttribute('href') ?? '';
  const onclick = el?.getAttribute('onclick') ?? '';
  const actionAttr = el?.getAttribute('action') ?? '';
  if (/verPortalDiscente|portais\/discente\/discente\.jsf|portalDiscente/i.test(`${href} ${onclick} ${actionAttr}`)) {
    return true;
  }
  const normLabel = normalizeActionKey(label);
  const normText = normalizeActionKey(el?.textContent);
  const returnPattern = /^(voltar ao portal|voltando ao portal|portal do discente|menu discente|inicio)$/;
  return returnPattern.test(normLabel) || returnPattern.test(normText);
}

export function isPassiveNavigationAction(el?: Element | null, label?: string): boolean {
  if (isReturnToPortalAction(el, label)) return true;
  const href = el?.getAttribute('href') ?? '';
  const onclick = el?.getAttribute('onclick') ?? '';
  const normLabel = normalizeActionKey(label);
  const normText = normalizeActionKey(el?.textContent);
  if (normLabel.startsWith('turma virtual') || Boolean(el?.closest('#turmas-portal form'))) {
    return true;
  }
  if (
    /verMenuPrincipal/i.test(`${href} ${onclick}`) ||
    /^(modulos|menu principal)$/.test(normLabel) ||
    /^(modulos|menu principal)$/.test(normText)
  ) {
    return true;
  }
  return false;
}

export function loadDismissedSigaaMessages(): Set<string> {
  return new Set(Object.keys(readDismissedMap()));
}

export function dismissSigaaMessages(ids: Iterable<string>): Set<string> {
  const map = readDismissedMap();
  const sourceAction = getLastActionKey();
  const dismissedAt = Date.now();
  for (const id of ids) {
    if (!id) continue;
    map[id] = { sourceAction, dismissedAt };
  }
  writeDismissedMap(map);
  return new Set(Object.keys(map));
}

export function clearDismissedSigaaMessages(): void {
  writeDismissedMap({});
}

export function beginBridgeDispatch(): void {
  bridgeDispatchDepth += 1;
}

export function endBridgeDispatch(): void {
  bridgeDispatchDepth = Math.max(0, bridgeDispatchDepth - 1);
}

export function runWithBridgeDispatch<T>(fn: () => T): T {
  beginBridgeDispatch();
  try {
    return fn();
  } finally {
    endBridgeDispatch();
  }
}

export function recordIntentionalSigaaAction(
  doc: Document | null | undefined,
  options: { el?: Element | null; label?: string; isFormSubmit?: boolean; forceClear?: boolean } = {},
): void {
  if (!options.isFormSubmit && isPassiveNavigationAction(options.el, options.label)) {
    return;
  }

  const actionKey = normalizeActionKey(options.label || options.el?.textContent || '');
  if (actionKey) {
    setLastActionKey(actionKey);
  }

  if (options.isFormSubmit || options.forceClear) {
    clearDismissedSigaaMessages();
    return;
  }

  const dismissedMap = readDismissedMap();
  const entries = Object.entries(dismissedMap);
  if (entries.length === 0) return;

  const activeDomIds = new Set(doc ? extractSigaaMessages(doc).map((m) => m.id) : []);
  const remaining: Record<string, DismissedMessageMeta> = {};

  for (const [id, meta] of entries) {
    const sameActionRetriggered = Boolean(actionKey) && meta.sourceAction === actionKey;
    const stillInDom = activeDomIds.has(id);
    if (!meta.sourceAction || sameActionRetriggered || !stillInDom) {
      continue;
    }
    remaining[id] = meta;
  }

  writeDismissedMap(remaining);
}

/**
 * Monitora cliques e submissões legadas para limpar a trava de mensagens dispensadas
 * ao executar novas ações intencionais (preservando ao apenas voltar ao Portal do Discente).
 */
export function installDismissedResetListeners(doc: Document): void {
  if (installedDocs.has(doc)) return;
  installedDocs.add(doc);

  doc.addEventListener(
    'submit',
    (e) => {
      const form = e.target;
      if (!(form instanceof Element)) return;
      if (form.closest('#sigaa-modern-root, #sigaa-control-pill, #turmas-portal')) return;
      const actionAttr = form.getAttribute('action') ?? '';
      if (/verPortalDiscente/i.test(actionAttr)) return;
      recordIntentionalSigaaAction(doc, { el: form, isFormSubmit: true });
    },
    true,
  );

  doc.addEventListener(
    'click',
    (e) => {
      if (bridgeDispatchDepth > 0) return;
      const target = e.target;
      if (!(target instanceof Element)) return;

      if (target.closest('#fechar-painel-erros')) {
        dismissSigaaMessages(extractSigaaMessages(doc).map((m) => m.id));
        return;
      }

      if (target.closest('#sigaa-modern-root, #sigaa-control-pill, #painel-erros')) return;

      const actionable = target.closest(
        'a[href], a[onclick], input[type="submit"], button[type="submit"], td.ThemeOfficeMenuItemText',
      );
      if (!actionable) return;

      const href = actionable.getAttribute('href') ?? '';
      const targetAttr = actionable.getAttribute('target') ?? '';
      const onclick = actionable.getAttribute('onclick') ?? '';
      if (targetAttr === '_blank' || onclick.includes("'_blank'") || onclick.includes('window.open')) {
        return;
      }
      if ((href === '#' || /^javascript:\s*\/\/\s*nop/i.test(href)) && !onclick) {
        return;
      }

      const isSubmitControl = actionable.matches('input[type="submit"], button[type="submit"]');
      const label =
        actionable.getAttribute('value') ||
        actionable.textContent ||
        actionable.getAttribute('title') ||
        '';
      recordIntentionalSigaaAction(doc, { el: actionable, label, isFormSubmit: isSubmitControl });
    },
    true,
  );
}
