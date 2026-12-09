import { NextRequest, NextResponse } from 'next/server';
import { addMediaToNote } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { type, url, filename, mimeType, caption } = body || {};

    if (!url || (type !== 'image' && type !== 'video')) {
      return NextResponse.json(
        { error: 'URL dan tipe media (image/video) wajib diisi' },
        { status: 400 }
      );
    }

    const media = await addMediaToNote({
      noteId: params.id,
      type,
      url,
      filename,
      mimeType,
      caption,
    });

    return NextResponse.json({ media }, { status: 201 });
  } catch (error) {
    console.error('Failed to attach media to note:', error);
    return NextResponse.json({ error: 'Failed to attach media' }, { status: 500 });
  }
}
