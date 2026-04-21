export interface ArchiveItem {
  id: string;
  label: string;          // 소재명
  text: string;           // 심의 통과된 광고 문구
  approvalNumber: string; // 심의필번호 (선택)
  approvedAt: string;     // 승인일 YYYY-MM-DD (선택)
  createdAt: string;
}

export interface CompetitorItem {
  id: string;
  monitoringDate: string;  // 모니터링 날짜 YYYY-MM-DD
  keyword: string;         // 검색 키워드
  competitorName: string;  // 경쟁사 브랜드명
  text: string;            // 광고문구
  createdAt: string;
}

export interface SimilarityResult {
  item: ArchiveItem;
  score: number; // 0~1
}

const STORAGE_KEY = 'med-ad-archive-v1';
const COMPETITOR_STORAGE_KEY = 'med-ad-competitor-archive-v1';

/** 공백 정규화 후 완전 일치 여부로 중복 판단 */
export function isDuplicateText(text: string, items: Array<{ text: string }>): boolean {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return items.some((i) => i.text.trim().replace(/\s+/g, ' ') === normalized);
}

export function loadArchive(): ArchiveItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveArchive(items: ArchiveItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  // 서버 동기화 (fire-and-forget)
  fetch('/api/archive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ownArchive: items }),
  }).catch(() => {});
}

export function loadCompetitorArchive(): CompetitorItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(COMPETITOR_STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveCompetitorArchive(items: CompetitorItem[]): void {
  localStorage.setItem(COMPETITOR_STORAGE_KEY, JSON.stringify(items));
  // 서버 동기화 (fire-and-forget)
  fetch('/api/archive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ competitorArchive: items }),
  }).catch(() => {});
}

/**
 * 한국어에 최적화된 character bigram Jaccard 유사도
 */
function charBigrams(text: string): Set<string> {
  const s = text.replace(/\s+/g, '');
  const set = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) {
    set.add(s.slice(i, i + 2));
  }
  return set;
}

export function computeSimilarity(a: string, b: string): number {
  const A = charBigrams(a);
  const B = charBigrams(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  A.forEach((g) => { if (B.has(g)) inter++; });
  return inter / (A.size + B.size - inter);
}

export function findSimilar(text: string, archive: ArchiveItem[]): SimilarityResult[] {
  return archive
    .map((item) => ({ item, score: computeSimilarity(text, item.text) }))
    .sort((a, b) => b.score - a.score);
}

export function exportArchiveJson(items: ArchiveItem[]): void {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `my-archive-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCompetitorArchiveJson(items: CompetitorItem[]): void {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `competitor-archive-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
