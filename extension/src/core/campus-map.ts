/**
 * Catálogo geográfico do Campus do Pici (UFC Fortaleza) e resolvedor
 * de strings de localização do SIGAA para blocos/serviços e Google Maps.
 */

export type CampusSector = 'CT' | 'CC' | 'Serviços';

export interface CampusPlace {
  id: string;
  code: string;
  name: string;
  sector: CampusSector;
  x: number;
  y: number;
  lat: number;
  lng: number;
  hint: string;
  keywords: string[];
}

export interface CampusLocationMatch {
  place: CampusPlace | null;
  blockLabel: string;
  roomLabel: string;
  rawLocation: string;
}

export const CAMPUS_PICI_PLACES: readonly CampusPlace[] = [
  // Centro de Tecnologia (CT)
  {
    id: 'bloco-701',
    code: '701',
    name: 'Bloco 701 — Engenharia Civil',
    sector: 'CT',
    x: 595,
    y: 155,
    lat: -3.74482,
    lng: -38.57435,
    hint: 'Setor norte do CT, próximo ao acesso pela Av. Mister Hull e à BCT.',
    keywords: ['701', 'bloco 701', 'bl. 701', 'engenharia civil', 'deha', 'det'],
  },
  {
    id: 'bloco-702',
    code: '702',
    name: 'Bloco 702 — Salas e Laboratórios do CT',
    sector: 'CT',
    x: 680,
    y: 155,
    lat: -3.74495,
    lng: -38.57395,
    hint: 'Ao lado do Bloco 701, seguindo a alameda interna norte do CT.',
    keywords: ['702', 'bloco 702', 'bl. 702'],
  },
  {
    id: 'bloco-705',
    code: '705',
    name: 'Bloco 705 — Engenharia Elétrica',
    sector: 'CT',
    x: 765,
    y: 155,
    lat: -3.74505,
    lng: -38.57355,
    hint: 'Próximo à entrada leste do CT pela Av. Humberto Monte.',
    keywords: ['705', 'bloco 705', 'bl. 705', 'engenharia eletrica', 'dee'],
  },
  {
    id: 'bloco-707',
    code: '707',
    name: 'Bloco 707 — Salas de Aula do CT',
    sector: 'CT',
    x: 635,
    y: 222,
    lat: -3.74535,
    lng: -38.57415,
    hint: 'Prédio central de aulas do CT, logo atrás do Bloco 710 e perto da BCT.',
    keywords: ['707', 'bloco 707', 'bl. 707', 'salas de aula do ct', 'salas ct'],
  },
  {
    id: 'bloco-708',
    code: '708',
    name: 'Bloco 708 — Estruturas e Construção Civil',
    sector: 'CT',
    x: 725,
    y: 222,
    lat: -3.74542,
    lng: -38.57372,
    hint: 'Vizinho ao Bloco 707 no miolo do Centro de Tecnologia.',
    keywords: ['708', 'bloco 708', 'bl. 708', 'construcao civil', 'estruturas'],
  },
  {
    id: 'bloco-710',
    code: '710',
    name: 'Bloco 710 — Administração do CT',
    sector: 'CT',
    x: 848,
    y: 192,
    lat: -3.7452,
    lng: -38.57318,
    hint: 'Diretoria e coordenações do CT, junto à entrada pela Av. Humberto Monte.',
    keywords: ['710', 'bloco 710', 'bl. 710', 'administracao ct', 'diretoria ct', 'centro de tecnologia'],
  },
  {
    id: 'bloco-712',
    code: '712',
    name: 'Bloco 712 — Engenharia Metalúrgica e Materiais',
    sector: 'CT',
    x: 825,
    y: 256,
    lat: -3.74568,
    lng: -38.57335,
    hint: 'Logo ao sul da Administração do CT, voltado para a Av. Humberto Monte.',
    keywords: ['712', 'bloco 712', 'bl. 712', 'metalurgica', 'materiais'],
  },
  {
    id: 'bloco-714',
    code: '714',
    name: 'Bloco 714 — Engenharia Mecânica',
    sector: 'CT',
    x: 595,
    y: 292,
    lat: -3.74585,
    lng: -38.57435,
    hint: 'Margem oeste do CT, próximo ao RU Pici I e à Via Central.',
    keywords: ['714', 'bloco 714', 'bl. 714', 'mecanica', 'dem'],
  },
  {
    id: 'bloco-715',
    code: '715',
    name: 'Bloco 715 — Teleinformática',
    sector: 'CT',
    x: 690,
    y: 292,
    lat: -3.74595,
    lng: -38.57392,
    hint: 'Entre os blocos 707 e 723, com acesso pela via interna do CT.',
    keywords: ['715', 'bloco 715', 'bl. 715', 'teleinformatica', 'deti'],
  },
  {
    id: 'bloco-723',
    code: '723',
    name: 'Bloco 723 — Engenharia de Computação',
    sector: 'CT',
    x: 780,
    y: 328,
    lat: -3.7462,
    lng: -38.5735,
    hint: 'Setor sul do CT, próximo à Av. Humberto Monte e ao Bloco 725.',
    keywords: ['723', 'bloco 723', 'bl. 723', 'engenharia de computacao'],
  },
  {
    id: 'bloco-725',
    code: '725',
    name: 'Bloco 725 — Laboratórios de Computação e Produção',
    sector: 'CT',
    x: 855,
    y: 328,
    lat: -3.74635,
    lng: -38.57315,
    hint: 'Extremo sudeste do CT, paralelo à Av. Humberto Monte.',
    keywords: ['725', 'bloco 725', 'bl. 725', 'engenharia de producao'],
  },

  // Centro de Ciências (CC)
  {
    id: 'bloco-902',
    code: '902',
    name: 'Bloco 902 — Diretoria e Salas do CC',
    sector: 'CC',
    x: 155,
    y: 274,
    lat: -3.7454,
    lng: -38.5772,
    hint: 'Entrada principal do Centro de Ciências, próximo ao Centro de Convivência.',
    keywords: ['902', 'bloco 902', 'bl. 902', 'centro de ciencias'],
  },
  {
    id: 'bloco-910',
    code: '910',
    name: 'Bloco 910 — Computação (DC)',
    sector: 'CC',
    x: 120,
    y: 365,
    lat: -3.74605,
    lng: -38.57785,
    hint: 'Departamento de Computação, no setor oeste do CC próximo à Via Central.',
    keywords: ['910', 'bloco 910', 'bl. 910', 'dc', 'computacao', 'ciencia da computacao'],
  },
  {
    id: 'bloco-914',
    code: '914',
    name: 'Bloco 914 — Matemática (DMAT)',
    sector: 'CC',
    x: 245,
    y: 365,
    lat: -3.7461,
    lng: -38.57715,
    hint: 'Ao lado do Bloco 910, com acesso rápido a partir do RU Pici I.',
    keywords: ['914', 'bloco 914', 'bl. 914', 'dmat', 'matematica', 'estatistica'],
  },
  {
    id: 'bloco-922',
    code: '922',
    name: 'Bloco 922 — Física (DF)',
    sector: 'CC',
    x: 360,
    y: 375,
    lat: -3.74635,
    lng: -38.57645,
    hint: 'Departamento de Física, ao sul da Via Central do Pici.',
    keywords: ['922', 'bloco 922', 'bl. 922', 'df', 'fisica'],
  },
  {
    id: 'bloco-927',
    code: '927',
    name: 'Bloco 927 — Lab. de Física para Engenharia',
    sector: 'CC',
    x: 452,
    y: 410,
    lat: -3.74662,
    lng: -38.57588,
    hint: 'Laboratórios de Física Experimental, entre o DF (922) e a passagem para o CT.',
    keywords: [
      '927',
      'bloco 927',
      'bl. 927',
      'lab. de fisica',
      'lab de fisica',
      'laboratorio de fisica',
      'fisica para engenharia',
    ],
  },
  {
    id: 'bloco-928',
    code: '928',
    name: 'Bloco 928 — Laboratórios de Física',
    sector: 'CC',
    x: 345,
    y: 460,
    lat: -3.74695,
    lng: -38.57655,
    hint: 'Logo atrás do Bloco 922, no corredor de laboratórios do CC.',
    keywords: ['928', 'bloco 928', 'bl. 928'],
  },
  {
    id: 'bloco-935',
    code: '935',
    name: 'Bloco 935 — Química',
    sector: 'CC',
    x: 150,
    y: 460,
    lat: -3.7471,
    lng: -38.57795,
    hint: 'Setor sudoeste do CC, próximo ao RU Pici II.',
    keywords: ['935', 'bloco 935', 'bl. 935', 'quimica', 'dqaf', 'dqoi'],
  },
  {
    id: 'bloco-940',
    code: '940',
    name: 'Bloco 940 — Química e Bioquímica',
    sector: 'CC',
    x: 145,
    y: 540,
    lat: -3.74765,
    lng: -38.57805,
    hint: 'Ao sul do Bloco 935, próximo ao RU Pici II.',
    keywords: ['940', 'bloco 940', 'bl. 940', 'bioquimica'],
  },

  // Serviços & Mobilidade
  {
    id: 'ru-pici-1',
    code: 'RU I',
    name: 'RU Pici I (Refeitório 1)',
    sector: 'Serviços',
    x: 455,
    y: 266,
    lat: -3.7458,
    lng: -38.57545,
    hint: 'Refeitório central entre o CT e o Centro de Ciências.',
    keywords: ['ru pici i', 'ru pici 1', 'ru i', 'ru 1', 'refeitorio 1', 'restaurante universitario 1'],
  },
  {
    id: 'ru-pici-2',
    code: 'RU II',
    name: 'RU Pici II (Refeitório 2)',
    sector: 'Serviços',
    x: 265,
    y: 535,
    lat: -3.74755,
    lng: -38.5773,
    hint: 'Refeitório próximo aos blocos de Química (935/940) no setor sul.',
    keywords: ['ru pici ii', 'ru pici 2', 'ru ii', 'ru 2', 'refeitorio 2', 'restaurante universitario 2'],
  },
  {
    id: 'bccp',
    code: 'BCCP',
    name: 'Biblioteca Central (BCCP)',
    sector: 'Serviços',
    x: 315,
    y: 152,
    lat: -3.74385,
    lng: -38.5759,
    hint: 'Biblioteca Central do Campus do Pici, próxima à Av. Mister Hull.',
    keywords: ['bccp', 'biblioteca central', 'biblioteca do pici'],
  },
  {
    id: 'bct',
    code: 'BCT',
    name: 'Biblioteca de Ciências e Tecnologia (BCT)',
    sector: 'Serviços',
    x: 485,
    y: 205,
    lat: -3.74502,
    lng: -38.5751,
    hint: 'Em frente ao Bloco 707 do CT e a poucos passos do RU Pici I.',
    keywords: ['bct', 'biblioteca de ciencias e tecnologia', 'biblioteca ct'],
  },
  {
    id: 'parada-ct',
    code: 'Parada',
    name: 'Parada Intracampus (Entrada CT)',
    sector: 'Serviços',
    x: 855,
    y: 114,
    lat: -3.74455,
    lng: -38.57295,
    hint: 'Ponto do ônibus intracampus na entrada do CT pela Av. Humberto Monte.',
    keywords: ['parada intracampus', 'intracampus', 'entrada ct', 'parada ct', 'onibus'],
  },
  {
    id: 'centro-convivencia',
    code: 'Conv.',
    name: 'Centro de Convivência',
    sector: 'Serviços',
    x: 350,
    y: 222,
    lat: -3.74525,
    lng: -38.57625,
    hint: 'Área de convivência e serviços estudantis entre a BCCP e o RU Pici I.',
    keywords: ['centro de convivencia', 'convivencia', 'cantina'],
  },
] as const;

