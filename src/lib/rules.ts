import { ViolationItem, RequiredCheck, RuleCheckResult, Medium } from './types';

interface Rule {
  id: string;
  pattern: RegExp;
  title: string;
  description: string;
  category: string;
  severity: 'critical' | 'warning';
  law?: string;
  suggestion?: string;
}

// =====================================================
// 1. 법정 금지사항 (식품표시광고법 제8조 — 8대 카테고리)
// =====================================================
const PROHIBITED_RULES: Rule[] = [

  // ── [카테고리 1] 질병 예방·치료 효능 암시 ──
  {
    id: 'dis-01',
    pattern: /(암|당뇨|고혈압|고지혈증|관절염|치매|아토피|비염|탈모|불면증|당뇨병|심장병|뇌졸중)\s*(치료|예방|완치|개선|치유|낫|없애)/gi,
    title: '질병 치료·예방 효능 암시',
    description: '건강기능식품은 질병 치료·예방 효능을 주장할 수 없습니다. 식약처 인정 기능성 문구만 허용됩니다.',
    category: '질병치료효능',
    severity: 'critical',
    law: '건강기능식품법 제18조, 식품표시광고법 제8조',
    suggestion: '"~에 도움을 줄 수 있음 (식약처 인정)" 형태의 기능성 문구로 교체하세요.',
  },
  {
    id: 'dis-02',
    pattern: /(~에\s*좋다|~을\s*예방한다|~을\s*치료|~에\s*효과적|특효|명약|약효)/gi,
    title: '질병 효능 암시 표현',
    description: '"~에 좋다", "특효" 등 질병과 연결된 효능 암시 표현은 금지됩니다.',
    category: '질병치료효능',
    severity: 'critical',
    law: '건강기능식품법 제18조',
    suggestion: '식약처 인정 기능성 문구 범위 내에서만 표현하세요.',
  },
  {
    id: 'dis-03',
    pattern: /(염증\s*(제거|억제|박멸)|바이러스\s*(박멸|제거|사멸)|혈관\s*(청소|정화|뚫어)|독소\s*(배출|제거|해독))/gi,
    title: '질병 치료 암시 (의학적 표현)',
    description: '"염증 제거", "바이러스 박멸" 등 의학적 치료 행위를 암시하는 표현은 금지됩니다.',
    category: '질병치료효능',
    severity: 'critical',
    law: '건강기능식품법 제18조',
  },

  // ── [카테고리 2] 의약품 오인 표현 ──
  {
    id: 'med-01',
    pattern: /(치료제|처방|임상\s*(시험|결과|데이터)|의학적으로\s*(증명|입증|확인)|약리작용|의약|투약|용법\s*용량)/gi,
    title: '의약품 오인 표현',
    description: '"치료제", "처방", "임상 입증" 등 의약품으로 오인될 수 있는 표현은 금지됩니다.',
    category: '의약품오인',
    severity: 'critical',
    law: '식품표시광고법 제8조 제1항',
    suggestion: '의약품 관련 용어를 모두 삭제하고 식약처 인정 기능성 문구로 대체하세요.',
  },
  {
    id: 'med-02',
    pattern: /(복용\s*후\s*\d+일\s*만에|\d+일\s*복용으로\s*(치료|완치|회복))/gi,
    title: '치료 기간 명시 (의약품 오인)',
    description: '특정 복용 기간 후 치료·완치를 명시하는 표현은 의약품으로 오인시킬 수 있습니다.',
    category: '의약품오인',
    severity: 'critical',
    law: '식품표시광고법 제8조 제1항',
  },

  // ── [카테고리 3] 건기식 지위 오인 ──
  {
    id: 'sta-01',
    pattern: /(일반\s*식품|일반식품).*(건강\s*기능|기능성|인증\s*제품)/gi,
    title: '건기식 지위 오인',
    description: '일반 식품을 건강기능식품처럼 오인하게 하는 표현은 금지됩니다.',
    category: '건기식지위오인',
    severity: 'critical',
    law: '식품표시광고법 제8조',
  },

  // ── [카테고리 4] 거짓·과장 표현 ──
  {
    id: 'exa-01',
    pattern: /100\s*%\s*(효과|성공|개선|만족|흡수|차단|분해)/gi,
    title: '100% 효과 과장',
    description: '"100% 효과/성공" 등 절대적 수치의 효과 보장은 금지됩니다.',
    category: '거짓과장',
    severity: 'critical',
    law: '식품표시광고법 제8조 제1항',
    suggestion: '실증 가능한 수치로 대체하거나 삭제하세요.',
  },
  {
    id: 'exa-02',
    pattern: /(완전히|완벽하게|즉각|즉시|반드시|무조건|절대)\s*(효과|개선|치료|낫|사라|없어|빠지|줄어)/gi,
    title: '확정적 과장 표현',
    description: '"완전히", "즉각", "반드시" 등 절대적 효과를 주장하는 표현은 금지됩니다.',
    category: '거짓과장',
    severity: 'critical',
    law: '식품표시광고법 제8조 제1항',
  },
  {
    id: 'exa-03',
    pattern: /\d+일\s*만에\s*(살|체중|지방|뱃살|복부)\s*(빠|감소|줄|없어)/gi,
    title: '단기 체중감량 과장',
    description: 'N일 만에 체중·지방 감소를 주장하는 표현은 과장 광고에 해당합니다.',
    category: '거짓과장',
    severity: 'critical',
    law: '식품표시광고법 제8조',
  },
  {
    id: 'exa-04',
    pattern: /(기적|마법|신비|놀라운\s*효과|믿을\s*수\s*없는)/gi,
    title: '기적·마법 표현',
    description: '"기적", "마법" 등 비과학적 과장 표현은 금지됩니다.',
    category: '거짓과장',
    severity: 'critical',
    law: '식품표시광고법 제8조',
  },

  // ── [카테고리 5] 소비자 기만 ──
  {
    id: 'dec-01',
    pattern: /(과학적\s*근거|논문\s*입증|SCI\s*논문|세계적으로\s*인정).*(비공식|미인증|자체)/gi,
    title: '허위 과학적 근거 주장',
    description: '실제 공인된 근거 없이 과학적 증거를 주장하는 것은 소비자 기만에 해당합니다.',
    category: '소비자기만',
    severity: 'critical',
    law: '식품표시광고법 제8조 제2항',
  },
  {
    id: 'dec-02',
    pattern: /(의사|전문의|교수|박사)\s*(추천|인증|처방|권유|보증)/gi,
    title: '의료인 추천·보증 표현',
    description: '의사·전문의 추천·인증 표현은 의약품 오인 및 소비자 기만에 해당할 수 있습니다.',
    category: '소비자기만',
    severity: 'critical',
    law: '식품표시광고법 제8조',
    suggestion: '의료인 추천 표현을 삭제하고 식약처 인정 기능성으로 대체하세요.',
  },

  // ── [카테고리 6] 타 브랜드/제품 비방 ──
  {
    id: 'def-01',
    pattern: /(타\s*(사|브랜드|제품|회사)|경쟁\s*(사|브랜드|제품)|다른\s*제품)\s*(보다|과\s*달리|는\s*달리).*(효과|함량|품질|성분|흡수)/gi,
    title: '타 브랜드 비교 비방',
    description: '타사 제품 대비 우월함을 주장하는 비방 표현은 금지됩니다.',
    category: '타브랜드비방',
    severity: 'critical',
    law: '식품표시광고법 제8조 제3항',
    suggestion: '자사 제품의 장점만 객관적으로 서술하세요.',
  },

  // ── [카테고리 7] 근거 없는 비교 광고 ──
  {
    id: 'cmp-01',
    pattern: /(업계\s*(최고|1위|최초|최다|유일)|국내\s*1위|판매\s*1위|No\.?\s*1|넘버\s*원)/gi,
    title: '근거 없는 업계 최고·1위',
    description: '"업계 최고", "국내 1위" 등 객관적 근거 없는 비교 표현은 금지됩니다.',
    category: '근거없는비교',
    severity: 'critical',
    law: '식품표시광고법 제8조 제3항',
    suggestion: '공신력 있는 기관의 공식 인증/수상 사실만 출처와 함께 표기하세요.',
  },
  {
    id: 'cmp-02',
    pattern: /타사\s*대비\s*\d+\s*(배|%)\s*(더|이상|높은|강한|많은)/gi,
    title: '타사 대비 배수 비교',
    description: '"타사 대비 N배" 등 실증되지 않은 배수 비교는 금지됩니다.',
    category: '근거없는비교',
    severity: 'critical',
    law: '식품표시광고법 제8조 제3항',
  },

  // ── [카테고리 8] 사행심 조장 ──
  {
    id: 'gam-01',
    pattern: /(무료\s*(증정|지급|배포)|당첨|추첨|경품).*(100%|전원|무조건|반드시)/gi,
    title: '사행심 조장 (전원 당첨)',
    description: '"전원 당첨", "100% 증정" 등 사행심을 조장하는 표현은 금지됩니다.',
    category: '사행심조장',
    severity: 'critical',
    law: '식품표시광고법 제8조',
  },
];

