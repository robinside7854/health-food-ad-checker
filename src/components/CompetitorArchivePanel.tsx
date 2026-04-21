'use client';

import { useState } from 'react';
import {
  CompetitorItem,
  saveCompetitorArchive,
  isDuplicateText,
} from '@/lib/archive';

interface Props {
  items: CompetitorItem[];
  onChange: (items: CompetitorItem[]) => void;
}

const EMPTY_FORM = { monitoringDate: '', keyword: '', competitorName: '', text: '' };

// 키워드별 고정 색상 팔레트 (Tailwind 완전 클래스명 사용)
const KEYWORD_PALETTES = [
  { badge: 'bg-blue-100 text-blue-700',   active: 'bg-blue-600 text-white' },
  { badge: 'bg-violet-100 text-violet-700', active: 'bg-violet-600 text-white' },
  { badge: 'bg-pink-100 text-pink-700',   active: 'bg-pink-600 text-white' },
  { badge: 'bg-amber-100 text-amber-700', active: 'bg-amber-500 text-white' },
  { badge: 'bg-green-100 text-green-700', active: 'bg-green-600 text-white' },
  { badge: 'bg-rose-100 text-rose-700',   active: 'bg-rose-600 text-white' },
  { badge: 'bg-cyan-100 text-cyan-700',   active: 'bg-cyan-600 text-white' },
  { badge: 'bg-indigo-100 text-indigo-700', active: 'bg-indigo-600 text-white' },
];

function useKeywordColorMap(items: CompetitorItem[]) {
  const uniqueKeywords = [...new Set(items.map((i) => i.keyword).filter(Boolean))].sort();
  const map = new Map(uniqueKeywords.map((kw, i) => [kw, KEYWORD_PALETTES[i % KEYWORD_PALETTES.length]]));
  return map;
}

