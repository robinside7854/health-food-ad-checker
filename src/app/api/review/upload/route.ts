import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

// POST /api/review/upload?type=pdf|material&id=xxx
export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'pdf' | 'material'
  const id = searchParams.get('id');

  if (!type || !id) {
    return NextResponse.json({ error: 'type and id are required' }, { status: 400 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    return NextResponse.json({ error: 'file is required' }, { status: 400 });
  }

  const ext = file.name.split('.').pop() ?? 'bin';
  const folder = type === 'pdf' ? 'pdfs' : 'materials';
  const pathname = `review/${folder}/${id}.${ext}`;

  const blob = await put(pathname, file, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: file.type,
  });

  return NextResponse.json({ url: blob.url, name: file.name });
}
