import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { MEDIUM_LIMITS, Medium } from '@/lib/types';

export interface CopyVariation {
  angle: string;
  text: string;
  appealType: 'function' | 'ingredient' | 'lifestyle' | 'offer' | 'social';
}

export async function POST(req: NextRequest) {
  const { adText, medium: rawMedium } = await req.json();
  if (!adText?.trim()) return NextResponse.json({ error: '문구가 없습니다.' }, { status: 400 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: 'API 키 없음' }, { status: 500 });

  const medium: Medium = (rawMedium as Medium) || 'naver';
  const limit = MEDIUM_LIMITS[medium] ?? MEDIUM_LIMITS.naver;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  try {
    const res = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 600,
      messages: [{
        role: 'user',
        content: `다음 종근당 건강기능식품 광고 문구를 5대 소구점별로 각 1개씩 총 5개 베리에이션을 만들어주세요.

규칙:
1. 각 문구는 반드시 ${limit.desc}자 이내 (${medium} 기준)
2. 아래 5대 소구점을 각각 하나씩 사용
3. 건기식법 준수: 질병치료·의약품오인·효능보장 표현 절대 금지
4. 식약처 인정 기능성 문구("~에 도움을 줄 수 있음") 우선 활용
5. 반드시 JSON 배열만 출력 (설명 없이)

5대 소구점:
① 기능성 효능 소구 (function) — 식약처 인정 기능성 문구 기반
② 성분·품질 소구 (ingredient) — 함량·흡수율·원산지
③ 생활습관·감성 소구 (lifestyle) — 일상 페인포인트 공감
④ 할인·혜택 소구 (offer) — 가격·구성·혜택 중심
⑤ 사회적 증거 소구 (social) — 판매량·재구매율 (출처 있는 수치만)

원문: ${adText}

출력 형식:
[
  {"angle": "기능성 효능 소구", "text": "...", "appealType": "function"},
  {"angle": "성분·품질 소구", "text": "...", "appealType": "ingredient"},
  {"angle": "생활습관·감성 소구", "text": "...", "appealType": "lifestyle"},
  {"angle": "할인·혜택 소구", "text": "...", "appealType": "offer"},
  {"angle": "사회적 증거 소구", "text": "...", "appealType": "social"}
]`,
      }],
    });

    const raw = res.content[0].type === 'text' ? res.content[0].text : '';
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('JSON 파싱 실패');

    const variations: CopyVariation[] = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ variations: variations.slice(0, 5) });
  } catch (err) {
    console.error('[copy-variations]', err);
    return NextResponse.json({ error: '베리에이션 생성 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
