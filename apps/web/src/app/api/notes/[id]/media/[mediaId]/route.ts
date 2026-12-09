import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { deleteNoteMedia, updateNoteMedia } from '@/lib/db';
import { getUploadsDir } from '@/lib/uploads';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; mediaId: string } }
) {
  try {
    const body = await req.json();
    const updated = await updateNoteMedia(params.mediaId, {
      caption: body?.caption,
      order: body?.order,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }
    return NextResponse.json({ media: updated });
  } catch (error) {
    console.error('Failed to update media:', error);
    return NextResponse.json({ error: 'Failed to update media' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; mediaId: string } }
) {
  try {
    const result = await deleteNoteMedia(params.mediaId);
    if (!result.deleted) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    // Clean up local uploaded file if it belongs to /api/media/
    if (result.url && result.url.startsWith('/api/media/')) {
      const safeName = path.basename(result.url);
      const filePath = path.join(getUploadsDir(), safeName);
      await fs.unlink(filePath).catch(() => {});
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete media:', error);
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 });
  }
}
