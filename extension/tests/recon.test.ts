import { describe, expect, it } from 'vitest';
import { buildCapture } from '../src/recon/capture';
import { parseA4J, parseJsfcljs } from '../src/recon/jsf-events';
import { DEFAULT_SETTINGS } from '../src/recon/types';

const VIEWSTATE = 'H4sIAAAAAAAAA'.repeat(500);
const rows = Array.from({ length: 30 }, (_, i) =>
  `<tr class="linha${i % 2 ? 'Par' : 'Impar'}"><td>DIM00${i}</td><td style="color:red">CÁLCULO ${i}</td>
   <td><a href="#" onclick="if(typeof jsfcljs == 'function'){jsfcljs(document.getElementById('form'),{'form:j_id_jsp_1_${i}':'form:j_id_jsp_1_${i}','idTurma':'${1000 + i}'},'');}return false"><img src="/sigaa/img/view.gif;jsessionid=ABC" title="Ver Notas"></a></td></tr>`,
).join('');

const HTML = `<!DOCTYPE html><html><head><title>SIGAA - Sistema Integrado</title>
<script>var x = 1;</script><link rel="icon" href="a.ico"><style>.a{}</style></head>
<body bgcolor="#fff"><!-- comentário -->
<div id="conteudo"><h2>Portal do Discente &gt; Consultar Notas</h2>
<p>Aluno: Fulano de Tal — CPF 123.456.789-00 — fulano@ufxx.br — Matrícula 20231234567</p>
<form id="form" name="form" method="post" action="/sigaa/portais/discente/discente.jsf;jsessionid=XYZ123">
<table class="listagem"><caption>Turmas</caption><thead><tr><th>Código</th><th>Componente</th><th></th></tr></thead>
<tbody>${rows}</tbody></table>
<select name="form:j_id_jsp_99:periodo">${Array.from({ length: 40 }, (_, i) => `<option value="${i}">${2000 + i}.1</option>`).join('')}</select>
<input type="button" value="Buscar" onclick="A4J.AJAX.Submit('form',event,{'similarityGroupingId':'form:b','parameters':{'form:b':'form:b'}})">
<input type="hidden" name="javax.faces.ViewState" id="javax.faces.ViewState" value="${VIEWSTATE}">
<span></span><font color="red">aviso</font>
</form></div></body></html>`;

function doc() {
  return new DOMParser().parseFromString(HTML, 'text/html');
}

describe('jsf-events', () => {
  it('parseia jsfcljs', () => {
    const r = parseJsfcljs("jsfcljs(document.getElementById('form'),{'a:b':'a:b','id':'7'},'_blank')");
    expect(r).toEqual({ form: 'form', params: { 'a:b': 'a:b', id: '7' }, target: '_blank' });
  });
  it('parseia A4J', () => {
    const r = parseA4J("A4J.AJAX.Submit('f',event,{'parameters':{'x':'1'}})");
    expect(r).toEqual({ form: 'f', params: { x: '1' } });
  });
});

describe('buildCapture', () => {
  const settings = { ...DEFAULT_SETTINGS, redactTerms: ['Fulano de Tal'] };
  const { payload, edge } = buildCapture(doc(), 'https://sigaa.ufxx.br/sigaa/portais/discente/discente.jsf', 'load', settings, 's1');
  const { html, meta } = payload;

  it('remove lixo e ViewState', () => {
    expect(html).not.toMatch(/<script|<style|<link|comentário|bgcolor|style=/);
    expect(html).not.toContain(VIEWSTATE.slice(0, 50));
    expect(html).toContain(`[VIEWSTATE len=${VIEWSTATE.length}]`);
    expect(html).not.toMatch(/jsessionid/i);
  });

  it('extrai eventos JSF/A4J em atributos legíveis', () => {
    expect(html).toContain('data-jsf-form="form"');
    expect(html).toContain('&quot;idTurma&quot;:&quot;1000&quot;');
    expect(html).toContain('data-a4j-form="form"');
    expect(html).toContain('data-img="view.gif"');
  });

  it('trunca tabelas e selects repetitivos', () => {
    expect(html.match(/<td>DIM00/g)?.length).toBe(5);
    expect(html).toContain('+25 linhas omitidas (total 30)');
    expect(html).toContain('+30 opções omitidas (total 40)');
  });

  it('anonimiza dados pessoais', () => {
    expect(html).not.toMatch(/Fulano|123\.456|fulano@|20231234567/);
    expect(html).toContain('[NOME]');
    expect(html).toContain('[CPF]');
    expect(html).toContain('[EMAIL]');
    expect(html).toContain('[MATRICULA]');
  });

  it('gera fingerprint pelo breadcrumb', () => {
    expect(meta.fingerprint.slug).toBe('portal-do-discente--consultar-notas');
    expect(meta.fingerprint.tables[0]?.headers).toEqual(['Código', 'Componente']);
    expect(meta.fingerprint.forms[0]?.fields).toContain('form:*:periodo');
    expect(meta.fingerprint.hasA4J).toBe(true);
    expect(meta.stats.ratio).toBeLessThan(0.25);
    expect(edge).toBeUndefined();
  });

  it('é determinístico (mesmo conteúdo → mesmo hash)', () => {
    const again = buildCapture(doc(), 'https://sigaa.ufxx.br/sigaa/x.jsf', 'load', settings, 's1');
    expect(again.payload.meta.contentHash).toBe(meta.contentHash);
  });
});
