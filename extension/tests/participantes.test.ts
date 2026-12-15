import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/src/recon/settings', () => ({
  saveSettings: vi.fn().mockResolvedValue(undefined),
}));

import { detectScreen } from '../src/core/detector';
import { resetBridgeState } from '../src/core/jsf-bridge';
import { mountAvaUI } from '../src/screens/ava/ui';
import { isParticipantesPage, parseParticipantes } from '../src/screens/ava/ui/participantes';

function buildParticipantesHtml(): string {
  return `
    <html>
      <body>
        <div id="cabecalho"></div>
        <div id="nomeTurma"><a href="/sigaa/ava/index.jsf">CK0226 - PROGRAMACAO ORIENTADA A OBJETOS - T02A (2026.2)</a></div>
        <div id="barraEsquerda">
          <div class="rich-panelbar-interior">
            <div class="rich-panelbar-header">Turma</div>
            <a href="#"><div class="itemMenu">Principal</div></a>
            <a href="#"><div class="itemMenu">Participantes</div></a>
            <a href="#"><div class="itemMenu">Frequência</div></a>
          </div>
        </div>
        <div id="conteudo">
          <form id="j_id_jsp_999_101">
            <a href="#" onclick="jsfcljs(document.forms['form'],'print','_blank');return false;">Imprimir Lista de Participantes</a>
            <fieldset>
              <legend>Professores (1)</legend>
              <table class="participantes">
                <tbody>
                  <tr class="odd">
                    <td width="72"><img src="/sigaa/verFoto?idFoto=1001&key=abc" alt="foto do docente" /></td>
                    <td>
                      <img src="/sigaa/img/portal_turma/online.png" title="Usuário On-Line no SIGAA" />
                      <strong>
                        <a href="https://si3.ufc.br/site/docente-exemplo" target="_blank" title="Acesse a página pública deste docente">RICARDO ALMEIDA SOUZA</a>
                      </strong><br />
                      Departamento: <em>DEPTO DE COMPUTACAO</em><br />
                      Formação: <em>DOUTORADO</em><br />
                      E-mail: <em>ricardo.docente@exemplo.edu.br</em><br />
                      Turma(s): <em>02A</em><br />
                    </td>
                    <td width="20">
                      <a href="javascript://nop/" onclick="window.__msgCalls.push('ricardo');"><img src="/sigaa/img/email_go.png" title="Enviar Mensagem" alt="Enviar Mensagem" /></a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </fieldset>

            <fieldset>
              <legend>Alunos (3)</legend>
              <table class="participantes">
                <tbody>
                  <tr class="odd">
                    <td width="47"><img src="/sigaa/verFoto?idFoto=2001&key=def" alt="foto" /></td>
                    <td>
                      <img src="/sigaa/img/portal_turma/offline.png" title="Usuário Off-Line no SIGAA" />
                      <strong>
                        LUCAS MENDES PEREIRA
                        <a href="#" title="Visualizar Perfil" onclick="window.__perfilCalls.push('100101');document.getElementById('basePanelPerfil').innerHTML='<div><h1>Dados do Discente</h1><h1>Perfil</h1>Monitor de POO e entusiasta de compiladores.</div>';return false;"><img src="/sigaa/img/comprovante.png" title="Visualizar Perfil" /></a>
                      </strong><br />
                      Curso: <em>ENGENHARIA DE COMPUTAÇÃO</em><br />
                      Matrícula: <em>100101</em><br />
                      E-mail: <em>lucas.teste@exemplo.edu.br</em><br />
                      Turma: <em>02A</em>
                    </td>
                    <td width="20">
                      <a href="javascript://nop/" onclick="window.__msgCalls.push('lucas');"><img src="/sigaa/img/email_go.png" title="Enviar Mensagem" /></a>
                    </td>
                    <td width="47"><img src="/sigaa/img/no_picture.png" alt="foto" /></td>
                    <td>
                      <img src="/sigaa/img/portal_turma/offline.png" title="Usuário Off-Line no SIGAA" />
                      <strong>
                        MARIANA COSTA OLIVEIRA
                        <a href="#" title="Visualizar Perfil"><img src="/sigaa/img/comprovante.png" title="Visualizar Perfil" /></a>
                        <span class="situacao">(TRANCADO)</span>
                      </strong><br />
                      Curso: <em>ENGENHARIA MECÂNICA</em><br />
                      Matrícula: <em>100202</em><br />
                      E-mail: <em>mariana.teste@exemplo.edu.br</em><br />
                      Turma: <em>02A</em>
                    </td>
                    <td width="20">
                      <a href="javascript://nop/" onclick="window.__msgCalls.push('mariana');"><img src="/sigaa/img/email_go.png" title="Enviar Mensagem" /></a>
                    </td>
                  </tr>
                  <tr class="even">
                    <td width="47"><img src="/sigaa/img/no_picture.png" alt="foto" /></td>
                    <td>
                      <img src="/sigaa/img/portal_turma/online.png" title="Usuário On-Line no SIGAA" />
                      <strong>
                        CARLOS &lt;script&gt;alert(1)&lt;/script&gt; LIMA
                        <a href="#" title="Visualizar Perfil"><img src="/sigaa/img/comprovante.png" title="Visualizar Perfil" /></a>
                      </strong><br />
                      Curso: <em>CIÊNCIA DA COMPUTAÇÃO</em><br />
                      Matrícula: <em>100303</em><br />
                      E-mail: <em>carlos.teste@exemplo.edu.br</em><br />
                      Turma: <em>02B</em>
                    </td>
                    <td width="20">
                      <a href="javascript://nop/" onclick="window.__msgCalls.push('carlos');"><img src="/sigaa/img/email_go.png" title="Enviar Mensagem" /></a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </fieldset>
          </form>
        </div>

        <div id="panelPerfilContainer" style="display: none;">
          <span id="basePanelPerfil"></span>
          <input id="bFecharPerfil" type="submit" value="Fechar" onclick="window.__perfilClosed = (window.__perfilClosed || 0) + 1;" />
        </div>
      </body>
    </html>
  `;
}

