'use client';

import { useState } from 'react';
import { isDuplicateText } from '@/lib/archive';

export interface OwnParsedItem {
  keyword: string;
  brandName: string;
  text: string;
}

export interface CompetitorParsedItem {
  keyword: string;
  competitorName: string;
  text: string;
}

interface ParsedRaw {
  keyword: string;
  competitorName: string;
  text: string;
  type: 'own' | 'competitor';
}

interface BulkImportModalProps {
  onClose: () => void;
  onSave: (ownItems: OwnParsedItem[], competitorItems: CompetitorParsedItem[]) => void;
  existingOwnTexts: string[];
  existingCompetitorTexts: string[];
}

const OWN_BRANDS = ['종근당', '종근당건강', '락토핏', '아이클리어', 'CKD'];

export default function BulkImportModal({
  onClose,
  onSave,
  existingOwnTexts,
  existingCompetitorTexts,
}: BulkImportModalProps) {
  const [bulkText, setBulkText] = useState('');
  const [bulkParsing, setBulkParsing] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkDate, setBulkDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [parsedOwn, setParsedOwn] = useState<OwnParsedItem[]>([]);
  const [parsedCompetitor, setParsedCompetitor] = useState<CompetitorParsedItem[]>([]);
  const [selectedOwnIndexes, setSelectedOwnIndexes] = useState<Set<number>>(new Set());
  const [selectedCompIndexes, setSelectedCompIndexes] = useState<Set<number>>(new Set());

  const handleParse = async () => {
    if (!bulkText.trim()) return;
    setBulkParsing(true);
    setBulkError(null);
    setParsedOwn([]);
    setParsedCompetitor([]);
    setSelectedOwnIndexes(new Set());
    setSelectedCompIndexes(new Set());

    try {
      const res = await fetch('/api/parse-competitor-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: bulkText, ownBrands: OWN_BRANDS }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '파싱 실패');

      const items = data.items as ParsedRaw[];

      const ownItems: OwnParsedItem[] = items
        .filter((i) => i.type === 'own')
        .filter((i) => !isDuplicateText(i.text, existingOwnTexts.map((t) => ({ text: t }))))
        .map((i) => ({ keyword: i.keyword, brandName: i.competitorName, text: i.text }));

      const compItems: CompetitorParsedItem[] = items
        .filter((i) => i.type === 'competitor')
        .filter((i) => !isDuplicateText(i.text, existingCompetitorTexts.map((t) => ({ text: t }))))
        .map((i) => ({ keyword: i.keyword, competitorName: i.competitorName, text: i.text }));

      setParsedOwn(ownItems);
      setParsedCompetitor(compItems);
      setSelectedOwnIndexes(new Set(ownItems.map((_, i) => i)));
      setSelectedCompIndexes(new Set(compItems.map((_, i) => i)));
    } catch (e) {
      setBulkError(e instanceof Error ? e.message : '오류가 발생했습니다.');
    } finally {
      setBulkParsing(false);
    }
  };

  const toggleOwn = (i: number) =>
    setSelectedOwnIndexes((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  const toggleComp = (i: number) =>
    setSelectedCompIndexes((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  const handleSave = () => {
    const selectedOwn = parsedOwn.filter((_, i) => selectedOwnIndexes.has(i));
    const selectedComp = parsedCompetitor.filter((_, i) => selectedCompIndexes.has(i));
    onSave(selectedOwn, selectedComp);
  };

  const hasParsed = parsedOwn.length > 0 || parsedCompetitor.length > 0;
  const totalSelected = selectedOwnIndexes.size + selectedCompIndexes.size;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <h2 className="text-base font-bold text-gray-900">네이버 광고 일괄 등록</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              검색결과를 통째로 붙여넣으면 AI가 자사/경쟁사를 자동 분류합니다
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
          {/* 모니터링 날짜 */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">모니터링 날짜</label>
            <input
              type="date"
              value={bulkDate}
              onChange={(e) => setBulkDate(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          {/* 텍스트 입력 */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              네이버 광고 텍스트 붙여넣기
              <span className="text-gray-400 font-normal ml-1">(검색결과 전체 선택 후 복사)</span>
            </label>
            <textarea
              value={bulkText}
              onChange={(e) => { setBulkText(e.target.value); setParsedOwn([]); setParsedCompetitor([]); setBulkError(null); }}
              rows={8}
              placeholder={'간건강영양제\n종근당건강\nbrand.naver.com/ckdhealthcare\n종근당건강 밀크씨슬 골드\n밀크씨슬 영양제로 간 건강을 챙겨보세요!\n\n대웅제약\nbrand.naver.com/dwmall\n대웅제약 에너씨슬 플래티넘\n밀크씨슬 영양제, 대웅제약 네이버 스토어에서 바로 만나보세요!\n\n(페이지 전체 복사 후 그대로 붙여넣기 — UI 잡음은 AI가 자동 제거)'}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-400 resize-none font-mono"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400">{bulkText.length}자 입력됨</span>
              <button
                onClick={handleParse}
                disabled={!bulkText.trim() || bulkParsing}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {bulkParsing ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    AI 파싱 중...
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI로 파싱하기
                  </>
                )}
              </button>
            </div>
          </div>

          {bulkError && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              ⚠️ {bulkError}
            </div>
          )}

          {/* 파싱 결과 — 자사 종근당 섹션 */}
          {hasParsed && (
            <div className="space-y-4">
              {/* 자사 섹션 */}
              {parsedOwn.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      <p className="text-xs font-bold text-emerald-700">
                        자사 종근당 — {parsedOwn.length}개
                        <span className="text-emerald-500 font-normal ml-1">(자사 아카이브에 저장)</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedOwnIndexes(new Set(parsedOwn.map((_, i) => i)))}
                        className="text-xs text-emerald-600 hover:underline cursor-pointer"
                      >
                        전체 선택
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => setSelectedOwnIndexes(new Set())}
                        className="text-xs text-gray-400 hover:underline cursor-pointer"
                      >
                        전체 해제
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {parsedOwn.map((item, i) => (
                      <label
                        key={i}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors
                          ${selectedOwnIndexes.has(i)
                            ? 'border-emerald-300 bg-emerald-50'
                            : 'border-gray-100 bg-gray-50 opacity-60'}`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedOwnIndexes.has(i)}
                          onChange={() => toggleOwn(i)}
                          className="mt-0.5 accent-emerald-600 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-gray-800">{item.brandName}</span>
                            {item.keyword && (
                              <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                                {item.keyword}
                              </span>
                            )}
                            <span className="text-xs bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded font-semibold">
                              자사
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed line-clamp-2">{item.text}</p>
                          <p className="text-[11px] text-emerald-600 mt-0.5">
                            라벨: {item.brandName} — {item.keyword || '(키워드 없음)'}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* 경쟁사 섹션 */}
              {parsedCompetitor.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0" />
                      <p className="text-xs font-bold text-orange-700">
                        경쟁사 — {parsedCompetitor.length}개
                        <span className="text-orange-500 font-normal ml-1">(경쟁사 아카이브에 저장)</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedCompIndexes(new Set(parsedCompetitor.map((_, i) => i)))}
                        className="text-xs text-orange-600 hover:underline cursor-pointer"
                      >
                        전체 선택
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => setSelectedCompIndexes(new Set())}
                        className="text-xs text-gray-400 hover:underline cursor-pointer"
                      >
                        전체 해제
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {parsedCompetitor.map((item, i) => (
                      <label
                        key={i}
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors
                          ${selectedCompIndexes.has(i)
                            ? 'border-orange-300 bg-orange-50'
                            : 'border-gray-100 bg-gray-50 opacity-60'}`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedCompIndexes.has(i)}
                          onChange={() => toggleComp(i)}
                          className="mt-0.5 accent-orange-500 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-gray-800">{item.competitorName}</span>
                            {item.keyword && (
                              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                                {item.keyword}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed line-clamp-2">{item.text}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {parsedOwn.length === 0 && parsedCompetitor.length === 0 && (
                <div className="text-center py-4 text-sm text-gray-400">
                  중복 제외 후 저장할 항목이 없습니다.
                </div>
              )}
            </div>
          )}

          {!hasParsed && !bulkParsing && bulkText.trim() && !bulkError && (
            <div className="text-center py-4 text-sm text-gray-400">
              파싱 버튼을 눌러 광고를 추출하세요
            </div>
          )}
        </div>

        {/* 모달 푸터 */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 flex-shrink-0 bg-gray-50">
          <span className="text-xs text-gray-500">
            {hasParsed
              ? `자사 ${selectedOwnIndexes.size}개 + 경쟁사 ${selectedCompIndexes.size}개 선택됨`
              : '파싱 후 저장할 항목을 선택하세요'}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={totalSelected === 0}
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              자사 {selectedOwnIndexes.size}개 + 경쟁사 {selectedCompIndexes.size}개 저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
