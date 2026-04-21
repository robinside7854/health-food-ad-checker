'use client';

import { useState } from 'react';

type Section = 'guide' | 'ai' | 'archive' | 'reference';

const TABS: { key: Section; label: string; icon: string }[] = [
  { key: 'guide',     label: '사용 방법',   icon: '📖' },
  { key: 'ai',        label: 'AI & 모델',   icon: '🤖' },
  { key: 'archive',   label: '아카이브',    icon: '🗂️' },
  { key: 'reference', label: '참고 출처',   icon: '📋' },
];

interface HelpModalProps {
  onClose: () => void;
}

export default function HelpModal({ onClose }: HelpModalProps) {
  const [tab, setTab] = useState<Section>('guide');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">❓</span>
            <h2 className="text-base font-bold text-gray-900">도움말</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        {/* 탭 */}
        <div className="flex border-b border-gray-100 flex-shrink-0 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 min-w-[80px] flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold transition-colors whitespace-nowrap
                ${tab === t.key
                  ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/50'
                  : 'text-gray-500 hover:text-gray-700'}`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* 본문 */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5 text-sm text-gray-700 leading-relaxed">

          {/* ─── 사용 방법 ─── */}
          {tab === 'guide' && (
            <>
              <p className="text-xs text-gray-400">광고 문구 입력부터 5대 소구점 카피 베리에이션까지 전체 사용 흐름을 안내합니다.</p>

              <Step num={1} title="매체 선택 & 광고 문구 입력">
                상단에서 <strong>광고 매체</strong>(네이버SA·카카오BA·메타·구글PMax·랜딩페이지)를 선택한 뒤,
                건기식 카테고리(프로바이오틱스·오메가3 등)를 고르고 검토할 광고 문구를 입력하세요.
                매체별 글자수 제한이 자동으로 표시됩니다.
              </Step>

              <Step num={2} title="심의 검토 결과 확인">
                분석이 완료되면 결과 화면이 나타납니다.
                <ul className="mt-2 space-y-1 pl-4 list-disc text-gray-600">
                  <li><strong>종합 점수</strong> — 규칙 기반 + AI 보정 점수 (100점 만점)</li>
                  <li><strong>위반/주의 항목</strong> — 건강기능식품법 제18조·식품표시광고법 제8조 위반 문구와 근거</li>
                  <li><strong>필수 표기 체크</strong> — 식약처 인정 기능성 문구("~에 도움을 줄 수 있음") 포함 여부</li>
                  <li><strong>AI 개선 제안</strong> — 위반 소지 문구를 합법 표현으로 변환하는 수정 방향</li>
                </ul>
              </Step>

              <Step num={3} title="AI 추천 수정 문구 확인">
                <strong>[AI 개선 제안]</strong> 탭 하단에서 심의 통과 가능 문구 최대 3종을 확인할 수 있습니다.
                각 문구는 선택 매체의 글자수 제한에 맞게 생성됩니다.
                문구 위에 마우스를 올리면 <strong>[✍️ 카피 베리에이션]</strong> 버튼이 나타납니다.
              </Step>

              <Step num={4} title="5대 소구점 카피 베리에이션 생성">
                <strong>[✍️ 카피 베리에이션]</strong> 버튼을 클릭하면 모달이 열리고,
                5가지 소구점별 카피가 자동 생성됩니다.
                <ul className="mt-2 space-y-1 pl-4 list-disc text-gray-600">
                  <li><strong>기능 소구</strong> — 식약처 인정 기능성 효능 강조</li>
                  <li><strong>성분 소구</strong> — 핵심 원료·함량 강조</li>
                  <li><strong>라이프스타일 소구</strong> — 복용 편의성·일상 연계</li>
                  <li><strong>혜택 소구</strong> — 가격·용량·프로모션 강조</li>
                  <li><strong>사회적 증거 소구</strong> — 수상·인증·사용자 반응</li>
                </ul>
                <p className="mt-2 text-xs text-gray-400">
                  ※ 각 카피는 선택 매체 글자수 기준을 준수하며, 카드 클릭 시 클립보드에 즉시 복사됩니다.
                </p>
              </Step>

              <Step num={5} title="특수 명령어 활용">
                입력창에 다음 명령어를 입력하면 특수 기능이 실행됩니다.
                <ul className="mt-2 space-y-1 pl-4 list-disc text-gray-600">
                  <li><code className="bg-gray-100 px-1 rounded text-xs">/check</code> — 현재 문구의 규정 준수 여부만 빠르게 점검</li>
                  <li><code className="bg-gray-100 px-1 rounded text-xs">/fix</code> — 위반 문구를 자동으로 수정한 버전 제안</li>
                  <li><code className="bg-gray-100 px-1 rounded text-xs">/generate</code> — 0에서 새로운 건기식 광고 문구 생성</li>
                  <li><code className="bg-gray-100 px-1 rounded text-xs">/summary</code> — 검토 결과 요약 리포트 출력</li>
                  <li><code className="bg-gray-100 px-1 rounded text-xs">/forbidden_list</code> — 8대 금지 카테고리 전체 목록 출력</li>
                </ul>
              </Step>

              <Step num={6} title="보고서 복사 / 링크 공유">
                결과 화면 상단의 <strong>[보고서 복사]</strong> 버튼으로 텍스트 형식의 검토 결과를 클립보드에 복사할 수 있습니다.
              </Step>
            </>
          )}

          {/* ─── AI & 모델 ─── */}
          {tab === 'ai' && (
            <>
              <p className="text-xs text-gray-400">이 앱에서 사용하는 AI 모델과 각각의 역할을 설명합니다.</p>

              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-xs font-bold text-emerald-600 mb-1">사용 AI 플랫폼</p>
                <p className="font-semibold text-gray-900">Anthropic Claude API</p>
                <p className="text-xs text-gray-500 mt-0.5">모든 AI 기능은 단일 모델 <code className="bg-white border border-gray-200 px-1 rounded text-xs">claude-sonnet-4-6</code>을 사용합니다.</p>
              </div>

              <AICard
                icon="🔍"
                title="건기식 광고 심의 분석"
                model="claude-sonnet-4-6"
                tokens="최대 4,000 토큰"
                desc="광고 문구를 건강기능식품법 8대 금지카테고리 규칙으로 1차 점검한 뒤, AI가 문맥·뉘앙스까지 분석하여 추가 위반 사항, 위험도, 식약처 기능성 문구 변환 제안, 소구점별 수정 문구 3종을 반환합니다. 종근당 승인 소재는 안전 표현 기준으로, 경쟁사 소재는 차별화 방향 결정에 각각 활용됩니다."
              />

              <AICard
                icon="✍️"
                title="5대 소구점 카피 베리에이션"
                model="claude-sonnet-4-6"
                tokens="최대 400 토큰"
                desc="선택한 광고 문구를 5가지 소구점(기능·성분·라이프스타일·혜택·사회적 증거)으로 재해석하여 선택 매체 글자수에 맞는 카피 5종을 JSON 배열로 반환합니다. 건강기능식품법 준수 원칙과 질병 예방·치료 표현 금지 규칙이 프롬프트에 내재되어 있습니다."
              />

              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-600">
                <p className="font-semibold mb-1">8대 금지 카테고리 (건강기능식품법 제18조)</p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    '질병 예방·치료 표방',
                    '의약품 오인 표현',
                    '사실 무근 표현',
                    '과장·허위 표현',
                    '기만·오인 표현',
                    '비방·비교 광고',
                    '심의 미필 광고',
                    '부당한 표시·광고',
                  ].map((cat, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-500 flex-shrink-0" />
                      <span>{cat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-xs text-amber-800 space-y-1">
                <p className="font-semibold">⚠️ AI 분석의 한계</p>
                <p>AI 분석 결과는 참고용이며 법적 효력이 없습니다. 실제 심의 결과와 다를 수 있으므로, 최종 광고 게재 전에는 반드시 <strong>한국건강기능식품협회(KHFF) 자율심의</strong> 또는 식품의약품안전처 공식 절차를 완료하세요.</p>
              </div>
            </>
          )}

          {/* ─── 아카이브 ─── */}
          {tab === 'archive' && (
            <>
              <p className="text-xs text-gray-400">두 가지 아카이브 기능으로 종근당 건기식 광고 소재를 체계적으로 관리할 수 있습니다.</p>

              <ArchiveCard
                icon="🗂️"
                title="종근당 승인 소재 아카이브"
                color="blue"
              >
                <p>KHFF 자율심의 또는 식약처 심의를 <strong>통과한 문구</strong>를 저장해두는 공간입니다.</p>
                <ul className="mt-2 space-y-1 pl-4 list-disc text-gray-600">
                  <li><strong>유사도 비교</strong> — 새 문구 검수 시 결과 화면 [유사 소재] 탭에서 유사도를 자동 비교합니다.</li>
                  <li><strong>AI 수정 문구 안전 기준</strong> — 저장된 승인 소재의 식약처 인정 기능성 문구 패턴을 AI가 참조하여 새 문구 제안 시 활용합니다.</li>
                  <li><strong>심의필 번호 관리</strong> — KHFF 자율심의 번호(예: 건심 제2024-XXXX호) 및 승인일을 함께 저장합니다.</li>
                  <li>소재명 · 심의필번호 · 승인일 · 문구 전문을 함께 저장할 수 있습니다.</li>
                </ul>
              </ArchiveCard>

              <ArchiveCard
                icon="📡"
                title="경쟁사 건기식 광고 모니터링"
                color="orange"
              >
                <p>대웅제약·고려은단·GNM 등 경쟁사 건기식 광고 문구를 수집·저장하는 공간입니다.</p>
                <ul className="mt-2 space-y-1 pl-4 list-disc text-gray-600">
                  <li>키워드(유산균·오메가3 등) · 경쟁사 브랜드명 · 모니터링 일자와 함께 문구를 기록합니다.</li>
                  <li>키워드 / 경쟁사별 <strong>필터링</strong>으로 원하는 소재만 빠르게 조회할 수 있습니다.</li>
                  <li>새 광고 검수 시 AI가 경쟁사 소재를 분석해 <strong>차별화된 소구점</strong>으로 종근당 카피를 제안합니다.</li>
                </ul>
              </ArchiveCard>

              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500">
                💡 아카이브 데이터는 <strong>서버에 공유 저장</strong>되어 TF 팀 전체가 동일한 데이터를 사용합니다. 서버 미연결 시 브라우저 로컬 저장소를 자동으로 사용합니다.
              </div>
            </>
          )}

          {/* ─── 참고 출처 ─── */}
          {tab === 'reference' && (
            <>
              <p className="text-xs text-gray-400">이 도구의 규칙 엔진과 AI 프롬프트는 아래 공식 법령 및 가이드라인을 기반으로 구축되었습니다.</p>

              <RefGroup title="법령">
                <RefItem
                  title="건강기능식품에 관한 법률 제18조 (부당한 표시·광고 금지)"
                  desc="질병 예방·치료 표방, 의약품 오인 유발, 사실 무근, 과장·허위, 기만·오인, 비방·비교, 심의 미필 광고 등 건기식 광고 전반의 8대 금지 유형을 규정합니다."
                  source="국가법령정보센터"
                />
                <RefItem
                  title="식품 등의 표시·광고에 관한 법률 제8조 (부당한 표시 또는 광고행위의 금지)"
                  desc="식품(건강기능식품 포함)의 허위·과장·비방·기만 표시·광고 금지 및 질병 오인 표현 금지 기준을 규정합니다."
                  source="국가법령정보센터"
                />
              </RefGroup>

              <RefGroup title="가이드라인 및 고시">
                <RefItem
                  title="식품의약품안전처 건강기능식품 기능성 원료 고시"
                  desc="식약처가 인정한 기능성 문구 목록 및 표준 표현 형식(예: '~에 도움을 줄 수 있음')을 규정합니다. 이 기준을 벗어난 기능성 표현은 위반 소지가 있습니다."
                  source="식품의약품안전처"
                />
                <RefItem
                  title="한국건강기능식품협회(KHFF) 자율심의 기준"
                  desc="KHFF 자율심의위원회의 세부 심의 기준으로, 심의필 번호(건심 제XXXX-XXXX호) 발급 대상 및 표기 형식을 포함합니다. 네이버 검색광고는 KHFF 심의필 번호가 필수입니다."
                  source="한국건강기능식품협회"
                />
              </RefGroup>

              <RefGroup title="플랫폼 광고 정책">
                <RefItem
                  title="네이버 검색광고 건강기능식품 광고 정책"
                  desc="네이버SA 등록 시 KHFF 자율심의필 번호 필수 표기, 광고 문구와 심의 내용 일치 의무, 질병 치료·예방 표현 전면 금지 기준을 규정합니다."
                  source="네이버 광고 고객센터"
                />
                <RefItem
                  title="메타·구글·카카오 건강식품 광고 정책"
                  desc="각 플랫폼별 건강식품 카테고리 광고 승인 기준 및 금지 표현 목록. 식약처 인정 기능성 문구 사용 권장, 의약품 오인 표현 및 체중감량 보장 문구 금지."
                  source="각 플랫폼 광고 고객센터"
                />
              </RefGroup>

              <RefGroup title="종근당 건기식 특화 기준">
                <RefItem
                  title="프로바이오틱스·오메가3·루테인·홍삼 기능성 표현 주의사항"
                  desc="식약처 고시 기능성 문구 외 표현 금지, 특정 질환 개선 표방 금지, 임상시험 미심의 수치 광고 금지 등 종근당 주요 건기식 품목별 특화 기준이 규칙 엔진에 반영되어 있습니다."
                  source="식약처 가이드라인 + KHFF 심의 사례"
                />
              </RefGroup>

              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
                ⚠️ 본 도구의 분석 결과는 위 법령 및 가이드라인을 기반으로 하나, 실제 심의 결과를 보장하지 않습니다.
                공식 심의는 <strong className="text-gray-600">한국건강기능식품협회(KHFF) 자율심의위원회</strong> 또는 식품의약품안전처를 통해 진행하시기 바랍니다.
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

function Step({ num, title, children }: { num: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold mt-0.5">
        {num}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 mb-1">{title}</p>
        <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function AICard({ icon, title, model, tokens, desc }: {
  icon: string; title: string; model: string; tokens: string; desc: string;
}) {
  return (
    <div className="border border-gray-100 rounded-xl p-4 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-base">{icon}</span>
        <p className="font-bold text-gray-900">{title}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">{model}</span>
        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{tokens}</span>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function ArchiveCard({ icon, title, color, children }: {
  icon: string; title: string; color: 'blue' | 'orange'; children: React.ReactNode;
}) {
  const colors = {
    blue: 'border-emerald-100 bg-emerald-50/40',
    orange: 'border-orange-100 bg-orange-50/40',
  };
  const titleColors = { blue: 'text-emerald-700', orange: 'text-orange-700' };
  return (
    <div className={`border rounded-xl p-4 space-y-1 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{icon}</span>
        <p className={`font-bold ${titleColors[color]}`}>{title}</p>
      </div>
      <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
    </div>
  );
}

function RefGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function RefItem({ title, desc, source }: { title: string; desc: string; source: string }) {
  return (
    <div className="border border-gray-100 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold text-gray-900 text-sm leading-snug">{title}</p>
        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full flex-shrink-0 font-medium">{source}</span>
      </div>
      <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{desc}</p>
    </div>
  );
}
