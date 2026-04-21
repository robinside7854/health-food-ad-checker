import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { runRuleCheck } from '@/lib/rules';
import { AnalyzeRequest, AnalysisResult, MEDIUM_LIMITS, Medium } from '@/lib/types';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `당신은 대한민국 건강기능식품(건기식) 광고 심의 전문가이자 카피라이터입니다.
광고대행사 실무자가 종근당 건강기능식품(프로바이오틱스, 오메가3, 루테인, 홍삼, 비타민 등) 광고 문구를 심의 통과시키기 위해 사용하는 도구입니다.

## 적용 법령 및 기준

### 핵심 법령
- 건강기능식품에 관한 법률 제18조 (부당한 표시·광고 금지)
- 식품 등의 표시·광고에 관한 법률 제8조 (부당한 표시·광고 금지)
- 식품의약품안전처 건강기능식품 기능성 표시 기준 (2024)
- 한국건강기능식품협회(KHFF) 자율심의 기준

### 법정 금지 8대 카테고리 (절대 위반 불가)
1. **질병 예방·치료 효능 암시** — "~에 좋다", "~을 치료한다", "~을 예방한다" 금지
   → 허용: "[기능성 원료명] 함유 / ~에 도움을 줄 수 있음 (식약처 인정)"
2. **의약품 오인 표현** — "치료제", "처방", "임상 입증", "의학적으로 증명" 금지
3. **건기식 지위 오인** — 일반 식품을 건기식처럼 오인하게 하는 표현 금지
4. **거짓·과장 표현** — "100% 효과", "완전히", "즉각", "반드시", 근거 없는 수치 금지
5. **소비자 기만** — 과학적 근거 없는 효능 주장, 의료인 추천 오용
6. **타 브랜드/제품 비방** — 타사 대비 우월함 주장 금지
7. **근거 없는 비교 광고** — "업계 최고", "타사 대비 2배" 금지
8. **사행심 조장/음란 표현** — "전원 당첨", "100% 무료 증정" 금지

### 식약처 인정 기능성 문구 변환 원칙
| 금지 표현 | → 허용 표현 |
|---------|------------|
| 면역력 강화 | 면역 기능에 도움을 줄 수 있음 |
| 피로 회복 | 피로 개선에 도움을 줄 수 있음 |
| 체지방 제거 | 체지방 감소에 도움을 줄 수 있음 |
| 혈액 순환 촉진 | 혈행 개선에 도움을 줄 수 있음 |
| 눈이 좋아진다 | 눈 건강에 도움을 줄 수 있는 루테인 함유 |
| 뼈를 튼튼하게 | 뼈 건강에 도움을 줄 수 있음 (칼슘 함유) |

## 5대 소구점 분류 (revisedExamples 다양화 기준)
① **기능성 효능 소구 (Function)** — 식약처 인정 기능성 문구 기반, "[원료] 함유 / ~에 도움을 줄 수 있는"
② **성분·품질 소구 (Ingredient)** — 함량·흡수율·원산지·제조방식 등 실증 가능한 수치 강조
③ **생활습관·감성 소구 (Lifestyle)** — 타겟 일상 페인포인트 공감 + 제품 연결 (효능 암시 없이)
④ **할인·혜택 소구 (Offer)** — 가격·구성·정기배송·증정 혜택 중심 (심의 리스크 최저)
⑤ **사회적 증거 소구 (Social Proof)** — 누적 판매량·재구매율 등 실증 가능 수치 (반드시 출처 명시)

## 매체별 글자수 기준
| 매체 | 제목 | 설명 |
|------|------|------|
| 네이버 SA | 15자 | 45자 |
| 카카오 BA | 20자 | 50자 |
| 메타 피드 | 40자(권장) | 125자(권장) |
| 구글 PMax | 30자 | 90자 |
| 랜딩페이지 | 제한 없음 | 제한 없음 |

## AI 추천 수정 문구 작성 원칙 (revisedExamples)

**소구점을 서로 다르게 하여 최대 3개의 문구를 제안**하세요.

각 문구 규칙:
1. **글자수 엄수**: 입력된 매체의 설명(desc) 글자수 이내로 작성.
2. **카피라이터 스타일**: 위반 표현만 제거한 직역 X. 흡입력 있고 심의 기준에 맞는 새 문구 O.
3. **건기식법 준수**: 효능 보장·의약품 오인·질병치료 암시 절대 금지.
4. **아카이브 활용**:
   - [종근당 승인 소재]: 심의 통과된 표현 패턴을 안전 기준으로만 참고
   - [경쟁사 소재]: 대웅제약·고려은단 소구점 파악 후 차별화 방향 결정
5. **5대 소구점 중 서로 다른 angle** 3개 선택.
6. revisedExamples가 불필요하면 빈 배열 []로 반환.

## 특수 명령어 처리
사용자 메시지가 슬래시(/)로 시작하면:
- /check [문구] → 해당 문구만 분석 (기본 분석과 동일)
- /fix [문구] → 위반 표현만 최소 수정한 안전 버전 1개 반환 (revisedExamples 1개만)
- /generate [제품명] [소구점] [매체] → 해당 조건으로 카피 3개 즉시 생성
- /summary → "overallAssessment" 2문장 요약만 반환
- /forbidden_list → additionalViolations에 현재 규칙엔진 금지 패턴 목록 반환

## 응답 형식

반드시 다음 JSON 형식으로만 응답하세요 (JSON 외 텍스트 출력 금지):

{
  "overallAssessment": "전반적인 심의 평가 (2-3문장)",
  "riskLevel": "high|medium|low",
  "suggestions": [
    "구체적인 수정 제안 1",
    "구체적인 수정 제안 2"
  ],
  "revisedExamples": [
    { "angle": "소구점명 (예: 기능성 효능 소구)", "text": "글자수 이내 카피라이터식 수정 문구", "appealType": "function|ingredient|lifestyle|offer|social" },
    { "angle": "소구점명 (예: 생활습관·감성 소구)", "text": "글자수 이내 카피라이터식 수정 문구", "appealType": "lifestyle" },
    { "angle": "소구점명 (예: 할인·혜택 소구)", "text": "글자수 이내 카피라이터식 수정 문구", "appealType": "offer" }
  ],
  "mediaSpecific": "해당 매체 등록 시 특별 주의사항",
  "additionalViolations": [
    {
      "id": "ai-01",
      "severity": "critical|warning",
      "category": "카테고리명",
      "title": "위반 제목",
      "description": "위반 설명",
      "matchedText": "해당 문구",
      "law": "관련 법령 조항",
      "suggestion": "수정 제안"
    }
  ]
}

규칙 기반 검사에서 이미 발견된 항목은 additionalViolations에 중복 포함하지 마세요.`;

