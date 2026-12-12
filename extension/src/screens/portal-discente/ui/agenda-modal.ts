/**
 * Controlador do modal mensal/semanal da Agenda de Turmas no Portal do Discente.
 */
import { triggerClick } from '@/src/core/jsf-bridge';
import { escHtml, ICONS } from '@/src/ui/design-tokens';
import type { PortalDiscenteModel } from '../parser';
import { renderMonthCalendar, renderTimetable } from './timetable';

export function setupAgendaModal(
  shadow: ShadowRoot,
  model: PortalDiscenteModel,
  colorMap: Map<string, string>,
  bindTurmaTriggers: (root: ParentNode) => void,
): { closeIfOpen: () => boolean } {
  const agendaModal = shadow.getElementById('agenda-modal')!;
  const agendaBody = shadow.getElementById('agenda-body')!;
  let calDate = new Date();
  let calView: 'month' | 'week' = 'month';

  function renderAgendaBody() {
    const monthName = calDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const monthCap = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    agendaBody.innerHTML = `
      <div class="cal-toolbar">
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <button type="button" class="btn btn-sm" id="cal-prev" aria-label="Mês anterior" ${calView === 'week' ? 'disabled' : ''}>${ICONS.chevronLeft}</button>
          <button type="button" class="btn btn-sm" id="cal-today" ${calView === 'week' ? 'disabled' : ''}>Hoje</button>
          <button type="button" class="btn btn-sm" id="cal-next" aria-label="Próximo mês" ${calView === 'week' ? 'disabled' : ''}>${ICONS.chevronRight}</button>
          <strong style="margin-left:0.5rem;font-family:var(--font-display);font-size:0.98rem;">${calView === 'month' ? escHtml(monthCap) : 'Grade Semanal'}</strong>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <button type="button" class="btn btn-sm ${calView === 'month' ? 'btn-primary' : ''}" id="cal-view-month">Mês</button>
          <button type="button" class="btn btn-sm ${calView === 'week' ? 'btn-primary' : ''}" id="cal-view-week">Semana</button>
        </div>
      </div>
      ${
        calView === 'month'
          ? renderMonthCalendar(calDate.getFullYear(), calDate.getMonth(), model.turmas, colorMap)
          : renderTimetable(model.turmas, colorMap)
      }
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.9rem;font-size:0.75rem;color:var(--text-muted);flex-wrap:wrap;gap:0.5rem;">
        <span>Clique em qualquer disciplina para abrir a Turma Virtual.</span>
        ${
          model.actions.agendaTurmas
            ? `<button type="button" class="btn btn-ghost btn-sm" id="cal-open-legacy"><span>Abrir modal original do SIGAA</span>${ICONS.arrowUpRight}</button>`
            : ''
        }
      </div>
    `;

    agendaBody.querySelector('#cal-prev')?.addEventListener('click', () => {
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
      renderAgendaBody();
    });
    agendaBody.querySelector('#cal-next')?.addEventListener('click', () => {
      calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
      renderAgendaBody();
    });
    agendaBody.querySelector('#cal-today')?.addEventListener('click', () => {
      calDate = new Date();
      renderAgendaBody();
    });
    agendaBody.querySelector('#cal-view-month')?.addEventListener('click', () => {
      calView = 'month';
      renderAgendaBody();
    });
    agendaBody.querySelector('#cal-view-week')?.addEventListener('click', () => {
      calView = 'week';
      renderAgendaBody();
    });
    agendaBody.querySelector('#cal-open-legacy')?.addEventListener('click', () => {
      agendaModal.hidden = true;
      triggerClick(model.actions.agendaTurmas, 'Agenda...');
    });
    bindTurmaTriggers(agendaBody);
  }

  shadow.getElementById('btn-agenda')?.addEventListener('click', () => {
    calDate = new Date();
    renderAgendaBody();
    agendaModal.hidden = false;
  });
  shadow.getElementById('agenda-close')?.addEventListener('click', () => {
    agendaModal.hidden = true;
  });
  agendaModal.addEventListener('click', (e) => {
    if (e.target === agendaModal) agendaModal.hidden = true;
  });

  return {
    closeIfOpen() {
      if (agendaModal.hidden) return false;
      agendaModal.hidden = true;
      return true;
    },
  };
}
