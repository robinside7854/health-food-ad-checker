'use client';

import { useState, useEffect } from 'react';
import AdForm from '@/components/AdForm';
import ResultPanel from '@/components/ResultPanel';
import ArchivePanel from '@/components/ArchivePanel';
import CompetitorArchivePanel from '@/components/CompetitorArchivePanel';
import HelpModal from '@/components/HelpModal';
import BulkImportModal, { OwnParsedItem, CompetitorParsedItem } from '@/components/BulkImportModal';
import { AnalysisResult, AnalyzeRequest } from '@/lib/types';
import { ArchiveItem, loadArchive, saveArchive, CompetitorItem, loadCompetitorArchive, saveCompetitorArchive } from '@/lib/archive';

// 종근당 샘플 승인 소재 (데모용 초기값)
const SAMPLE_OWN: ArchiveItem[] = [
  {
    id: 'sample-own-1',
    label: '락토핏 골드 — 프로바이오틱스 기능성',
    text: '락토핏 골드 | 100억 CFU 유산균 함유 · 장 건강에 도움을 줄 수 있음 (식약처 인정)',
    approvalNumber: '건심 제2024-0123호',
    approvedAt: '2024-03-15',
    createdAt: '2024-03-15T00:00:00.000Z',
  },
  {
    id: 'sample-own-2',
    label: '종근당 오메가3 — 혈행 개선 소구',
    text: '종근당 오메가3 · EPA+DHA 1,000mg · 혈행 개선에 도움을 줄 수 있음 (식약처 인정)',
    approvalNumber: '건심 제2024-0456호',
    approvedAt: '2024-06-01',
    createdAt: '2024-06-01T00:00:00.000Z',
  },
  {
    id: 'sample-own-3',
    label: '아이클리어 루테인 — 눈 건강 소구',
    text: '눈 건강에 도움을 줄 수 있는 루테인 20mg 함유 · 종근당 건강 아이클리어',
    approvalNumber: '건심 제2024-0789호',
    approvedAt: '2024-08-10',
    createdAt: '2024-08-10T00:00:00.000Z',
  },
];

