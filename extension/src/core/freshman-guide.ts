/**
 * Dicionário de sinônimos estudantis para a busca rápida (⌘K) e conteúdo oficial
 * do modal "Guia acadêmico" (regras da UFC e links verificados).
 */
import type { PortalMenuItem } from '@/src/screens/portal-discente/parser';

export interface FreshmanSynonymRule {
  id: string;
  triggers: string[];
  menuKeywords: string[];
  fallbackLabel: string;
  hint: string;
  actionType?: 'ru' | 'guide' | 'biblioteca';
}

export interface FreshmanSearchSuggestion {
  id: string;
  label: string;
  hint: string;
  menuItem?: PortalMenuItem;
  actionType?: 'ru' | 'guide' | 'biblioteca';
}

export interface UfcExternalLink {
  label: string;
  description: string;
  url: string;
}

export const UFC_EXTERNAL_LINKS: readonly UfcExternalLink[] = [
  {
    label: 'Ambiente SOLAR',
    description: 'Ambiente Virtual de Aprendizagem complementar da UFC.',
    url: 'https://solar.virtual.ufc.br/',
  },
  {
    label: 'Pergamum / Biblioteca',
    description: 'Consulta ao acervo físico e renovação de empréstimos.',
    url: 'https://pergamum.ufc.br/',
  },
  {
    label: 'Calendário Universitário',
    description: 'Prazos de matrícula, trancamento, férias e avaliações.',
    url: 'https://www.ufc.br/calendario-universitario',
  },
] as const;

