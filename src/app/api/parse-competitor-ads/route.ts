import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  try {
    const { rawText, ownBrands } = await req.json();
    if (!rawText?.trim()) {
      return NextResponse.json({ error: '텍스트를 입력해주세요.' }, { status: 400 });
    }

    const ownBrandList: string[] = Array.isArray(ownBrands) && ownBrands.length > 0
      ? ownBrands
      : [];

    const ownBrandClause = ownBrandList.length > 0
      ? `
자사/경쟁사 분류:
- 각 광고의 브랜드명이 아래 자사 브랜드에 해당하면 type을 "own"으로, 그 외는 "competitor"로 분류하세요.
- 자사 브랜드: ${ownBrandList.join(', ')}
- 브랜드명이 정확히 일치하지 않아도 포함 관계면 own으로 분류 (예: "종근당 오메가3" → own, "락토핏 골드" → own)
`
      : `
- type 필드는 모두 "competitor"로 설정하세요.
`;

    const prompt = `아래는 네이버 등 검색 결과 페이지에서 복사한 건기식 광고 텍스트입니다.

UI 잡음(favicon, 링크이미지, 네이버페이, 네이버 로그인, "광고", "이벤트", "더보기", URL, "관련 광고", "등록 안내" 등)을 모두 제거하고,
실제 광고 단위별로 파싱하여 JSON 배열로만 출력하세요.

규칙:
- 첫 줄 또는 맥락에서 검색 키워드를 추출
- 브랜드명은 URL 앞에 나오는 회사/브랜드명 사용
- text는 광고 제목과 설명을 합쳐서 저장 (확장 소재 태그는 제외)
- 광고가 아닌 블로그/뉴스 링크도 포함하되 competitorName에 명시
- 중복 브랜드(같은 브랜드가 두 번 나온 경우)는 첫 번째만 포함
- JSON 배열만 출력, 코드블록 없이
${ownBrandClause}
필드:
- keyword: string (검색 키워드)
- competitorName: string (브랜드명)
- text: string (제목 + 설명 합친 광고 문구)
- type: "own" | "competitor" (자사 브랜드면 "own", 경쟁사면 "competitor")

텍스트:
${rawText}`;

    const msg = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = (msg.content[0] as { type: string; text: string }).text.trim();
    const jsonStr = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    const parsed = JSON.parse(jsonStr);

    if (!Array.isArray(parsed)) {
      return NextResponse.json({ error: '파싱 결과가 배열이 아닙니다.' }, { status: 500 });
    }

    return NextResponse.json({ items: parsed });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '파싱 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