// =====================================================
// 2. 주의 표현 규칙 (식약처 인정 기능성 문구 위반)
// =====================================================
const WARNING_RULES: Rule[] = [
  // 식약처 인정 기능성 문구 순화 필요
  {
    id: 'wf-01',
    pattern: /(면역력|면역\s*기능)\s*(강화|증강|향상|올려|높여|키워)/gi,
    title: '면역 기능 표현 주의',
    description: '"면역력 강화"는 금지 표현입니다. 식약처 인정 문구로 교체가 필요합니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "면역 기능에 도움을 줄 수 있음 (식약처 인정)"',
  },
  {
    id: 'wf-02',
    pattern: /피로\s*(회복|완전|제거|해소|싹|완전히)/gi,
    title: '피로 회복 표현 주의',
    description: '"피로 회복"은 치료 암시로 금지됩니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "피로 개선에 도움을 줄 수 있음 (식약처 인정)"',
  },
  {
    id: 'wf-03',
    pattern: /(체지방|지방|뱃살)\s*(감소|제거|분해|빠지|없애|태워)/gi,
    title: '체지방 감소 표현 주의',
    description: '"체지방 제거/분해" 등은 과장 표현입니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "체지방 감소에 도움을 줄 수 있음 (식약처 인정)"',
  },
  {
    id: 'wf-04',
    pattern: /(혈행|혈액\s*순환|혈액\s*흐름)\s*(개선|원활|좋게|향상|촉진)/gi,
    title: '혈행 개선 표현 주의',
    description: '"혈액 순환 촉진" 등은 순화가 필요합니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "혈행 개선에 도움을 줄 수 있음 (식약처 인정)"',
  },
  {
    id: 'wf-05',
    pattern: /(눈|시력|눈건강)\s*(좋아|개선|향상|회복|보호)/gi,
    title: '눈 건강 표현 주의',
    description: '"눈이 좋아진다" 등은 금지됩니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "눈 건강에 도움을 줄 수 있는 루테인 함유"',
  },
  {
    id: 'wf-06',
    pattern: /(뼈|골밀도|칼슘\s*흡수)\s*(튼튼|강화|향상|좋게)/gi,
    title: '뼈 건강 표현 주의',
    description: '"뼈를 튼튼하게" 등은 순화가 필요합니다.',
    category: '기능성문구',
    severity: 'warning',
    suggestion: '→ "뼈 건강에 도움을 줄 수 있음 (칼슘 함유)"',
  },
  // 사회적 증거 실증 주의
  {
    id: 'sp-01',
    pattern: /(누적\s*판매|재구매율|고객\s*만족도|소비자\s*만족)\s*\d+/gi,
    title: '사회적 증거 실증 출처 필요',
    description: '누적 판매·재구매율 수치는 집계 기간과 출처를 반드시 명시해야 합니다.',
    category: '사회적증거',
    severity: 'warning',
    suggestion: '수치 옆에 집계 기간(예: 2024년 기준)과 출처를 명시하세요.',
  },
  // 과장 수식어
  {
    id: 'warn-ex-01',
    pattern: /(획기적|혁신적|기적같은|놀라운)\s*(성분|효과|원료|결과)/gi,
    title: '과장 수식어',
    description: '"획기적", "기적같은" 등 근거 없는 과장 수식어는 주의가 필요합니다.',
    category: '과장표현',
    severity: 'warning',
    suggestion: '사실 기반의 중립적 표현으로 교체하세요.',
  },
  // 통계 수치 근거 요청
  {
    id: 'warn-stat-01',
    pattern: /\d+\s*%\s*(개선|향상|증가|감소|효과|만족)/gi,
    title: '퍼센트 수치 표현',
    description: '퍼센트 수치는 실증 근거(출처·기간·대상)가 없으면 허위광고가 될 수 있습니다.',
    category: '통계표현',
    severity: 'warning',
    suggestion: '출처와 조사 기간을 함께 표기하거나 삭제하세요.',
  },
];

