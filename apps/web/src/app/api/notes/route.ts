import { NextRequest, NextResponse } from 'next/server';
import { getAllNotes, createNote } from '@/lib/db';

export async function GET() {
  try {
    const notes = await getAllNotes();
    return NextResponse.json({ notes });
  } catch (error) {
    console.error('Failed to get notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, content, paperStyle, notebookId } = body || {};

    const note = await createNote({
      title: title || 'Catatan Baru',
      content: content || '',
      paperStyle: paperStyle || 'lined',
      notebookId: notebookId ?? null,
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error('Failed to create note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
