import { NextRequest, NextResponse } from 'next/server';
import { getAllNotebooks, createNotebook } from '@/lib/db';

export async function GET() {
  try {
    const notebooks = await getAllNotebooks();
    return NextResponse.json({ notebooks });
  } catch (error) {
    console.error('Failed to fetch notebooks:', error);
    return NextResponse.json({ error: 'Failed to fetch notebooks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return NextResponse.json({ error: 'Nama buku catatan wajib diisi' }, { status: 400 });
    }
    const notebook = await createNotebook({ name, color: body?.color });
    return NextResponse.json({ notebook }, { status: 201 });
  } catch (error) {
    console.error('Failed to create notebook:', error);
    return NextResponse.json({ error: 'Failed to create notebook' }, { status: 500 });
  }
}
