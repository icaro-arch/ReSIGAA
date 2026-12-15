import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/src/recon/settings', () => ({
  saveSettings: vi.fn().mockResolvedValue(undefined),
}));

import { resetBridgeState } from '../src/core/jsf-bridge';
import {
  extractSessionRemainingSeconds,
  formatSessionCountdown,
  getSessionTimerState,
  isSessionExpiringSoon,
  parseSessionClock,
  watchSessionTimer,
} from '../src/core/session-timer';
import { mountAvaUI } from '../src/screens/ava/ui';
import { extractAvaSubpageDeadlines } from '../src/screens/ava/ui/subpages';

function makeAvaHtml(opts: {
  clockText?: string;
  bodyHtml: string;
  hasAvaHomeLink?: boolean;
  hasLeftMenu?: boolean;
}): string {
  const avaHomeHtml =
    opts.hasAvaHomeLink !== false
      ? `<a href="/sigaa/ava/index.jsf">CK0282 - PROGRAMAÇÃO ORIENTADA A OBJETOS (2026.2 - T01)</a>`
      : `CK0282 - PROGRAMAÇÃO ORIENTADA A OBJETOS (2026.2 - T01)`;
  const clockHtml = opts.clockText !== undefined ? `<span id="spanRelogio">${opts.clockText}</span>` : '';
  const leftMenuHtml =
    opts.hasLeftMenu !== false
      ? `<div id="barraEsquerda">
          <div class="rich-panelbar-interior">
            <div class="rich-panelbar-header">Turma</div>
            <a href="#"><div class="itemMenu">Principal</div></a>
            <a href="#"><div class="itemMenu">Participantes</div></a>
            <a href="#"><div class="itemMenu">Frequência</div></a>
            <a href="#"><div class="itemMenu">Plano de Curso</div></a>
            <a href="#"><div class="itemMenu">Notícias</div></a>
          </div>
          <div class="rich-panelbar-interior">
            <div class="rich-panelbar-header">Materiais</div>
            <a href="#"><div class="itemMenu">Conteúdo</div></a>
            <a href="#"><div class="itemMenu">Referências</div></a>
          </div>
          <div class="rich-panelbar-interior">
            <div class="rich-panelbar-header">Atividades</div>
            <a href="#"><div class="itemMenu">Tarefas</div></a>
            <a href="#"><div class="itemMenu">Avaliações</div></a>
            <a href="#"><div class="itemMenu">Fórum</div></a>
          </div>
        </div>`
      : '';

  return `<!DOCTYPE html><html><body>
    <div id="cabecalho">
      <div id="info-usuario">
        <span class="periodo"><span class="negrito">2026.2</span></span>
        ${clockHtml}
      </div>
      <div id="sair-sistema"><a href="#sair">Sair</a></div>
    </div>
    <div id="nomeTurma">${avaHomeHtml}</div>
    ${leftMenuHtml}
    <div id="conteudo">${opts.bodyHtml}</div>
  </body></html>`;
}

function mountBody(bodyHtml: string, clockText?: string): { doc: Document; shadow: ShadowRoot } {
  const doc = new DOMParser().parseFromString(makeAvaHtml({ bodyHtml, clockText }), 'text/html');
  const host = doc.createElement('div');
  doc.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  mountAvaUI(doc, shadow, 'dark', () => {}, () => {});
  return { doc, shadow };
}

function activeNavLabels(shadow: ShadowRoot): string[] {
  return Array.from(shadow.querySelectorAll('.ava-nav .nav-item.is-active')).map((el) =>
    (el.textContent ?? '').trim(),
  );
}

