/**
 * Sanitizer do modo Recon.
 *
 * Recebe um Document (SEMPRE um clone — este módulo muta a árvore) e o reduz ao
 * esqueleto estrutural: tabelas, formulários, links, eventos JSF. Remove lixo
 * visual, scripts e ViewState, trunca listas repetitivas e anonimiza dados pessoais.
 */
import { Anonymizer } from './anonymizer';
import { detectOtherSubmit, parseA4J, parseJsfcljs } from './jsf-events';
import { basename, normalizeSpace, truncate } from './util';

export const SANITIZER_VERSION = '1';

export interface SanitizeOptions {
  maxRows: number;
  redactTerms: string[];
}

export interface SanitizeReport {
  removed: Record<string, number>;
  redactions: Record<string, number>;
}

const REMOVE_TAGS = [
  'script', 'style', 'link', 'meta', 'noscript', 'iframe', 'object', 'embed',
  'svg', 'canvas', 'video', 'audio', 'base', 'template',
];

/** Tags puramente visuais: o conteúdo é mantido, a tag some. */
const UNWRAP_TAGS = ['font', 'center', 'u', 'big', 'small', 'nobr'];

/** Tags que, vazias e sem atributos relevantes, podem sair. */
const PRUNE_IF_EMPTY = ['div', 'span', 'p', 'b', 'i', 'strong', 'em'];

const KEEP_ATTRS = new Set([
  'id', 'name', 'class', 'type', 'value', 'href', 'action', 'method', 'for', 'title',
  'alt', 'colspan', 'rowspan', 'selected', 'checked', 'disabled', 'readonly', 'multiple',
  'maxlength', 'enctype', 'target', 'role', 'aria-label', 'placeholder', 'label', 'scope',
  'onclick', 'onchange', 'onsubmit', 'onkeypress', 'ondblclick',
]);

const EVENT_ATTRS = ['onclick', 'onchange', 'onsubmit', 'onkeypress', 'ondblclick'];

/** Atributos cujo valor pode conter dados pessoais. */
const ANON_ATTRS = ['value', 'title', 'alt', 'placeholder', 'href', 'aria-label', 'label',
  'data-jsf-params', 'data-a4j-params', ...EVENT_ATTRS];

const MAX_EVENT_LEN = 300;
const MAX_HIDDEN_VALUE = 64;
const JSESSIONID = /;jsessionid=[^?#"']*/gi;

function bump(map: Record<string, number>, key: string, n = 1) {
  map[key] = (map[key] ?? 0) + n;
}

export function sanitizeDocument(doc: Document, opts: SanitizeOptions): SanitizeReport {
  const removed: Record<string, number> = {};
  const anon = new Anonymizer(opts.redactTerms);

  removeComments(doc, removed);

  // Remove elementos injetados pela própria extensão (UI moderna / pílula de controle)
  doc.querySelectorAll('#sigaa-modern-root, #sigaa-control-pill, #sigaa-modern-global-style').forEach((el) => {
    el.remove();
  });
  doc.documentElement.classList.remove('sigaa-level3-active', 'sigaa-level1-active');
  doc.documentElement.removeAttribute('data-sigaa-theme');

  for (const tag of REMOVE_TAGS) {
    doc.querySelectorAll(tag).forEach((el) => {
      el.remove();
      bump(removed, tag);
    });
  }

  // <head>: só o <title> interessa.
  if (doc.head) {
    Array.from(doc.head.children).forEach((el) => {
      if (el.tagName !== 'TITLE') {
        el.remove();
        bump(removed, `head>${el.tagName.toLowerCase()}`);
      }
    });
  }

  for (const tag of UNWRAP_TAGS) {
    doc.querySelectorAll(tag).forEach((el) => {
      el.replaceWith(...Array.from(el.childNodes));
      bump(removed, `unwrap:${tag}`);
    });
  }

  doc.querySelectorAll('*').forEach((el) => cleanElement(el, removed));

  truncateTables(doc, opts.maxRows, removed);
  truncateSelects(doc, opts.maxRows, removed);
  pruneEmpty(doc, removed);
  anonymize(doc, anon);

  return { removed, redactions: anon.counts };
}

function removeComments(doc: Document, removed: Record<string, number>) {
  const walker = doc.createTreeWalker(doc, 128 /* NodeFilter.SHOW_COMMENT */);
  const comments: Node[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));
  if (comments.length) bump(removed, 'comment', comments.length);
}

