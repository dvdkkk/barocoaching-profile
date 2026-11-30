import {
  CoachProfile,
  CoachRolePreset,
  CompanyCategory,
  CuratedCompanyItem,
  CuratedResult,
  InterviewerToken,
  RenderSettings,
} from '../types/coach';

interface SectorDefinition {
  id: string;
  label: string;
  keywords: string[];
  companies: string[];
}

const SECTORS: SectorDefinition[] = [
  {
    id: 'fmcg-food',
    label: '식품·유통·소비재',
    keywords: [
      '농심',
      '식품',
      '푸드',
      'F&B',
      '제일제당',
      '진로',
      '맥주',
      '웰스토리',
      '대림',
      '프레시',
      '스타벅스',
      '오리온',
      '빙그레',
      '샘표',
      '대상',
      '삼양',
      '오뚜기',
      '동원',
      '동서',
      'KT&G',
      '생활건강',
      '아모레',
      '콜마',
      '코스맥스',
      '올리브영',
      '리테일',
      '백화점',
      '신세계',
      '쿠팡',
      'BGF',
      '홈쇼핑',
      '킴벌리',
      '팜한농',
      '농수산',
      '농어촌',
      '이랜드',
      '시세이도',
    ],
    companies: [
      '농심',
      '농심태경',
      'CJ제일제당',
      '하이트진로',
      '동서식품',
      '동원F&B',
      '동원산업',
      '삼성웰스토리',
      '사조대림',
      'CJ프레시웨이',
      '현대그린푸드',
      '오비맥주',
      '샘표식품',
      '대상홀딩스',
      '스타벅스코리아',
      '팜한농',
      'KT&G',
      'LG생활건강',
      '아모레퍼시픽',
      'CJ올리브영',
      '롯데백화점',
      '신세계',
      'GS리테일',
      '쿠팡',
      'BGF',
      '롯데',
      'CJ',
      '한국콜마',
      '콜마비앤에이치',
      '코스맥스비티아이',
      '유한킴벌리',
      '현대홈쇼핑',
      '공영홈쇼핑',
      '이랜드월드',
      '한국농수산식품유통공사',
      '한국농어촌공사',
      '광동제약',
      '종근당건강',
    ],
  },
  {
    id: 'semiconductor-it',
    label: '반도체·전자·IT',
    keywords: [
      '삼성전자',
      '하이닉스',
      'LG전자',
      '디스플레이',
      '전기',
      'ASML',
      '도쿄일렉트론',
      '램리서치',
      '세메스',
      '네이버',
      '카카오',
      '텔레콤',
      'KT',
      '유플러스',
      'CNS',
      '넥슨',
      '넷마블',
      '펄어비스',
      'NHN',
      '두나무',
      'IBM',
      '이노베이트',
      '오토에버',
    ],
    companies: [
      '삼성전자',
      'SK하이닉스',
      'LG전자',
      '삼성전기',
      '삼성디스플레이',
      'LG디스플레이',
      'ASML코리아',
      '도쿄일렉트론코리아',
      '램리서치코리아',
      '세메스',
      '네이버',
      '카카오엔터테인먼트',
      'LG CNS',
      'SK텔레콤',
      'KT',
      'LG유플러스',
      '넥슨코리아',
      '넷마블',
      '펄어비스',
      'NHN',
      '두나무',
      '한국IBM',
      '롯데이노베이트',
    ],
  },
  {
    id: 'mobility-auto',
    label: '자동차·모빌리티·항공',
    keywords: [
      '현대자동차',
      '기아',
      '모비스',
      '로템',
      '글로비스',
      '위아',
      '트랜시스',
      '케피코',
      '만도',
      '타이어',
      '항공',
      '도요타',
      '도이치',
      '성우하이텍',
      'SL',
      '에어부산',
    ],
    companies: [
      '현대자동차',
      '기아',
      '현대모비스',
      '현대로템',
      '현대글로비스',
      '현대오토에버',
      '현대위아',
      '현대트랜시스',
      '현대케피코',
      'HL만도',
      '만도브로제',
      '한국타이어앤테크놀로지',
      '금호타이어',
      '도요타자동차',
      '대한항공',
      '아시아나항공',
      '제주항공',
      '에어부산',
      '성우하이텍',
      'SL',
    ],
  },
  {
    id: 'energy-heavy-chem',
    label: '에너지·배터리·화학·중공업',
    keywords: [
      '에너지솔루션',
      'SDI',
      'SK온',
      '화학',
      '칼텍스',
      '오일',
      '에스오일',
      '포스코',
      '제철',
      '동국제강',
      '한화',
      'HD현대',
      '두산',
      '효성',
      'LS',
      'OCI',
      '항공우주',
      'HMM',
      '대한통운',
      '풍산',
      '세아',
    ],
    companies: [
      'LG에너지솔루션',
      '삼성SDI',
      'LG화학',
      'SK온',
      'GS칼텍스',
      '에스오일',
      'HD현대오일뱅크',
      'GS에너지',
      '포스코',
      '현대제철',
      '동국제강',
      '한화에어로스페이스',
      '한화오션',
      '한화솔루션',
      '한화시스템',
      '한화엔진',
      'HD현대',
      'HD현대중공업',
      'HD현대삼호',
      'HD현대사이트솔루션',
      '두산',
      '효성',
      '효성중공업',
      '한국항공우주산업',
      'LS',
      'LS일렉트릭',
      'OCI',
      'HMM',
      'CJ대한통운',
      '한화',
      'GS',
    ],
  },
  {
    id: 'bio-pharma',
    label: '제약·바이오·헬스케어',
    keywords: [
      '바이오',
      '셀트리온',
      '제약',
      '양행',
      '종근당',
      '마크로젠',
      '무약',
      '병원',
      '의료',
      '써모피셔',
      '콜마',
    ],
    companies: [
      '삼성바이오로직스',
      '셀트리온',
      '유한양행',
      '종근당',
      '종근당건강',
      '광동제약',
      '마크로젠',
      '한국콜마',
      '콜마비앤에이치',
      '써모피셔사이언티픽코리아',
      '풍림무약',
      '킴스제약',
      '서울대학교병원',
    ],
  },
  {
    id: 'construction-infra',
    label: '건설·인프라·상사',
    keywords: [
      '물산',
      '건설',
      '산업개발',
      'E&A',
      '인터내셔널',
      '글로벌',
      '토지주택',
      '도로공사',
      '주택도시',
      '철도',
    ],
    companies: [
      '삼성물산',
      '현대건설',
      'GS건설',
      '대우건설',
      'HDC현대산업개발',
      '삼성E&A',
      '포스코인터내셔널',
      'LX인터내셔널',
      '신세계건설',
      '두산건설',
      '태영건설',
      '쌍용건설',
      '한국토지주택공사',
      '한국도로공사',
    ],
  },
  {
    id: 'finance',
    label: '금융·은행·증권·보험',
    keywords: [
      '은행',
      '증권',
      '보험',
      '생명',
      '카드',
      '자산운용',
      '신탁',
      '금융',
      '농협',
      '카카오뱅크',
      '비자',
      '거래소',
      '예금보험',
      '신용보증',
    ],
    companies: [
      'KB국민은행',
      '신한은행',
      '하나은행',
      '우리은행',
      'IBK기업은행',
      '농협은행',
      '카카오뱅크',
      '한국은행',
      'KDB산업은행',
      '한국수출입은행',
      'NH투자증권',
      '신한투자증권',
      '삼성자산운용',
      '현대카드',
      '현대해상화재보험',
      '교보생명보험',
      '금융감독원',
      '한국거래소',
      '농협중앙회',
    ],
  },
  {
    id: 'public-sector',
    label: '주요 공기업·공공기관',
    keywords: [
      '공사',
      '공단',
      '발전',
      '한전',
      '연구원',
      '진흥원',
      '정보원',
      '마사회',
      '감사원',
      '우정사업',
    ],
    companies: [
      '인천국제공항공사',
      '한국전력공사',
      '한국가스공사',
      '한국철도공사',
      '한국수력원자력',
      '국민건강보험공단',
      '국민연금공단',
      '한국토지주택공사',
      '한국도로공사',
      '한국수자원공사',
      '한국관광공사',
      '한국마사회',
      '대한무역투자진흥공사',
      '한국농수산식품유통공사',
      '한국농어촌공사',
      '서울교통공사',
      '국방과학연구소',
      '국가정보원',
      '한전KPS',
      '한국생산기술연구원',
    ],
  },
];