export const FRESHMAN_SYNONYMS: readonly FreshmanSynonymRule[] = [
  {
    id: 'atestado',
    triggers: ['atestado', 'declaracao de vinculo', 'vinculo', 'comprovante de matricula', 'comprovar matricula'],
    menuKeywords: ['Atestado de Matrícula', 'Declaração de Vínculo'],
    fallbackLabel: 'Atestado de Matrícula',
    hint: 'Comprova vínculo ativo no semestre atual para passe estudantil, estágio ou bolsa.',
  },
  {
    id: 'historico',
    triggers: ['historico', 'historico escolar', 'curriculo cursado', 'disciplinas cursadas'],
    menuKeywords: ['Histórico Escolar', 'Consultar Histórico'],
    fallbackLabel: 'Histórico Escolar',
    hint: 'Documento oficial com todas as disciplinas cursadas, notas e carga horária.',
  },
  {
    id: 'notas',
    triggers: ['notas', 'boletim', 'avaliacao', 'media', 'af', 'prova final'],
    menuKeywords: ['Consultar Notas', 'Boletim', 'Minhas Notas'],
    fallbackLabel: 'Consultar Notas / Boletim',
    hint: 'Aprovação direta com média ≥ 7,0; entre 4,0 e 6,99 vai para AF (exige AF ≥ 4,0 e (Média + AF)/2 ≥ 5,0).',
  },
  {
    id: 'ira',
    triggers: ['ira', 'indice', 'indices academicos', 'rendimento'],
    menuKeywords: ['Consultar Índices Acadêmicos', 'Índices Acadêmicos'],
    fallbackLabel: 'Índices Acadêmicos (IRA)',
    hint: 'IRA Individual mede seu rendimento; IRA Geral compara sua posição no curso.',
    actionType: 'guide',
  },
  {
    id: 'faltas',
    triggers: ['faltas', 'frequencia', 'presenca', 'rf', 'reprovacao por falta'],
    menuKeywords: ['Frequência', 'Consultar Turmas'],
    fallbackLabel: 'Limite de 25% de faltas',
    hint: 'O SIGAA registra faltas em horas-aula (ex.: 64h permite até 16h = 8 aulas de 2h).',
    actionType: 'guide',
  },
  {
    id: 'trancar',
    triggers: ['trancar', 'trancamento', 'suspensao', 'desistir disciplina'],
    menuKeywords: ['Trancamento', 'Trancar', 'Suspensão'],
    fallbackLabel: 'Trancamento de matrícula ou turma',
    hint: 'Solicite dentro do prazo oficial previsto no Calendário Universitário.',
  },
  {
    id: 'matricula',
    triggers: ['matricula', 'matricular', 'rematricula', 'ajuste', 'reajuste', 'oferta'],
    menuKeywords: ['Realizar Matrícula', 'Comprovante de Solicitações', 'Consultar Turmas'],
    fallbackLabel: 'Matrícula e oferta de turmas',
    hint: 'Consulte horários, códigos de turma e comprovantes de solicitação.',
  },
  {
    id: 'horas-complementares',
    triggers: ['horas complementares', 'atividades complementares', 'atividades autonomas', 'certificado'],
    menuKeywords: ['Atividades Complementares', 'Atividades Autônomas', 'Registrar Atividades'],
    fallbackLabel: 'Horas e atividades complementares',
    hint: 'Envie certificados de eventos, monitoria, extensão ou pesquisa para integralizar a carga.',
  },
  {
    id: 'fluxograma',
    triggers: ['fluxograma', 'estrutura curricular', 'grade curricular', 'progresso', 'optativas', 'curriculo'],
    menuKeywords: ['Progresso no Curso', 'Consultar Estrutura Curricular', 'Estrutura Curricular'],
    fallbackLabel: 'Fluxograma e estrutura curricular',
    hint: 'Veja pré-requisitos, disciplinas obrigatórias e carga horária restante.',
  },
  {
    id: 'biblioteca',
    triggers: ['biblioteca', 'livro', 'livros', 'pergamum', 'acervo', 'emprestimo'],
    menuKeywords: ['Biblioteca', 'Empréstimos', 'Consultar Acervo'],
    fallbackLabel: 'Biblioteca UFC / Minha Biblioteca',
    hint: 'Acesse o catálogo Pergamum e e-books da Minha Biblioteca Online.',
    actionType: 'biblioteca',
  },
  {
    id: 'ru',
    triggers: ['ru', 'restaurante', 'restaurante universitario', 'cardapio', 'almoco', 'jantar', 'bandejao'],
    menuKeywords: [],
    fallbackLabel: 'Cardápio do RU (todos os campi)',
    hint: 'Abre o cardápio diário de Fortaleza, Sobral, Quixadá, Russas e Crateús.',
    actionType: 'ru',
  },
] as const;

export function normalizeQueryText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Resolve sinônimos naturais de calouros para ações reais do menu do SIGAA e atalhos úteis.
 */
export function findFreshmanSuggestions(
  rawQuery: string,
  allMenuItems: PortalMenuItem[],
): FreshmanSearchSuggestion[] {
  const q = normalizeQueryText(rawQuery);
  if (q.length < 2) return [];

  const results: FreshmanSearchSuggestion[] = [];
  const seenMenu = new Set<PortalMenuItem>();

  for (const rule of FRESHMAN_SYNONYMS) {
    const matched = rule.triggers.some((t) => t.includes(q) || q.includes(t));
    if (!matched) continue;

    let linkedMenu: PortalMenuItem | undefined;
    for (const kw of rule.menuKeywords) {
      const kwNorm = normalizeQueryText(kw);
      linkedMenu = allMenuItems.find((m) => normalizeQueryText(m.label).includes(kwNorm));
      if (linkedMenu) break;
    }

    if (linkedMenu && !seenMenu.has(linkedMenu)) {
      seenMenu.add(linkedMenu);
      results.push({
        id: rule.id,
        label: linkedMenu.label,
        hint: rule.hint,
        menuItem: linkedMenu,
      });
    } else if (rule.actionType || !linkedMenu) {
      results.push({
        id: rule.id,
        label: rule.fallbackLabel,
        hint: rule.hint,
        actionType: rule.actionType ?? 'guide',
      });
    }
  }

  return results.slice(0, 4);
}