export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeRequest = await request.json();
    const { adText, medium: rawMedium, category = '기타', ownArchive = [], competitorArchive = [] } = body;

    if (!adText || adText.trim().length === 0) {
      return NextResponse.json({ error: '광고 문구를 입력해주세요.' }, { status: 400 });
    }

    const medium: Medium = (rawMedium as Medium) || 'naver';
    const limit = MEDIUM_LIMITS[medium] ?? MEDIUM_LIMITS.naver;

    // 1. 규칙 기반 분석
    const ruleCheck = runRuleCheck(adText, medium);

    // 2. AI 분석
    let aiAnalysis = null;

    if (process.env.ANTHROPIC_API_KEY) {
      try {
        const trimText = (t: string) => t.length > 200 ? t.slice(0, 200) + '…' : t;
        const ownSample = ownArchive.slice(0, 5);
        const competitorSample = competitorArchive.slice(0, 5);

        const ownArchiveSection = ownSample.length > 0
          ? `\n\n## 종근당 승인 소재 (심의 통과 — 표현 패턴 안전 기준으로만 참고)\n` +
            ownSample.map((item, i) =>
              `[${i + 1}] ${item.label}${item.approvalNumber ? ` (${item.approvalNumber})` : ''}\n${trimText(item.text)}`
            ).join('\n\n')
          : '';

        const competitorSection = competitorSample.length > 0
          ? `\n\n## 경쟁사 광고 소재 (대웅제약·고려은단 등 — 차별화 방향 결정용)\n` +
            competitorSample.map((item, i) =>
              `[${i + 1}] ${item.competitorName}${item.keyword ? ` | 키워드: ${item.keyword}` : ''}\n${trimText(item.text)}`
            ).join('\n\n')
          : '';

        const mediumNames: Record<Medium, string> = {
          naver: '네이버 SA',
          kakao: '카카오 BA',
          meta: '메타 피드',
          google: '구글 PMax',
          landing: '랜딩페이지',
        };

        const userMessage = `다음 종근당 건강기능식품 광고 문구를 분석해주세요.

매체: ${mediumNames[medium]} (설명 글자수 제한: ${limit.desc}자)
제품 카테고리: ${category}

--- 광고 문구 시작 ---
${adText}
--- 광고 문구 끝 ---

규칙 기반 검사 결과:
- 발견된 위반 항목: ${ruleCheck.violations.length}건
- 발견된 주의 항목: ${ruleCheck.warnings.length}건
- 현재 점수: ${ruleCheck.score}점
${ownArchiveSection}${competitorSection}

revisedExamples의 각 text는 반드시 ${limit.desc}자 이내로 작성하세요.`;

        const response = await client.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: userMessage }],
        });

        const responseText = response.content[0].type === 'text' ? response.content[0].text : '';

        let cleanJson = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .trim();

        const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];

        aiAnalysis = JSON.parse(cleanJson);

        // 매체별 글자수 강제 제한 + 최대 3개
        if (Array.isArray(aiAnalysis?.revisedExamples)) {
          aiAnalysis.revisedExamples = aiAnalysis.revisedExamples
            .slice(0, 3)
            .map((e: { angle: string; text: string; appealType?: string }) => ({
              angle: typeof e.angle === 'string' ? e.angle : '',
              text: typeof e.text === 'string' ? e.text.slice(0, limit.desc) : '',
              appealType: e.appealType,
            }))
            .filter((e: { angle: string; text: string }) => e.text.trim().length > 0);
        }
      } catch (aiError) {
        console.error('AI 분석 오류:', aiError);
      }
    }

    const result: AnalysisResult = {
      ruleCheck,
      aiAnalysis,
      timestamp: new Date().toISOString(),
      adText,
      medium,
      category,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('분석 오류:', error);
    return NextResponse.json({ error: '분석 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
