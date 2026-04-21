import { NextRequest, NextResponse } from 'next/server';
import { put, list, del } from '@vercel/blob';
import { ReviewItem } from '@/lib/review-types';

const ITEMS_PATH = 'review/items.json';

async function readItems(): Promise<ReviewItem[]> {
  try {
    const { blobs } = await list({ prefix: ITEMS_PATH });
    const blob = blobs.find((b) => b.pathname === ITEMS_PATH);
    if (!blob) return [];
    const res = await fetch(blob.url, { cache: 'no-store' });
    return await res.json();
  } catch {
    return [];
  }
}

async function writeItems(items: ReviewItem[]) {
  await put(ITEMS_PATH, JSON.stringify(items), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

// GET /api/review — 목록 조회
export async function GET() {
  const items = await readItems();
  return NextResponse.json(items);
}

// POST /api/review — 아이템 추가 (body: ReviewItem without id/createdAt)
export async function POST(request: NextRequest) {
  const body = await request.json();
  const items = await readItems();

  const newItem: ReviewItem = {
    ...body,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  items.unshift(newItem);
  await writeItems(items);
  return NextResponse.json(newItem, { status: 201 });
}

// PUT /api/review — 아이템 수정 (body: Partial<ReviewItem> with id)
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const items = await readItems();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  items[idx] = { ...items[idx], ...updates };
  await writeItems(items);
  return NextResponse.json(items[idx]);
}

// DELETE /api/review?id=xxx — 아이템 삭제
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const items = await readItems();
  const item = items.find((i) => i.id === id);

  // Blob 파일 삭제
  if (item?.pdfUrl) {
    try { await del(item.pdfUrl); } catch { /* ignore */ }
  }
  if (item?.materialUrl) {
    try { await del(item.materialUrl); } catch { /* ignore */ }
  }

  const filtered = items.filter((i) => i.id !== id);
  await writeItems(filtered);
  return NextResponse.json({ ok: true });
}