// Top household-name companies in Korea (Tier 1 = 100, Tier 2 = 82)
const TIER_1_FAMOUS = new Set([
  '삼성전자',
  'SK하이닉스',
  '현대자동차',
  '기아',
  'LG전자',
  'LG에너지솔루션',
  'LG화학',
  '삼성물산',
  '삼성SDI',
  '삼성바이오로직스',
  '삼성전기',
  '삼성디스플레이',
  '네이버',
  '포스코',
  'CJ제일제당',
  '대한항공',
  '한화에어로스페이스',
  '현대모비스',
  'SK텔레콤',
  'KT',
  'GS칼텍스',
  'HD현대중공업',
  '셀트리온',
  '쿠팡',
  '아모레퍼시픽',
  'LG생활건강',
  '농심',
  '농심태경',
  '신세계',
  '롯데',
  'CJ',
  '현대건설',
  '인천국제공항공사',
  '한국전력공사',
  'KB국민은행',
  '신한은행',
  '카카오뱅크',
  '한국은행',
]);

const TIER_2_FAMOUS = new Set([
  '현대로템',
  '현대글로비스',
  '현대제철',
  '현대오토에버',
  'LG유플러스',
  'LG디스플레이',
  'LG CNS',
  'SK온',
  'ASML코리아',
  '도쿄일렉트론코리아',
  '램리서치코리아',
  'CJ대한통운',
  'CJ ENM',
  'CJ올리브영',
  'CJ프레시웨이',
  'KT&G',
  '롯데백화점',
  '하이트진로',
  '동서식품',
  '동원F&B',
  '동원산업',
  '삼성웰스토리',
  '사조대림',
  '스타벅스코리아',
  '오비맥주',
  '샘표식품',
  '현대그린푸드',
  '대상홀딩스',
  '한국콜마',
  '유한양행',
  '종근당',
  '유한킴벌리',
  'GS리테일',
  'GS건설',
  '대우건설',
  '한화오션',
  '한화솔루션',
  '한화시스템',
  'HD현대',
  'HD현대오일뱅크',
  'HD현대사이트솔루션',
  '에스오일',
  '두산',
  '효성',
  '효성중공업',
  '한국항공우주산업',
  '한국타이어앤테크놀로지',
  '금호타이어',
  '아시아나항공',
  '제주항공',
  '에어부산',
  '카카오엔터테인먼트',
  '넥슨코리아',
  '넷마블',
  '두나무',
  'HL만도',
  'JYP엔터테인먼트',
  '신라호텔',
  'HMM',
  '하나은행',
  '우리은행',
  'IBK기업은행',
  '농협은행',
  'NH투자증권',
  '현대카드',
  '삼성자산운용',
  '한국가스공사',
  '한국철도공사',
  '한국수력원자력',
  '국민건강보험공단',
  '국민연금공단',
  '한국토지주택공사',
  '한국도로공사',
  '한국관광공사',
  '한국농수산식품유통공사',
  '한국농어촌공사',
  '서울대학교병원',
  '금융감독원',
  '한국거래소',
  'KDB산업은행',
  '대한무역투자진흥공사',
  '한국생산기술연구원',
]);

