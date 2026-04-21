'use client';

import { useState, useEffect, useRef } from 'react';
import { ReviewItem, ReviewStatus, ReviewChannel } from '@/lib/review-types';

const STATUS_OPTIONS: ReviewStatus[] = ['심의전', '심의중', '심의완료', '심의반려'];
const CHANNEL_OPTIONS: ReviewChannel[] = ['SA', 'DA'];

const STATUS_STYLE: Record<ReviewStatus, string> = {
  '심의전': 'bg-gray-100 text-gray-600',
  '심의중': 'bg-yellow-100 text-yellow-700',
  '심의완료': 'bg-green-100 text-green-700',
  '심의반려': 'bg-red-100 text-red-700',
};

const STATUS_DOT: Record<ReviewStatus, string> = {
  '심의전': 'bg-gray-400',
  '심의중': 'bg-yellow-400',
  '심의완료': 'bg-green-500',
  '심의반려': 'bg-red-500',
};

const CHANNEL_STYLE: Record<ReviewChannel, string> = {
  SA: 'bg-blue-100 text-blue-700',
  DA: 'bg-purple-100 text-purple-700',
};

// ── 빈 폼 초기값 ──────────────────────────────────────────────
const emptyForm = (): Omit<ReviewItem, 'id' | 'createdAt'> => ({
  title: '',
  approvalNumber: '',
  status: '심의전',
  channel: 'SA',
  appliedAt: new Date().toISOString().slice(0, 10),
  completedAt: '',
  pdfUrl: '',
  pdfName: '',
  materialUrl: '',
  materialName: '',
  materialText: '',
  notes: '',
});