describe('AVA Sprint — Session Timer, Subpáginas Dedicadas, Topbar e Prototype.js', () => {
  beforeEach(() => {
    localStorage.clear();
    resetBridgeState();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('parseSessionClock e isSessionExpiringSoon tratam HH:MM real do SIGAA, "Sessão Expirada" e HH:MM:SS', () => {
    expect(parseSessionClock('01:30')).toBe(5400);
    expect(parseSessionClock('00:05')).toBe(300);
    expect(parseSessionClock('00:04')).toBe(240);
    expect(parseSessionClock('00:01')).toBe(60);
    expect(parseSessionClock('00:00')).toBe(0);
    expect(parseSessionClock('Sessão Expirada')).toBe(0);
    expect(parseSessionClock('00:04:59')).toBe(299);
    expect(parseSessionClock('01:02:03')).toBe(3723);
    expect(parseSessionClock('--:--')).toBeNull();
    expect(parseSessionClock('')).toBeNull();
    expect(parseSessionClock(null)).toBeNull();
    expect(parseSessionClock('01:75')).toBeNull();
    expect(parseSessionClock('01:60:00')).toBeNull();

    expect(formatSessionCountdown(299)).toBe('04:59');
    expect(formatSessionCountdown(3723)).toBe('01:02:03');

    expect(isSessionExpiringSoon(5400)).toBe(false);
    expect(isSessionExpiringSoon(300)).toBe(false);
    expect(isSessionExpiringSoon(299)).toBe(true);
    expect(isSessionExpiringSoon(240)).toBe(true);
    expect(isSessionExpiringSoon(0)).toBe(true);
    expect(isSessionExpiringSoon(null)).toBe(false);
  });

  it('renderiza aviso de sessão no AVA APENAS quando faltar < 5 min (HH:MM) e reage a countdown/DOM', () => {
    vi.useFakeTimers();

    // "01:30" (90 min) NÃO dispara aviso mesmo após vários segundos
    const okDoc = new DOMParser().parseFromString(
      makeAvaHtml({
        clockText: '01:30',
        bodyHtml: `<div class="topico-aula"><div class="titulo">Aula 1</div><div class="conteudo"></div></div>`,
      }),
      'text/html',
    );
    expect(extractSessionRemainingSeconds(okDoc)).toBe(5400);
    expect(getSessionTimerState(okDoc).isExpiringSoon).toBe(false);

    const okHost = okDoc.createElement('div');
    okDoc.body.appendChild(okHost);
    const okShadow = okHost.attachShadow({ mode: 'open' });
    mountAvaUI(okDoc, okShadow, 'dark', () => {}, () => {});

    vi.advanceTimersByTime(5000);
    expect(okShadow.querySelector('.ava-session-warning')).toBeNull();
    expect(okShadow.textContent).not.toContain('01:30');

    // Quando SIGAA atualiza #spanRelogio para "00:04" (4 min), aparece o indicador discreto
    const span = okDoc.querySelector('#spanRelogio')!;
    span.textContent = '00:04';
    vi.advanceTimersByTime(1000);
    const warnEl = okShadow.querySelector('.ava-session-warning');
    expect(warnEl).not.toBeNull();
    expect(warnEl?.textContent).toContain('04:00');

    // Quando expira
    span.textContent = 'Sessão Expirada';
    vi.advanceTimersByTime(1000);
    expect(okShadow.querySelector('.ava-session-warning')?.textContent).toContain('Sessão expirada');

    // watchSessionTimer direto
    const updates: number[] = [];
    const stop = watchSessionTimer(okDoc, (s) => {
      if (s.remainingSeconds !== null) updates.push(s.remainingSeconds);
    });
    span.textContent = '00:02';
    vi.advanceTimersByTime(1000);
    expect(updates).toContain(120);
    stop();
  });

  it('remove .archival-banner, usa cabeçalho monocromático e exibe atalho "Tópicos" apenas em subpáginas', () => {
    const { shadow: homeShadow } = mountBody(
      `<div class="topico-aula"><div class="titulo">Introdução</div><div class="conteudo"></div></div>`,
      '01:15',
    );
    expect(homeShadow.querySelector('.archival-banner')).toBeNull();
    expect(homeShadow.querySelector('.banner-tag')).toBeNull();
    expect(homeShadow.querySelector('.course-pill')).toBeNull();
    expect(homeShadow.querySelector('.ava-code-tag')?.textContent?.trim()).toBe('CK0282');
    expect(homeShadow.getElementById('btn-topbar-topics')).toBeNull();

    const { doc: subDoc, shadow: subShadow } = mountBody(
      `<h3>Seção Genérica</h3><p>Conteúdo de teste.</p>`,
      '01:15',
    );
    const avaHomeAnchor = subDoc.querySelector<HTMLElement>('#nomeTurma a')!;
    const clickSpy = vi.spyOn(avaHomeAnchor, 'click').mockImplementation(() => {});
    const topicsBtn = subShadow.getElementById('btn-topbar-topics');
    expect(topicsBtn).not.toBeNull();
    expect(topicsBtn?.textContent).toContain('Tópicos');
    topicsBtn?.click();
    expect(clickSpy).toHaveBeenCalledOnce();
  });

  it('buildFrequenciaView e subpáginas funcionam sem Array.prototype.reduce (Prototype.js)', () => {
    const origReduce = Array.prototype.reduce;
    const origToJson = (Array.prototype as unknown as { toJSON?: unknown }).toJSON;
    Array.prototype.reduce = function () {
      throw new Error('Prototype.js override must not be called');
    } as typeof Array.prototype.reduce;
    (Array.prototype as unknown as { toJSON?: unknown }).toJSON = () => 'broken';

    try {
      const { shadow } = mountBody(`
        <form action="/sigaa/ava/FrequenciaAluno">
          <fieldset>
            <legend>Mapa de Freqüências</legend>
            <div class="botoes-show">Total de Faltas: 2 Máximo de Faltas Permitido: 16</div>
            <table class="listing">
              <thead><tr><th>Data</th><th>Situação</th></tr></thead>
              <tbody>
                <tr><td>10/08/2026</td><td>Presente</td></tr>
                <tr><td>12/08/2026</td><td>2 Faltas</td></tr>
              </tbody>
            </table>
          </fieldset>
        </form>
      `);
      expect(shadow.textContent).toContain('Mapa de Frequências');
      expect(shadow.textContent).toContain('Total de Faltas: 2');
      expect(activeNavLabels(shadow)).toEqual(['Frequência']);
    } finally {
      Array.prototype.reduce = origReduce;
      if (origToJson === undefined) {
        delete (Array.prototype as unknown as { toJSON?: unknown }).toJSON;
      } else {
        (Array.prototype as unknown as { toJSON?: unknown }).toJSON = origToJson;
      }
    }
  });

  it('buildSubpageView fallback preserva texto limpo da <td> e renderiza todos os múltiplos botões de ação com escHtml', () => {
    const { doc, shadow } = mountBody(`
      <h3>Atividades Extras</h3>
      <table class="listing">
        <thead><tr><th>Atividade</th><th>Ações</th></tr></thead>
        <tbody>
          <tr>
            <td>Entrega &lt;script&gt;alert(1)&lt;/script&gt; Lista 1 — Prazo 20/12
              <a href="#" onclick="window.__calls.push('ver');return false;">Visualizar</a>
              <a href="/sigaa/arquivo/modelo.pdf">Baixar modelo</a>
              <input type="submit" value="Enviar" onclick="window.__calls.push('enviar');return false;" />
            </td>
            <td><a href="#" onclick="return false;">Detalhes</a></td>
          </tr>
        </tbody>
      </table>
    `);

    const firstCell = shadow.querySelector('tbody tr td')!;
    expect(firstCell.querySelector('.subpage-cell-text')?.textContent).toContain('Lista 1 — Prazo 20/12');
    expect(firstCell.innerHTML).not.toContain('<script>');
    expect(firstCell.innerHTML).toContain('&lt;script&gt;');

    const cellButtons = Array.from(firstCell.querySelectorAll<HTMLButtonElement>('[data-sub-link]'));
    expect(cellButtons.map((b) => b.textContent?.trim())).toEqual([
      'Visualizar',
      'Baixar modelo',
      'Enviar',
    ]);

    const origLinks = Array.from(
      doc.querySelectorAll<HTMLElement>(
        'tbody tr td:first-child a[onclick], tbody tr td:first-child a[href]:not([href="#"]), tbody tr td:first-child input[type="submit"]',
      ),
    );
    const spy0 = vi.spyOn(origLinks[0]!, 'click').mockImplementation(() => {});
    const spy1 = vi.spyOn(origLinks[1]!, 'click').mockImplementation(() => {});
    const spy2 = vi.spyOn(origLinks[2]!, 'click').mockImplementation(() => {});

    cellButtons[0]!.click();
    resetBridgeState();
    cellButtons[1]!.click();
    resetBridgeState();
    cellButtons[2]!.click();

    expect(spy0).toHaveBeenCalledOnce();
    expect(spy1).toHaveBeenCalledOnce();
    expect(spy2).toHaveBeenCalledOnce();
  });

  it('renderiza visão dedicada de Tarefas com status (Pendente/Enviada/Encerrada), prazo, anexos e .ava-nav ativo', () => {
    const { doc, shadow } = mountBody(`
      <form action="/sigaa/ava/TarefaTurma/listar.jsf">
        <fieldset>
          <legend>Tarefas</legend>
          <table class="listing">
            <thead>
              <tr><th>Título</th><th>Período de Entrega</th><th>Em Grupo</th><th>Nota Máx.</th><th>Envios</th><th></th><th></th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="first">Envio de Propostas &lt;img src=x onerror=alert(1)&gt;</td>
                <td>de 16/10/2026 às 00h00 a 23/10/2026 às 23h59</td>
                <td>Não</td>
                <td>10,0</td>
                <td>13</td>
                <td class="icon">
                  <a href="#" onclick="jsfcljs(1);return false;" title="Baixar anexo"><img src="/sigaa/img/pdf.png" alt="Anexo.pdf" /></a>
                </td>
                <td class="icon">
                  <a href="#" title="Enviar tarefa" onclick="jsfcljs(2);return false;"><img src="/sigaa/img/portal_turma/enviar_tarefa.png" alt="Enviar tarefa" /></a>
                </td>
              </tr>
              <tr>
                <td class="first">Relatório Parcial</td>
                <td>de 01/10/2026 às 00h00 a 10/10/2026 às 23h59</td>
                <td>Sim</td>
                <td>10,0</td>
                <td>25</td>
                <td class="icon"></td>
                <td class="icon">
                  <a href="#" title="Visualizar Tarefa Enviada" onclick="jsfcljs(3);return false;"><img src="/sigaa/img/note.png" alt="Visualizar tarefa enviada" /></a>
                </td>
              </tr>
              <tr>
                <td class="first">Atividade Inicial</td>
                <td>de 10/08/2026 às 00h00 a 20/08/2026 às 23h59</td>
                <td>Não</td>
                <td>0,0</td>
                <td>0</td>
                <td class="icon"></td>
                <td class="icon"></td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </form>
    `);

    expect(activeNavLabels(shadow)).toEqual(['Tarefas']);
    expect(shadow.innerHTML).not.toContain('<img src=x');
    expect(shadow.querySelectorAll('.ava-sub-row')).toHaveLength(3);

    const statuses = Array.from(shadow.querySelectorAll('.ava-status-tag')).map((el) =>
      (el.textContent ?? '').trim(),
    );
    expect(statuses).toEqual(['Pendente', 'Enviada', 'Encerrada']);
    expect(shadow.textContent).toContain('Prazo: 23/10/2026 às 23h59');
    expect(shadow.querySelectorAll('.ava-attach-btn')).toHaveLength(1);

    const sendBtn = Array.from(shadow.querySelectorAll<HTMLButtonElement>('[data-sub-link]')).find((b) =>
      b.textContent?.includes('Enviar tarefa'),
    )!;
    const origSend = doc.querySelector<HTMLElement>('a[title="Enviar tarefa"]')!;
    const sendSpy = vi.spyOn(origSend, 'click').mockImplementation(() => {});
    sendBtn.click();
    expect(sendSpy).toHaveBeenCalledOnce();

    expect(extractAvaSubpageDeadlines(doc)).toEqual([
      { title: 'Envio de Propostas <img src=x onerror=alert(1)>', dateLabel: '23/10/2026 às 23h59', isoDate: '2026-10-23' },
      { title: 'Relatório Parcial', dateLabel: '10/10/2026 às 23h59', isoDate: '2026-10-10' },
      { title: 'Atividade Inicial', dateLabel: '20/08/2026 às 23h59', isoDate: '2026-08-20' },
    ]);
  });

  it('renderiza visão dedicada de Avaliações, extrai deadlines e marca .ava-nav ativo', () => {
    const { doc, shadow } = mountBody(`
      <form action="/sigaa/ava/DataAvaliacao/listar.jsf">
        <fieldset>
          <legend>Datas de Avaliações</legend>
          <table class="listing">
            <thead><tr><th>Data</th><th>Hora</th><th>Descrição</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td class="first width75">07/10/2026</td>
                <td class="width120">08h</td>
                <td>AP1 &lt;b&gt;Prova&lt;/b&gt;</td>
                <td class="icon"><a href="#" title="Visualizar" onclick="jsfcljs(1);return false;"><img src="/sigaa/ava/img/zoom.png" /></a></td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </form>
    `);

    expect(activeNavLabels(shadow)).toEqual(['Avaliações']);
    expect(shadow.textContent).toContain('Datas de Avaliações');
    expect(shadow.textContent).toContain('07/10/2026');
    expect(shadow.textContent).toContain('08h');
    expect(shadow.innerHTML).not.toContain('<b>Prova</b>');
    expect(shadow.querySelector('[data-sub-link]')?.textContent?.trim()).toBe('Visualizar');

    expect(extractAvaSubpageDeadlines(doc)).toEqual([
      { title: 'AP1 <b>Prova</b>', dateLabel: '07/10/2026 · 08h', isoDate: '2026-10-07' },
    ]);
  });

  it('renderiza visão dedicada de Lista de Notícias do AVA e marca .ava-nav ativo', () => {
    const { doc, shadow } = mountBody(`
      <form action="/sigaa/ava/NoticiaTurma/listar.jsf">
        <fieldset>
          <legend>Notícias</legend>
          <div class="infoAltRem">Visualizar</div>
          <table class="listing">
            <thead><tr><th>Título</th><th>Data</th><th>Notificação</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td class="first">Notas da AF</td>
                <td class="width75">14/12/2026</td>
                <td class="width75">Sim</td>
                <td class="icon"><a href="#" onclick="jsfcljs(9);return false;"><img src="/sigaa/ava/img/zoom.png" alt="Visualizar" /></a></td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </form>
    `);

    expect(activeNavLabels(shadow)).toEqual(['Notícias']);
    expect(shadow.textContent).toContain('Notícias da Turma');
    expect(shadow.textContent).toContain('Notas da AF');
    expect(shadow.textContent).toContain('14/12/2026');
    expect(shadow.textContent).toContain('Notificada');

    const readBtn = shadow.querySelector<HTMLButtonElement>('[data-sub-link]')!;
    expect(readBtn.textContent?.trim()).toBe('Ler notícia');
    const origAnchor = doc.querySelector<HTMLElement>('table.listing td.icon a')!;
    const spy = vi.spyOn(origAnchor, 'click').mockImplementation(() => {});
    readBtn.click();
    expect(spy).toHaveBeenCalledOnce();
  });

  it('renderiza Plano de Curso (removendo estilos fixos em #listaTopicosAula), extrai #listaAvaliacoes e trata plano ausente', () => {
    const { doc, shadow } = mountBody(`
      <fieldset>
        <legend>Plano de Curso</legend>
        <div class="descricaoOperacao">Plano aprovado pelo departamento.</div>
        <table class="listagem">
          <caption>Metodologia de Ensino e Avaliação</caption>
          <tbody>
            <tr><th>Metodologia:</th><td>Aulas expositivas e práticas.</td></tr>
            <tr><th>Procedimentos de Avaliação da Aprendizagem:</th><td>Duas provas e projeto.</td></tr>
          </tbody>
        </table>
        <table id="listaTopicosAula" class="listagem">
          <caption>Cronograma de Aulas</caption>
          <thead><tr><th>Início</th><th>Fim</th><th>Descrição</th></tr></thead>
          <tbody>
            <tr>
              <td>10/08/2026</td>
              <td>14/08/2026</td>
              <td class="descricao"><div style="width:725px;overflow:hidden;height:15px;">Partes 1 e 2 &lt;script&gt;x&lt;/script&gt;</div></td>
            </tr>
          </tbody>
        </table>
        <table id="listaAvaliacoes" class="listagem">
          <caption>Avaliações</caption>
          <thead><tr><th>Data</th><th>Descrição</th></tr></thead>
          <tbody>
            <tr><td>07/10/2026</td><td>AP1</td></tr>
          </tbody>
        </table>
      </fieldset>
    `);

    expect(activeNavLabels(shadow)).toEqual(['Plano de Curso']);
    expect(shadow.textContent).toContain('Aulas expositivas e práticas.');
    expect(shadow.textContent).toContain('Partes 1 e 2');
    expect(shadow.innerHTML).not.toContain('width:725px');
    expect(shadow.innerHTML).not.toContain('<script>x');

    expect(extractAvaSubpageDeadlines(doc)).toEqual([
      { title: 'AP1', dateLabel: '07/10/2026', isoDate: '2026-10-07' },
    ]);

    const { shadow: emptyPlanShadow } = mountBody(`
      <fieldset><legend>Plano de Curso</legend><p class="empty-listing">Esta turma ainda não possui um plano cadastrado.</p></fieldset>
    `);
    expect(emptyPlanShadow.querySelector('.ava-empty-msg')?.textContent).toContain(
      'Esta turma ainda não possui um plano cadastrado.',
    );
  });

  it('renderiza Conteúdo, Referências (URL segura) e Fórum (botão cadastrar tópico + vazio) com .ava-nav ativo', () => {
    // Conteúdo
    const { shadow: contShadow } = mountBody(`
      <form action="/sigaa/ava/ConteudoTurma/listar.jsf">
        <fieldset>
          <legend>Conteúdos</legend>
          <table class="listing">
            <thead><tr><th>Título</th><th>Data</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td>Apostila de Ponteiros</td>
                <td>12/08/2026</td>
                <td class="icon"><a href="#" title="Visualizar" onclick="jsfcljs(1);return false;">Visualizar</a></td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </form>
    `);
    expect(activeNavLabels(contShadow)).toEqual(['Conteúdo']);
    expect(contShadow.textContent).toContain('Apostila de Ponteiros');

    // Referências
    const { shadow: refShadow } = mountBody(`
      <form action="/sigaa/ava/IndicacaoReferencia/listar.jsf">
        <fieldset>
          <legend>Referências</legend>
          <table class="listing">
            <thead><tr><th>Nome</th><th>Tipo</th><th>URL</th><th></th></tr></thead>
            <tbody>
              <tr>
                <td>Clean Code</td>
                <td>Livro</td>
                <td><a href="https://example.com/clean-code">https://example.com/clean-code</a></td>
                <td class="icon"><a href="#" title="Visualizar" onclick="jsfcljs(2);return false;">Visualizar</a></td>
              </tr>
              <tr>
                <td>Link Suspeito</td>
                <td>Site</td>
                <td>javascript:alert(1)</td>
                <td class="icon"></td>
              </tr>
            </tbody>
          </table>
        </fieldset>
      </form>
    `);
    expect(activeNavLabels(refShadow)).toEqual(['Referências']);
    expect(refShadow.querySelector('a[href="https://example.com/clean-code"]')).not.toBeNull();
    expect(refShadow.querySelector('a[href^="javascript:"]')).toBeNull();

    // Fórum
    const { doc: forumDoc, shadow: forumShadow } = mountBody(`
      <form action="/sigaa/ava/ForumMensagem/listar.jsf">
        <fieldset>
          <legend>Mensagens do Fórum Geral</legend>
          <aside class="menu-css3-botoes">
            <a class="botao-css3-medio" href="#" onclick="jsfcljs(5);return false;">Cadastrar novo tópico</a>
          </aside>
          <p class="empty-listing">Nenhum item foi encontrado</p>
        </fieldset>
      </form>
    `);
    expect(activeNavLabels(forumShadow)).toEqual(['Fórum']);
    expect(forumShadow.querySelector('.ava-empty-msg')?.textContent).toBe('Nenhum item foi encontrado');

    const newTopicBtn = Array.from(forumShadow.querySelectorAll<HTMLButtonElement>('[data-sub-link]')).find((b) =>
      b.textContent?.includes('Cadastrar novo tópico'),
    )!;
    const origNewTopic = forumDoc.querySelector<HTMLElement>('.menu-css3-botoes a')!;
    const topicSpy = vi.spyOn(origNewTopic, 'click').mockImplementation(() => {});
    newTopicBtn.click();
    expect(topicSpy).toHaveBeenCalledOnce();
  });

  it('buildTopicsView normaliza horários sem zero à esquerda (0h0 -> 00h00) com escHtml e permite quebra de linha em .material-desc', () => {
    const { shadow } = mountBody(`
      <div class="topico-aula">
        <div class="titulo">Aula 03 — Tarefa</div>
        <div class="conteudo">
          <div class="item">
            <a href="#" onclick="jsfcljs(1);return false;"><img src="/sigaa/img/tarefa.png" />Envio de Propostas</a>
            <span class="descricao-item">Inicia em 16/10/2026 às 0h0 e finaliza em 23/10/2026 às 8h5 &lt;script&gt;alert(1)&lt;/script&gt;</span>
          </div>
        </div>
      </div>
    `);

    const descEl = shadow.querySelector('.material-desc');
    expect(descEl).not.toBeNull();
    expect(descEl?.textContent).toContain('16/10/2026 às 00h00 e finaliza em 23/10/2026 às 08h05');
    expect(descEl?.innerHTML).not.toContain('<script>');
    expect(descEl?.innerHTML).toContain('&lt;script&gt;');

    const styleText = shadow.querySelector('style')?.textContent ?? '';
    expect(styleText).toMatch(/\.material-desc\s*\{[^}]*white-space:\s*normal;/);
    expect(styleText).toMatch(/\.material-desc\s*\{[^}]*overflow-wrap:\s*anywhere;/);
  });
});