const COMPANY_ALIAS_GROUPS: string[][] = [
  ['한국철도공사', '코레일', 'korail'],
  ['한국국제협력단', '코이카', 'koica'],
  ['한국전력공사', '한국전력', '한전', 'kepco'],
  ['한국토지주택공사', 'lh', '토지주택공사'],
  ['한국수자원공사', '케이워터', 'kwater', 'k-water'],
  ['국민건강보험공단', '건강보험공단', '건보공단'],
  ['현대자동차', '현대차', '현대차그룹'],
  ['kb국민은행', '국민은행'],
  ['ibk기업은행', '기업은행'],
  ['nh농협은행', '농협은행'],
  ['한국남부발전', '남부발전'],
  ['한국중부발전', '중부발전'],
  ['한국서부발전', '서부발전'],
  ['한국동서발전', '동서발전'],
  ['한국수력원자력', '한수원'],
  ['한국주택금융공사', '주택금융공사'],
  ['한국환경공단', '환경공단'],
  ['코레일테크', '코레일 테크'],
  ['한국장학재단', '장학재단'],
  ['한국무역보험공사', '무역보험공사'],
  ['한국마사회', '마사회'],
  ['sk네트웍스', 'sk넥트웍스'],
];

const GENERIC_NON_MATCH_TERMS = new Set([
  '등',
  '외',
  '다수',
  '등다수',
  '외다수',
  '대기업',
  '공기업',
  '금융권',
  '은행권',
  '공공기관',
  '국내',
  '외부',
  '면접관',
  '면접위원',
  '면접위원장',
  '서류평가위원',
  '채용평가위원',
  '공사',
  '공단',
  '은행',
  '그룹',
  '기업',
  '병원',
  '연구원',
  '진흥원',
]);

