'use client';

import { useState } from 'react';
import { ViolationItem, RuleCheckResult, AIAnalysisResult } from '@/lib/types';

type CreativeType = '기본형' | '확장형';

interface CreativeForm {
  title: string;
  description: string;
  tags: [string, string, string];
  reviewNumber: string;
}

interface CheckResult {
  ruleCheck: RuleCheckResult;
  aiAnalysis: AIAnalysisResult | null;
}

const EMPTY_FORM: CreativeForm = {
  title: '',
  description: '',
  tags: ['', '', ''],
  reviewNumber: '',
};

/* ── 글자수 바 ── */
function CharBar({ value, limit }: { value: string; limit: number }) {
  const count = value.length;
  const over = count > limit;
  const pct = Math.min(100, (count / limit) * 100);
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${over ? 'bg-red-500' : pct > 85 ? 'bg-orange-400' : 'bg-emerald-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-medium tabular-nums ${over ? 'text-red-500' : 'text-gray-400'}`}>
        {count}/{limit}
        {over && ' ⚠️'}
      </span>
    </div>
  );
}

/* ── 폼 행 ── */
function Row({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex gap-5 py-4 border-b border-gray-100 last:border-0">
      <div className="w-44 flex-shrink-0 pt-2.5">
        <span className="text-sm text-gray-700">{label}</span>
        {required && <span className="text-red-500 ml-0.5 text-xs">*</span>}
      </div>
      <div className="flex-1">
        {children}
        {hint && <p className="text-xs text-gray-400 mt-1.5">{hint}</p>}
      </div>
    </div>
  );
}

