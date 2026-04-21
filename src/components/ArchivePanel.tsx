'use client';

import { useState } from 'react';
import { ArchiveItem, saveArchive, isDuplicateText } from '@/lib/archive';

interface ArchivePanelProps {
  items: ArchiveItem[];
  onChange: (items: ArchiveItem[]) => void;
}

const EMPTY_FORM = { label: '', text: '', approvalNumber: '', approvedAt: '' };

/** 심의 등록일 기준 3년 만료일 계산 */
function calcExpiry(approvedAt: string): { dateStr: string; daysLeft: number } | null {
  if (!approvedAt) return null;
  const expiry = new Date(approvedAt);
  expiry.setFullYear(expiry.getFullYear() + 3);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return {
    dateStr: expiry.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }),
    daysLeft,
  };
}

/** 180일 이내 임박 또는 만료된 경우에만 뱃지 표시 */
function ExpiryBadge({ approvedAt }: { approvedAt: string }) {
  const expiry = calcExpiry(approvedAt);
  if (!expiry) return null;
  const { daysLeft } = expiry;
  if (daysLeft <= 0) {
    return (
      <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
        심의필 만료
      </span>
    );
  }
  if (daysLeft <= 180) {
    return (
      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">
        만료 D-{daysLeft}
      </span>
    );
  }
  return null;
}

