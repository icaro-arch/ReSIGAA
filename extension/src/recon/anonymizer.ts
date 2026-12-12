/** Anonimização de dados pessoais antes de qualquer coisa ir para o repositório. */

interface Rule {
  label: string;
  re: RegExp;
}

const BASE_RULES: Rule[] = [
  { label: '[EMAIL]', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { label: '[CPF]', re: /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g },
  { label: '[CPF]', re: /\bCPF:?\s*\d{11}\b/gi },
  { label: '[RG]', re: /\bRG:?\s*[\d.\-]{5,14}\b/gi },
  { label: '[TELEFONE]', re: /\(\d{2}\)\s?9?\d{4}-?\d{4}\b/g },
  { label: '[CEP]', re: /\b\d{5}-\d{3}\b/g },
  // Matrícula SIGAA: tipicamente ano (19xx/20xx) + 6 a 9 dígitos.
  { label: '[MATRICULA]', re: /\b(?:19|20)\d{8,11}\b/g },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Gera regex tolerante a acentos e maiúsculas para termos customizados. */
function termToRegExp(term: string): RegExp {
  const base = term
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  const accentClass: Record<string, string> = {
    a: '[aáàâãä]', e: '[eéèêë]', i: '[iíìîï]', o: '[oóòôõö]', u: '[uúùûü]', c: '[cç]', n: '[nñ]',
  };
  const pattern = escapeRegExp(base)
    .split('')
    .map((ch) => accentClass[ch.toLowerCase()] ?? ch)
    .join('')
    .replace(/\s+/g, '\\s+');
  return new RegExp(pattern, 'gi');
}

export class Anonymizer {
  private rules: Rule[];
  readonly counts: Record<string, number> = {};

  constructor(redactTerms: string[] = []) {
    const custom = redactTerms
      .map((t) => t.trim())
      .filter((t) => t.length >= 3)
      // termos mais longos primeiro (nome completo antes do primeiro nome)
      .sort((a, b) => b.length - a.length)
      .map((t) => ({ label: '[NOME]', re: termToRegExp(t) }));
    this.rules = [...custom, ...BASE_RULES];
  }

  apply(text: string): string {
    let out = text;
    for (const { label, re } of this.rules) {
      re.lastIndex = 0;
      out = out.replace(re, () => {
        this.counts[label] = (this.counts[label] ?? 0) + 1;
        return label;
      });
    }
    return out;
  }
}
