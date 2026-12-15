import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addCustomEvent,
  adjustCourseAttendance,
  applyOfficialAttendance,
  consumePendingAvaNotice,
  exportLocalBackupJson,
  formatLocationDisplay,
  getAllAvaDeadlines,
  getAvaSnapshot,
  getCourseAttendance,
  getCourseGradeCalc,
  getCustomEvents,
  importLocalBackup,
  isTopicDone,
  LOCAL_BACKUP_SCHEMA,
  LOCAL_BACKUP_VERSION,
  PORTAL_NEWS_FAVORITES,
  saveAvaSnapshot,
  saveCourseGradeCalc,
  setPendingAvaNotice,
  syncCourseAttendanceFromAva,
  toggleTopicDone,
} from '../src/core/course-meta';
import { generateScheduleIcs } from '../src/core/ics-export';
import { resetBridgeState } from '../src/core/jsf-bridge';
import { loadFavoriteNoticiasSync } from '../src/core/portal-noticias';
import type { AvaModel } from '../src/screens/ava/parser';
import { computeWeightedGradeSummary } from '../src/screens/ava/ui/boletim-analytics';
import type { TurmaItem } from '../src/screens/portal-discente/parser';
import { mountPortalDiscenteUI } from '../src/screens/portal-discente/ui';
import {
  formatSessionCountdown,
  parseSessionSeconds,
  renderDailyTimeline,
} from '../src/screens/portal-discente/ui/timeline';
import { renderMonthCalendar, renderTimetable, summarizeSchedule } from '../src/screens/portal-discente/ui/timetable';

function makePortalDocument(sessionTime = '01:30'): Document {
  const html = `<!DOCTYPE html><html><body>
    <div id="info-usuario">
      <span class="nome_usuario">DISCENTE TESTE</span>
      <span class="periodo"><span class="negrito">2026.2</span></span>
      <span class="info_unidade">Centro de Ciências</span>
      <span id="spanRelogio">${sessionTime}</span>
    </div>
    <div id="perfil-docente">
      <div class="info-docente"><span class="nome">Discente Teste</span></div>
    </div>
    <div id="agenda-docente">
      <table>
        <tr><td>Matrícula:</td><td>20260001</td></tr>
        <tr><td>Curso:</td><td>CIÊNCIA DA COMPUTAÇÃO</td></tr>
        <tr><td>Nível:</td><td>GRADUAÇÃO</td></tr>
        <tr><td>Status:</td><td>ATIVO</td></tr>
        <tr><td>Entrada:</td><td>2026.1</td></tr>
        <tr><td>CH. Total Exigida do Curriculo:</td><td>3200</td></tr>
      </table>
    </div>
    <div id="turmas-portal">
      <table><tbody>
        <tr>
          <td><form id="form_acessarTurmaVirtual" action="/sigaa/ava/index.jsf"><input type="hidden" name="idTurma" value="101" /><a href="#">CK0282 - PROGRAMAÇÃO ORIENTADA A OBJETOS</a></form></td>
          <td>01</td>
          <td>Bloco 910 - Sala 1</td>
          <td>TER 08:00 - 10:00<br/>QUI 08:00 - 10:00 (10/08/2026 - 12/12/2026)</td>
          <td><a href="#">Ver</a></td>
        </tr>
        <tr>
          <td><form id="form_acessarTurmaVirtual2" action="/sigaa/ava/index.jsf"><input type="hidden" name="idTurma" value="202" /><a href="#">CB0706 - ÁLGEBRA LINEAR</a></form></td>
          <td>03</td>
          <td>Seg- 717/LACT 1 Qua - 707/32</td>
          <td>SEG 10:00 - 12:00<br/>QUA 10:00 - 12:00 (10/08/2026 - 12/12/2026)</td>
          <td><a href="#">Ver</a></td>
        </tr>
      </tbody></table>
    </div>
    <nav id="jscookmenu-screen-reader"><ul></ul></nav>
    <div id="portal-footer">
      <span class="sair-sistema"><a href="#sair">Sair</a></span>
    </div>
  </body></html>`;
  return new DOMParser().parseFromString(html, 'text/html');
}