// ── 모달 컴포넌트 ─────────────────────────────────────────────
function ReviewModal({
  item,
  onClose,
  onSave,
}: {
  item: Partial<ReviewItem> | null;
  onClose: () => void;
  onSave: (data: Omit<ReviewItem, 'id' | 'createdAt'>, pdfFile?: File, materialFile?: File) => Promise<void>;
}) {
  const [form, setForm] = useState<Omit<ReviewItem, 'id' | 'createdAt'>>(
    item ? { ...emptyForm(), ...item } : emptyForm()
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    await onSave(form, pdfFile ?? undefined, materialFile ?? undefined);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            {item?.id ? '심의 정보 수정' : '새 심의 소재 등록'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* 소재 제목 */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">소재 제목 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="예) 프로바이오틱스 키워드 광고 소재 v1"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* 채널 + 상태 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">심의 채널</label>
              <select
                value={form.channel}
                onChange={(e) => set('channel', e.target.value as ReviewChannel)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CHANNEL_OPTIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">심의 진행상황</label>
              <select
                value={form.status}
                onChange={(e) => set('status', e.target.value as ReviewStatus)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* 심의필번호 */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">심의필번호</label>
            <input
              type="text"
              value={form.approvalNumber}
              onChange={(e) => set('approvalNumber', e.target.value)}
              placeholder="예) 건심 제2025-1234호"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 신청일 + 완료일 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">심의 신청 날짜</label>
              <input
                type="date"
                value={form.appliedAt}
                onChange={(e) => set('appliedAt', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">심의 완료 날짜</label>
              <input
                type="date"
                value={form.completedAt ?? ''}
                onChange={(e) => set('completedAt', e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 소재 예시 텍스트 */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">소재 예시 문구</label>
            <textarea
              value={form.materialText ?? ''}
              onChange={(e) => set('materialText', e.target.value)}
              rows={3}
              placeholder="심의 중인 광고 문구를 입력하세요"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* 소재 이미지 업로드 */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">소재 예시 이미지</label>
            {form.materialUrl && !materialFile && (
              <a href={form.materialUrl} target="_blank" rel="noopener noreferrer"
                className="text-xs text-blue-600 underline block mb-1">
                현재 파일: {form.materialName || '소재 이미지'}
              </a>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setMaterialFile(e.target.files?.[0] ?? null)}
              className="text-xs text-gray-600 w-full"
            />
          </div>

          {/* 심의필 PDF */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">심의필 PDF</label>
            {form.pdfUrl && !pdfFile && (
              <a href={form.pdfUrl} target="_blank" rel="noopener noreferrer"
                className="text-xs text-blue-600 underline block mb-1">
                현재 파일: {form.pdfName || '심의필.pdf'}
              </a>
            )}
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
              className="text-xs text-gray-600 w-full"
            />
          </div>

          {/* 메모 */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">메모</label>
            <input
              type="text"
              value={form.notes ?? ''}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="추가 메모 (선택)"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 소재 미리보기 모달 ────────────────────────────────────────
function MaterialPreviewModal({ item, onClose }: { item: ReviewItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">{item.title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
        </div>
        {item.materialUrl && (
          <img src={item.materialUrl} alt="소재 예시" className="w-full rounded-lg border border-gray-200 mb-4 object-contain max-h-80" />
        )}
        {item.materialText && (
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap border border-gray-100">
            {item.materialText}
          </div>
        )}
        {!item.materialUrl && !item.materialText && (
          <p className="text-gray-400 text-sm text-center py-6">등록된 소재 예시가 없습니다.</p>
        )}
      </div>
    </div>
  );
}

// ── 메인 페이지 ───────────────────────────────────────────────
export default function ReviewDashboardPage() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalItem, setModalItem] = useState<Partial<ReviewItem> | null | 'new'>(null);
  const [previewItem, setPreviewItem] = useState<ReviewItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<ReviewStatus | '전체'>('전체');
  const [filterChannel, setFilterChannel] = useState<ReviewChannel | '전체'>('전체');
  const [search, setSearch] = useState('');
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await fetch('/api/review');
      const data = await res.json();
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  // 상태 인라인 변경
  async function handleStatusChange(id: string, status: ReviewStatus) {
    setStatusUpdating(id);
    const updates: Partial<ReviewItem> = { id, status };
    if (status === '심의완료') {
      updates.completedAt = new Date().toISOString().slice(0, 10);
    }
    await fetch('/api/review', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, ...updates } : i));
    setStatusUpdating(null);
  }

  // 저장 (추가 or 수정)
  async function handleSave(
    formData: Omit<ReviewItem, 'id' | 'createdAt'>,
    pdfFile?: File,
    materialFile?: File
  ) {
    const isEdit = modalItem && typeof modalItem === 'object' && 'id' in modalItem && modalItem.id;
    const tempId = isEdit ? (modalItem as ReviewItem).id : crypto.randomUUID();

    // 파일 업로드
    let pdfUrl = formData.pdfUrl;
    let pdfName = formData.pdfName;
    let materialUrl = formData.materialUrl;
    let materialName = formData.materialName;

    if (pdfFile) {
      const fd = new FormData();
      fd.append('file', pdfFile);
      const res = await fetch(`/api/review/upload?type=pdf&id=${tempId}`, { method: 'POST', body: fd });
      const data = await res.json();
      pdfUrl = data.url;
      pdfName = data.name;
    }
    if (materialFile) {
      const fd = new FormData();
      fd.append('file', materialFile);
      const res = await fetch(`/api/review/upload?type=material&id=${tempId}`, { method: 'POST', body: fd });
      const data = await res.json();
      materialUrl = data.url;
      materialName = data.name;
    }

    const payload = { ...formData, pdfUrl, pdfName, materialUrl, materialName };

    if (isEdit) {
      await fetch('/api/review', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: tempId, ...payload }),
      });
      setItems((prev) => prev.map((i) => i.id === tempId ? { ...i, ...payload } : i));
    } else {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const newItem = await res.json();
      setItems((prev) => [newItem, ...prev]);
    }

    setModalItem(null);
  }

  // 삭제
  async function handleDelete(id: string) {
    if (!confirm('이 항목을 삭제하시겠습니까?')) return;
    await fetch(`/api/review?id=${id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  // 통계
  const stats = {
    total: items.length,
    pending: items.filter((i) => i.status === '심의전').length,
    inProgress: items.filter((i) => i.status === '심의중').length,
    done: items.filter((i) => i.status === '심의완료').length,
    rejected: items.filter((i) => i.status === '심의반려').length,
  };

  // 필터
  const filtered = items.filter((i) => {
    if (filterStatus !== '전체' && i.status !== filterStatus) return false;
    if (filterChannel !== '전체' && i.channel !== filterChannel) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        i.title.toLowerCase().includes(q) ||
        (i.approvalNumber?.toLowerCase().includes(q) ?? false) ||
        (i.materialText?.toLowerCase().includes(q) ?? false) ||
        (i.notes?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-gray-50">
      {/* 모달 */}
      {modalItem !== null && (
        <ReviewModal
          item={modalItem === 'new' ? null : modalItem}
          onClose={() => setModalItem(null)}
          onSave={handleSave}
        />
      )}
      {previewItem && (
        <MaterialPreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
      )}

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {/* 헤더 */}
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold">심의 현황 대시보드</h1>
              <p className="text-indigo-100 text-sm mt-1">검색광고(SA) · 디스플레이광고(DA) 심의필 진행 현황</p>
            </div>
            <button
              onClick={() => setModalItem('new')}
              className="flex-shrink-0 flex items-center gap-1.5 bg-white text-indigo-700 font-semibold text-sm px-4 py-2 rounded-xl shadow hover:bg-indigo-50 transition-colors"
            >
              <span className="text-lg leading-none">+</span>
              소재 등록
            </button>
          </div>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: '전체', value: stats.total, color: 'text-gray-700', bg: 'bg-white' },
            { label: '심의전', value: stats.pending, color: 'text-gray-600', bg: 'bg-white' },
            { label: '심의중', value: stats.inProgress, color: 'text-yellow-600', bg: 'bg-yellow-50' },
            { label: '심의완료', value: stats.done, color: 'text-green-600', bg: 'bg-green-50' },
            { label: '심의반려', value: stats.rejected, color: 'text-red-600', bg: 'bg-red-50' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-xl p-4 border border-gray-100 shadow-sm text-center`}>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className={`text-xs font-medium mt-0.5 ${s.color}`}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* 필터 바 */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 flex flex-wrap gap-3 items-center">
          {/* 검색 */}
          <div className="flex-1 min-w-48">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="소재명, 심의필번호, 문구 검색..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          {/* 채널 필터 */}
          <div className="flex gap-1.5">
            {(['전체', ...CHANNEL_OPTIONS] as const).map((c) => (
              <button
                key={c}
                onClick={() => setFilterChannel(c as ReviewChannel | '전체')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filterChannel === c
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          {/* 상태 필터 */}
          <div className="flex gap-1.5 flex-wrap">
            {(['전체', ...STATUS_OPTIONS] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s as ReviewStatus | '전체')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filterStatus === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* 테이블 */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-16 text-gray-400 text-sm">데이터를 불러오는 중...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-400 text-sm">등록된 심의 소재가 없습니다.</p>
              <button
                onClick={() => setModalItem('new')}
                className="mt-3 text-indigo-600 text-sm font-semibold hover:underline"
              >
                첫 소재 등록하기
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-left">
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-6"></th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 min-w-40">소재명</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-16">채널</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-36">진행상황</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 min-w-28">심의필번호</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-24">신청일</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-24">완료일</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-24">소재예시</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-20">PDF</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 w-20">액션</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* 상태 도트 */}
                      <td className="px-4 py-3">
                        <span className={`inline-block w-2 h-2 rounded-full ${STATUS_DOT[item.status]}`} />
                      </td>

                      {/* 소재명 */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 leading-snug">{item.title}</p>
                        {item.notes && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-48">{item.notes}</p>
                        )}
                      </td>

                      {/* 채널 */}
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${CHANNEL_STYLE[item.channel]}`}>
                          {item.channel}
                        </span>
                      </td>

                      {/* 진행상황 드롭다운 */}
                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          disabled={statusUpdating === item.id}
                          onChange={(e) => handleStatusChange(item.id, e.target.value as ReviewStatus)}
                          className={`text-xs font-semibold px-2 py-1 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 ${STATUS_STYLE[item.status]}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>

                      {/* 심의필번호 */}
                      <td className="px-4 py-3 text-gray-700 font-mono text-xs">
                        {item.approvalNumber || <span className="text-gray-300">—</span>}
                      </td>

                      {/* 신청일 */}
                      <td className="px-4 py-3 text-gray-500 text-xs tabular-nums">
                        {item.appliedAt || <span className="text-gray-300">—</span>}
                      </td>

                      {/* 완료일 */}
                      <td className="px-4 py-3 text-gray-500 text-xs tabular-nums">
                        {item.completedAt || <span className="text-gray-300">—</span>}
                      </td>

                      {/* 소재예시 */}
                      <td className="px-4 py-3">
                        {(item.materialUrl || item.materialText) ? (
                          <button
                            onClick={() => setPreviewItem(item)}
                            className="text-xs text-indigo-600 hover:underline font-medium"
                          >
                            미리보기
                          </button>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* PDF */}
                      <td className="px-4 py-3">
                        {item.pdfUrl ? (
                          <a
                            href={item.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-indigo-600 hover:underline font-medium flex items-center gap-1"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            PDF
                          </a>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* 액션 */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setModalItem(item)}
                            className="text-xs text-gray-400 hover:text-indigo-600 transition-colors"
                            title="수정"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                            title="삭제"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!loading && filtered.length > 0 && (
          <p className="text-xs text-gray-400 text-right">총 {filtered.length}건 표시 중</p>
        )}
      </div>
    </main>
  );
}
