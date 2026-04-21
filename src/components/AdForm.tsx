'use client';

import { useState } from 'react';
import { AnalyzeRequest, Medium, HealthFoodCategory, MEDIUM_LIMITS, MEDIUM_LABELS } from '@/lib/types';

interface AdFormProps {
  onSubmit: (data: AnalyzeRequest) => void;
  isLoading: boolean;
}

const MEDIUM_OPTIONS: Medium[] = ['naver', 'kakao', 'meta', 'google', 'landing'];

const CATEGORY_OPTIONS: HealthFoodCategory[] = [
  '프로바이오틱스', '오메가3', '루테인', '홍삼', '비타민', '관절·연골', '다이어트', '간·피로', '기타',
];

const MEDIUM_BADGE_COLOR: Record<Medium, string> = {
  naver:   'bg-green-100 text-green-800 border-green-200',
  kakao:   'bg-yellow-100 text-yellow-800 border-yellow-200',
  meta:    'bg-blue-100 text-blue-800 border-blue-200',
  google:  'bg-red-100 text-red-700 border-red-200',
  landing: 'bg-purple-100 text-purple-800 border-purple-200',
};

export default function AdForm({ onSubmit, isLoading }: AdFormProps) {
  const [adText, setAdText] = useState('');
  const [medium, setMedium] = useState<Medium>('naver');
  const [category, setCategory] = useState<HealthFoodCategory>('기타');

  const limit = MEDIUM_LIMITS[medium].desc;
  const charCount = adText.length;
  const isOver = limit < 999 && charCount > limit;
  const pct = limit < 999 ? Math.min(100, (charCount / limit) * 100) : Math.min(100, charCount / 5);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adText.trim()) return;
    onSubmit({ adText, medium, category });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* 매체 선택 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">광고 매체</label>
        <div className="flex flex-wrap gap-2">
          {MEDIUM_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMedium(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer
                ${medium === m
                  ? MEDIUM_BADGE_COLOR[m] + ' ring-2 ring-offset-1 ring-current'
                  : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                }`}
            >
              {MEDIUM_LABELS[m]}
              <span className="ml-1 opacity-60 text-[10px]">
                {MEDIUM_LIMITS[m].desc < 999 ? `${MEDIUM_LIMITS[m].desc}자` : '무제한'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 제품 카테고리 선택 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">제품 카테고리</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as HealthFoodCategory)}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:border-emerald-400 cursor-pointer"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* 심의 기준 안내 배너 */}
      <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${MEDIUM_BADGE_COLOR[medium]}`}>
        <span className="text-lg flex-shrink-0">
          {medium === 'naver' ? '🟢' : medium === 'kakao' ? '🟡' : medium === 'meta' ? '🔵' : medium === 'google' ? '🔴' : '🟣'}
        </span>
        <div>
          <p className="text-sm font-semibold">{MEDIUM_LABELS[medium]} 기준 적용</p>
          <p className="text-xs mt-0.5 opacity-80">
            설명 {MEDIUM_LIMITS[medium].desc < 999 ? `${MEDIUM_LIMITS[medium].desc}자` : '무제한'} 이내
            {medium === 'naver' ? ' · KHFF 심의필 번호 권장' : ''}
            {' '}· 건기식법 제18조 + 식품표시광고법 제8조 기준 검토
          </p>
        </div>
      </div>

      {/* 광고 문구 입력 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">광고 문구 입력</label>
        <textarea
          value={adText}
          onChange={(e) => setAdText(e.target.value)}
          placeholder={`${MEDIUM_LABELS[medium]}에 등록할 광고 문구를 입력하세요.\n\n헤드라인, 본문, 배너 텍스트 등 광고에 들어갈 모든 텍스트를 포함해 주세요.`}
          className={`w-full h-52 px-4 py-3 border-2 rounded-xl resize-none focus:outline-none text-gray-800 text-sm leading-relaxed placeholder-gray-400 transition-colors
            ${isOver
              ? 'border-red-400 bg-red-50/40 focus:border-red-500'
              : pct > 85
                ? 'border-orange-300 bg-orange-50/30 focus:border-orange-400'
                : 'border-gray-200 focus:border-emerald-500'
            }`}
          maxLength={5000}
        />

        {/* 글자수 바 */}
        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">이미지 속 텍스트도 함께 입력해주세요</p>
            {limit < 999 && (
              <span className={`text-xs font-semibold tabular-nums ${isOver ? 'text-red-600' : pct > 85 ? 'text-orange-500' : 'text-gray-400'}`}>
                {charCount} / {limit}자
              </span>
            )}
          </div>
          {limit < 999 && (
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300
                  ${isOver ? 'bg-red-500' : pct > 85 ? 'bg-orange-400' : 'bg-emerald-400'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
          {isOver && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <span className="text-red-500 text-sm flex-shrink-0 mt-0.5">⚠️</span>
              <p className="text-xs text-red-700 leading-relaxed">
                <span className="font-bold">{MEDIUM_LABELS[medium]} 설명 최대 {limit}자 초과</span>
                {' '}— 현재 {charCount}자 ({charCount - limit}자 초과)
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 제출 버튼 */}
      <button
        type="submit"
        disabled={isLoading || !adText.trim()}
        className={`w-full py-4 px-6 rounded-xl font-semibold text-base transition-all
          ${isLoading || !adText.trim()
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] shadow-md hover:shadow-lg'
          }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            AI 심의 분석 중...
          </span>
        ) : (
          '심의 검토 시작'
        )}
      </button>
    </form>
  );
}