function makeSampleAvaModel(overrides: Partial<AvaModel> = {}): AvaModel {
  return {
    codigoDisciplina: 'CK0282',
    nomeDisciplina: 'PROGRAMAÇÃO ORIENTADA A OBJETOS',
    subtituloTurma: '2026.2 - T01',
    fullTitle: 'CK0282 - PROGRAMAÇÃO ORIENTADA A OBJETOS (2026.2 - T01)',
    semestreAtual: '2026.2',
    tempoSessao: '25:00',
    turmasDisponiveis: [],
    menuGroups: [],
    topicos: [],
    noticias: [],
    atividadesRecentes: [
      { data: '15/11/2026', descricao: 'Nova notícia cadastrada' },
      { data: '20/11/2026 23:59', descricao: 'Entrega do Trabalho 1' },
      { data: '25/11/2026', descricao: 'Avaliação Parcial 2' },
    ],
    actions: { portalDiscente: null, avaHome: null, imprimirTopicos: null, sair: null },
    ...overrides,
  };
}

describe('QoL Sprint — .ics, Prototype.js, Prazos AVA, Faltas Seguras, Sessão, AF UFC e Backup', () => {
  beforeEach(() => {
    localStorage.clear();
    resetBridgeState();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html><body>Sem cardápio</body></html>', { status: 200 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('gera arquivo .ics RFC 5545 válido com America/Fortaleza, RRULE semanal e locais por dia, e aciona download na aba Semana', () => {
    const turmas: TurmaItem[] = [
      {
        idTurma: '101',
        codigoDisciplina: 'CK0282',
        nomeDisciplina: 'PROGRAMAÇÃO ORIENTADA A OBJETOS',
        codigoTurma: '01',
        local: 'Bloco 910 - Sala 1',
        horarioRaw: 'TER 08:00 - 10:00 QUI 08:00 - 10:00 (10/08/2026 - 12/12/2026)',
        vigencia: '10/08/2026 - 12/12/2026',
        slots: [
          { dia: 'TER', inicio: '08:00', fim: '10:00' },
          { dia: 'QUI', inicio: '08:00', fim: '10:00' },
        ],
        triggerEl: null,
        calendarioEl: null,
      },
      {
        idTurma: '202',
        codigoDisciplina: 'CB0706',
        nomeDisciplina: 'ÁLGEBRA LINEAR; TURMA ESPECIAL, UFC',
        codigoTurma: '03',
        local: 'Seg- 717/LACT 1 Qua - 707/32',
        horarioRaw: 'SEG 10:00 - 12:00 QUA 10:00 - 12:00 (10/08/2026 - 12/12/2026)',
        vigencia: '10/08/2026 - 12/12/2026',
        slots: [
          { dia: 'SEG', inicio: '10:00', fim: '12:00' },
          { dia: 'QUA', inicio: '10:00', fim: '12:00' },
        ],
        triggerEl: null,
        calendarioEl: null,
      },
    ];

    const ics = generateScheduleIcs(turmas, {
      now: new Date(Date.UTC(2026, 7, 10, 12, 0, 0)),
      semesterLabel: '2026.2',
    });

    expect(ics.includes('\r\n')).toBe(true);
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain('BEGIN:VCALENDAR');
    expect(unfolded).toContain('VERSION:2.0');
    expect(unfolded).toContain('BEGIN:VTIMEZONE');
    expect(unfolded).toContain('TZID:America/Fortaleza');
    // 10/08/2026 é segunda-feira -> primeiro dia de TER/QUI é 11/08/2026
    expect(unfolded).toContain('DTSTART;TZID=America/Fortaleza:20260811T080000');
    expect(unfolded).toContain('DTEND;TZID=America/Fortaleza:20260811T100000');
    expect(unfolded).toContain('RRULE:FREQ=WEEKLY;BYDAY=TU,TH;UNTIL=20261213T025959Z');
    expect(unfolded).toContain('SUMMARY:Programação Orientada a Objetos');
    expect(unfolded).toContain('LOCATION:Bloco 910 · Sala 1');

    // Salas distintas por dia geram VEVENTs separados com local exato e escaping RFC 5545
    expect(unfolded).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20261213T025959Z');
    expect(unfolded).toContain('LOCATION:Bloco 717 · LACT 1');
    expect(unfolded).toContain('RRULE:FREQ=WEEKLY;BYDAY=WE;UNTIL=20261213T025959Z');
    expect(unfolded).toContain('LOCATION:Bloco 707 · Sala 32');
    expect(unfolded).toContain('SUMMARY:Álgebra Linear\\; Turma Especial\\, UFC');
    expect(unfolded).toContain('END:VCALENDAR');

    // Dobramento <= 75 octetos por linha
    const encoder = new TextEncoder();
    for (const line of ics.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }

    // Botão discreto "Exportar .ics" na aba Semana do Hub Diário
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-ics');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const doc = makePortalDocument();
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    shadow.getElementById('hub-mode-week')!.click();
    const exportBtn = shadow.getElementById('btn-export-ics') as HTMLButtonElement | null;
    expect(exportBtn).toBeTruthy();
    expect(exportBtn?.textContent).toContain('Exportar .ics');

    exportBtn!.click();
    expect(createUrlSpy).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    revokeSpy.mockRestore();
  });

  it('imunidade ao Prototype.js (Array.prototype.toJSON sobrescrito) em todos os storages de course-meta.ts', () => {
    const arrProto = Array.prototype as unknown as { toJSON?: () => string };
    const prevToJson = arrProto.toJSON;
    // Simula comportamento destrutivo do Prototype.js do SIGAA
    arrProto.toJSON = () => '"__PROTOTYPE_CORRUPTED__"';

    try {
      // 1. CUSTOM_EVENTS_KEY
      addCustomEvent({
        titulo: 'Grupo de Estudos',
        inicio: '14:00',
        fim: '16:00',
        recorrente: true,
        diasSemana: ['SEG', 'QUA'],
      });
      const events = getCustomEvents();
      expect(events).toHaveLength(1);
      expect(events[0]?.diasSemana).toEqual(['SEG', 'QUA']);

      // 2. GRADE_CALC_KEY
      saveCourseGradeCalc(
        'CK0282',
        3,
        [
          { label: 'AP1', nota: 8, peso: 1, fromSigaa: true },
          { label: 'AP2', nota: null, peso: 2, fromSigaa: false },
          { label: 'AP3', nota: null, peso: 1, fromSigaa: false },
        ],
        0.5,
        '0',
      );
      const calc = getCourseGradeCalc('CK0282');
      expect(calc.slots).toHaveLength(3);
      expect(calc.slots[0]?.nota).toBe(8);

      // 3. AVA_CACHE_KEY (com array deadlines[])
      saveAvaSnapshot(makeSampleAvaModel(), [
        { title: 'Lista 3', dateLabel: '28/11/2026', isoDate: '2026-11-28', source: 'tarefa' },
      ]);
      const snap = getAvaSnapshot('CK0282');
      expect(snap?.deadlines?.length).toBeGreaterThanOrEqual(3);

      // 4. ATTENDANCE_KEY
      syncCourseAttendanceFromAva('CK0282', 4, 16);
      const att = adjustCourseAttendance('CK0282', 2, 16);
      expect(att.totalFaltas).toBe(6);

      // 5. PENDING_AVA_NOTICE_KEY
      setPendingAvaNotice('CK0282', '99', 'Aviso Teste');
      const notice = consumePendingAvaNotice('CK0282');
      expect(notice?.noticeId).toBe('99');

      // 6. TOPICS_DONE_KEY
      expect(toggleTopicDone('CK0282', 'Aula 01')).toBe(true);
      expect(isTopicDone('CK0282', 'Aula 01')).toBe(true);

      // 7. Backup JSON
      const backupRaw = exportLocalBackupJson();
      const parsedBackup = JSON.parse(backupRaw);
      expect(Array.isArray(parsedBackup.data.customEvents)).toBe(true);
      expect(parsedBackup.data.customEvents).toHaveLength(1);

      // Array.prototype.toJSON continua intacto para o código legado do SIGAA
      expect(typeof arrProto.toJSON).toBe('function');
    } finally {
      if (prevToJson === undefined) {
        delete arrProto.toJSON;
      } else {
        arrProto.toJSON = prevToJson;
      }
    }
  });

  it('exibe prazos do AVA no Hub (Hoje, Semana e Calendário) com tag discreta sem misturar ou apagar eventos manuais', () => {
    saveAvaSnapshot(
      makeSampleAvaModel({
        atividadesRecentes: [
          { data: '15/11/2026', descricao: 'Nova notícia cadastrada' },
          { data: '20/11/2026 23:59', descricao: 'Entrega do Projeto <script>alert(1)</script>' },
        ],
      }),
      [{ title: 'Prova Final Parcial', dateLabel: '20/11/2026', isoDate: '2026-11-20', source: 'avaliacao' }],
    );

    addCustomEvent({
      titulo: 'Monitoria de POO',
      inicio: '14:00',
      fim: '16:00',
      recorrente: true,
      diasSemana: ['SEX'],
    });

    const turmas: TurmaItem[] = [
      {
        idTurma: '101',
        codigoDisciplina: 'CK0282',
        nomeDisciplina: 'PROGRAMAÇÃO ORIENTADA A OBJETOS',
        codigoTurma: '01',
        local: 'Bloco 910 - Sala 1',
        horarioRaw: '',
        slots: [{ dia: 'SEX', inicio: '08:00', fim: '10:00' }],
        triggerEl: null,
        calendarioEl: null,
      },
    ];
    const colorMap = new Map([['101', '#a1a1aa']]);

    // 20/11/2026 é sexta-feira
    const targetFri = new Date(2026, 10, 20, 10, 0, 0);
    const timelineHtml = renderDailyTimeline('SEX', targetFri, turmas, colorMap, targetFri);

    expect(timelineHtml).toContain('Monitoria de POO');
    expect(timelineHtml).toContain('data-del-event=');
    expect(timelineHtml).toContain('Entrega do Projeto &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(timelineHtml).not.toContain('<script>');
    expect(timelineHtml).not.toContain('Nova notícia cadastrada');
    expect(timelineHtml).toContain('Prova Final Parcial');
    expect(timelineHtml).toContain('CK0282 · Programação Orientada a Objetos');

    // Visão Semana
    const weekHtml = renderTimetable(turmas, colorMap, { showExportIcs: true });
    expect(weekHtml).toContain('Prazos capturados do AVA');
    expect(weekHtml).toContain('Prova Final Parcial');
    expect(weekHtml).toContain('CK0282 · Programação Orientada a Objetos');

    // Visão Calendário mensal
    const monthHtml = renderMonthCalendar(2026, 10, turmas, colorMap);
    expect(monthHtml).toContain('cal-chip is-ava-deadline');
    expect(monthHtml).toContain('CK0282 · Prova Final Parcial');
  });

  it('nunca sobrescreve contagem manual de faltas e oferece sincronização em 1 clique no card', () => {
    // Caso 1: aluno marcou 4h manualmente antes de visitar o AVA
    adjustCourseAttendance('CK0282', 4, 16);
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(4);

    // Visita ao AVA reporta 2h oficiais (divergente do manual) e 16h max
    saveAvaSnapshot(
      makeSampleAvaModel({
        frequencia: { totalFaltas: 2, maxFaltas: 16 },
      }),
    );

    const afterSync = getCourseAttendance('CK0282', 16);
    expect(afterSync.totalFaltas).toBe(4);
    expect(afterSync.manualOffset).toBe(4);
    expect(afterSync.officialFaltas).toBe(2);
    expect(afterSync.hasOfficialDiff).toBe(true);

    // Caso 2: mesmo quando AVA coincide com o total (4h), manualOffset !== 0 preserva contagem manual
    syncCourseAttendanceFromAva('CK0282', 4, 16);
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(4);

    // Atualiza pendência oficial para 6h para testar na UI
    syncCourseAttendanceFromAva('CK0282', 6, 16);
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(4);

    const doc = makePortalDocument();
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    const card = shadow.querySelector<HTMLElement>('.turma-card[data-open-turma="101"]')!;
    const syncBtn = card.querySelector<HTMLElement>('[data-att-sync="CK0282"]')!;
    expect(syncBtn).toBeTruthy();
    expect(syncBtn.textContent).toBe('AVA: 6h · Sincronizar');

    const origLink = doc.querySelector<HTMLElement>('#turmas-portal a')!;
    const navSpy = vi.spyOn(origLink, 'click').mockImplementation(() => {});

    // Clique em 1 clique aplica faltas oficiais sem abrir Turma Virtual e remove o botão
    syncBtn.click();
    expect(navSpy).not.toHaveBeenCalled();

    const updated = getCourseAttendance('CK0282', 16);
    expect(updated.totalFaltas).toBe(6);
    expect(updated.manualOffset).toBe(0);
    expect(updated.hasOfficialDiff).toBe(false);
    expect(card.querySelector('[data-att-text]')?.textContent).toBe('6/16');
    expect(card.querySelector('[data-att-sync="CK0282"]')).toBeNull();

    // Se o aluno voltar a ajustar manualmente, o indicador de sincronização reaparece
    card.querySelector<HTMLElement>('[data-att-inc="CK0282"]')!.click();
    expect(card.querySelector('[data-att-text]')?.textContent).toBe('8/16');
    expect(card.querySelector('[data-att-sync="CK0282"]')?.textContent).toBe('AVA: 6h · Sincronizar');
  });

  it('exibe sessão no #user-popover e mostra aviso no topo apenas quando faltar < 5 min (< 300s)', () => {
    // Formato real do SIGAA (#spanRelogio): HH:MM ("01:30" = 90 min = 5400s), mais fallback HH:MM:SS e "Sessão Expirada"
    expect(parseSessionSeconds('01:30')).toBe(5400);
    expect(parseSessionSeconds('00:04')).toBe(240);
    expect(parseSessionSeconds('01:02:03')).toBe(3723);
    expect(parseSessionSeconds('Sessão Expirada')).toBe(0);
    expect(parseSessionSeconds('--:--')).toBeNull();
    expect(formatSessionCountdown(299)).toBe('04:59');
    expect(formatSessionCountdown(3723)).toBe('01:02:03');

    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 10, 12, 0, 0));

    // "01:30" (90 min) NÃO dispara aviso de < 5 min
    const docNormal = makePortalDocument('01:30');
    const hostNormal = docNormal.createElement('div');
    docNormal.body.appendChild(hostNormal);
    const shadowNormal = hostNormal.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(docNormal, shadowNormal, 'dark', () => {});
    expect(shadowNormal.getElementById('user-session-timer')?.textContent).toBe('01:30:00');
    expect(shadowNormal.getElementById('session-warning-bar')?.hidden).toBe(true);

    // "00:05" (300s) -> após 1s vira 04:59 (< 300s) e ativa aviso discreto no topo
    const doc = makePortalDocument('00:05');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    expect(shadow.getElementById('user-session-timer')?.textContent).toBe('05:00');
    const warnBar = shadow.getElementById('session-warning-bar')!;
    expect(warnBar.hidden).toBe(true);

    vi.advanceTimersByTime(1000);
    expect(shadow.getElementById('user-session-timer')?.textContent).toBe('04:59');
    expect(warnBar.hidden).toBe(false);
    expect(shadow.getElementById('session-warning-text')?.textContent).toContain('04:59');

    // "Sessão Expirada" exibe aviso imediatamente
    const docExpired = makePortalDocument('Sessão Expirada');
    const hostExpired = docExpired.createElement('div');
    docExpired.body.appendChild(hostExpired);
    const shadowExpired = hostExpired.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(docExpired, shadowExpired, 'dark', () => {});
    expect(shadowExpired.getElementById('session-warning-bar')?.hidden).toBe(false);
    expect(shadowExpired.getElementById('session-warning-text')?.textContent).toContain('expirada');
  });

  it('valida casos de borda da regra oficial de AF da UFC (< 4,0 / 4,0..6,9 / >= 7,0 e projeções)', () => {
    // Reprovação direta (< 4,0)
    const failDirect = computeWeightedGradeSummary([
      { label: 'AP1', nota: 3.9, peso: 1 },
      { label: 'AP2', nota: 3.9, peso: 1 },
    ]);
    expect(failDirect.classification).toBe('fail_direct');
    expect(failDirect.afNeeded).toBeNull();
    expect(failDirect.statusTone).toBe('danger');
    expect(failDirect.statusLabel).toContain('< 4,00');

    // Limite inferior da AF (exato 4,0) -> (4 + AF)/2 >= 5 => AF = 6,0
    const afLower = computeWeightedGradeSummary([
      { label: 'AP1', nota: 4.0, peso: 1 },
      { label: 'AP2', nota: 4.0, peso: 1 },
    ]);
    expect(afLower.classification).toBe('af_range');
    expect(afLower.afNeeded).toBeCloseTo(6.0, 4);
    expect(afLower.statusTone).toBe('warn');

    // Faixa AF com média 5,5 -> AF = 4,5
    const afMid = computeWeightedGradeSummary([
      { label: 'AP1', nota: 5.5, peso: 1 },
      { label: 'AP2', nota: 5.5, peso: 1 },
    ]);
    expect(afMid.afNeeded).toBeCloseTo(4.5, 4);

    // Limite superior da AF (6,9) -> regra exige AF >= 4,0 (não 3,1!)
    const afUpper = computeWeightedGradeSummary([
      { label: 'AP1', nota: 6.9, peso: 1 },
      { label: 'AP2', nota: 6.9, peso: 1 },
    ]);
    expect(afUpper.classification).toBe('af_range');
    expect(afUpper.afNeeded).toBe(4);
    expect(afUpper.statusTone).toBe('warn');

    // Aprovação direta (>= 7,0)
    const directOk = computeWeightedGradeSummary([
      { label: 'AP1', nota: 7.0, peso: 1 },
      { label: 'AP2', nota: 7.0, peso: 1 },
    ]);
    expect(directOk.classification).toBe('approved_direct');
    expect(directOk.afNeeded).toBeNull();
    expect(directOk.statusTone).toBe('ok');

    // Projeção com pesos restantes: não pega 7,0 mas cabe AF
    const projAfOnly = computeWeightedGradeSummary([
      { label: 'AP1', nota: 2.0, peso: 2 },
      { label: 'AP2', nota: 1.0, peso: 1 },
      { label: 'AP3', nota: null, peso: 1 },
    ]);
    // Máx com 10 na AP3 = (4 + 1 + 10) / 4 = 3.75 < 4.0 -> reprovação direta inevitável!
    expect(projAfOnly.classification).toBe('fail_direct');
    expect(projAfOnly.afNeeded).toBeNull();
    expect(projAfOnly.statusTone).toBe('danger');

    // Projeção com pesos restantes: não pega 7,0 mas ainda cabe AF (ex: AP1=2, AP2=null -> máx 6,0)
    const projCanAf = computeWeightedGradeSummary([
      { label: 'AP1', nota: 2.0, peso: 1 },
      { label: 'AP2', nota: null, peso: 1 },
    ]);
    expect(projCanAf.classification).toBe('af_only');
    expect(projCanAf.projectedMaxAverage).toBeCloseTo(6.0, 4);
    expect(projCanAf.afNeeded).toBeCloseTo(4.0, 4);
    expect(projCanAf.neededForFour).toBeCloseTo(6.0, 4);
    expect(projCanAf.statusTone).toBe('warn');
  });

  it('exporta e importa backup JSON versionado no #user-popover com validação de esquema e atualização da UI', async () => {
    addCustomEvent({
      titulo: 'Seminário SI',
      inicio: '16:00',
      fim: '18:00',
      recorrente: true,
      diasSemana: ['TER'],
    });
    localStorage.setItem(
      PORTAL_NEWS_FAVORITES,
      JSON.stringify([
        {
          id: 'news-1',
          titulo: 'Edital de Monitoria',
          dataRaw: '10/11/2026',
          dataLabel: '10/11/2026',
          dateIso: '2026-11-10',
          anexoUrl: null,
          corpoParagrafos: ['Texto'],
          resumo: 'Texto',
          favoritedAt: 1700000000000,
        },
      ]),
    );
    adjustCourseAttendance('CK0282', 4, 16);
    toggleTopicDone('CK0282', 'Tópico 1');

    const json = exportLocalBackupJson();
    const parsed = JSON.parse(json);
    expect(parsed.schema).toBe(LOCAL_BACKUP_SCHEMA);
    expect(parsed.version).toBe(LOCAL_BACKUP_VERSION);
    expect(parsed.data.customEvents).toHaveLength(1);
    expect(parsed.data.favoriteNews).toHaveLength(1);
    expect(parsed.data.attendance.CK0282.manualOffset).toBe(4);
    expect(parsed.data.topicsDone['CK0282::Tópico 1']).toBe(true);

    // Rejeita JSON/esquema inválido sem apagar dados existentes
    expect(importLocalBackup('not-json').ok).toBe(false);
    expect(importLocalBackup(JSON.stringify({ schema: 'other', version: 1, data: {} })).ok).toBe(false);
    expect(importLocalBackup(JSON.stringify({ schema: LOCAL_BACKUP_SCHEMA, version: 99, data: {} })).ok).toBe(false);
    expect(getCustomEvents()).toHaveLength(1);

    // Limpa tudo e restaura via input de arquivo no #user-popover
    localStorage.clear();
    expect(getCustomEvents()).toHaveLength(0);

    const doc = makePortalDocument('01:25');
    const host = doc.createElement('div');
    doc.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    mountPortalDiscenteUI(doc, shadow, 'dark', () => {});

    shadow.getElementById('btn-user-menu')!.click();
    expect(shadow.getElementById('btn-export-backup')?.textContent).toContain('Exportar backup');
    expect(shadow.getElementById('btn-import-backup')?.textContent).toContain('Importar backup');

    const fileInput = shadow.getElementById('backup-file-input') as HTMLInputElement;
    const mockFile = {
      name: 'backup.json',
      text: async () => json,
    };
    Object.defineProperty(fileInput, 'files', {
      value: [mockFile],
      configurable: true,
    });
    fileInput.dispatchEvent(new Event('change'));

    await new Promise((r) => setTimeout(r, 20));

    expect(getCustomEvents()).toHaveLength(1);
    expect(loadFavoriteNoticiasSync()).toHaveLength(1);
    expect(getCourseAttendance('CK0282', 16).totalFaltas).toBe(4);
    expect(isTopicDone('CK0282', 'Tópico 1')).toBe(true);

    expect(shadow.getElementById('backup-status')?.hidden).toBe(false);
    expect(shadow.getElementById('backup-status')?.textContent).toContain('Backup restaurado');
    expect(
      shadow.querySelector('[data-att-card="CK0282"] [data-att-text]')?.textContent,
    ).toBe('4/16');
  });

  it('Prototype.js Array.from ($A retornando [] para Set/Map/iteradores) não quebra renderTimetable, summarizeSchedule nem Exportar .ics', () => {
    const origArrayFrom = Array.from;
    // Simula $A do Prototype.js que só lê objetos com .length numérico
    (Array as unknown as { from: (it: unknown) => unknown[] }).from = (it: unknown) => {
      if (it && typeof (it as { length?: unknown }).length === 'number') {
        return origArrayFrom(it as ArrayLike<unknown>);
      }
      return [];
    };

    try {
      const turmas: TurmaItem[] = [
        {
          idTurma: '101',
          codigoDisciplina: 'CK0282',
          nomeDisciplina: 'PROGRAMAÇÃO ORIENTADA A OBJETOS',
          codigoTurma: '01',
          local: 'Seg- 717/LACT 1 Qua - 707/32',
          horarioRaw: 'SEG 10:00 - 12:00 QUA 10:00 - 12:00',
          slots: [
            { dia: 'SEG', inicio: '10:00', fim: '12:00' },
            { dia: 'QUA', inicio: '10:00', fim: '12:00' },
          ],
          triggerEl: null,
          calendarioEl: null,
        },
      ];
      const colorMap = new Map([['101', '#a1a1aa']]);

      expect(formatLocationDisplay('Seg- 717/LACT 1 Qua - 707/32', 'QUA')).toBe('Bloco 707 · Sala 32');
      expect(summarizeSchedule(turmas[0]!)).toBe('Seg, Qua · 10:00–12:00');

      const ttHtml = renderTimetable(turmas, colorMap, { showExportIcs: true });
      expect(ttHtml).toContain('table class="timetable"');
      expect(ttHtml).not.toContain('Horários não informados');
      expect(ttHtml).toContain('10:00 – 12:00');
      expect(ttHtml).toContain('id="btn-export-ics"');

      const doc = makePortalDocument();
      const host = doc.createElement('div');
      doc.body.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      mountPortalDiscenteUI(doc, shadow, 'dark', () => {});
      shadow.getElementById('hub-mode-week')!.click();
      expect(shadow.getElementById('hub-body')?.querySelector('table.timetable')).toBeTruthy();
      expect(shadow.getElementById('btn-export-ics')).toBeTruthy();
    } finally {
      Array.from = origArrayFrom;
    }
  });

  it('filtra logs de upload/material de atividadesRecentes e cache antigo, mantendo apenas prazos reais', () => {
    // Simula cache antigo poluído por versões anteriores
    localStorage.setItem(
      'sigaa_nocturne_ava_cache_v1',
      JSON.stringify({
        CK0282: {
          codigo: 'CK0282',
          nomeDisciplina: 'PROGRAMAÇÃO ORIENTADA A OBJETOS',
          topicosCount: 3,
          materiaisCount: 4,
          updatedAt: Date.now(),
          deadlines: [
            {
              title: 'Adicionado arquivo Gabarito - Segunda Chamada - POO.pdf',
              dateLabel: '11/12/2026',
              isoDate: '2026-12-11',
              source: 'atividade',
            },
            {
              title: 'Entrega da Lista 4',
              dateLabel: '18/12/2026',
              isoDate: '2026-12-18',
              source: 'tarefa',
            },
          ],
        },
      }),
    );

    expect(getAllAvaDeadlines().map((d) => d.title)).toEqual(['Entrega da Lista 4']);

    saveAvaSnapshot(
      makeSampleAvaModel({
        atividadesRecentes: [
          { data: '11/12/2026', descricao: 'Adicionado arquivo Gabarito - Segunda Chamada - POO.pdf' },
          { data: '11/12/2026', descricao: 'Adicionado link Slides Aula 10' },
          { data: '12/12/2026', descricao: 'Nova notícia cadastrada' },
          { data: '19/12/2026', descricao: 'Entrega do Projeto Final' },
        ],
      }),
      [{ title: 'Prova AF', dateLabel: '22/12/2026', isoDate: '2026-12-22' }],
    );

    const snap = getAvaSnapshot('CK0282');
    const titles = snap?.deadlines?.map((d) => d.title) ?? [];
    expect(titles).not.toContain('Adicionado arquivo Gabarito - Segunda Chamada - POO.pdf');
    expect(titles).not.toContain('Adicionado link Slides Aula 10');
    expect(titles).not.toContain('Nova notícia cadastrada');
    expect(titles).toContain('Entrega da Lista 4');
    expect(titles).toContain('Entrega do Projeto Final');
    expect(titles).toContain('Prova AF');
  });
});