/* ── 이미지 슬롯 ── */
function ImageSlot({ label, required }: { label: string; required: boolean }) {
  return (
    <div className="flex gap-5 py-4 border-b border-gray-100">
      <div className="w-44 flex-shrink-0 pt-2.5">
        <span className="text-sm text-gray-700">{label}</span>
        {required && <span className="text-red-500 ml-0.5 text-xs">*</span>}
      </div>
      <div className="flex-1">
        <div className="border border-dashed border-gray-300 rounded-lg bg-gray-50 p-5 text-center">
          <p className="text-sm text-gray-400 font-medium">네이버 광고 대시보드에서 직접 업로드</p>
          <p className="text-xs text-gray-400 mt-1">BMP · JPG · JPEG · PNG · 최대 2000×2000 · 5MB</p>
          {required && (
            <span className="inline-block mt-2 text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full border border-red-200">필수</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── 네이버 미리보기 ── */
function NaverPreview({ form }: { form: CreativeForm }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 border-b border-gray-200">
        <div className="w-5 h-5 bg-[#03C75A] rounded-sm flex items-center justify-center">
          <span className="text-white text-[9px] font-black">N</span>
        </div>
        <span className="text-xs font-semibold text-gray-500">네이버 검색 결과 미리보기</span>
      </div>
      <div className="p-5 bg-white">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[10px] border border-[#f5a623] text-[#f5a623] px-1 py-0.5 rounded font-semibold">광고</span>
        </div>
        <p className="text-[#1a0dab] font-semibold text-[15px] leading-snug cursor-pointer hover:underline">
          {form.title || <span className="text-gray-300">제목을 입력하세요</span>}
        </p>
        <p className="text-sm text-gray-700 mt-1 leading-relaxed">
          {form.description || <span className="text-gray-300">설명을 입력하세요</span>}
        </p>
        {form.tags.some(Boolean) && (
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {form.tags.filter(Boolean).map((tag, i) => (
              <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                {tag}
              </span>
            ))}
          </div>
        )}
        {form.reviewNumber && (
          <p className="text-xs text-gray-400 mt-2">{form.reviewNumber}</p>
        )}
      </div>
    </div>
  );
}

/* ── 위반 카드 ── */
function ViolationCard({ item }: { item: ViolationItem }) {
  const [open, setOpen] = useState(false);
  const isCritical = item.severity === 'critical';
  return (
    <div className={`rounded-xl border overflow-hidden ${isCritical ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        <span className={`text-base flex-shrink-0 ${isCritical ? 'text-red-500' : 'text-orange-500'}`}>
          {isCritical ? '🚫' : '⚠️'}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isCritical ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
              {isCritical ? '위반' : '주의'}
            </span>
            <span className="text-sm font-semibold text-gray-800">{item.title}</span>
          </div>
          {item.matchedText && (
            <p className={`text-xs mt-1 font-mono truncate ${isCritical ? 'text-red-600' : 'text-orange-600'}`}>
              "{item.matchedText}"
            </p>
          )}
        </div>
        <svg className={`w-4 h-4 flex-shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-2 border-t border-gray-200/60">
          <p className="text-xs text-gray-600 mt-3 leading-relaxed">{item.description}</p>
          {item.law && <p className="text-xs text-gray-400">관련 법령: {item.law}</p>}
          {item.suggestion && (
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-xs font-semibold text-gray-600 mb-1">수정 제안</p>
              <p className="text-xs text-gray-700 leading-relaxed">{item.suggestion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── 점수 게이지 ── */
function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-orange-500' : 'text-red-600';
  const bg = score >= 80 ? 'bg-emerald-50 border-emerald-200' : score >= 60 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200';
  const label = score >= 80 ? '통과 가능성 높음' : score >= 60 ? '일부 수정 필요' : '위반 항목 다수';
  return (
    <div className={`flex items-center gap-4 rounded-xl border px-5 py-4 ${bg}`}>
      <div className={`text-3xl font-black tabular-nums ${color}`}>{score}<span className="text-lg font-bold">점</span></div>
      <div>
        <p className={`text-sm font-bold ${color}`}>{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">건강기능식품법 규정 기반 가검수 결과</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   메인 컴포넌트
   ══════════════════════════════════════════ */
export default function TemplateGenerator() {
  const [creativeType, setCreativeType] = useState<CreativeType>('기본형');
  const [form, setForm] = useState<CreativeForm>(EMPTY_FORM);
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const setTag = (i: number, val: string) => {
    const next: [string, string, string] = [...form.tags] as [string, string, string];
    next[i] = val.slice(0, 6);
    setForm({ ...form, tags: next });
  };

  const handleCheck = async () => {
    const combined = [form.title, form.description, ...form.tags.filter(Boolean)]
      .filter(Boolean)
      .join('\n');
    if (!combined.trim()) {
      setError('제목 또는 설명을 입력해주세요.');
      return;
    }
    setIsChecking(true);
    setError(null);
    setCheckResult(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adText: combined, medium: 'naver', category: '프로바이오틱스' }),
      });
      if (!res.ok) throw new Error('검수 오류');
      const data = await res.json();
      setCheckResult({ ruleCheck: data.ruleCheck, aiAnalysis: data.aiAnalysis });

      setTimeout(() => {
        document.getElementById('template-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch {
      setError('가검수 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleCopy = async () => {
    const lines = [
      `=== 네이버 건기식 KHFF 심의특화소재 (${creativeType}) ===`,
      ``,
      `■ 제목 (${form.title.length}/15자)`,
      form.title || '(미입력)',
      ``,
      `■ 설명 (${form.description.length}/45자)`,
      form.description || '(미입력)',
      ``,
      `■ 태그`,
      ...form.tags.map((t, i) => `  태그${i + 1}: ${t || '(미입력)'} (${t.length}/6자)`),
      ``,
      creativeType === '기본형'
        ? `■ 이미지: 선택 1장 (BMP/JPG/PNG · 2000×2000 · 5MB)`
        : `■ 이미지: 필수 3장 (이미지1·이미지2·이미지3)`,
      ``,
      `■ 기본형 KHFF 심의필 번호 (${form.reviewNumber.length}/14자)`,
      form.reviewNumber || '(미입력)',
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allViolations = checkResult
    ? [...(checkResult.ruleCheck.violations ?? []), ...(checkResult.aiAnalysis?.additionalViolations ?? [])]
    : [];
  const allWarnings = checkResult?.ruleCheck.warnings ?? [];
  const hasIssues = allViolations.length > 0 || allWarnings.length > 0;

  return (
    <div className="space-y-5">

      {/* 배너 */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-5 text-white">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">📋</span>
          <div>
            <h3 className="font-bold text-base">네이버 건기식 KHFF 심의특화소재 등록 템플릿</h3>
            <p className="text-emerald-100 text-sm mt-1">
              실제 네이버 광고 대시보드 순서 동일 · 문구 작성 후 가검수로 위반 여부 확인 · AI 개선 제안 제공
            </p>
          </div>
        </div>
      </div>

      {/* 소재 유형 */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <p className="text-sm font-bold text-gray-800 mb-3">소재 유형</p>
        <div className="grid grid-cols-2 gap-3">
          {(['기본형', '확장형'] as CreativeType[]).map((type) => (
            <button
              key={type}
              onClick={() => setCreativeType(type)}
              className={`p-4 rounded-xl border-2 text-left transition-all
                ${creativeType === type ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center
                  ${creativeType === type ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'}`}>
                  {creativeType === type && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                </span>
                <span className="font-bold text-sm text-gray-800">{type}</span>
              </div>
              <p className="text-xs text-gray-500 ml-6">
                {type === '기본형' ? '이미지 1장(선택)' : '이미지 3장(필수)'}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* 소재 등록 양식 */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800">건기식 광고 소재 등록 양식</h3>
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
            네이버 대시보드 순서 동일
          </span>
        </div>

        <div className="px-6">

          {/* 1. 제목 */}
          <Row label="제목" required>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={15}
              placeholder="최대 15자"
              className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none
                ${form.title.length > 15 ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-emerald-500'}`}
            />
            <CharBar value={form.title} limit={15} />
          </Row>

          {/* 2. 설명 */}
          <Row label="설명" required>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={45}
              rows={2}
              placeholder="최대 45자"
              className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none resize-none
                ${form.description.length > 45 ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-emerald-500'}`}
            />
            <CharBar value={form.description} limit={45} />
          </Row>

          {/* 3. 태그 (3개, 수동 입력, 각 6자) */}
          {([0, 1, 2] as const).map((i) => (
            <Row key={i} label="태그" hint={i === 0 ? '최대 6자 · 실제 검색 키워드 권장' : undefined}>
              <input
                type="text"
                value={form.tags[i]}
                onChange={(e) => setTag(i, e.target.value)}
                maxLength={6}
                placeholder={`태그 ${i + 1} 입력 (예: 유산균)`}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
              />
              <CharBar value={form.tags[i]} limit={6} />
            </Row>
          ))}

          {/* 4. 이미지 */}
          {creativeType === '기본형' ? (
            <ImageSlot label="이미지(선택)" required={false} />
          ) : (
            <>
              <ImageSlot label="이미지1(필수)" required={true} />
              <ImageSlot label="이미지2(필수)" required={true} />
              <ImageSlot label="이미지3(필수)" required={true} />
            </>
          )}

          {/* 5. 심의필 번호 */}
          <Row
            label="기본형 KHFF 심의필 번호"
            required
            hint='기재형식 (예 "건심 제2024-1234호") · 최대 14자'
          >
            <input
              type="text"
              value={form.reviewNumber}
              onChange={(e) => setForm({ ...form, reviewNumber: e.target.value.slice(0, 14) })}
              maxLength={14}
              placeholder="건심 제2024-001호"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
            />
            <CharBar value={form.reviewNumber} limit={14} />
          </Row>

        </div>
      </div>

      {/* 미리보기 */}
      <NaverPreview form={form} />

      {/* 오류 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-red-500 flex-shrink-0">⚠️</span>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* 가검수 버튼 */}
      <button
        onClick={handleCheck}
        disabled={isChecking || (!form.title && !form.description)}
        className={`w-full py-4 rounded-xl font-semibold text-sm transition-all
          ${isChecking || (!form.title && !form.description)
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md active:scale-[0.99]'}`}
      >
        {isChecking ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            가검수 분석 중...
          </span>
        ) : '심의 가검수 시작'}
      </button>

      {/* ── 가검수 결과 ── */}
      {checkResult && (
        <div id="template-result" className="space-y-4">

          {/* 점수 */}
          <ScoreBadge score={checkResult.ruleCheck.score} />

          {/* 통과 메시지 */}
          {!hasIssues && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">✅</span>
              <div>
                <p className="text-sm font-bold text-emerald-800">가검수 통과</p>
                <p className="text-sm text-emerald-700 mt-1">
                  {checkResult.aiAnalysis?.overallAssessment ||
                    '규칙 기반 검사에서 금지 표현이 발견되지 않았습니다. 실제 심의 결과와 다를 수 있으니 최종 제출 전 전문가 검토를 권장합니다.'}
                </p>
              </div>
            </div>
          )}

          {/* AI 전반 평가 (이슈 있을 때) */}
          {hasIssues && checkResult.aiAnalysis?.overallAssessment && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-xs font-bold text-blue-700 mb-1">AI 종합 평가</p>
              <p className="text-sm text-blue-800 leading-relaxed">{checkResult.aiAnalysis.overallAssessment}</p>
            </div>
          )}

          {/* 위반 항목 */}
          {allViolations.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-red-700 flex items-center gap-2">
                <span>🚫</span> 위반 항목 {allViolations.length}건
              </p>
              {allViolations.map((v) => <ViolationCard key={v.id} item={v} />)}
            </div>
          )}

          {/* 주의 항목 */}
          {allWarnings.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-orange-600 flex items-center gap-2">
                <span>⚠️</span> 주의 항목 {allWarnings.length}건
              </p>
              {allWarnings.map((v) => <ViolationCard key={v.id} item={v} />)}
            </div>
          )}

          {/* AI 개선 제안 */}
          {hasIssues && checkResult.aiAnalysis && (
            <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <p className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <span>🤖</span> AI 개선 제안
              </p>

              {checkResult.aiAnalysis.suggestions?.length > 0 && (
                <ul className="space-y-2">
                  {checkResult.aiAnalysis.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-blue-500 font-bold flex-shrink-0 mt-0.5">{i + 1}.</span>
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>
              )}

              {checkResult.aiAnalysis.revisedExamples && checkResult.aiAnalysis.revisedExamples.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-600">AI 추천 수정 문구</p>
                  {checkResult.aiAnalysis.revisedExamples.map((item, i) => (
                    <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-500">{i + 1}. {item.angle}</span>
                        <span className={`text-xs tabular-nums font-medium ${item.text.length <= 45 ? 'text-green-600' : 'text-red-500'}`}>
                          {item.text.length}/45자
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {checkResult.aiAnalysis.mediaSpecific && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs font-bold text-green-700 mb-1">매체별 주의사항</p>
                  <p className="text-xs text-green-700 leading-relaxed">{checkResult.aiAnalysis.mediaSpecific}</p>
                </div>
              )}
            </div>
          )}

          {/* 재검수 안내 */}
          {hasIssues && (
            <p className="text-xs text-gray-400 text-center">
              문구 수정 후 다시 "심의 가검수 시작"을 눌러 재확인하세요.
            </p>
          )}
        </div>
      )}

      {/* 소재 복사 버튼 */}
      <button
        onClick={handleCopy}
        disabled={!form.title && !form.description}
        className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-colors
          ${!form.title && !form.description
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-gray-800 text-white hover:bg-gray-900'}`}
      >
        {copied ? '복사 완료 ✓' : '소재 전체 복사 (광고주 전달용)'}
      </button>

      <p className="text-xs text-gray-400 bg-gray-50 rounded-xl p-4 leading-relaxed">
        <span className="font-semibold text-gray-500">⚠️ 안내 </span>
        본 가검수는 건강기능식품법 규정에 기반한 보조 도구이며, 실제 KHFF 자율심의위원회 심의 결과와 다를 수 있습니다.
        이미지는 네이버 광고 대시보드에서 직접 업로드해야 합니다.
      </p>
    </div>
  );
}