export function normalizeTerm(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

function expandAliases(normValue: string): string[] {
  const expanded = new Set<string>([normValue]);
  for (const group of COMPANY_ALIAS_GROUPS) {
    const normalizedGroup = group.map(normalizeTerm);
    if (
      normalizedGroup.some(
        (alias) =>
          alias === normValue ||
          (alias.length >= 2 && normValue.includes(alias)) ||
          (normValue.length >= 2 && alias.includes(normValue))
      )
    ) {
      // Only expand exact or tight alias matches to avoid over-matching (e.g. 코레일테크 vs 코레일)
      if (normalizedGroup.includes(normValue)) {
        for (const a of normalizedGroup) expanded.add(a);
      }
    }
  }
  return Array.from(expanded);
}

export function parseHighlightKeywords(raw: string): string[] {
  return raw
    .split(/[,/\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function stripCorporateDecorators(norm: string): string {
  return norm.replace(/㈜|\(주\)/g, '');
}

export function doesCompanyMatchKeywords(company: string, keywords: string[]): boolean {
  if (keywords.length === 0) return false;
  const normCompany = stripCorporateDecorators(normalizeTerm(company));
  if (!normCompany || GENERIC_NON_MATCH_TERMS.has(normCompany)) return false;

  const companyForms = expandAliases(normCompany);

  return keywords.some((kw) => {
    const normKw = stripCorporateDecorators(normalizeTerm(kw));
    if (!normKw) return false;
    const kwForms = expandAliases(normKw);

    return companyForms.some((cf) => {
      if (cf.length < 2 || GENERIC_NON_MATCH_TERMS.has(cf)) return false;
      return kwForms.some((kf) => {
        if (kf.length < 2) return cf === kf;
        if (cf === kf) return true;
        if (cf.includes(kf)) return true;
        if (kf.includes(cf) && cf.length >= 2) return true;
        return false;
      });
    });
  });
}

/**
 * Splits a single interviewer history chunk into an organization core and optional trailing
 * role/quantity suffix (e.g. "중부발전면접위원" -> ["중부발전", "면접위원"],
 * "항공보안파트너스 등 다수 대기업" -> ["항공보안파트너스", " 등 다수 대기업"]).
 */
function splitInterviewerChunk(rawChunk: string): { core: string; suffix: string } {
  const trimmed = rawChunk.trim();
  if (!trimmed) return { core: '', suffix: '' };

  // 1. Trailing "등 다수..." / "외 다수..." / "등" / "외" (including glued "수협은행등 다수")
  const etcMatch = trimmed.match(/^(.*?)(\s*(?:등\s*다수.*|외\s*다수.*)|\s+(?:등|외))$/);
  if (etcMatch && etcMatch[1].trim().length >= 2) {
    const inner = splitInterviewerChunk(etcMatch[1]);
    return {
      core: inner.core,
      suffix: `${inner.suffix}${etcMatch[2]}`,
    };
  }

  // 2. Trailing role descriptors like 면접위원장 / 외부 면접위원 / 면접위원 / 면접관 / 서류평가 위원 / 채용평가위원
  const roleMatch = trimmed.match(
    /^(.*?)(\s*(?:외부\s*)?(?:면접위원장|면접위원|면접관|서류평가\s*위원|채용평가\s*위원))$/
  );
  if (roleMatch && roleMatch[1].trim().length >= 2) {
    return {
      core: roleMatch[1].trim(),
      suffix: roleMatch[2],
    };
  }

  return { core: trimmed, suffix: '' };
}

export function parseInterviewerHistoryTokens(
  rawHistory: string,
  keywords: string[]
): { tokens: InterviewerToken[]; matchedTerms: string[] } {
  const cleaned = rawHistory.trim();
  if (!cleaned) return { tokens: [], matchedTerms: [] };

  const tokens: InterviewerToken[] = [];
  const matchedTerms: string[] = [];

  // Split by comma, slash, or newline while preserving separator style
  const rawSegments: { text: string; separator: string }[] = [];
  const regex = /([^,/\n]+)([,/\n]*)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(cleaned)) !== null) {
    const segText = match[1].trim();
    const rawSep = match[2] || '';
    if (!segText) continue;
    const normalizedSep = rawSep.includes('/')
      ? ' / '
      : rawSep.length > 0
      ? ', '
      : '';
    rawSegments.push({ text: segText, separator: normalizedSep });
  }

  // Ensure last segment has no trailing separator
  if (rawSegments.length > 0) {
    rawSegments[rawSegments.length - 1].separator = '';
  }

  for (const seg of rawSegments) {
    const { core, suffix } = splitInterviewerChunk(seg.text);
    if (!core) continue;

    const isHighlighted = doesCompanyMatchKeywords(core, keywords);
    if (isHighlighted && !matchedTerms.includes(core)) {
      matchedTerms.push(core);
    }

    if (suffix) {
      tokens.push({
        text: core,
        separator: '',
        isHighlighted,
      });
      tokens.push({
        text: suffix,
        separator: seg.separator,
        isHighlighted: false,
        isSuffix: true,
      });
    } else {
      tokens.push({
        text: core,
        separator: seg.separator,
        isHighlighted,
      });
    }
  }

  return { tokens, matchedTerms };
}

export function shouldShowInterviewerInCard(
  coach: CoachProfile,
  curated: CuratedResult | undefined,
  settings: RenderSettings
): boolean {
  if (coach.interviewerHistory.trim().length === 0) return false;
  if (coach.includeInterviewerInCard) return true;
  if (
    settings.autoShowMatchedInterviewer !== false &&
    (curated?.matchedInterviewerTerms.length ?? 0) > 0 &&
    !coach.hideMatchedInterviewer
  ) {
    return true;
  }
  return false;
}

function detectSectorsForTerms(terms: string[]): SectorDefinition[] {
  const matched = new Map<string, SectorDefinition>();
  for (const term of terms) {
    const normTerm = normalizeTerm(term);
    if (!normTerm) continue;
    for (const sector of SECTORS) {
      const exactMatch = sector.companies.some((c) => {
        const nc = normalizeTerm(c);
        return nc.includes(normTerm) || normTerm.includes(nc);
      });
      const keywordMatch = sector.keywords.some((kw) => {
        const nkw = normalizeTerm(kw);
        return normTerm.includes(nkw) || nkw.includes(normTerm);
      });
      if (exactMatch || keywordMatch) {
        matched.set(sector.id, sector);
      }
    }
  }
  return Array.from(matched.values());
}

function isPeerInSectors(company: string, sectors: SectorDefinition[]): boolean {
  if (sectors.length === 0) return false;
  const normCompany = normalizeTerm(company);
  return sectors.some((sector) => {
    if (
      sector.companies.some((c) => {
        const nc = normalizeTerm(c);
        return nc === normCompany || normCompany.includes(nc) || nc.includes(normCompany);
      })
    ) {
      return true;
    }
    return sector.keywords.some((kw) => normCompany.includes(normalizeTerm(kw)));
  });
}

export function detectPrimaryCategoryFromTitle(title: string): CompanyCategory | null {
  const t = title.trim();
  if (t.includes('공기업') || t.includes('공공')) return 'publicSector';
  if (t.includes('금융')) return 'finance';
  if (t.includes('대기업')) return 'major';
  return null;
}

export function getCategoryKoreanLabel(category: CompanyCategory): string {
  switch (category) {
    case 'major':
      return '대기업';
    case 'publicSector':
      return '공기업';
    case 'finance':
      return '금융권';
  }
}

export function applyRolePresetToCoach(
  coach: CoachProfile,
  role: CoachRolePreset
): CoachProfile {
  const updatedIntroLines = coach.introLines.map((line) =>
    line.replace(
      /^(現\s*바로코칭\s+)(대기업|공기업|금융권)\s*대표코치/,
      `$1${role}`
    )
  );
  return {
    ...coach,
    title: role,
    introLines: updatedIntroLines,
  };
}

export function curateCompaniesForCoach(
  coach: CoachProfile,
  globalHighlightRaw: string,
  maxCompanies: number
): CuratedResult {
  const effectiveHighlightRaw = coach.customHighlightOverride.trim() || globalHighlightRaw;
  const keywords = parseHighlightKeywords(effectiveHighlightRaw);
  const primaryCategory = detectPrimaryCategoryFromTitle(coach.title);
  const { tokens: interviewerTokens, matchedTerms: matchedInterviewerTerms } =
    parseInterviewerHistoryTokens(coach.interviewerHistory, keywords);

  // Manual override mode
  if (coach.useManualList && coach.manualCompanyList.trim().length > 0) {
    const manualList = coach.manualCompanyList
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const deduped = Array.from(new Set(manualList));
    const matchedTerms: string[] = [];
    const items: CuratedCompanyItem[] = deduped.map((name) => {
      const isHighlighted = doesCompanyMatchKeywords(name, keywords);
      if (isHighlighted) matchedTerms.push(name);
      return {
        name,
        category: primaryCategory ?? 'major',
        isHighlighted,
        isPeer: false,
        isFamous: TIER_1_FAMOUS.has(name) || TIER_2_FAMOUS.has(name),
      };
    });
    return {
      items,
      matchedKeywords: matchedTerms,
      interviewerTokens,
      matchedInterviewerTerms,
      totalOriginalCount:
        coach.companies.major.length +
        coach.companies.publicSector.length +
        coach.companies.finance.length,
      peerSectorLabel: '직접 편집 모드',
      primaryCategory,
      primaryCategoryCount: items.length,
      supplementedCount: 0,
    };
  }

  // Deduplicate all companies across categories while prioritizing primaryCategory ownership
  const seen = new Set<string>();
  const allEntries: { name: string; category: CompanyCategory; order: number }[] = [];
  let idx = 0;

  const pushList = (list: string[], category: CompanyCategory) => {
    for (const rawName of list) {
      const name = rawName.trim();
      if (!name) continue;
      const key = normalizeTerm(name);
      if (seen.has(key)) continue;
      seen.add(key);
      allEntries.push({ name, category, order: idx++ });
    }
  };

  if (primaryCategory === 'publicSector') {
    pushList(coach.companies.publicSector, 'publicSector');
    pushList(coach.companies.major, 'major');
    pushList(coach.companies.finance, 'finance');
  } else if (primaryCategory === 'finance') {
    pushList(coach.companies.finance, 'finance');
    pushList(coach.companies.publicSector, 'publicSector');
    pushList(coach.companies.major, 'major');
  } else {
    pushList(coach.companies.major, 'major');
    pushList(coach.companies.publicSector, 'publicSector');
    pushList(coach.companies.finance, 'finance');
  }

  const totalOriginalCount = allEntries.length;

  // Detect matched highlighted companies & their industry sectors
  const matchedEntries = allEntries.filter((e) => doesCompanyMatchKeywords(e.name, keywords));
  const sectorSeedTerms = [...keywords, ...matchedEntries.map((m) => m.name)];
  let targetSectors = detectSectorsForTerms(sectorSeedTerms);

  // If no highlight sector matched, use primary role sector to pick smart peers
  if (targetSectors.length === 0 && primaryCategory === 'finance') {
    const finSector = SECTORS.find((s) => s.id === 'finance');
    if (finSector) targetSectors = [finSector];
  } else if (targetSectors.length === 0 && primaryCategory === 'publicSector') {
    const pubSector = SECTORS.find((s) => s.id === 'public-sector');
    if (pubSector) targetSectors = [pubSector];
  }

  const peerSectorLabel = targetSectors.length > 0 ? targetSectors[0].label : null;

  // Score every company for selection priority
  const scored = allEntries.map((entry) => {
    const isHighlighted = doesCompanyMatchKeywords(entry.name, keywords);
    const isPeer = !isHighlighted && isPeerInSectors(entry.name, targetSectors);
    const isTier1 = TIER_1_FAMOUS.has(entry.name);
    const isTier2 = TIER_2_FAMOUS.has(entry.name);

    let score = 0;
    if (isHighlighted) score += 1000;
    if (isPeer) score += 260;
    if (isTier1) score += 150;
    else if (isTier2) score += 95;

    if (entry.name.length <= 7) score += 12;
    else if (entry.name.length >= 12) score -= 18;

    if (primaryCategory && entry.category === primaryCategory) {
      score += 40;
    } else if (entry.category === 'major') {
      score += 25;
    } else if (entry.category === 'finance') {
      score += 15;
    } else {
      score += 10;
    }

    return {
      ...entry,
      isHighlighted,
      isPeer,
      isFamous: isTier1 || isTier2,
      score,
    };
  });

  const limit = Math.max(8, Math.min(maxCompanies, scored.length));
  const selectedMap = new Map<string, (typeof scored)[number]>();

  const addFromPool = (pool: typeof scored, maxToTake: number) => {
    let taken = 0;
    for (const item of pool) {
      if (selectedMap.size >= limit || taken >= maxToTake) break;
      const key = normalizeTerm(item.name);
      if (!selectedMap.has(key)) {
        selectedMap.set(key, item);
        taken++;
      }
    }
  };

  if (primaryCategory) {
    // STRICT ROLE-CATEGORY FIRST:
    // Show ONLY the coach's role category (대기업 / 공기업 / 금융권) when enough exist.
    // Only supplement from other categories if the primary category has fewer items than `limit`.
    const primaryItems = scored.filter((s) => s.category === primaryCategory);
    const fallbackItems = scored.filter((s) => s.category !== primaryCategory);

    const primaryHighlighted = primaryItems.filter((s) => s.isHighlighted);
    const primaryPeers = primaryItems
      .filter((s) => !s.isHighlighted && s.isPeer)
      .sort((a, b) => b.score - a.score || a.order - b.order);
    const primaryRest = primaryItems
      .filter((s) => !s.isHighlighted && !s.isPeer)
      .sort((a, b) => b.score - a.score || a.order - b.order);

    // 1. Primary highlighted items first
    addFromPool(primaryHighlighted, primaryHighlighted.length);

    // 2. Primary peers (up to ~45% of slots)
    const peerQuota = Math.max(4, Math.round(limit * 0.45));
    addFromPool(primaryPeers, peerQuota);

    // 3. Remaining famous & standard items strictly inside primary category
    addFromPool(primaryRest, limit);
    addFromPool(primaryPeers, limit);

    // 4. ONLY IF STILL SHORT (< limit), supplement from other categories
    if (selectedMap.size < limit) {
      const fallbackHighlighted = fallbackItems.filter((s) => s.isHighlighted);
      // For 금융권 대표코치 fallback, prefer finance-sector public institutions (금융감독원, KDB산업은행 등)
      const fallbackRoleSector =
        primaryCategory === 'finance'
          ? SECTORS.filter((s) => s.id === 'finance')
          : targetSectors;
      const fallbackPeers = fallbackItems
        .filter((s) => !s.isHighlighted && isPeerInSectors(s.name, fallbackRoleSector))
        .sort((a, b) => b.score - a.score || a.order - b.order);
      const fallbackRest = fallbackItems
        .filter((s) => !s.isHighlighted)
        .sort((a, b) => b.score - a.score || a.order - b.order);

      addFromPool(fallbackHighlighted, fallbackHighlighted.length);
      addFromPool(fallbackPeers, limit);
      addFromPool(fallbackRest, limit);
    }

    const selected = Array.from(selectedMap.values());
    const primarySelected = selected.filter((s) => s.category === primaryCategory);
    const supplementedSelected = selected.filter((s) => s.category !== primaryCategory);

    const pHighlighted = primarySelected.filter((s) => s.isHighlighted);
    const pPeers = primarySelected
      .filter((s) => !s.isHighlighted && s.isPeer)
      .sort((a, b) => b.score - a.score);
    const pNonPeers = primarySelected
      .filter((s) => !s.isHighlighted && !s.isPeer)
      .sort((a, b) => b.score - a.score);

    const leadCount = Math.min(6, pNonPeers.length);
    const leadFamous = pNonPeers.slice(0, leadCount);
    const restPrimary = pNonPeers.slice(leadCount);
    const prePeers = pPeers.slice(0, Math.min(2, pPeers.length));
    const postPeers = pPeers.slice(prePeers.length);

    const sSorted = supplementedSelected.sort((a, b) => b.score - a.score);

    const ordered = [
      ...leadFamous,
      ...prePeers,
      ...pHighlighted,
      ...postPeers,
      ...restPrimary,
      ...sSorted,
    ];

    const matchedKeywords = ordered.filter((o) => o.isHighlighted).map((h) => h.name);

    return {
      items: ordered.map((s) => ({
        name: s.name,
        category: s.category,
        isHighlighted: s.isHighlighted,
        isPeer: s.isPeer,
        isFamous: s.isFamous,
      })),
      matchedKeywords,
      interviewerTokens,
      matchedInterviewerTerms,
      totalOriginalCount,
      peerSectorLabel,
      primaryCategory,
      primaryCategoryCount: primarySelected.length,
      supplementedCount: supplementedSelected.length,
    };
  }

  // Balanced fallback mode (only used when title doesn't specify 대기업/공기업/금융권)
  const highlightedPool = scored.filter((s) => s.isHighlighted);
  const peerPool = scored
    .filter((s) => !s.isHighlighted && s.isPeer)
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const famousMajorPool = scored
    .filter((s) => !s.isHighlighted && !s.isPeer && s.category === 'major')
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const famousPublicFinancePool = scored
    .filter((s) => !s.isHighlighted && !s.isPeer && s.category !== 'major')
    .sort((a, b) => b.score - a.score || a.order - b.order);

  addFromPool(highlightedPool, highlightedPool.length);
  const peerQuota = Math.max(4, Math.round(limit * 0.4));
  addFromPool(peerPool, peerQuota);
  const publicFinanceQuota = Math.min(5, Math.max(2, Math.round(limit * 0.16)));
  addFromPool(famousPublicFinancePool, publicFinanceQuota);
  addFromPool(famousMajorPool, limit);
  addFromPool(peerPool, limit);
  addFromPool(famousPublicFinancePool, limit);

  const selected = Array.from(selectedMap.values());
  const highlightedItems = selected.filter((s) => s.isHighlighted);
  const peerItems = selected
    .filter((s) => !s.isHighlighted && s.isPeer)
    .sort((a, b) => b.score - a.score);
  const nonPeerMajor = selected
    .filter((s) => !s.isHighlighted && !s.isPeer && s.category === 'major')
    .sort((a, b) => b.score - a.score);
  const nonPeerPublicFinance = selected
    .filter((s) => !s.isHighlighted && !s.isPeer && s.category !== 'major')
    .sort((a, b) => b.score - a.score);

  const leadCount = Math.min(6, nonPeerMajor.length);
  const leadFamous = nonPeerMajor.slice(0, leadCount);
  const restMajor = nonPeerMajor.slice(leadCount);
  const prePeers = peerItems.slice(0, Math.min(2, peerItems.length));
  const postPeers = peerItems.slice(prePeers.length);

  const ordered = [
    ...leadFamous,
    ...prePeers,
    ...highlightedItems,
    ...postPeers,
    ...restMajor,
    ...nonPeerPublicFinance,
  ];

  return {
    items: ordered.map((s) => ({
      name: s.name,
      category: s.category,
      isHighlighted: s.isHighlighted,
      isPeer: s.isPeer,
      isFamous: s.isFamous,
    })),
    matchedKeywords: highlightedItems.map((h) => h.name),
    interviewerTokens,
    matchedInterviewerTerms,
    totalOriginalCount,
    peerSectorLabel,
    primaryCategory: null,
    primaryCategoryCount: ordered.length,
    supplementedCount: 0,
  };
}

function cleanCompanyListString(raw: string): string[] {
  return raw
    .replace(/등\s*다수\.?$/g, '')
    .replace(/외\s*다수\.?$/g, '')
    .split(/[,/\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== '등 다수' && s !== '외 다수');
}

/**
 * Parses raw Korean coach text (same structure as user's prompt) into a structured CoachProfile.
 */
export function parseRawCoachText(rawText: string, existingId?: string): CoachProfile {
  const cleaned = rawText.replace(/^["'\s]+|["'\s]+$/g, '').trim();
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let name = '새 코치';
  let title = '대기업 대표코치';

  if (lines.length > 0) {
    const firstLine = lines[0].replace(/^["']|["']$/g, '').trim();
    const parts = firstLine.split(/\s+/);
    if (parts.length >= 2) {
      name = parts[0];
      title = parts.slice(1).join(' ');
    } else if (parts.length === 1) {
      name = parts[0];
    }
  }

  const introLines: string[] = [];
  let major: string[] = [];
  let publicSector: string[] = [];
  let finance: string[] = [];
  const interviewerLines: string[] = [];

  type Section = 'intro' | 'companies' | 'interviewer';
  let section: Section = 'intro';

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    if (/^\*?\s*소개/.test(line)) {
      section = 'intro';
      continue;
    }
    if (/^\*?\s*합격자/.test(line)) {
      section = 'companies';
      continue;
    }
    if (/^\*?\s*면접관/.test(line)) {
      section = 'interviewer';
      continue;
    }

    if (/^대기업\s*[:：]/.test(line)) {
      section = 'companies';
      major = [...major, ...cleanCompanyListString(line.replace(/^대기업\s*[:：]\s*/, ''))];
      continue;
    }
    if (/^공기업\s*[:：]/.test(line)) {
      section = 'companies';
      publicSector = [
        ...publicSector,
        ...cleanCompanyListString(line.replace(/^공기업\s*[:：]\s*/, '')),
      ];
      continue;
    }
    if (/^금융권\s*[:：]/.test(line)) {
      section = 'companies';
      finance = [...finance, ...cleanCompanyListString(line.replace(/^금융권\s*[:：]\s*/, ''))];
      continue;
    }

    if (section === 'intro') {
      introLines.push(line);
    } else if (section === 'interviewer') {
      interviewerLines.push(line);
    } else if (section === 'companies') {
      // Unlabeled company line falls back to major
      major = [...major, ...cleanCompanyListString(line)];
    }
  }

  return {
    id: existingId || `coach-${Date.now()}`,
    name,
    title,
    bannerTitle: '합격자 배출 및 코칭기업',
    endingSuffix: '등 다수',
    silhouette: 'male',
    photoDataUrl: null,
    photoZoom: 1,
    photoOffsetY: 0,
    introLines: introLines.length > 0 ? introLines : ['現 바로코칭 대기업 대표코치'],
    interviewerHistory: interviewerLines.join(', '),
    includeInterviewerInCard: false,
    companies: {
      major,
      publicSector,
      finance,
    },
    useManualList: false,
    manualCompanyList: '',
    customHighlightOverride: '',
  };
}
