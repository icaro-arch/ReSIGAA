/**
 * Fingerprint de tela validado contra o corpus real do SIGAA/UFC.
 * Ignora cabeçalhos de acessibilidade (.sr-only, #titulo-menu-acessibilidade)
 * e identifica corretamente Portal do Discente, AVA e relatórios.
 */
import type { FormFingerprint, ScreenFingerprint, TableFingerprint } from './types';
import { basename, fnv1a, normalizeJsfId, normalizeSpace, slugify } from './util';

const IGNORED_HEADING =
  ':is(.sr-only, #titulo-menu-acessibilidade, #menu-acessibilidade *, #info-sistema *, #painel-usuario *)';

/** Candidatos a título, em ordem de confiança validada no SIGAA/UFC. */
const TITLE_CANDIDATES = [
  '#conteudo > h2:not(.sr-only)',
  '#conteudo h2:not(.sr-only)',
  'h2.title',
  '.titulo',
  '#titulo',
  '#relatorio h3:not(.sr-only)',
  'fieldset > legend',
  'table.formulario > caption',
  'table.listagem > caption',
  'table.visualizacao > caption',
  'table caption',
  'h3:not(#info-sistema h3)',
];

function detectTitle(doc: Document, url: string): { title: string; source: string; slug: string } {
  // 1. Portal do Discente principal
  if (doc.querySelector('#portal-docente') && doc.querySelector('#turmas-portal')) {
    return { title: 'Portal do Discente', source: '#portal-docente', slug: 'portal-do-discente' };
  }

  // 2. Ambiente Virtual de Aprendizagem (AVA / Turma Virtual)
  const nomeTurma = normalizeSpace(doc.querySelector('#nomeTurma')?.textContent);
  if (nomeTurma) {
    const subCaption = normalizeSpace(
      doc.querySelector('#conteudo legend, #conteudo caption, #conteudo h2:not(.sr-only), #conteudo h3:not(.sr-only)')
        ?.textContent,
    );
    const codeMatch = /^([A-Z]{2,4}\d{3,4})\s*-\s*([^(]+)/.exec(nomeTurma);
    const discSlug = codeMatch ? slugify(`${codeMatch[1]}-${codeMatch[2]}`, 30) : slugify(nomeTurma, 30);
    if (doc.querySelector('.topico-aula')) {
      return { title: `AVA > ${nomeTurma}`, source: '#nomeTurma+.topico-aula', slug: `ava--${discSlug}` };
    }
    const leaf = subCaption ? slugify(subCaption, 30) : basename(new URL(url).pathname).replace(/\.(jsf|jsp|do)$/i, '');
    return {
      title: subCaption ? `AVA > ${nomeTurma} > ${subCaption}` : `AVA > ${nomeTurma}`,
      source: '#nomeTurma',
      slug: `ava--${discSlug}--${slugify(leaf || 'sub', 25)}`,
    };
  }

  // 3. Tela de Login
  if (doc.querySelector('form[action*="logar.do"]')) {
    return { title: 'Login SIGAA', source: 'form[login]', slug: 'login' };
  }

  // 4. Candidatos gerais (ignorando elementos de leitor de tela / cabeçalho fixo)
  for (const sel of TITLE_CANDIDATES) {
    const els = Array.from(doc.querySelectorAll(sel)).filter((el) => !el.matches(IGNORED_HEADING));
    const text = normalizeSpace(els[0]?.textContent);
    if (text && text.length <= 200) {
      const parts = text.split(/\s*[>»]\s*/).filter(Boolean);
      const leaf = parts[parts.length - 1] ?? text;
      const slug = parts.length > 1 ? `${slugify(parts[0]!, 25)}--${slugify(leaf, 50)}` : slugify(leaf);
      return { title: text, source: sel, slug };
    }
  }

  const file = basename(new URL(url).pathname).replace(/\.(jsf|jsp|faces|do)$/i, '');
  const docTitle = normalizeSpace(doc.title);
  return { title: docTitle || file, source: 'url', slug: slugify(`url-${file || 'unknown'}`) };
}

function texts(doc: Document, sel: string, max = 15): string[] {
  return Array.from(doc.querySelectorAll(sel))
    .filter((e) => !e.matches(IGNORED_HEADING))
    .map((e) => normalizeSpace(e.textContent))
    .filter((t) => t && t.length <= 120)
    .slice(0, max);
}

function forms(doc: Document): FormFingerprint[] {
  return Array.from(doc.querySelectorAll('form')).map((f) => {
    const fields = new Set<string>();
    f.querySelectorAll('input[name], select[name], textarea[name]').forEach((i) => {
      const n = i.getAttribute('name')!;
      if (n === 'javax.faces.ViewState') return;
      fields.add(normalizeJsfId(n));
    });
    return {
      id: normalizeJsfId(f.getAttribute('id') ?? f.getAttribute('name') ?? ''),
      fields: [...fields].slice(0, 40),
    };
  });
}

function tables(doc: Document): TableFingerprint[] {
  return Array.from(doc.querySelectorAll('table'))
    .map((t) => {
      const headers = Array.from(
        t.querySelectorAll(':scope > thead th, :scope > tr > th, :scope > tbody > tr:first-child > th'),
      )
        .map((th) => normalizeSpace(th.textContent))
        .filter(Boolean)
        .slice(0, 20);
      return {
        className: t.getAttribute('class') ?? '',
        caption: normalizeSpace(t.querySelector(':scope > caption')?.textContent),
        headers,
      };
    })
    .filter((t) => t.headers.length || t.caption || t.className);
}

export function fingerprint(doc: Document, url: string): ScreenFingerprint {
  const { title, source, slug } = detectTitle(doc, url);
  const fp = {
    title,
    titleSource: source,
    slug,
    headings: texts(doc, 'h1, h2, h3, h4'),
    legends: texts(doc, 'legend'),
    forms: forms(doc),
    tables: tables(doc),
    hasA4J: !!doc.querySelector('[data-a4j-form]'),
  };
  const hash = fnv1a(
    JSON.stringify({
      t: fp.title,
      f: fp.forms.map((f) => f.id),
      h: fp.tables.map((t) => t.headers.join('|')),
    }),
  );
  return { ...fp, hash };
}