// 경쟁사 샘플 소재 (데모용 초기값)
const SAMPLE_COMPETITOR: CompetitorItem[] = [
  {
    id: 'sample-comp-1',
    monitoringDate: '2025-04-15',
    keyword: '유산균',
    competitorName: '대웅제약',
    text: '대웅 프로바이오틱스 · 식물성 캡슐 · 장 건강 케어',
    createdAt: '2025-04-15T00:00:00.000Z',
  },
  {
    id: 'sample-comp-2',
    monitoringDate: '2025-04-15',
    keyword: '오메가3',
    competitorName: '고려은단',
    text: '고려은단 오메가3 · rTG 타입 · 혈행에 도움을 줄 수 있음',
    createdAt: '2025-04-15T00:00:00.000Z',
  },
  {
    id: 'sample-comp-3',
    monitoringDate: '2025-04-18',
    keyword: '비타민',
    competitorName: 'GNM자연의품격',
    text: '하루 건강 일시불! 멀티비타민 · 30가지 영양소 한 번에',
    createdAt: '2025-04-18T00:00:00.000Z',
  },
  {
    id: 'sample-comp-4',
    monitoringDate: '2025-04-18',
    keyword: '루테인',
    competitorName: '고려은단',
    text: '고려은단 루테인 골드 · 루테인 20mg + 지아잔틴 · 눈 건강에 도움',
    createdAt: '2025-04-18T00:00:00.000Z',
  },
];

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [archive, setArchive] = useState<ArchiveItem[]>([]);
  const [competitorArchive, setCompetitorArchive] = useState<CompetitorItem[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);

  useEffect(() => {
    fetch('/api/archive')
      .then((r) => r.json())
      .then(({ ownArchive, competitorArchive: compArchive }) => {
        const own: ArchiveItem[] = ownArchive ?? [];
        const competitor: CompetitorItem[] = compArchive ?? [];
        // 서버·로컬 모두 비어 있으면 샘플 초기값 사용
        if (own.length === 0) {
          const local = loadArchive();
          if (local.length > 0) {
            setArchive(local);
            saveArchive(local);
            return;
          }
          setArchive(SAMPLE_OWN);
        } else {
          setArchive(own);
        }
        if (competitor.length === 0) {
          const local = loadCompetitorArchive();
          if (local.length > 0) {
            setCompetitorArchive(local);
            saveCompetitorArchive(local);
          } else {
            setCompetitorArchive(SAMPLE_COMPETITOR);
          }
        } else {
          setCompetitorArchive(competitor);
        }
      })
      .catch(() => {
        const local = loadArchive();
        setArchive(local.length > 0 ? local : SAMPLE_OWN);
        const localComp = loadCompetitorArchive();
        setCompetitorArchive(localComp.length > 0 ? localComp : SAMPLE_COMPETITOR);
      });
  }, []);

  const handleSubmit = async (data: AnalyzeRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        ...data,
        ownArchive: archive.map((i) => ({ label: i.label, text: i.text, approvalNumber: i.approvalNumber })),
        competitorArchive: competitorArchive.map((i) => ({ competitorName: i.competitorName, keyword: i.keyword, text: i.text })),
      };
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || '분석 중 오류가 발생했습니다.');
      }

      const analysisResult: AnalysisResult = await response.json();
      setResult(analysisResult);

      setTimeout(() => {
        document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBulkSave = (ownItems: OwnParsedItem[], competitorItems: CompetitorParsedItem[]) => {
    const today = new Date().toISOString().slice(0, 10);

    if (ownItems.length > 0) {
      const newOwn: ArchiveItem[] = ownItems.map((item) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label: `${item.brandName} — ${item.keyword || '(키워드 없음)'}`,
        text: item.text,
        approvalNumber: '',
        approvedAt: '',
        createdAt: new Date().toISOString(),
      }));
      const updatedOwn = [...archive, ...newOwn];
      setArchive(updatedOwn);
      saveArchive(updatedOwn);
    }

    if (competitorItems.length > 0) {
      const newComp: CompetitorItem[] = competitorItems.map((item) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        monitoringDate: today,
        keyword: item.keyword,
        competitorName: item.competitorName,
        text: item.text,
        createdAt: new Date().toISOString(),
      }));
      const updatedComp = [...competitorArchive, ...newComp];
      setCompetitorArchive(updatedComp);
      saveCompetitorArchive(updatedComp);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {/* 헤더 배너 */}
        {!result && (
          <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold bg-white/20 inline-block px-2 py-0.5 rounded-full mb-1">종근당 건강기능식품</p>
                    <h2 className="text-xl font-bold">건기식 광고 사전심의 검토 도구</h2>
                  </div>
                  <button
                    onClick={() => setHelpOpen(true)}
                    className="flex-shrink-0 flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>❓</span>
                    <span>도움말</span>
                  </button>
                </div>
                <p className="text-emerald-100 text-sm mt-1 leading-relaxed">
                  5개 매체(네이버SA·카카오BA·메타·구글·랜딩) — 건강기능식품법 제18조 + 식품표시광고법 제8조 기반
                  규칙 검사 + Claude AI 심층 분석 + 5대 소구점 카피 제안
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {['8대 금지카테고리', '식약처 기능성 문구 가이드', 'AI 카피 제안', '경쟁사 차별화', '5개 매체 지원', 'KHFF 심의 기준'].map((tag) => (
                    <span key={tag} className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!result && (
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { icon: '🌿', title: '건기식 전용 분석', desc: '프로바이오틱스·오메가3·루테인·홍삼 등 종근당 건기식 특화 8대 금지 기준 적용' },
              { icon: '🤖', title: 'AI 카피 제안', desc: 'Claude AI가 맥락 분석 후 5대 소구점별 심의 통과 가능 문구 제안' },
              { icon: '📡', title: '5개 매체 지원', desc: '네이버SA·카카오BA·메타·구글PMax·랜딩페이지 글자수 기준 자동 적용' },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="text-2xl mb-2">{item.icon}</div>
                <h3 className="text-sm font-bold text-gray-800">{item.title}</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* 광고 문구 입력 폼 */}
        {!result && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-base font-bold text-gray-900 mb-5">광고 문구 입력</h2>
            <AdForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-500 text-lg flex-shrink-0">⚠️</span>
            <div>
              <p className="text-sm font-semibold text-red-700">분석 실패</p>
              <p className="text-sm text-red-600 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div id="result">
            <ResultPanel result={result} onReset={handleReset} archive={archive} />
          </div>
        )}

        {/* 자사 승인 소재 아카이브 */}
        <ArchivePanel items={archive} onChange={setArchive} />

        {/* 네이버 광고 일괄 등록 버튼 */}
        <div className="flex justify-center">
          <button
            onClick={() => setBulkOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 shadow-sm transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            네이버 광고 일괄 등록
          </button>
        </div>

        {/* 경쟁사 광고 모니터링 아카이브 */}
        <CompetitorArchivePanel items={competitorArchive} onChange={setCompetitorArchive} />

        {/* 일괄 등록 모달 */}
        {bulkOpen && (
          <BulkImportModal
            onClose={() => setBulkOpen(false)}
            onSave={(own, comp) => { handleBulkSave(own, comp); setBulkOpen(false); }}
            existingOwnTexts={archive.map((i) => i.text)}
            existingCompetitorTexts={competitorArchive.map((i) => i.text)}
          />
        )}

      </div>
    </main>
  );
}