function cleanElement(el: Element, removed: Record<string, number>) {
  const tag = el.tagName.toLowerCase();

  // Imagens: ícones do SIGAA carregam significado (ex.: visualizar.gif) → guarda o nome do arquivo.
  if (tag === 'img') {
    const src = el.getAttribute('src');
    if (src && !src.startsWith('data:')) el.setAttribute('data-img', basename(src));
  }

  // ViewState e demais hidden inputs.
  if (tag === 'input' && el.getAttribute('type')?.toLowerCase() === 'hidden') {
    const name = el.getAttribute('name') ?? '';
    const value = el.getAttribute('value') ?? '';
    if (/javax\.faces\.ViewState/i.test(name)) {
      el.setAttribute('value', `[VIEWSTATE len=${value.length}]`);
      bump(removed, 'viewstate-bytes', value.length);
    } else if (value.length > MAX_HIDDEN_VALUE) {
      el.setAttribute('value', truncate(value, MAX_HIDDEN_VALUE));
    }
  }

  // Eventos JSF → atributos legíveis.
  for (const attr of EVENT_ATTRS) {
    const code = el.getAttribute(attr);
    if (!code) continue;
    const jsf = parseJsfcljs(code);
    if (jsf) {
      if (jsf.form) el.setAttribute('data-jsf-form', jsf.form);
      el.setAttribute('data-jsf-params', JSON.stringify(jsf.params));
      if (jsf.target) el.setAttribute('data-jsf-target', jsf.target);
    }
    const a4j = parseA4J(code);
    if (a4j) {
      if (a4j.form) el.setAttribute('data-a4j-form', a4j.form);
      el.setAttribute('data-a4j-params', JSON.stringify(a4j.params));
    }
    const other = !jsf && !a4j ? detectOtherSubmit(code) : null;
    if (other) el.setAttribute('data-submit', other);
    if (code.length > MAX_EVENT_LEN) el.setAttribute(attr, truncate(code, MAX_EVENT_LEN));
  }

  for (const attr of ['href', 'action']) {
    const v = el.getAttribute(attr);
    if (v && JSESSIONID.test(v)) {
      el.setAttribute(attr, v.replace(JSESSIONID, ''));
      bump(removed, 'jsessionid');
    }
    JSESSIONID.lastIndex = 0;
  }
  const href = el.getAttribute('href');
  if (href && href.length > MAX_EVENT_LEN) el.setAttribute('href', truncate(href, MAX_EVENT_LEN));

  // Allowlist de atributos.
  Array.from(el.attributes).forEach((a) => {
    const name = a.name.toLowerCase();
    if (KEEP_ATTRS.has(name) || name.startsWith('data-')) return;
    el.removeAttribute(a.name);
    bump(removed, `attr:${name.startsWith('on') ? 'on*' : name}`);
  });
}

/** Assinatura estrutural de uma linha: quantidade e tipo de células. */
function rowSignature(tr: Element): string {
  return Array.from(tr.children)
    .map((c) => `${c.tagName}${c.getAttribute('colspan') ?? ''}`)
    .join(',');
}

function truncateTables(doc: Document, maxRows: number, removed: Record<string, number>) {
  doc.querySelectorAll('tbody').forEach((tbody) => {
    const rows = Array.from(tbody.children).filter((c) => c.tagName === 'TR');
    if (rows.length <= maxRows) return;
    // Tabelas de layout (com tabelas/forms aninhados) não são truncadas.
    if (rows.some((r) => r.querySelector('table, form'))) return;

    const sigCount = new Map<string, number>();
    rows.forEach((r) => {
      const s = rowSignature(r);
      sigCount.set(s, (sigCount.get(s) ?? 0) + 1);
    });
    const [majority, majCount] = [...sigCount.entries()].sort((a, b) => b[1] - a[1])[0]!;
    if (majCount / rows.length < 0.6) return; // não parece uma listagem homogênea

    let kept = 0;
    const keptSigs = new Set<string>();
    let omitted = 0;
    for (const r of rows) {
      const sig = rowSignature(r);
      if (sig === majority) {
        if (kept < maxRows) {
          kept++;
          keptSigs.add(sig);
          continue;
        }
      } else if (!keptSigs.has(sig)) {
        keptSigs.add(sig); // mantém 1 exemplo de cada tipo de linha (agrupadores, subtotais…)
        continue;
      }
      if (kept >= maxRows) {
        r.remove();
        omitted++;
      }
    }
    if (omitted) {
      tbody.appendChild(doc.createComment(` +${omitted} linhas omitidas (total ${rows.length}) `));
      bump(removed, 'table-rows', omitted);
    }
  });
}

function truncateSelects(doc: Document, maxRows: number, removed: Record<string, number>) {
  const limit = maxRows * 2;
  doc.querySelectorAll('select').forEach((sel) => {
    const opts = Array.from(sel.querySelectorAll('option'));
    if (opts.length <= limit) return;
    let omitted = 0;
    opts.forEach((o, i) => {
      if (i < limit || o.hasAttribute('selected')) return;
      o.remove();
      omitted++;
    });
    sel.appendChild(doc.createComment(` +${omitted} opções omitidas (total ${opts.length}) `));
    bump(removed, 'select-options', omitted);
  });
}

function pruneEmpty(doc: Document, removed: Record<string, number>) {
  let changed = true;
  while (changed) {
    changed = false;
    doc.querySelectorAll(PRUNE_IF_EMPTY.join(',')).forEach((el) => {
      if (el.children.length || normalizeSpace(el.textContent)) return;
      if (el.hasAttribute('id') || el.hasAttribute('onclick')) return;
      el.remove();
      bump(removed, 'empty');
      changed = true;
    });
  }
}

function anonymize(doc: Document, anon: Anonymizer) {
  const walker = doc.createTreeWalker(doc, 4 /* NodeFilter.SHOW_TEXT */);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    const v = n.nodeValue;
    if (v && v.trim()) n.nodeValue = anon.apply(v);
  }
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of ANON_ATTRS) {
      const v = el.getAttribute(attr);
      if (v) {
        const out = anon.apply(v);
        if (out !== v) el.setAttribute(attr, out);
      }
    }
  });
}