describe('AVA Participantes — Parser, Diretório, Filtros e Modal de Perfil', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    localStorage.clear();
    resetBridgeState();
    vi.restoreAllMocks();
  });

  it('extrai professores e alunos de múltiplos fieldsets preservando ações nativas', () => {
    const doc = new DOMParser().parseFromString(buildParticipantesHtml(), 'text/html');
    const conteudo = doc.getElementById('conteudo')!;

    expect(detectScreen(doc).id).toBe('ava-subpage');
    expect(isParticipantesPage(conteudo)).toBe(true);

    const parsed = parseParticipantes(conteudo);
    expect(parsed.totalCount).toBe(4);
    expect(parsed.onlineCount).toBe(2);
    expect(parsed.sections.map((s) => `${s.title}:${s.role}:${s.items.length}`)).toEqual([
      'Professores:professor:1',
      'Alunos:student:3',
    ]);

    const prof = parsed.sections[0]!.items[0]!;
    expect(prof.name).toBe('Ricardo Almeida Souza');
    expect(prof.departamento).toBe('Depto de Computacao');
    expect(prof.formacao).toBe('Doutorado');
    expect(prof.email).toBe('ricardo.docente@exemplo.edu.br');
    expect(prof.publicSiteUrl).toBe('https://si3.ufc.br/site/docente-exemplo');
    expect(prof.hasCustomPhoto).toBe(true);
    expect(prof.isOnline).toBe(true);
    expect(prof.messageElement).not.toBeNull();

    const trancada = parsed.sections[1]!.items[1]!;
    expect(trancada.name).toBe('Mariana Costa Oliveira');
    expect(trancada.initials).toBe('MO');
    expect(trancada.hasCustomPhoto).toBe(false);
    expect(trancada.situacao).toBe('Trancado');
    expect(trancada.matricula).toBe('100202');
    expect(trancada.curso).toBe('Engenharia Mecânica');
  });

  it('monta UI limpa no Shadow DOM com busca, filtro por papel/curso, XSS seguro e modal de perfil', async () => {
    document.documentElement.innerHTML = buildParticipantesHtml()
      .replace(/^[\s\S]*?<html[^>]*>/i, '')
      .replace(/<\/html>\s*$/i, '');

    const msgClicks: string[] = [];
    const perfilClicks: string[] = [];
    const profMsgLink = document.querySelector<HTMLElement>('table.participantes a[onclick*="ricardo"]')!;
    profMsgLink.addEventListener('click', (e) => {
      e.preventDefault();
      msgClicks.push('ricardo');
    });
    const studentPerfilLink = document.querySelector<HTMLElement>('table.participantes a[title="Visualizar Perfil"]')!;
    studentPerfilLink.addEventListener('click', (e) => {
      e.preventDefault();
      perfilClicks.push('100101');
      document.getElementById('basePanelPerfil')!.innerHTML =
        '<div><h1>Dados do Discente</h1><h1>Perfil</h1>Monitor de POO e entusiasta de compiladores.</div>';
    });
    const fecharPerfilBtn = document.getElementById('bFecharPerfil')!;
    let perfilClosed = 0;
    fecharPerfilBtn.addEventListener('click', () => {
      perfilClosed += 1;
    });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    mountAvaUI(document, shadow, 'dark', () => {}, () => {});

    // Item "Participantes" ativo no menu lateral e nada da tabela quebrada com "Abrir"
    const activeNav = shadow.querySelector('.ava-nav .nav-item.is-active');
    expect(activeNav?.textContent?.trim()).toBe('Participantes');
    expect(shadow.textContent).not.toContain('Visualizar PerfilAbrir');
    expect(shadow.querySelectorAll('[data-part-idx]')).toHaveLength(4);
    expect(shadow.querySelector('script')).toBeNull();

    // Busca por matrícula filtra apenas o aluno correspondente
    const searchInput = shadow.getElementById('part-search') as HTMLInputElement;
    searchInput.value = '100202';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));

    const visibleAfterSearch = Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-idx]')).filter(
      (el) => !el.hidden,
    );
    expect(visibleAfterSearch).toHaveLength(1);
    expect(visibleAfterSearch[0]!.textContent).toContain('Mariana Costa Oliveira');
    expect(shadow.getElementById('part-visible-count')?.textContent?.trim()).toBe('Exibindo 1 de 4');

    // Busca sem resultados exibe estado vazio e "Limpar filtros" restaura tudo
    searchInput.value = 'inexistente-xyz';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    expect(shadow.getElementById('part-empty')?.hidden).toBe(false);

    shadow.getElementById('part-clear-filters')?.click();
    expect(shadow.getElementById('part-empty')?.hidden).toBe(true);
    expect(
      Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-idx]')).filter((el) => !el.hidden),
    ).toHaveLength(4);

    // Filtro por curso + filtro por categoria (Professores)
    const courseSelect = shadow.getElementById('part-course-filter') as HTMLSelectElement;
    courseSelect.value = 'ciencia da computacao';
    courseSelect.dispatchEvent(new Event('change', { bubbles: true }));
    expect(
      Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-idx]')).filter((el) => !el.hidden),
    ).toHaveLength(1);

    shadow.getElementById('part-clear-filters')?.click();
    shadow.querySelector<HTMLElement>('[data-part-role="professor"].part-tab')?.click();
    expect(
      Array.from(shadow.querySelectorAll<HTMLElement>('[data-part-idx]')).filter((el) => !el.hidden),
    ).toHaveLength(1);
    shadow.querySelector<HTMLElement>('[data-part-role="all"].part-tab')?.click();

    // Botão Mensagem dispara link legado correspondente
    shadow.querySelector<HTMLElement>('[data-part-msg="0"]')?.click();
    expect(msgClicks).toEqual(['ricardo']);

    // Botão Perfil abre modal no Shadow DOM, dispara AJAX legado e extrai bio do #basePanelPerfil
    const studentProfileBtn = shadow.querySelector<HTMLElement>('[data-part-profile="1"]')!;
    studentProfileBtn.click();

    const modal = shadow.getElementById('part-profile-modal')!;
    expect(modal.hidden).toBe(false);
    expect(perfilClicks).toEqual(['100101']);

    await vi.waitFor(() => {
      expect(shadow.getElementById('part-profile-bio')?.textContent).toBe(
        'Monitor de POO e entusiasta de compiladores.',
      );
    });
    expect(perfilClosed).toBeGreaterThanOrEqual(1);

    shadow.getElementById('part-profile-close')?.click();
    expect(modal.hidden).toBe(true);
  });
});