export function normalizeCampusText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalizedText: string, keyword: string): boolean {
  const normKw = normalizeCampusText(keyword);
  if (!normKw) return false;
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(normKw)}(?:$|[^a-z0-9])`);
  return pattern.test(normalizedText);
}

function findPlaceByCode(code: string): CampusPlace | null {
  return CAMPUS_PICI_PLACES.find((p) => p.code.toLowerCase() === code.toLowerCase()) ?? null;
}

function matchPlaceByKeywords(text: string): CampusPlace | null {
  const norm = normalizeCampusText(text);
  if (!norm) return null;

  let bestPlace: CampusPlace | null = null;
  let bestScore = 0;

  for (const place of CAMPUS_PICI_PLACES) {
    for (const kw of place.keywords) {
      if (matchesKeyword(norm, kw)) {
        const score = kw.length;
        if (score > bestScore) {
          bestScore = score;
          bestPlace = place;
        }
      }
    }
  }
  return bestPlace;
}

const BLOCK_EXPLICIT_RE = /\b(?:bloco|bl\.?)\s*(\d{3})\b/gi;
const THREE_DIGIT_BLOCK_RE = /\b(7\d{2}|9\d{2})\b/g;

function extractRoomLabel(rawLocation: string, blockMatches: string[]): string {
  let cleaned = rawLocation.replace(/\s+/g, ' ').trim();
  for (const token of blockMatches) {
    cleaned = cleaned.replace(new RegExp(escapeRegex(token), 'gi'), ' ');
  }
  cleaned = cleaned
    .replace(/\s*[-–—|/,:;·]+\s*$/g, '')
    .replace(/^\s*[-–—|/,:;·]+\s*/g, '')
    .replace(/\s+[-–—·]\s+[-–—·]\s+/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned;
}

const EXTERNAL_OR_VIRTUAL_RE = /\b(virtual|remoto|ead|online|benfica|porangabucu|sobral|quixada|russas|crateus|itapaje)\b/;

const DEPT_FALLBACK_PLACE_ID: Record<string, string> = {
  ck: 'bloco-910',
  dc: 'bloco-910',
  computacao: 'bloco-910',
  cb: 'bloco-914',
  dmat: 'bloco-914',
  matematica: 'bloco-914',
  cd: 'bloco-922',
  df: 'bloco-922',
  fisica: 'bloco-922',
  quimica: 'bloco-935',
  ct: 'bloco-707',
  eng: 'bloco-707',
  engenharia: 'bloco-707',
};

function resolveFallbackDeptPlace(fallbackDept?: string): CampusPlace | null {
  if (!fallbackDept) return null;
  const direct = matchPlaceByKeywords(fallbackDept);
  if (direct) return direct;
  const norm = normalizeCampusText(fallbackDept);
  for (const [key, placeId] of Object.entries(DEPT_FALLBACK_PLACE_ID)) {
    if (matchesKeyword(norm, key)) {
      return CAMPUS_PICI_PLACES.find((p) => p.id === placeId) ?? null;
    }
  }
  return null;
}

/**
 * Converte uma string de local do SIGAA (ex.: "Bloco 707 - Sala 24")
 * em um ponto do mapa do Campus do Pici + rótulos de bloco e sala.
 */
export function parseLocationToCampusPin(rawLocation: string, fallbackDept?: string): CampusLocationMatch {
  const trimmed = rawLocation.replace(/\s+/g, ' ').trim();
  if (!trimmed) {
    const deptPlace = resolveFallbackDeptPlace(fallbackDept);
    return {
      place: deptPlace,
      blockLabel: deptPlace ? (/^\d+$/.test(deptPlace.code) ? `Bloco ${deptPlace.code}` : deptPlace.name) : '',
      roomLabel: '',
      rawLocation: '',
    };
  }

  const matchedTokens: string[] = [];
  let explicitBlockCode = '';

  BLOCK_EXPLICIT_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = BLOCK_EXPLICIT_RE.exec(trimmed))) {
    matchedTokens.push(m[0]);
    if (!explicitBlockCode && m[1]) explicitBlockCode = m[1];
  }

  if (explicitBlockCode) {
    const place = findPlaceByCode(explicitBlockCode);
    const roomLabel = extractRoomLabel(trimmed, matchedTokens);
    return {
      place,
      blockLabel: `Bloco ${explicitBlockCode}`,
      roomLabel,
      rawLocation: trimmed,
    };
  }

  // Tenta números de bloco de 3 dígitos (7xx / 9xx) presentes no catálogo
  THREE_DIGIT_BLOCK_RE.lastIndex = 0;
  while ((m = THREE_DIGIT_BLOCK_RE.exec(trimmed))) {
    const candidate = m[1]!;
    const place = findPlaceByCode(candidate);
    if (place) {
      const roomLabel = extractRoomLabel(trimmed, [m[0]]);
      return {
        place,
        blockLabel: `Bloco ${place.code}`,
        roomLabel,
        rawLocation: trimmed,
      };
    }
  }

  // Tenta correspondência por palavras-chave (ex.: "RU Pici I", "Lab. de Física", "Computação")
  const kwPlace = matchPlaceByKeywords(trimmed);
  if (kwPlace) {
    const blockLabel = /^\d+$/.test(kwPlace.code) ? `Bloco ${kwPlace.code}` : kwPlace.name;
    const roomLabel = /^\d+$/.test(kwPlace.code) ? trimmed : '';
    return {
      place: kwPlace,
      blockLabel,
      roomLabel,
      rawLocation: trimmed,
    };
  }

  // Fallback opcional de departamento apenas quando o local é genérico (ex.: "Sala 12")
  const norm = normalizeCampusText(trimmed);
  if (fallbackDept && !EXTERNAL_OR_VIRTUAL_RE.test(norm) && /\bsala\b|\blab/.test(norm)) {
    const deptPlace = resolveFallbackDeptPlace(fallbackDept);
    if (deptPlace) {
      return {
        place: deptPlace,
        blockLabel: /^\d+$/.test(deptPlace.code) ? `Bloco ${deptPlace.code}` : deptPlace.name,
        roomLabel: trimmed,
        rawLocation: trimmed,
      };
    }
  }

  return {
    place: null,
    blockLabel: '',
    roomLabel: trimmed,
    rawLocation: trimmed,
  };
}

/**
 * Gera a URL do Google Maps usando lat/lng precisos do bloco quando conhecido,
 * ou consulta textual de fallback na UFC Fortaleza.
 */
export function buildGoogleMapsUrl(place: CampusPlace | null, rawLocation?: string): string {
  if (place) {
    return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
  }
  const clean = rawLocation?.replace(/\s+/g, ' ').trim();
  const query = clean ? `UFC ${clean} Fortaleza` : 'UFC Campus do Pici Fortaleza';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
