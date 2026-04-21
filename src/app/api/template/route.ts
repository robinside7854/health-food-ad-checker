import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `당신은 네이버 검색광고 카피라이터이자 건강기능식품 광고 심의 전문가입니다.
종근당 건강기능식품의 네이버 파워링크 KHFF 심의특화소재를 작성합니다.

## 실제 네이버 대시보드 소재 규격 (정확히 준수)
- 제목: 최대 15자 (띄어쓰기·특수문자 포함)
- 설명: 최대 45자 (띄어쓰기·특수문자 포함) — 설명은 1개만 존재
- 태그: 최대 3개, 각 태그 최대 6자
- 심의필 번호: "건심 제XXXX호" 형식, 최대 14자

## 건기식 광고 금지 규정 (반드시 준수)
- "완치", "100% 효과", "부작용 없음" 등 효과 보장 표현 금지
- "국내 최초", "최고", "최다" 등 근거 없는 최고급 표현 금지
- 질병 치료·예방 효능 표방 금지
- 타 브랜드 비교·비방 금지
- 공포심 유발 표현 금지
- 의약품 오인 표현 금지

## 좋은 소재 작성 원칙
- 제목: 브랜드명 또는 기능성 원료명 포함, 신뢰감 있는 표현
- 설명: 식약처 인정 기능성 + 안전성 강조 + 면책 표현(개인차 있음 등)
- 태그: 사람들이 실제로 검색할 키워드 (원료명, 기능성 등) 6자 이내
- "식약처 인정", "기능성 원료 함유", "전문가 추천" 등 신뢰 표현 활용

## 응답 형식 (JSON만 출력, 다른 텍스트 절대 금지)

{
  "title": "제목 (반드시 15자 이하)",
  "description": "설명 (반드시 45자 이하)",
  "tags": ["태그1 (6자이하)", "태그2 (6자이하)", "태그3 (6자이하)"],
  "warnings": ["주의사항1", "주의사항2"],
  "alternatives": [
    {
      "title": "대안 제목1 (15자이하)",
      "description": "대안 설명1 (45자이하)",
      "tags": ["태그1", "태그2", "태그3"]
    },
    {
      "title": "대안 제목2 (15자이하)",
      "description": "대안 설명2 (45자이하)",
      "tags": ["태그1", "태그2", "태그3"]
    }
  ]
}

글자수를 절대 초과하지 마세요. 특히 제목 15자, 설명 45자, 태그 6자를 엄수하세요.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clinicName, procedure, mainMessage, reviewNumber, displayUrl, phone, speciality, creativeType } = body;

    if (!clinicName || !procedure) {
      return NextResponse.json({ error: '브랜드명과 제품명은 필수입니다.' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(buildFallbackTemplate(body));
    }

    const userMessage = `다음 종근당 건강기능식품 정보로 네이버 파워링크 KHFF 심의특화소재 (${creativeType || '기본형'})를 작성해주세요.

브랜드명: ${clinicName}
제품/기능성 원료명: ${procedure}
핵심 메시지: ${mainMessage || '(없음)'}
특장점 키워드: ${speciality || '(없음)'}
심의필 번호: ${reviewNumber || '(미입력)'}
표시 URL: ${displayUrl || '(없음)'}
대표 전화: ${phone || '(없음)'}

필수 조건:
1. 제목 반드시 15자 이하 (초과 절대 금지)
2. 설명 반드시 45자 이하 (초과 절대 금지)
3. 태그 각각 6자 이하, 3개 제안
4. 건기식 광고 금지 표현 사용 금지
5. 대안 소재 2개 추가 제공`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(clean);

    // 글자수 초과 안전장치
    result.title = (result.title || '').slice(0, 15);
    result.description = (result.description || '').slice(0, 45);
    result.tags = (result.tags || []).slice(0, 3).map((t: string) => t.slice(0, 6));
    if (result.alternatives) {
      result.alternatives = result.alternatives.map((a: { title: string; description: string; tags: string[] }) => ({
        title: (a.title || '').slice(0, 15),
        description: (a.description || '').slice(0, 45),
        tags: (a.tags || []).slice(0, 3).map((t: string) => t.slice(0, 6)),
      }));
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('템플릿 생성 오류:', error);
    return NextResponse.json({ error: '소재 생성 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

function buildFallbackTemplate(input: {
  clinicName: string;
  procedure: string;
  reviewNumber?: string;
}) {
  const { clinicName, procedure } = input;
  return {
    title: `${clinicName} ${procedure}`.slice(0, 15),
    description: `식약처 인정 ${procedure} 함유·건기식 전문 상담`.slice(0, 45),
    tags: [procedure.slice(0, 6), '건기식', '기능성'].map(t => t.slice(0, 6)),
    warnings: ['Vercel 환경변수에 ANTHROPIC_API_KEY를 설정하면 AI 생성이 활성화됩니다.'],
    alternatives: [
      {
        title: `${procedure} 건강기능식품`.slice(0, 15),
        description: `식약처 인정 기능성 ${procedure} 함유 제품`.slice(0, 45),
        tags: [procedure.slice(0, 6), '식약처인정', '기능성'].map(t => t.slice(0, 6)),
      },
    ],
  };
}