export default function CompetitorArchivePanel({ items, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dupError, setDupError] = useState(false);
  const [filterKeyword, setFilterKeyword] = useState<string | null>(null);
  const [filterCompetitor, setFilterCompetitor] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editDupError, setEditDupError] = useState(false);
  const colorMap = useKeywordColorMap(items);

  const uniqueKeywords = [...colorMap.keys()];
  const uniqueCompetitors = [...new Set(items.map((i) => i.competitorName).filter(Boolean))].sort();

  const filteredItems = items.filter((item) => {
    if (filterKeyword && item.keyword !== filterKeyword) return false;
    if (filterCompetitor && item.competitorName !== filterCompetitor) return false;
    return true;
  });

  const update = (next: CompetitorItem[]) => {
    onChange(next);
    saveCompetitorArchive(next);
  };

  const handleAdd = () => {
    if (!form.text.trim() || !form.competitorName.trim()) return;
    if (isDuplicateText(form.text, items)) { setDupError(true); return; }
    setDupError(false);
    update([...items, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      monitoringDate: form.monitoringDate,
      keyword: form.keyword.trim(),
      competitorName: form.competitorName.trim(),
      text: form.text.trim(),
      createdAt: new Date().toISOString(),
    }]);
    setForm(EMPTY_FORM);
    setAddOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('이 소재를 삭제하시겠습니까?')) return;
    update(items.filter((i) => i.id !== id));
  };

  const startEdit = (item: CompetitorItem) => {
    setEditingId(item.id);
    setEditForm({ monitoringDate: item.monitoringDate, keyword: item.keyword, competitorName: item.competitorName, text: item.text });
    setEditDupError(false);
    setExpandedId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editForm.text.trim() || !editForm.competitorName.trim()) return;
    const others = items.filter((i) => i.id !== id);
    if (isDuplicateText(editForm.text, others)) { setEditDupError(true); return; }
    update(items.map((i) => i.id === id ? {
      ...i,
      monitoringDate: editForm.monitoringDate,
      keyword: editForm.keyword.trim(),
      competitorName: editForm.competitorName.trim(),
      text: editForm.text.trim(),
    } : i));
    setEditingId(null);
  };

  const toggleKeywordFilter = (kw: string) =>
    setFilterKeyword((v) => (v === kw ? null : kw));
  const toggleCompetitorFilter = (name: string) =>
    setFilterCompetitor((v) => (v === name ? null : name));

  const isFiltered = filterKeyword !== null || filterCompetitor !== null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {/* 헤더 */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <span className="text-xl flex-shrink-0">🔍</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-gray-800">경쟁사 건기식 광고 모니터링</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
              ${items.length > 0 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
              {items.length}건
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 truncate">
            대웅제약·고려은단 등 경쟁사 문구 수집 · 키워드/브랜드명 필터링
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
              className="flex items-center gap-1.5 text-xs font-semibold bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              소재 추가
            </button>
          </div>

          {/* 신규 추가 폼 */}
          {addOpen && (
            <div className="px-5 py-4 bg-orange-50 border-b border-orange-100 space-y-3">
              <p className="text-xs font-bold text-orange-800">경쟁사 광고 문구 등록</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">모니터링 날짜</label>
                  <input type="date" value={form.monitoringDate}
                    onChange={(e) => setForm((f) => ({ ...f, monitoringDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">검색 키워드</label>
                  <input type="text" value={form.keyword}
                    onChange={(e) => setForm((f) => ({ ...f, keyword: e.target.value }))}
                    placeholder="예) 프로바이오틱스 유산균"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  경쟁사 브랜드명 <span className="text-red-500">*</span>
                </label>
                <input type="text" value={form.competitorName}
                  onChange={(e) => setForm((f) => ({ ...f, competitorName: e.target.value }))}
                  placeholder="예) 대웅제약, 고려은단, GNM"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  광고 문구 <span className="text-red-500">*</span>
                </label>
                <textarea value={form.text}
                  onChange={(e) => { setDupError(false); setForm((f) => ({ ...f, text: e.target.value })); }}
                  rows={3} placeholder="모니터링한 경쟁사 광고 문구를 입력하세요."
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none resize-none bg-white
                    ${dupError ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-orange-400'}`} />
                {dupError
                  ? <p className="text-xs text-red-600 font-semibold mt-1">⚠️ 이미 등록된 문구입니다. 중복 등록은 불가합니다.</p>
                  : <p className="text-xs text-gray-400 mt-1">{form.text.length}자</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAdd} disabled={!form.text.trim() || !form.competitorName.trim()}
                  className="px-4 py-2 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  저장
                </button>
                <button onClick={() => { setAddOpen(false); setForm(EMPTY_FORM); setDupError(false); }}
                  className="px-4 py-2 border border-gray-300 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                  취소
                </button>
              </div>
            </div>
          )}

          {/* 필터 라벨 바 */}
          {items.length > 0 && (uniqueKeywords.length > 0 || uniqueCompetitors.length > 0) && (
            <div className="px-5 py-3 border-b border-gray-100 space-y-2">
              {/* 키워드 필터 */}
              {uniqueKeywords.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-gray-400 flex-shrink-0">키워드</span>
                  {uniqueKeywords.map((kw) => {
                    const palette = colorMap.get(kw)!;
                    const isActive = filterKeyword === kw;
                    return (
                      <button key={kw} onClick={() => toggleKeywordFilter(kw)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors
                          ${isActive ? palette.active : palette.badge} hover:opacity-80`}>
                        {kw}
                      </button>
                    );
                  })}
                </div>
              )}
              {/* 경쟁사 필터 */}
              {uniqueCompetitors.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-gray-400 flex-shrink-0">브랜드명</span>
                  {uniqueCompetitors.map((name) => {
                    const isActive = filterCompetitor === name;
                    return (
                      <button key={name} onClick={() => toggleCompetitorFilter(name)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors border
                          ${isActive
                            ? 'bg-gray-800 text-white border-gray-800'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'}`}>
                        {name}
                      </button>
                    );
                  })}
                </div>
              )}
              {isFiltered && (
                <button onClick={() => { setFilterKeyword(null); setFilterCompetitor(null); }}
                  className="text-[11px] text-gray-400 hover:text-gray-600 underline">
                  필터 초기화 ({filteredItems.length}/{items.length}건 표시 중)
                </button>
              )}
            </div>
          )}

          {/* 목록 */}
          <div className="divide-y divide-gray-100">
            {items.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-3xl mb-3">🔍</p>
                <p className="text-sm font-medium text-gray-500">등록된 경쟁사 소재가 없습니다</p>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  대웅제약·고려은단·GNM 등 경쟁사 광고 문구를<br />수집하여 소구점 차별화에 활용하세요.
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-400">
                <p className="text-sm">선택한 필터에 해당하는 소재가 없습니다.</p>
              </div>
            ) : (
              filteredItems.map((item) => {
                const kwPalette = item.keyword ? colorMap.get(item.keyword) : undefined;
                return (
                  <div key={item.id} className="px-5 py-4">
                    {editingId === item.id ? (
                      <div className="space-y-3">
                        <p className="text-xs font-bold text-orange-800">소재 수정</p>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">모니터링 날짜</label>
                            <input type="date" value={editForm.monitoringDate}
                              onChange={(e) => setEditForm((f) => ({ ...f, monitoringDate: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">검색 키워드</label>
                            <input type="text" value={editForm.keyword}
                              onChange={(e) => setEditForm((f) => ({ ...f, keyword: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">경쟁사 브랜드명 <span className="text-red-500">*</span></label>
                          <input type="text" value={editForm.competitorName}
                            onChange={(e) => setEditForm((f) => ({ ...f, competitorName: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-400 bg-white" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">광고 문구 <span className="text-red-500">*</span></label>
                          <textarea value={editForm.text}
                            onChange={(e) => { setEditDupError(false); setEditForm((f) => ({ ...f, text: e.target.value })); }}
                            rows={3}
                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none resize-none bg-white
                              ${editDupError ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-orange-400'}`} />
                          {editDupError
                            ? <p className="text-xs text-red-600 font-semibold mt-1">⚠️ 이미 등록된 문구입니다. 중복 등록은 불가합니다.</p>
                            : <p className="text-xs text-gray-400 mt-1">{editForm.text.length}자</p>}
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleSaveEdit(item.id)} disabled={!editForm.text.trim() || !editForm.competitorName.trim()}
                            className="px-4 py-2 bg-orange-500 text-white text-sm font-semibold rounded-lg hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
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
                          <span className="text-sm font-semibold text-gray-800">{item.competitorName}</span>
                          {item.keyword && kwPalette && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${kwPalette.badge}`}>
                              {item.keyword}
                            </span>
                          )}
                          {item.monitoringDate && (
                            <span className="text-xs text-gray-400">{item.monitoringDate}</span>
                          )}
                        </div>
                        <p className={`text-xs text-gray-600 mt-1.5 leading-relaxed
                          ${expandedId === item.id ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
                          {item.text}
                        </p>
                        {expandedId !== item.id && item.text.length > 80 && (
                          <p className="text-xs text-orange-500 mt-0.5">더 보기...</p>
                        )}
                      </button>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button onClick={() => startEdit(item)}
                          className="text-gray-400 hover:text-orange-500 p-1 rounded hover:bg-orange-50 transition-colors"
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
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
