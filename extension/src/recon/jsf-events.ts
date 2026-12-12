/**
 * Extração de eventos JSF/RichFaces de atributos on*.
 *
 * Suporta tanto o formato objeto {'k':'v'} quanto o formato string separado
 * por vírgulas usado pelo MyFaces/Tomahawk da UFC: 'k1,v1,k2,v2'.
 */

export interface JsfCall {
  form?: string;
  params: Record<string, string>;
  target?: string;
}

function parsePairs(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /['"]([^'"]*)['"]\s*:\s*['"]([^'"]*)['"]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) out[m[1]!] = m[2]!;
  return out;
}

function parseCsvPairs(csv: string): Record<string, string> {
  const out: Record<string, string> = {};
  const parts = csv.split(',');
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const k = parts[i]!.trim();
    const v = parts[i + 1]!.trim();
    if (k) out[k] = v;
  }
  return out;
}

/** Captura referência ao form: getElementById('x') | forms['x'] | forms.x */
const FORM_REF = String.raw`(?:document\.getElementById\(\s*['"]([^'"]+)['"]\s*\)|document\.forms\[\s*['"]([^'"]+)['"]\s*\]|document\.forms\.(\w+))`;

const JSFCLJS_OBJ = new RegExp(
  String.raw`jsfcljs\(\s*${FORM_REF}\s*,\s*\{([^}]*)\}\s*(?:,\s*['"]([^'"]*)['"])?`,
);

const JSFCLJS_STR = new RegExp(
  String.raw`jsfcljs\(\s*${FORM_REF}\s*,\s*['"]([^'"]*)['"]\s*(?:,\s*['"]([^'"]*)['"])?`,
);

export function parseJsfcljs(code: string | null | undefined): JsfCall | null {
  if (!code) return null;
  const mObj = JSFCLJS_OBJ.exec(code);
  if (mObj) {
    return {
      form: mObj[1] ?? mObj[2] ?? mObj[3],
      params: parsePairs(mObj[4] ?? ''),
      target: mObj[5] || undefined,
    };
  }
  const mStr = JSFCLJS_STR.exec(code);
  if (mStr) {
    return {
      form: mStr[1] ?? mStr[2] ?? mStr[3],
      params: parseCsvPairs(mStr[4] ?? ''),
      target: mStr[5] || undefined,
    };
  }
  return null;
}

const A4J_SUBMIT = /A4J\.AJAX\.Submit\(\s*['"]([^'"]*)['"]/;
const A4J_PARAMS = /['"]?parameters['"]?\s*:\s*\{([^}]*)\}/;

export function parseA4J(code: string | null | undefined): JsfCall | null {
  if (!code) return null;
  const m = A4J_SUBMIT.exec(code);
  if (!m) return null;
  const p = A4J_PARAMS.exec(code);
  return { form: m[1] || undefined, params: parsePairs(p?.[1] ?? '') };
}

/** Outros padrões comuns: submit direto de form via JS (ex.: oamSubmitForm, form.submit()). */
export function detectOtherSubmit(code: string | null | undefined): string | null {
  if (!code) return null;
  if (/oamSubmitForm\(/.test(code)) return 'oamSubmitForm';
  if (/\.submit\(\s*\)/.test(code)) return 'form.submit';
  if (/RichFaces|Richfaces/.test(code)) return 'richfaces';
  return null;
}
