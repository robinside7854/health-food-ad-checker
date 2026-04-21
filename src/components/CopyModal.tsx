'use client';

import { useState, useEffect } from 'react';

interface CopyVariation {
  angle: string;
  text: string;
}

interface CopyModalProps {
  adText: string;
  onClose: () => void;
}

const ANGLE_ICONS: Record<string, string> = {
  '직접 소구': '🎯',
  '감성 소구': '💙',
  '전문성 소구': '🔬',
  '혜택 소구': '✨',
  '궁금증 유발': '❓',
};

export default function CopyModal({ adText, onClose }: CopyModalProps) {
  const [variations, setVariations] = useState<CopyVariation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const fetchVariations = async () => {
    setLoading(true);
    setError(null);
    setVariations([]);
    try {
      const res = await fetch('/api/copy-variations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '생성 실패');
      setVariations(data.variations);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVariations(); }, []);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-lg">✍️</span>
            <h2 className="text-base font-bold text-gray-900">DA 카피 베리에이션</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="p-6 space-y-4">
          {/* 원문 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wide mb-1">원문</p>
            <p className="text-sm text-gray-800 font-medium leading-relaxed">{adText}</p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" style={{ animationDuration: '1s' }} />
              </div>
              <p className="text-sm text-gray-500">5가지 소구점으로 카피를 작성 중입니다...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
              ⚠️ {error}
            </div>
          )}

          {/* Variations */}
          {!loading && variations.length > 0 && (
            <>
              <p className="text-xs text-gray-400 font-medium">
                각 문구를 클릭해서 복사하세요. 20자 이내 · 네이버 DA 헤드라인 기준
              </p>
              <div className="space-y-2">
                {variations.map((v, i) => (
                  <div
                    key={i}
                    className="group flex items-center justify-between gap-3 bg-gray-50 hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 rounded-xl px-4 py-3 transition-colors cursor-pointer"
                    onClick={() => handleCopy(v.text, i)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base flex-shrink-0">
                        {ANGLE_ICONS[v.angle] ?? '📌'}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wide mb-0.5">
                          {v.angle}
                        </p>
                        <p className="text-sm font-semibold text-gray-900 leading-snug">
                          {v.text}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {copiedIdx === i ? (
                        <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-lg">복사됨</span>
                      ) : (
                        <span className="text-xs text-gray-400 group-hover:text-indigo-500 transition-colors">복사</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={fetchVariations}
                className="w-full mt-1 py-2.5 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 text-sm font-semibold text-gray-600 hover:text-indigo-600 transition-colors"
              >
                🔄 다시 생성하기
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
