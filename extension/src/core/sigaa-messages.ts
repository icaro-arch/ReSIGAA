export type SigaaMessageSeverity = 'error' | 'warning' | 'info' | 'success';

export interface SigaaFeedbackMessage {
  id: string;
  severity: SigaaMessageSeverity;
  text: string;
}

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
