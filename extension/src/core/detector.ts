/**
 * Detector de telas do SIGAA/UFC em tempo de execução.
 * Baseado na estrutura semântica do DOM (nunca depende apenas da URL ou de IDs j_id).
 */
import { normalizeSpace } from '@/src/recon/util';

export type ScreenId =
  | 'portal-discente'
  | 'ava-home'
  | 'ava-subpage'
  | 'ava-notas'
  | 'menu-principal'
  | 'aviso-logon'
  | 'login'
  | 'progresso'
  | 'progresso-curso'
  | 'relatorio'
  | 'generic';

export interface DetectedScreen {
  id: ScreenId;
  title: string;
  /** Nível máximo de modernização suportado para esta tela: 1 (CSS) ou 3 (Shadow DOM UI). */
  level: 1 | 3;
}

export function detectScreen(doc: Document): DetectedScreen {
  // 1. Portal do Discente (Dashboard Principal)
  if (doc.querySelector('#portal-docente') && doc.querySelector('#turmas-portal')) {
    return { id: 'portal-discente', title: 'Portal do Discente', level: 3 };
  }

  // 2. Ambiente Virtual de Aprendizagem (AVA / Turma Virtual)
  const nomeTurma = normalizeSpace(doc.querySelector('#nomeTurma')?.textContent);
  if (nomeTurma) {
    if (doc.querySelector('.topico-aula') || doc.querySelector('#formAva')) {
      return { id: 'ava-home', title: nomeTurma, level: 3 };
    }
    return { id: 'ava-subpage', title: nomeTurma, level: 3 };
  }

  // 3. Boletim / Relatório de Notas do AVA
  if (doc.querySelector('#relatorio-paisagem-container .notas, #relatorio .tabelaRelatorio')) {
    const h3 = normalizeSpace(doc.querySelector('#relatorio h3:not(.sr-only)')?.textContent);
    return { id: 'ava-notas', title: h3 || 'Boletim de Notas', level: 3 };
  }

  // 4. Tela de Login
  if (doc.querySelector('form[action*="logar.do"], form[name="loginForm"]')) {
    return { id: 'login', title: 'Entrar no SIGAA', level: 3 };
  }

  // 5. Carregando permissões
  if (
    doc.querySelector('#progresso') ||
    doc.body?.textContent?.includes('aguarde enquanto carregamos as suas permissões') ||
    doc.location?.pathname?.endsWith('/progresso.jsf')
  ) {
    return { id: 'progresso', title: 'Carregando...', level: 3 };
  }

  // 6. Menu Principal de Módulos (#menu_principal na UFC)
  if (doc.querySelector('#menu_principal, #menuPrincipal')) {
    return { id: 'menu-principal', title: 'Menu Principal', level: 3 };
  }

  // 7. Tela de Aviso Pós-Login (telaAvisoLogon.jsf — ex.: Avaliação Institucional)
  if (
    doc.querySelector('#conteudo form[action*="telaAvisoLogon"]') ||
    doc.location?.pathname?.endsWith('/telaAvisoLogon.jsf')
  ) {
    const h2 = normalizeSpace(doc.querySelector('#conteudo h2:not(.sr-only), #conteudo h3:not(.sr-only)')?.textContent);
    return { id: 'aviso-logon', title: h2 || 'Aviso Institucional', level: 3 };
  }

  // 7b. Consultar Progresso no Curso (fluxograma curricular e optativas)
  if (
    doc.querySelector('form[action*="dados_progresso_discente.jsf"]') ||
    (doc.querySelector('svg#progressoObrigatorias') && doc.querySelector('#descricaoComponenteObrigatorio'))
  ) {
    const h2 = normalizeSpace(doc.querySelector('#conteudo > h2, #conteudo h2:not(.sr-only)')?.textContent);
    return { id: 'progresso-curso', title: h2 || 'Progresso no Curso', level: 3 };
  }

  // 8. Relatórios para impressão (Atestado de Matrícula, Histórico etc.)
  if (doc.querySelector('#relatorio-container, #relatorio-paisagem-container, #relatorio')) {
    const h3 = normalizeSpace(doc.querySelector('#relatorio h3:not(.sr-only), h3')?.textContent);
    return { id: 'relatorio', title: h3 || 'Documento / Relatório', level: 1 };
  }

  const h2 = normalizeSpace(
    doc.querySelector('#conteudo > h2:not(.sr-only), #conteudo h2:not(.sr-only), caption')?.textContent,
  );
  return { id: 'generic', title: h2 || 'SIGAA UFC', level: 1 };
}
