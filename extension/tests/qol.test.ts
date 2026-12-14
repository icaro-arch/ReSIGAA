import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  adjustCourseAttendance,
  getCourseAttendance,
  syncCourseAttendanceFromAva,
} from '../src/core/course-meta';
import { findFreshmanSuggestions, UFC_EXTERNAL_LINKS } from '../src/core/freshman-guide';
import { resetBridgeState } from '../src/core/jsf-bridge';
import {
  buildRuUrl,
  getSelectedRuCampus,
  RU_CAMPUSES,
  setSelectedRuCampus,
} from '../src/core/ru-cardapio';
import { decodeScheduleCode, enhanceLevel1ScheduleCodes } from '../src/core/schedule-decoder';
import { mountAvaUI } from '../src/screens/ava/ui';
import { renderBoletimSvgChart } from '../src/screens/ava/ui/boletim-analytics';
import { mountPortalDiscenteUI } from '../src/screens/portal-discente/ui';
import { LS_UI_ENABLED } from '../src/ui/orchestrator';

function makePortalDocument(): Document {
  const html = `<!DOCTYPE html><html><body>
    <div id="info-usuario">
      <span class="nome_usuario">DISCENTE TESTE</span>
      <span class="periodo"><span class="negrito">2026.2</span></span>
      <span class="info_unidade">Centro de Tecnologia</span>
    </div>
    <div id="perfil-docente">
      <div class="info-docente"><span class="nome">Discente Teste</span></div>
    </div>
    <div id="agenda-docente">
      <table>
        <tr><td>Matrícula:</td><td>20260001</td></tr>
        <tr><td>Curso:</td><td>ENGENHARIA DE COMPUTAÇÃO</td></tr>
        <tr><td>Nível:</td><td>GRADUAÇÃO</td></tr>
        <tr><td>Status:</td><td>ATIVO</td></tr>
        <tr><td>Entrada:</td><td>2026.1</td></tr>
        <tr><td>CH. Total Exigida do Curriculo:</td><td>3600</td></tr>
      </table>
    </div>
    <div id="portal-docente"></div>
    <div id="turmas-portal">
      <table><tbody>
        <tr>
          <td><form id="form_acessarTurmaVirtual" action="/sigaa/ava/index.jsf"><input type="hidden" name="idTurma" value="101" /><a href="#">CK0282 - PROGRAMAÇÃO ORIENTADA A OBJETOS</a></form></td>
          <td>01</td>
          <td>Bloco 910 - Sala 1</td>
          <td>TER 08:00 - 10:00<br/>QUI 08:00 - 10:00 (10/08/2026 - 12/12/2026)</td>
          <td><a href="#">Ver</a></td>
        </tr>
      </tbody></table>
    </div>
    <nav id="jscookmenu-screen-reader">
      <ul>
        <li>
          <button type="button">Ensino</button>
          <ul>
            <li>
              <button type="button">Emitir Documentos</button>
              <ul>
                <li><a href="#atestado">Atestado de Matrícula</a></li>
                <li><a href="#historico">Histórico Escolar</a></li>
                <li><a href="#indices">Consultar Índices Acadêmicos</a></li>
                <li><a href="#comp">Comprovante de Solicitações</a></li>
              </ul>
            </li>
            <li><a href="#turmas">Consultar Turmas</a></li>
            <li><a href="#trancar">Trancamento de Matrícula</a></li>
          </ul>
        </li>
      </ul>
    </nav>
    <div id="portal-footer">
      <span class="sair-sistema"><a href="#sair">Sair</a></span>
    </div>
  </body></html>`;
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('QoL Estudantil & Calouros — Decodificador, Guia, RU Multi-campus e AVA', () => {
  beforeEach(() => {
    localStorage.clear();
    resetBridgeState();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html><body>Sem cardápio</body></html>', { status: 200 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('decodifica códigos simples e multi-bloco da UFC com exatidão', () => {
    expect(decodeScheduleCode('35M12')?.formatted).toBe('Ter, Qui · Manhã · 08:00–10:00');
    expect(decodeScheduleCode('24T34')?.formatted).toBe('Seg, Qua · Tarde · 16:00–18:00');
    expect(decodeScheduleCode('6N12')?.formatted).toBe('Sex · Noite · 18:00–20:00');
    expect(decodeScheduleCode('246M34 (10/08/2026 - 12/12/2026)')?.formatted).toBe(
      'Seg, Qua, Sex · Manhã · 10:00–12:00 (10/08/2026 - 12/12/2026)',
    );
    expect(decodeScheduleCode('24M12 6T34')?.formatted).toBe(
      'Seg, Qua · Manhã · 08:00–10:00 | Sex · Tarde · 16:00–18:00',
    );
    expect(decodeScheduleCode('2M13')?.formatted).toBe(
      'Seg · Manhã · 08:00–09:00, 10:00–11:00',
    );

    expect(decodeScheduleCode('atestado')).toBeNull();
    expect(decodeScheduleCode('12345')).toBeNull();
    expect(decodeScheduleCode('22M12')).toBeNull();
    expect(decodeScheduleCode('35M99')).toBeNull();
  });

  it('enhanceLevel1ScheduleCodes envolve códigos em tabelas L1 de forma idempotente sem quebrar inputs/JSF', () => {
    const html = `<!DOCTYPE html><html><body>
      <form id="formConsulta">
        <input type="hidden" name="javax.faces.ViewState" value="j_id35M12" />
        <table class="formulario">
          <tr>
            <td><input type="checkbox" id="formConsulta:checkHorario" /></td>
            <th><label for="formConsulta:inputHorario">Horário:</label></th>
            <td><input type="text" id="formConsulta:inputHorario" name="horario" value="35M12" /></td>
          </tr>
        </table>
        <select><option value="24T34">24T34</option></select>
        <table class="listagem">
          <tbody>
            <tr>
              <td>CK0282</td>
              <td>35M12 (10/08/2026 - 12/12/2026)</td>
              <td><a href="#" onclick="jsfcljs(this, '35M12')">24T34</a></td>
            </tr>
          </tbody>
        </table>
        <table class="tabelaRelatorio">
          <tbody><tr><td>6N12</td></tr></tbody>
        </table>
      </form>
      <script>var code = "35M12";</script>
    </body></html>`;
    const doc = new DOMParser().parseFromString(html, 'text/html');

    const first = enhanceLevel1ScheduleCodes(doc);
    expect(first).toBe(2);

    const abbrs = Array.from(doc.querySelectorAll('abbr.sg-sched-code'));
    expect(abbrs).toHaveLength(2);
    expect(abbrs[0]?.textContent).toBe('35M12');
    expect(abbrs[0]?.getAttribute('title')).toBe('Ter, Qui · Manhã · 08:00–10:00');
    expect(abbrs[1]?.textContent).toBe('6N12');
    expect(abbrs[1]?.getAttribute('title')).toBe('Sex · Noite · 18:00–20:00');

    // Dica inline no campo de busca de horário (idempotente)
    expect(doc.querySelectorAll('.sg-sched-hint')).toHaveLength(1);
    expect(doc.querySelector('.sg-sched-hint')?.textContent).toContain('Ex.: 35M12');

    // Nunca altera links JSF com onclick, inputs, selects, scripts ou ViewState
    expect(doc.querySelector('a[onclick] abbr')).toBeNull();
    expect(doc.querySelector('input[name="javax.faces.ViewState"]')?.getAttribute('value')).toBe('j_id35M12');
    expect(doc.querySelector<HTMLInputElement>('input[name="horario"]')?.value).toBe('35M12');

    // Idempotente na segunda chamada
    const second = enhanceLevel1ScheduleCodes(doc);
    expect(second).toBe(0);
    expect(doc.querySelectorAll('abbr.sg-sched-code')).toHaveLength(2);
    expect(doc.querySelectorAll('.sg-sched-hint')).toHaveLength(1);
  });

  it('Portal ⌘K decodifica horários ao vivo, resolve sinônimos de calouros e abre o modal Guia acadêmico', () => {
    const doc = makePortalDocument();
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    const searchInput = shadow.getElementById('menu-search') as HTMLInputElement;
    const searchResults = shadow.getElementById('search-results')!;

    // 1. Digitar código de horário mostra tradução instantânea no topo
    searchInput.value = '35M12';
    searchInput.dispatchEvent(new Event('input'));
    expect(searchResults.hidden).toBe(false);
    expect(searchResults.querySelector('[data-search-sched]')?.textContent).toContain(
      'Ter, Qui · Manhã · 08:00–10:00',
    );

    // 2. Sinônimo "declaracao de vinculo" encontra "Atestado de Matrícula"
    const atestadoLink = Array.from(doc.querySelectorAll<HTMLElement>('#jscookmenu-screen-reader a')).find(
      (a) => a.textContent === 'Atestado de Matrícula',
    )!;
    const atestadoSpy = vi.spyOn(atestadoLink, 'click').mockImplementation(() => {});
    searchInput.value = 'declaracao de vinculo';
    searchInput.dispatchEvent(new Event('input'));
    const matchBtn = searchResults.querySelector<HTMLElement>('[data-freshman-match="atestado"]')!;
    expect(matchBtn.textContent).toContain('Atestado de Matrícula');
    matchBtn.click();
    expect(atestadoSpy).toHaveBeenCalledOnce();

    // 3. Sinônimo "ru" abre a aba do Cardápio do RU
    searchInput.value = 'cardapio';
    searchInput.dispatchEvent(new Event('input'));
    searchResults.querySelector<HTMLElement>('[data-freshman-match="ru"]')?.click();
    expect(shadow.getElementById('hub-mode-ru')?.classList.contains('active')).toBe(true);

    // 3b. Atalhos rápidos na busca (Mapa do Campus, Dados Pessoais, Turmas Anteriores, Biblioteca)
    searchInput.value = 'Mapa do Campus';
    searchInput.dispatchEvent(new Event('input'));
    const mapQuickBtn = searchResults.querySelector<HTMLElement>('[data-quick-search="campus-map"]')!;
    expect(mapQuickBtn.textContent).toContain('Mapa do Campus');
    mapQuickBtn.click();
    expect(shadow.getElementById('campus-map-modal')?.hidden).toBe(false);
    shadow.getElementById('campus-map-close')?.click();

    searchInput.value = 'Biblioteca';
    searchInput.dispatchEvent(new Event('input'));
    expect(searchResults.textContent).toContain('Biblioteca');

    // 4. Botão discreto "Guia acadêmico" no popover de usuário abre modal com regras UFC, tradutor interativo e links
    const guiaModal = shadow.getElementById('guia-modal')!;
    expect(guiaModal.hidden).toBe(true);
    shadow.getElementById('btn-user-menu')!.click();
    expect(shadow.getElementById('user-popover')?.hidden).toBe(false);
    shadow.getElementById('btn-guia-academico')!.click();
    expect(guiaModal.hidden).toBe(false);
    expect(shadow.getElementById('user-popover')?.hidden).toBe(true);

    const guiaText = guiaModal.textContent ?? '';
    expect(guiaText).toContain('IRA Individual');
    expect(guiaText).toContain('Avaliação Final (AF)');
    expect(guiaText).toContain('Limite de 25% de faltas');
    expect(guiaText).toContain('8 aulas');

    for (const link of UFC_EXTERNAL_LINKS) {
      expect(guiaModal.querySelector(`a[href="${link.url}"]`)).toBeTruthy();
    }

    shadow.querySelector<HTMLElement>('[data-sched-example="24T34"]')?.click();
    expect(shadow.getElementById('guia-sched-output')?.textContent).toBe('Seg, Qua · Tarde · 16:00–18:00');

    doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(guiaModal.hidden).toBe(true);
  });

  it('findFreshmanSuggestions cobre termos essenciais de calouros mesmo sem captura', () => {
    const hits = findFreshmanSuggestions('horas complementares', []);
    expect(hits.some((h) => h.id === 'horas-complementares')).toBe(true);
  });

  it('RU Multi-campus persiste seleção em localStorage, consulta URL do campus e trata 404 com segurança', async () => {
    expect(RU_CAMPUSES.map((c) => c.shortLabel)).toEqual([
      'Fortaleza',
      'Sobral',
      'Quixadá',
      'Russas',
      'Crateús',
    ]);
    expect(getSelectedRuCampus()).toBe('1-restaurante-universitario-de-fortaleza');
    setSelectedRuCampus('9-restaurante-universitario-de-sobral');
    expect(getSelectedRuCampus()).toBe('9-restaurante-universitario-de-sobral');
    expect(buildRuUrl('2026-12-12')).toBe(
      'https://ufc2012.ufc.br/restaurante/cardapio/9-restaurante-universitario-de-sobral/2026-12-12',
    );

    localStorage.clear();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('5-restaurante-universitario-de-quixada')) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response(
        `<div class="c-cardapios"><table class="refeicao almoco"><tbody><tr class="item"><td>Principal</td><td><span class="desc">Baião de Dois</span></td></tr></tbody></table></div>`,
        { status: 200 },
      );
    });

    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 13, 11, 0, 0));
    try {
      const doc = makePortalDocument();
      const host = doc.createElement('div');
      doc.body.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

      shadow.getElementById('hub-mode-ru')!.click();
      await new Promise((r) => setTimeout(r, 25));

      const select = shadow.getElementById('ru-campus-select') as HTMLSelectElement;
      expect(select).toBeTruthy();
      expect(shadow.getElementById('hub-body')?.textContent).toContain('Baião de Dois');

      select.value = '5-restaurante-universitario-de-quixada';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 25));

      expect(getSelectedRuCampus()).toBe('5-restaurante-universitario-de-quixada');
      expect((shadow.getElementById('ru-ext-link') as HTMLAnchorElement).href).toContain(
        '5-restaurante-universitario-de-quixada',
      );
      const emptyRuText = shadow.getElementById('hub-body')?.textContent ?? '';
      expect(emptyRuText).toMatch(/sem cardápio publicado/i);
      expect(fetchSpy).toHaveBeenCalled();

      // Erro de rede em dia útil exibe mensagem de falha e botão "Tentar novamente"
      fetchSpy.mockRejectedValueOnce(new Error('Network down'));
      const select2 = shadow.getElementById('ru-campus-select') as HTMLSelectElement;
      select2.value = '3-restaurante-universitario-de-russas';
      select2.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 25));
      expect(shadow.getElementById('hub-body')?.textContent).toContain('cardápio do RU de Russas');
      expect(shadow.getElementById('ru-retry-btn')?.textContent).toContain('Tentar novamente');
    } finally {
      vi.useRealTimers();
    }
  });

  it('limita valores absurdos de faltas em localStorage (ex.: 62/16) e exibe saldo humanizado em aulas (2h)', () => {
    localStorage.setItem(
      'sigaa_attendance_v1',
      JSON.stringify({
        CB0705: { avaFaltas: null, avaMaxFaltas: 16, manualOffset: 62, updatedAt: Date.now() },
      }),
    );

    const clamped = getCourseAttendance('CB0705', 16);
    expect(clamped.totalFaltas).toBeLessThanOrEqual(20);
    expect(clamped.statusHint).toContain('Limite de 25% atingido');

    syncCourseAttendanceFromAva('CK0282', 4, 16);
    const okView = getCourseAttendance('CK0282', 16);
    expect(okView.statusHint).toBe('Restam 6 aulas (2h)');

    const afterInc = adjustCourseAttendance('CK0282', 2, 16);
    expect(afterInc.totalFaltas).toBe(6);
    expect(afterInc.statusHint).toBe('Restam 5 aulas (2h)');
  });

  it('AVA Boletim exibe regra da AF sem truncar Aval. 1, Tópicos usam hierarquia neutra e Subpágina usa Nível 1 local', () => {
    // 1. Gráfico e regra AF no Boletim
    const svg = renderBoletimSvgChart(
      [
        { label: 'Avaliação 1', nota: 5.5, peso: 1, fromSigaa: true },
        { label: 'Avaliação 2', nota: 5.5, peso: 1, fromSigaa: true },
      ],
      {
        filledCount: 2,
        totalCount: 2,
        baseAverage: 5.5,
        filledAverage: 5.5,
        bonusOnAverage: 0,
        neededForSeven: null,
        afNeeded: 4.5,
        statusLabel: 'Avaliação Final (AF): precisa de 4.50 para fechar 5,0',
        statusTone: 'warn',
      },
    );
    expect(svg).toContain('Aval. 1');
    expect(svg).not.toContain('Avaliaçã…');

    const boletimDoc = new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>
        <div id="relatorio">
          <h3>CK0282 - POO - Turma: 01 (2026.2) - ABERTA</h3>
          <table class="tabelaRelatorio">
            <thead><tr><th>Matrícula</th><th>Nome</th><th>Avaliação 1</th><th>Avaliação 2</th><th>Nota Final</th><th>Resultado</th><th>Faltas</th><th>Situação</th></tr></thead>
            <tbody><tr><td>20260001</td><td>Discente</td><td>5,5</td><td>5,5</td><td>5,5</td><td>AF</td><td>4</td><td>RECUPERAÇÃO</td></tr></tbody>
          </table>
        </div>
      </body></html>`,
      'text/html',
    );
    const boletimHost = boletimDoc.createElement('div');
    boletimDoc.body.appendChild(boletimHost);
    const boletimShadow = boletimHost.attachShadow({ mode: 'open' });
    mountAvaUI(boletimDoc, boletimShadow, 'dark', () => {}, () => {});

    expect(boletimShadow.getElementById('btn-print-boletim')?.classList.contains('btn-primary')).toBe(false);
    expect(boletimShadow.querySelector('details.af-rule-hint summary')?.textContent).toContain('Regra da Avaliação Final (UFC)');
    expect(boletimShadow.getElementById('calc-summary-host')?.textContent).toContain('(Média + AF) / 2');
    expect(boletimShadow.getElementById('calc-summary-host')?.textContent).toContain('AF ≥ 4,0');

    // 2. Tópicos em sentence case e sem alternância arco-íris
    const avaHomeDoc = new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>
        <div id="nomeTurma"><a href="/sigaa/ava/index.jsf">CK0282 - POO (2026.2 - T01)</a></div>
        <form id="formAva" action="/sigaa/ava/index.jsf"></form>
        <div class="topico-aula">
          <div class="titulo">Introdução</div>
          <div class="conteudo"><div class="item"><a href="#m1">Lista 1.pdf</a></div></div>
        </div>
        <div class="topico-aula">
          <div class="titulo">Herança</div>
          <div class="conteudo"><div class="item"><a href="#m2">Tarefa 1</a></div></div>
        </div>
      </body></html>`,
      'text/html',
    );
    const avaHomeHost = avaHomeDoc.createElement('div');
    avaHomeDoc.body.appendChild(avaHomeHost);
    const avaHomeShadow = avaHomeHost.attachShadow({ mode: 'open' });
    mountAvaUI(avaHomeDoc, avaHomeShadow, 'dark', () => {}, () => {});

    expect(avaHomeShadow.textContent).toContain('Aula 01');
    expect(avaHomeShadow.textContent).not.toContain('AULA 01');
    expect(avaHomeShadow.getElementById('topico-filter')?.getAttribute('placeholder')).toBe(
      'Filtrar tópicos ou materiais…',
    );
    const topicCards = Array.from(avaHomeShadow.querySelectorAll<HTMLElement>('.topico-card'));
    expect(topicCards).toHaveLength(2);
    expect(topicCards[0]?.getAttribute('style')).toBe(topicCards[1]?.getAttribute('style'));

    // 3. Subpágina com formulário abre Nível 1 apenas nesta página sem alterar LS_UI_ENABLED
    localStorage.setItem(LS_UI_ENABLED, 'true');
    const subDoc = new DOMParser().parseFromString(
      `<!DOCTYPE html><html class="sigaa-level3-active"><body>
        <div id="sigaa-modern-root"></div>
        <div id="nomeTurma"><a href="/sigaa/ava/index.jsf">CK0282 - POO (2026.2 - T01)</a></div>
        <div id="conteudo">
          <legend>Enviar Tarefa</legend>
          <form><input type="file" name="arquivo" /><textarea name="obs"></textarea></form>
        </div>
      </body></html>`,
      'text/html',
    );
    const rootHost = subDoc.getElementById('sigaa-modern-root')!;
    const subShadow = rootHost.attachShadow({ mode: 'open' });
    const onShowOriginalSpy = vi.fn();
    mountAvaUI(subDoc, subShadow, 'dark', () => {}, onShowOriginalSpy);

    const formBtn = subShadow.getElementById('btn-open-original-form')!;
    expect(formBtn.textContent?.trim()).toBe('Usar formulário nesta página');
    formBtn.click();

    expect(onShowOriginalSpy).not.toHaveBeenCalled();
    expect(subDoc.documentElement.classList.contains('sigaa-level3-active')).toBe(false);
    expect(subDoc.documentElement.classList.contains('sigaa-level1-active')).toBe(true);
    expect(rootHost.hidden).toBe(true);
    expect(localStorage.getItem(LS_UI_ENABLED)).toBe('true');

    // 4. Subpágina vazia separa título (<h2>) de estado vazio (.ava-empty-msg)
    const emptySubDoc = new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>
        <div id="nomeTurma"><a href="/sigaa/ava/index.jsf">CK0282 - POO (2026.2 - T01)</a></div>
        <div id="conteudo">
          <h3>Tarefas</h3>
          <p>Nenhum item foi encontrado.</p>
        </div>
      </body></html>`,
      'text/html',
    );
    const emptyHost = emptySubDoc.createElement('div');
    const emptyShadow = emptyHost.attachShadow({ mode: 'open' });
    mountAvaUI(emptySubDoc, emptyShadow, 'dark', () => {}, () => {});
    expect(emptyShadow.querySelector('.ava-subpage-card h2.card-title')?.textContent).toBe('Tarefas');
    expect(emptyShadow.querySelector('.ava-subpage-card .ava-empty-msg')?.textContent).toBe(
      'Nenhum item foi encontrado.',
    );
  });
});
