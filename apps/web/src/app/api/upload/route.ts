import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { getUploadsDir } from '@/lib/uploads';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB for video/photo uploads

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Ukuran file maksimal 100MB' },
        { status: 400 }
      );
    }

    const mimeType = file.type || '';
    const isImage = mimeType.startsWith('image/');
    const isVideo = mimeType.startsWith('video/');

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'Hanya file foto (image/*) dan video (video/*) yang didukung' },
        { status: 400 }
      );
    }

    const uploadsDir = getUploadsDir();
    await fs.mkdir(uploadsDir, { recursive: true });

    const originalExt = path.extname(file.name) || (isImage ? '.png' : '.mp4');
    const safeExt = originalExt.replace(/[^a-zA-Z0-9.]/g, '');
    const storedFilename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
    const targetPath = path.join(uploadsDir, storedFilename);

    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    return NextResponse.json(
      {
        type: isImage ? 'image' : 'video',
        url: `/api/media/${storedFilename}`,
        filename: file.name,
        mimeType,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Gagal mengunggah file' }, { status: 500 });
  }
}
