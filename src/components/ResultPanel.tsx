'use client';

import { useState } from 'react';
import { AnalysisResult, ViolationItem } from '@/lib/types';
import { ArchiveItem, findSimilar, SimilarityResult } from '@/lib/archive';
import { RevisedExample } from '@/lib/types';
import CopyModal from '@/components/CopyModal';

interface ResultPanelProps {
  result: AnalysisResult;
  onReset: () => void;
  archive?: ArchiveItem[];
}

const SEVERITY_CONFIG = {
  critical: {
    label: '위반',
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    badge: 'bg-red-100 text-red-700',
    icon: '⛔',
  },
  warning: {
    label: '주의',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-700',
    badge: 'bg-orange-100 text-orange-700',
    icon: '⚠️',
  },
  info: {
    label: '안내',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    badge: 'bg-blue-100 text-blue-700',
    icon: 'ℹ️',
  },
};

function ScoreGauge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 80) return { stroke: '#22c55e', text: 'text-green-600', label: '양호' };
    if (score >= 60) return { stroke: '#f59e0b', text: 'text-yellow-600', label: '주의' };
    if (score >= 40) return { stroke: '#f97316', text: 'text-orange-600', label: '위험' };
    return { stroke: '#ef4444', text: 'text-red-600', label: '불가' };
  };

  const color = getColor();
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - score / 100);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="60" cy="60" r={radius} fill="none"
            stroke={color.stroke} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold ${color.text}`}>{score}</span>
          <span className="text-xs text-gray-400 font-medium">/ 100점</span>
        </div>
      </div>
      <span className={`text-sm font-semibold ${color.text} mt-1`}>{color.label}</span>
    </div>
  );
}

function ViolationCard({ item }: { item: ViolationItem }) {
  const [expanded, setExpanded] = useState(false);
  const config = SEVERITY_CONFIG[item.severity];

  return (
    <div className={`rounded-xl border ${config.bg} ${config.border} overflow-hidden`}>
      <button
        className="w-full px-4 py-3 flex items-start gap-3 text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-base mt-0.5 flex-shrink-0">{config.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.badge}`}>
              {config.label}
            </span>
            <span className="text-xs text-gray-500">{item.category}</span>
          </div>
          <p className={`text-sm font-semibold mt-1 ${config.text}`}>{item.title}</p>
          <p className="text-xs text-gray-600 mt-0.5 truncate">
            발견 문구: <span className="font-medium">"{item.matchedText}"</span>
          </p>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 flex-shrink-0 mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-2">
          <p className="text-sm text-gray-700">{item.description}</p>
          {item.law && (
            <p className="text-xs text-gray-500">
              <span className="font-semibold">근거 법령:</span> {item.law}
            </p>
          )}
          {item.suggestion && (
            <div className="bg-white rounded-lg px-3 py-2 border border-gray-200">
              <p className="text-xs font-semibold text-gray-600 mb-1">수정 제안</p>
              <p className="text-sm text-gray-700">{item.suggestion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 따옴표·인용 부호 안 텍스트를 빨간 하이라이트로 강조
function HighlightedAssessment({ text }: { text: string }) {
  const parts = text.split(/(「[^」]*」|'[^']*'|"[^"]*"|'[^']*'|"[^"]*")/g);
  return (
    <p className="text-sm text-gray-700 leading-relaxed">
      {parts.map((part, i) =>
        /^(「[^」]*」|'[^']*'|"[^"]*"|'[^']*'|"[^"]*")$/.test(part) ? (
          <mark key={i} className="bg-red-100 text-red-800 rounded px-0.5 font-medium not-italic">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

export default function ResultPanel({ result, onReset, archive = [] }: ResultPanelProps) {
  const { ruleCheck, aiAnalysis } = result;
  const [activeTab, setActiveTab] = useState<'violations' | 'ai' | 'required' | 'archive'>('violations');
  const [copied, setCopied] = useState(false);
  const [copyText, setCopyText] = useState<string | null>(null);

  const similarityResults: SimilarityResult[] = archive.length > 0
    ? findSimilar(result.adText, archive)
    : [];

  const totalViolations = ruleCheck.violations.length + (aiAnalysis?.additionalViolations?.filter(v => v.severity === 'critical').length ?? 0);
  const totalWarnings = ruleCheck.warnings.length + (aiAnalysis?.additionalViolations?.filter(v => v.severity === 'warning').length ?? 0);

  // AI 추가 위반 항목도 반영한 종합 점수
  const aiCritical = aiAnalysis?.additionalViolations?.filter(v => v.severity === 'critical').length ?? 0;
  const aiWarning = aiAnalysis?.additionalViolations?.filter(v => v.severity === 'warning').length ?? 0;
  const effectiveScore = Math.max(0, Math.min(100, ruleCheck.score - aiCritical * 15 - aiWarning * 5));

  const handleCopyReport = async () => {
    const report = generateTextReport(result);
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    alert('링크가 복사되었습니다.');
  };

  const allViolations = [
    ...ruleCheck.violations,
    ...(aiAnalysis?.additionalViolations?.filter(v => v.severity === 'critical') ?? []),
  ];
  const allWarnings = [
    ...ruleCheck.warnings,
    ...(aiAnalysis?.additionalViolations?.filter(v => v.severity === 'warning') ?? []),
  ];

  const riskColors = {
    high: 'text-red-600 bg-red-50',
    medium: 'text-orange-600 bg-orange-50',
    low: 'text-green-600 bg-green-50',
  };
  const riskLabels = { high: '고위험', medium: '주의필요', low: '저위험' };

  return (
    <div className="space-y-6">
      {copyText && <CopyModal adText={copyText} onClose={() => setCopyText(null)} />}
      {/* 상단 요약 카드 */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white font-bold text-lg">심의 검토 결과</h2>
              <p className="text-blue-100 text-sm">
                {new Date(result.timestamp).toLocaleString('ko-KR')} 분석 완료
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCopyReport}
                className="bg-white/20 hover:bg-white/30 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? '복사됨 ✓' : '보고서 복사'}
              </button>
              <button
                onClick={handleCopyLink}
                className="bg-white/20 hover:bg-white/30 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
              >
                링크 공유
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* 검토 대상 문구 — 최상단 */}
          <div className="group mb-5 border-l-4 border-blue-400 bg-blue-50/60 rounded-r-xl px-4 py-3 relative">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wide mb-1.5">검토 대상 문구</p>
                <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap font-medium">{result.adText}</p>
              </div>
              <button
                onClick={() => setCopyText(result.adText)}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg"
              >
                <span>✍️</span>
                <span>DA 카피</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ScoreGauge score={effectiveScore} />
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-red-50 rounded-xl">
                <div className="text-2xl font-bold text-red-600">{totalViolations}</div>
                <div className="text-xs text-red-500 font-medium mt-0.5">위반 항목</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-xl">
                <div className="text-2xl font-bold text-orange-600">{totalWarnings}</div>
                <div className="text-xs text-orange-500 font-medium mt-0.5">주의 항목</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-xl">
                <div className="text-2xl font-bold text-blue-600">
                  {ruleCheck.requiredChecks.filter(c => c.passed).length}/{ruleCheck.requiredChecks.length}
                </div>
                <div className="text-xs text-blue-500 font-medium mt-0.5">필수 항목</div>
              </div>
              {aiAnalysis && (
                <div className={`text-center p-3 rounded-xl ${riskColors[aiAnalysis.riskLevel]}`}>
                  <div className="text-2xl font-bold">{riskLabels[aiAnalysis.riskLevel]}</div>
                  <div className="text-xs font-medium mt-0.5">AI 위험도</div>
                </div>
              )}
            </div>
          </div>

          {/* AI 전체 평가 */}
          {aiAnalysis?.overallAssessment && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-1.5">AI 종합 평가</p>
              <HighlightedAssessment text={aiAnalysis.overallAssessment} />
            </div>
          )}
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {[
            { key: 'violations', label: '위반/주의 항목', count: totalViolations + totalWarnings },
            { key: 'required', label: '필수 표기 체크', count: ruleCheck.requiredChecks.length },
            { key: 'ai', label: 'AI 개선 제안', count: aiAnalysis?.suggestions?.length ?? 0 },
            ...(archive.length > 0
              ? [{ key: 'archive', label: '유사 소재', count: archive.length }]
              : []),
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative
                ${activeTab === tab.key
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full
                  ${activeTab === tab.key ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* 위반/주의 탭 */}
          {activeTab === 'violations' && (
            <div className="space-y-3">
              {allViolations.length === 0 && allWarnings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl">✅</span>
                  <p className="mt-2 font-medium">규칙 기반 검사에서 위반/주의 항목이 발견되지 않았습니다.</p>
                </div>
              ) : (
                <>
                  {allViolations.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-red-600 mb-2 flex items-center gap-1">
                        ⛔ 위반 항목 ({allViolations.length}건)
                      </h3>
                      <div className="space-y-2">
                        {allViolations.map((item) => (
                          <ViolationCard key={item.id} item={item} />
                        ))}
                      </div>
                    </div>
                  )}
                  {allWarnings.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-sm font-bold text-orange-600 mb-2 flex items-center gap-1">
                        ⚠️ 주의 항목 ({allWarnings.length}건)
                      </h3>
                      <div className="space-y-2">
                        {allWarnings.map((item) => (
                          <ViolationCard key={item.id} item={item} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 필수 표기 탭 */}
          {activeTab === 'required' && (
            <div className="space-y-3">
              {ruleCheck.requiredChecks.map((check) => (
                <div
                  key={check.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border
                    ${check.passed
                      ? 'bg-green-50 border-green-200'
                      : check.required
                        ? 'bg-red-50 border-red-200'
                        : 'bg-yellow-50 border-yellow-200'
                    }`}
                >
                  <span className="text-lg mt-0.5 flex-shrink-0">
                    {check.passed ? '✅' : check.required ? '❌' : '⚠️'}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800">{check.name}</p>
                      {check.required && (
                        <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">
                          필수
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">{check.description}</p>
                    {!check.passed && (
                      <p className={`text-xs mt-1.5 font-medium ${check.required ? 'text-red-600' : 'text-yellow-700'}`}>
                        {check.required
                          ? '광고 등록 전 반드시 포함해야 합니다.'
                          : '해당되는 경우 포함하는 것을 권장합니다.'
                        }
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* AI 개선 제안 탭 */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              {!aiAnalysis ? (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl">🤖</span>
                  <p className="mt-2 font-medium">AI 분석을 사용하려면 API 키를 설정하세요.</p>
                  <p className="text-sm mt-1 text-gray-400">.env.local 파일에 ANTHROPIC_API_KEY를 추가해주세요.</p>
                </div>
              ) : (
                <>
                  {aiAnalysis.suggestions && aiAnalysis.suggestions.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 mb-3">수정 제안</h3>
                      <div className="space-y-2">
                        {aiAnalysis.suggestions.map((suggestion, i) => (
                          <div key={i} className="flex gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                            <span className="text-blue-600 font-bold text-sm flex-shrink-0 mt-0.5">
                              {i + 1}.
                            </span>
                            <p className="text-sm text-gray-700">{suggestion}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {aiAnalysis.revisedExamples && aiAnalysis.revisedExamples.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-gray-700 mb-3">
                        AI 추천 수정 문구
                        <span className="ml-2 text-xs font-normal text-gray-400">소구점별 최대 3가지</span>
                      </h3>
                      <div className="space-y-3">
                        {(aiAnalysis.revisedExamples as RevisedExample[]).map((item, i) => {
                          const len = item.text.length;
                          const isOk = len <= 45;
                          return (
                            <div key={i} className={`group border rounded-xl p-4 ${isOk ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                                  {i + 1}. {item.angle}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-xs font-semibold tabular-nums ${isOk ? 'text-green-700' : 'text-red-600'}`}>
                                    {len} / 45자 {isOk ? '✓' : '⚠️'}
                                  </span>
                                  <button
                                    onClick={() => setCopyText(item.text)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-2 py-1 rounded-lg"
                                  >
                                    <span>✍️</span>
                                    <span>DA 카피</span>
                                  </button>
                                </div>
                              </div>
                              <p className="text-sm text-gray-800 font-medium leading-relaxed">{item.text}</p>
                              <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${isOk ? 'bg-green-500' : 'bg-red-500'}`}
                                  style={{ width: `${Math.min(100, (len / 45) * 100)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">카피라이터식 보정 문구 · 건강기능식품법 준수 · 선택 매체 글자수 기준</p>
                    </div>
                  )}

                  {aiAnalysis.mediaSpecific && (
                    <div>
                      <h3 className="text-sm font-bold text-orange-700 mb-2">
                        🟢 매체별 특별 주의사항
                      </h3>
                      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                        <p className="text-sm text-orange-800 leading-relaxed">{aiAnalysis.mediaSpecific}</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
          {/* 유사 소재 탭 */}
          {activeTab === 'archive' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-400">
                아카이브에 저장된 심의 통과 소재와의 유사도입니다. 유사도가 높을수록 심의 통과 가능성이 높습니다.
              </p>
              {similarityResults.map(({ item, score }) => {
                const pct = Math.round(score * 100);
                const isHigh = pct >= 70;
                const isMid = pct >= 40 && pct < 70;
                return (
                  <div key={item.id}
                    className={`rounded-xl border p-4 space-y-2
                      ${isHigh ? 'bg-green-50 border-green-200' : isMid ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="text-sm font-bold text-gray-800 truncate">{item.label}</span>
                        {item.approvalNumber && (
                          <span className="text-xs bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                            {item.approvalNumber}
                          </span>
                        )}
                      </div>
                      <div className={`flex-shrink-0 text-right`}>
                        <span className={`text-lg font-black tabular-nums
                          ${isHigh ? 'text-green-600' : isMid ? 'text-yellow-600' : 'text-gray-400'}`}>
                          {pct}%
                        </span>
                        <p className={`text-[10px] font-semibold
                          ${isHigh ? 'text-green-600' : isMid ? 'text-yellow-600' : 'text-gray-400'}`}>
                          {isHigh ? '유사도 높음' : isMid ? '부분 유사' : '낮음'}
                        </p>
                      </div>
                    </div>
                    {/* 유사도 바 */}
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all
                          ${isHigh ? 'bg-green-500' : isMid ? 'bg-yellow-400' : 'bg-gray-300'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{item.text}</p>
                    {isHigh && (
                      <p className="text-xs font-semibold text-green-700">
                        ✅ 심의 통과 문구와 높은 유사도 — 참고 가능성 높음
                      </p>
                    )}
                  </div>
                );
              })}
              {similarityResults.length === 0 && (
                <div className="text-center py-6 text-gray-400">
                  <p className="text-2xl mb-1">🗃️</p>
                  <p className="text-sm">비교할 아카이브 소재가 없습니다.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 다시 검토 버튼 */}
      <button
        onClick={onReset}
        className="w-full py-3 px-6 rounded-xl font-semibold text-sm text-blue-600 border-2 border-blue-200 hover:bg-blue-50 transition-colors"
      >
        새 광고 문구 검토하기
      </button>

      {/* 면책 고지 */}
      <div className="text-xs text-gray-400 bg-gray-50 rounded-xl p-4 leading-relaxed space-y-2">
        <p className="font-semibold text-gray-500">⚠️ 면책 사항</p>
        <p>① 본 도구는 건기식 광고 사전 검토를 보조하는 참고용 도구입니다. 분석 결과는 법적 효력이 없으며, 실제 심의 결과와 다를 수 있습니다.</p>
        <p>② 본 도구는 <span className="font-semibold text-gray-500">심의필 번호 발급 전 가검수 단계</span>에서 사용하는 도구입니다. 실제 네이버 광고 게재 전에는 반드시 한국건강기능식품협회(KHFF) KHFF 자율심의위원회를 통해 공식 심의를 완료하고, 발급받은 심의필 번호(건심 제XXXX호)를 광고 문구에 기재하여야 합니다.</p>
      </div>
    </div>
  );
}

function generateTextReport(result: AnalysisResult): string {
  const { ruleCheck, aiAnalysis, timestamp, medium, category } = result;
  const lines: string[] = [];

  lines.push('=== 건기식 광고 사전심의 검토 보고서 ===');
  lines.push(`분석 일시: ${new Date(timestamp).toLocaleString('ko-KR')}`);
  lines.push(`매체: ${medium} | 건기식 카테고리: ${category}`);
  lines.push(`종합 점수: ${ruleCheck.score}점`);
  lines.push('');

  lines.push('--- 광고 문구 ---');
  lines.push(result.adText);
  lines.push('');

  if (ruleCheck.violations.length > 0) {
    lines.push(`⛔ 위반 항목 (${ruleCheck.violations.length}건)`);
    ruleCheck.violations.forEach((v) => {
      lines.push(`  • [${v.category}] ${v.title}: "${v.matchedText}"`);
      if (v.law) lines.push(`    근거: ${v.law}`);
      if (v.suggestion) lines.push(`    수정 제안: ${v.suggestion}`);
    });
    lines.push('');
  }

  if (ruleCheck.warnings.length > 0) {
    lines.push(`⚠️ 주의 항목 (${ruleCheck.warnings.length}건)`);
    ruleCheck.warnings.forEach((w) => {
      lines.push(`  • [${w.category}] ${w.title}: "${w.matchedText}"`);
    });
    lines.push('');
  }

  lines.push('--- 필수 표기 사항 ---');
  ruleCheck.requiredChecks.forEach((c) => {
    lines.push(`  ${c.passed ? '✅' : c.required ? '❌' : '⚠️'} ${c.name}: ${c.passed ? '포함' : '미포함'}`);
  });
  lines.push('');

  if (aiAnalysis) {
    lines.push('--- AI 분석 결과 ---');
    lines.push(`위험도: ${aiAnalysis.riskLevel}`);
    lines.push(`전체 평가: ${aiAnalysis.overallAssessment}`);
    if (aiAnalysis.suggestions?.length) {
      lines.push('수정 제안:');
      aiAnalysis.suggestions.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
    }
    if (aiAnalysis.revisedExamples?.length) {
      lines.push('AI 추천 수정 문구:');
      aiAnalysis.revisedExamples.forEach((e, i) =>
        lines.push(`  ${i + 1}. [${e.angle}] ${e.text} (${e.text.length}자)`)
      );
    }
  }

  return lines.join('\n');
}
