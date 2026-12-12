/**
 * Serializador "pretty" determinístico: um elemento por linha, indentação de 2
 * espaços, elementos curtos e só-inline numa linha. Pensado para diffs legíveis
 * e leitura por humanos/LLMs, não para renderização fiel.
 */

const VOID = new Set(['area', 'br', 'col', 'hr', 'img', 'input', 'wbr', 'source', 'track']);
const INLINE = new Set([
  'a', 'span', 'b', 'i', 'strong', 'em', 'label', 'br', 'img', 'sup', 'sub', 'abbr', 'code', 'input',
]);
const MAX_INLINE = 160;

function escText(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function openTag(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const attrs = Array.from(el.attributes)
    .map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${escAttr(a.value)}"`))
    .join('');
  return `<${tag}${attrs}>`;
}

/** Tenta serializar em uma linha; retorna null se não couber/não for inline. */
function inlineForm(el: Element): string | null {
  const tag = el.tagName.toLowerCase();
  if (VOID.has(tag)) return openTag(el);
  let inner = '';
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 3) {
      inner += escText((child.nodeValue ?? '').replace(/\s+/g, ' '));
    } else if (child.nodeType === 1) {
      const c = child as Element;
      if (!INLINE.has(c.tagName.toLowerCase())) return null;
      const s = inlineForm(c);
      if (s === null) return null;
      inner += s;
    } else if (child.nodeType === 8) {
      return null;
    }
    if (inner.length > MAX_INLINE) return null;
  }
  const out = `${openTag(el)}${inner.trim()}</${tag}>`;
  return out.length <= MAX_INLINE ? out : null;
}

function serializeNode(node: Node, depth: number, out: string[]) {
  const pad = '  '.repeat(depth);
  if (node.nodeType === 3) {
    const t = (node.nodeValue ?? '').replace(/\s+/g, ' ').trim();
    if (t) out.push(pad + escText(t));
    return;
  }
  if (node.nodeType === 8) {
    out.push(`${pad}<!--${node.nodeValue ?? ''}-->`);
    return;
  }
  if (node.nodeType !== 1) return;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const inline = inlineForm(el);
  if (inline !== null) {
    out.push(pad + inline);
    return;
  }
  out.push(pad + openTag(el));
  el.childNodes.forEach((c) => serializeNode(c, depth + 1, out));
  if (!VOID.has(tag)) out.push(`${pad}</${tag}>`);
}

export function serializeDocument(doc: Document, headerComment?: string): string {
  const out: string[] = ['<!DOCTYPE html>'];
  if (headerComment) out.push(`<!-- ${headerComment.replace(/--/g, '—')} -->`);
  serializeNode(doc.documentElement, 0, out);
  return `${out.join('\n')}\n`;
}