// =====================================================
// 3. 매체별 특화 규칙
// =====================================================
const NAVER_SPECIFIC_RULES: Rule[] = [
  {
    id: 'naver-01',
    pattern: /건\s*심\s*(제|[0-9]{4})/gi,
    title: 'KHFF 심의필 번호 형식 확인',
    description: '네이버 광고에는 KHFF(한국건강기능식품협회) 심의필 번호 표기가 권장됩니다.',
    category: 'KHFF심의필',
    severity: 'warning',
    suggestion: '심의필 번호 형식을 "건심 제20XX-XXXX호" 형식으로 정확히 표기하세요.',
  },
];

// =====================================================
// 필수 표기 사항 체크
// =====================================================
const REQUIRED_ITEMS = [
  {
    id: 'req-functional',
    name: '식약처 인정 기능성 문구',
    description: '"~에 도움을 줄 수 있음" 형태의 식약처 인정 기능성 문구 포함 여부',
    check: (text: string) => /도움을\s*줄\s*수\s*있/gi.test(text),
    required: false,
  },
];

// =====================================================
// 분석 실행 함수
// ==========================================
export function runRuleCheck(
  text: string,
  medium: Medium | string
): RuleCheckResult {
  const violations: ViolationItem[] = [];
  const warnings: ViolationItem[] = [];

  for (const rule of PROHIBITED_RULES) {
    const matches = text.match(rule.pattern);
    if (matches) {
      violations.push({
        id: rule.id,
        severity: 'critical',
        category: rule.category,
        title: rule.title,
        description: rule.description,
        matchedText: [...new Set(matches)].join(', '),
        law: rule.law,
        suggestion: rule.suggestion,
      });
    }
  }

  for (const rule of WARNING_RULES) {
    const matches = text.match(rule.pattern);
    if (matches) {
      warnings.push({
        id: rule.id,
        severity: 'warning',
        category: rule.category,
        title: rule.title,
        description: rule.description,
        matchedText: [...new Set(matches)].join(', '),
        suggestion: rule.suggestion,
      });
    }
  }

  if (medium === 'naver') {
    for (const rule of NAVER_SPECIFIC_RULES) {
      const matches = text.match(rule.pattern);
      if (matches) {
        warnings.push({
          id: rule.id,
          severity: 'warning',
          category: rule.category,
          title: rule.title,
          description: rule.description,
          matchedText: [...new Set(matches)].join(', '),
          suggestion: rule.suggestion,
        });
      }
    }
  }

  const requiredChecks: RequiredCheck[] = REQUIRED_ITEMS.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    passed: item.check(text),
    required: item.required,
  }));

  let score = 100;
  score -= violations.length * 15;
  score -= warnings.length * 5;
  const failedRequired = requiredChecks.filter((c) => c.required && !c.passed);
  score -= failedRequired.length * 10;
  score = Math.max(0, Math.min(100, score));

  return { violations, warnings, requiredChecks, score };
}

export { PROHIBITED_RULES, WARNING_RULES, NAVER_SPECIFIC_RULES };
