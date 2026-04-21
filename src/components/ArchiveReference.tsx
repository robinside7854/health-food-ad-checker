'use client';

import { useState } from 'react';
import { ArchiveItem, CompetitorItem } from '@/lib/archive';

interface Props {
  archive: ArchiveItem[];
  competitorArchive: CompetitorItem[];
}

type Tab = 'own' | 'competitor';

export default function ArchiveReference({ archive, competitorArchive }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('own');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const total = archive.length + competitorArchive.length;
  if (total === 0) return null;

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm overflow-hidden">
      {/* 헤더 */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-indigo-50 transition-colors text-left"
      >
        <span className="text-xl flex-shrink-0">📋</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-gray-800">기획 참고 소재</p>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
              자사 {archive.length}건 · 경쟁사 {competitorArchive.length}건
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 truncate">
            심의 통과된 문구를 참고하여 새 광고를 기획하세요 — 승인 확률 UP
          </p>
        </div>
        <svg className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-indigo-100">
          {/* 가이드 배너 */}
          <div className="mx-5 mt-4 mb-3 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 space-y-2">
            <p className="text-xs font-bold text-indigo-800">💡 승인 소재 활용 가이드</p>
            <ul className="text-xs text-indigo-700 space-y-1 leading-relaxed list-none">
              <li>① <strong>자사 승인 소재</strong>에서 이미 통과된 표현(기능성 문구, 원료명 표기 방식 등)을 그대로 가져와 새 광고에 활용하세요.</li>
              <li>② <strong>경쟁사 소재</strong>에서 유사 표현·구조를 파악하여 차별화 포인트를 잡되, 위반 여지가 있는 문구(최고·보장·후기 등)는 피하세요.</li>
              <li>③ 문구 우측 <strong>복사 버튼</strong>을 눌러 아래 입력창에 붙여넣고 수정 후 검수하세요.</li>
            </ul>
          </div>

          {/* 탭 */}
          <div className="flex border-b border-gray-100 px-5">
            <button
              onClick={() => setTab('own')}
              className={`text-xs font-semibold py-2 px-3 border-b-2 transition-colors ${
                tab === 'own' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              자사 승인 소재 ({archive.length})
            </button>
            <button
              onClick={() => setTab('competitor')}
              className={`text-xs font-semibold py-2 px-3 border-b-2 transition-colors ${
                tab === 'competitor' ? 'border-orange-500 text-orange-700' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              경쟁사 소재 ({competitorArchive.length})
            </button>
          </div>

          {/* 자사 탭 */}
          {tab === 'own' && (
            <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
              {archive.length === 0 ? (
                <p className="px-5 py-6 text-center text-xs text-gray-400">등록된 자사 소재가 없습니다.</p>
              ) : (
                [...archive]
                  .sort((a, b) => {
                    if (!a.approvedAt && !b.approvedAt) return 0;
                    if (!a.approvedAt) return 1;
                    if (!b.approvedAt) return -1;
                    return b.approvedAt.localeCompare(a.approvedAt);
                  })
                  .map((item) => (
                  <div key={item.id} className="px-5 py-3 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-semibold text-gray-700">{item.label}</span>
                        {item.approvalNumber && (
                          <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">
                            {item.approvalNumber}
                          </span>
                        )}
                        {item.approvedAt && (
                          <span className="text-[10px] text-gray-400">{item.approvedAt}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 whitespace-pre-wrap">
                        {item.text}
                      </p>
                    </div>
                    <button
                      onClick={() => copyText(item.id, item.text)}
                      className={`flex-shrink-0 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
                        copiedId === item.id
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
                      }`}
                    >
                      {copiedId === item.id ? '✓ 복사됨' : '복사'}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 경쟁사 탭 */}
          {tab === 'competitor' && (
            <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
              {competitorArchive.length === 0 ? (
                <p className="px-5 py-6 text-center text-xs text-gray-400">등록된 경쟁사 소재가 없습니다.</p>
              ) : (
                [...competitorArchive]
                  .sort((a, b) => b.monitoringDate.localeCompare(a.monitoringDate))
                  .map((item) => (
                  <div key={item.id} className="px-5 py-3 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-semibold text-gray-700">{item.competitorName}</span>
                        {item.keyword && (
                          <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full font-medium">
                            {item.keyword}
                          </span>
                        )}
                        {item.monitoringDate && (
                          <span className="text-[10px] text-gray-400">{item.monitoringDate}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 whitespace-pre-wrap">
                        {item.text}
                      </p>
                    </div>
                    <button
                      onClick={() => copyText(item.id, item.text)}
                      className={`flex-shrink-0 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
                        copiedId === item.id
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
                      }`}
                    >
                      {copiedId === item.id ? '✓ 복사됨' : '복사'}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
            <p className="text-[11px] text-gray-400">
              소재 추가/수정은 아래 <strong className="text-gray-500">자사 승인 소재 아카이브</strong>에서 관리하세요.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
