import { NextRequest, NextResponse } from 'next/server';
import { put, list } from '@vercel/blob';

const OWN_PATH = 'archive/own.json';
const COMPETITOR_PATH = 'archive/competitor.json';

async function readBlob(pathname: string): Promise<unknown[]> {
  try {
    const { blobs } = await list({ prefix: pathname });
    const blob = blobs.find((b) => b.pathname === pathname);
    if (!blob) return [];
    const res = await fetch(blob.url, { cache: 'no-store' });
    return await res.json();
  } catch {
    return [];
  }
}

export async function GET() {
  const [ownArchive, competitorArchive] = await Promise.all([
    readBlob(OWN_PATH),
    readBlob(COMPETITOR_PATH),
  ]);
  return NextResponse.json({ ownArchive, competitorArchive });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const tasks: Promise<unknown>[] = [];

  if (body.ownArchive !== undefined) {
    tasks.push(
      put(OWN_PATH, JSON.stringify(body.ownArchive), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      })
    );
  }
  if (body.competitorArchive !== undefined) {
    tasks.push(
      put(COMPETITOR_PATH, JSON.stringify(body.competitorArchive), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      })
    );
  }

  await Promise.all(tasks);
  return NextResponse.json({ ok: true });
}