export default function ArchivePanel({ items, onChange }: ArchivePanelProps) {
  const [open, setOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dupError, setDupError] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editDupError, setEditDupError] = useState(false);
  const update = (next: ArchiveItem[]) => {
    onChange(next);
    saveArchive(next);
  };

  const handleAdd = () => {
    if (!form.text.trim()) return;
    if (isDuplicateText(form.text, items)) { setDupError(true); return; }
    setDupError(false);
    update([...items, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: form.label.trim() || `소재 ${items.length + 1}`,
      text: form.text.trim(),
      approvalNumber: form.approvalNumber.trim(),
      approvedAt: form.approvedAt,
      createdAt: new Date().toISOString(),
    }]);
    setForm(EMPTY_FORM);
    setAddOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('이 소재를 아카이브에서 삭제하시겠습니까?')) return;
    update(items.filter((i) => i.id !== id));
  };

  const startEdit = (item: ArchiveItem) => {
    setEditingId(item.id);
    setEditForm({ label: item.label, text: item.text, approvalNumber: item.approvalNumber, approvedAt: item.approvedAt });
    setEditDupError(false);
    setExpandedId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editForm.text.trim()) return;
    const others = items.filter((i) => i.id !== id);
    if (isDuplicateText(editForm.text, others)) { setEditDupError(true); return; }
    update(items.map((i) => i.id === id ? {
      ...i,
      label: editForm.label.trim() || i.label,
      text: editForm.text.trim(),
      approvalNumber: editForm.approvalNumber.trim(),
      approvedAt: editForm.approvedAt,
    } : i));
    setEditingId(null);
  };

  // 만료 예정(180일 이내) 건수 - 헤더 경고용
  const expiringSoon = items.filter((i) => {
    if (!i.approvedAt) return false;
    const e = calcExpiry(i.approvedAt);
    return e !== null && e.daysLeft > 0 && e.daysLeft <= 180;
  }).length;
  const expired = items.filter((i) => {
    if (!i.approvedAt) return false;
    const e = calcExpiry(i.approvedAt);
    return e !== null && e.daysLeft <= 0;
  }).length;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* 헤더 */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <span className="text-xl flex-shrink-0">🗂️</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-gray-800">종근당 승인 소재 아카이브</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
              ${items.length > 0 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
              {items.length}건
            </span>
            {expired > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700">
                만료 {expired}건
              </span>
            )}
            {expiringSoon > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-orange-100 text-orange-700">
                만료예정 {expiringSoon}건
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-0.5 truncate">
            심의 통과 소재 저장 · 3년 유효기간 자동 관리
          </p>
        </div>
        <svg className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-gray-100">

          {/* 액션 버튼 바 */}
          <div className="flex flex-wrap gap-2 px-5 py-3 bg-gray-50 border-b border-gray-100">
            <button onClick={() => setAddOpen((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-semibold bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              소재 추가
            </button>
          </div>

          {/* 신규 추가 폼 */}
          {addOpen && (
            <div className="px-5 py-4 bg-blue-50 border-b border-blue-100 space-y-3">
              <p className="text-xs font-bold text-blue-800">심의 통과 소재 추가</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">소재명</label>
                  <input type="text" value={form.label}
                    onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                    placeholder="예) 2024 프로바이오틱스 캠페인"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">심의필번호</label>
                  <input type="text" value={form.approvalNumber}
                    onChange={(e) => setForm((f) => ({ ...f, approvalNumber: e.target.value }))}
                    placeholder="예) 건심 제2024-1234호"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                </div>
              </div>

              {/* 심의 등록일 */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  심의 등록일 <span className="text-gray-400 font-normal">(기산일 — 만료일이 자동 계산됩니다)</span>
                </label>
                <div className="flex items-center gap-3">
                  <input type="date" value={form.approvedAt}
                    onChange={(e) => setForm((f) => ({ ...f, approvedAt: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                  {form.approvedAt && (() => {
                    const exp = calcExpiry(form.approvedAt);
                    if (!exp) return null;
                    return (
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        → 만료 <strong className="text-gray-700">{exp.dateStr}</strong>
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  심의 통과 광고 문구 <span className="text-red-500">*</span>
                </label>
                <textarea value={form.text}
                  onChange={(e) => { setDupError(false); setForm((f) => ({ ...f, text: e.target.value })); }}
                  rows={4} placeholder="심의위원회에서 최종 통과된 광고 문구 전체를 붙여넣으세요."
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none resize-none bg-white
                    ${dupError ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'}`} />
                {dupError
                  ? <p className="text-xs text-red-600 font-semibold mt-1">⚠️ 이미 등록된 문구입니다. 중복 등록은 불가합니다.</p>
                  : <p className="text-xs text-gray-400 mt-1">{form.text.length}자</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAdd} disabled={!form.text.trim()}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  아카이브에 저장
                </button>
                <button onClick={() => { setAddOpen(false); setForm(EMPTY_FORM); setDupError(false); }}
                  className="px-4 py-2 border border-gray-300 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                  취소
                </button>
              </div>
            </div>
          )}

          {/* 저장된 소재 목록 — 등록일 최신순 */}
          <div className="divide-y divide-gray-100">
            {items.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-3xl mb-3">🗃️</p>
                <p className="text-sm font-medium text-gray-500">저장된 종근당 승인 소재가 없습니다</p>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  KHFF 심의 통과 문구를 저장해두면<br />
                  다음 검수 시 유사도 및 표현 패턴을 자동 참고합니다.
                </p>
              </div>
            ) : (
              [...items]
                .sort((a, b) => {
                  if (!a.approvedAt && !b.approvedAt) return 0;
                  if (!a.approvedAt) return 1;
                  if (!b.approvedAt) return -1;
                  return b.approvedAt.localeCompare(a.approvedAt);
                })
                .map((item) => (
                <div key={item.id} className="px-5 py-4">
                  {editingId === item.id ? (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-blue-800">소재 수정</p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">소재명</label>
                          <input type="text" value={editForm.label}
                            onChange={(e) => setEditForm((f) => ({ ...f, label: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">심의필번호</label>
                          <input type="text" value={editForm.approvalNumber}
                            onChange={(e) => setEditForm((f) => ({ ...f, approvalNumber: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">심의 등록일</label>
                        <div className="flex items-center gap-3">
                          <input type="date" value={editForm.approvedAt}
                            onChange={(e) => setEditForm((f) => ({ ...f, approvedAt: e.target.value }))}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" />
                          {editForm.approvedAt && (() => {
                            const exp = calcExpiry(editForm.approvedAt);
                            if (!exp) return null;
                            return <span className="text-xs text-gray-500 flex-shrink-0">→ 만료 <strong className="text-gray-700">{exp.dateStr}</strong></span>;
                          })()}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">광고 문구 <span className="text-red-500">*</span></label>
                        <textarea value={editForm.text}
                          onChange={(e) => { setEditDupError(false); setEditForm((f) => ({ ...f, text: e.target.value })); }}
                          rows={4}
                          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none resize-none bg-white
                            ${editDupError ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-blue-400'}`} />
                        {editDupError
                          ? <p className="text-xs text-red-600 font-semibold mt-1">⚠️ 이미 등록된 문구입니다. 중복 등록은 불가합니다.</p>
                          : <p className="text-xs text-gray-400 mt-1">{editForm.text.length}자</p>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleSaveEdit(item.id)} disabled={!editForm.text.trim()}
                          className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                          저장
                        </button>
                        <button onClick={() => { setEditingId(null); setEditDupError(false); }}
                          className="px-4 py-2 border border-gray-300 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                  <div className="flex items-start justify-between gap-2">
                    <button className="flex-1 text-left min-w-0"
                      onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-gray-800">{item.label}</span>
                        {item.approvalNumber && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                            {item.approvalNumber}
                          </span>
                        )}
                        {item.approvedAt && <ExpiryBadge approvedAt={item.approvedAt} />}
                      </div>
                      {item.approvedAt && (() => {
                        const exp = calcExpiry(item.approvedAt);
                        if (!exp) return null;
                        return (
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            등록일 {item.approvedAt} → 만료 {exp.dateStr}
                          </p>
                        );
                      })()}
                      <p className={`text-xs text-gray-600 mt-1.5 leading-relaxed
                        ${expandedId === item.id ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
                        {item.text}
                      </p>
                      {expandedId !== item.id && item.text.length > 80 && (
                        <p className="text-xs text-blue-500 mt-0.5">더 보기...</p>
                      )}
                    </button>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => startEdit(item)}
                        className="text-gray-400 hover:text-blue-500 p-1 rounded hover:bg-blue-50 transition-colors"
                        title="수정">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button onClick={() => handleDelete(item.id)}
                        className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors">
                        삭제
                      </button>
                    </div>
                  </div>
                  )}
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                💡 광고 문구를 검수하면 결과 화면의 <strong className="text-gray-500">"유사 소재"</strong> 탭에서 KHFF 통과 표현 유사도를 확인할 수 있습니다.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
