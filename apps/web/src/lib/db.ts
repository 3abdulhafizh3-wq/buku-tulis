import { prisma } from '@eraser/database';
import {
  MediaType,
  NotebookItem,
  NoteDetail,
  NoteMediaItem,
  NoteSummary,
  PaperStyle,
} from './types';

// Shared in-memory fallback store across all Next.js route bundles when PostgreSQL is not running
interface InMemoryStore {
  notebooks: Array<{
    id: string;
    name: string;
    color: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  notes: Array<{
    id: string;
    title: string;
    content: string;
    paperStyle: string;
    isPinned: boolean;
    isFavorite: boolean;
    notebookId: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
  media: Array<{
    id: string;
    type: string;
    url: string;
    filename: string | null;
    mimeType: string | null;
    caption: string | null;
    order: number;
    noteId: string;
    createdAt: Date;
  }>;
}

const globalForMemory = globalThis as unknown as {
  __notesFallbackStore: InMemoryStore | undefined;
};

const fallbackStore: InMemoryStore =
  globalForMemory.__notesFallbackStore ??
  (globalForMemory.__notesFallbackStore = {
    notebooks: [],
    notes: [],
    media: [],
  });

const inMemoryNotebooks = fallbackStore.notebooks;
const inMemoryNotes = fallbackStore.notes;
const inMemoryMedia = fallbackStore.media;

function serializeMedia(m: {
  id: string;
  type: string;
  url: string;
  filename: string | null;
  mimeType: string | null;
  caption: string | null;
  order: number;
  noteId: string;
  createdAt: Date;
}): NoteMediaItem {
  return {
    id: m.id,
    type: m.type as MediaType,
    url: m.url,
    filename: m.filename,
    mimeType: m.mimeType,
    caption: m.caption,
    order: m.order,
    noteId: m.noteId,
    createdAt: m.createdAt.toISOString(),
  };
}

function serializeNoteSummary(
  n: {
    id: string;
    title: string;
    content: string;
    paperStyle: string;
    isPinned: boolean;
    isFavorite: boolean;
    notebookId: string | null;
    createdAt: Date;
    updatedAt: Date;
  },
  mediaCount: number
): NoteSummary {
  return {
    id: n.id,
    title: n.title,
    content: n.content,
    paperStyle: (n.paperStyle as PaperStyle) || 'lined',
    isPinned: n.isPinned,
    isFavorite: n.isFavorite,
    notebookId: n.notebookId,
    mediaCount,
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  };
}

function serializeNoteDetail(
  n: {
    id: string;
    title: string;
    content: string;
    paperStyle: string;
    isPinned: boolean;
    isFavorite: boolean;
    notebookId: string | null;
    createdAt: Date;
    updatedAt: Date;
  },
  media: Array<{
    id: string;
    type: string;
    url: string;
    filename: string | null;
    mimeType: string | null;
    caption: string | null;
    order: number;
    noteId: string;
    createdAt: Date;
  }>
): NoteDetail {
  return {
    id: n.id,
    title: n.title,
    content: n.content,
    paperStyle: (n.paperStyle as PaperStyle) || 'lined',
    isPinned: n.isPinned,
    isFavorite: n.isFavorite,
    notebookId: n.notebookId,
    media: media.map(serializeMedia),
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  };
}

// ==================== NOTEBOOKS ====================

export async function getAllNotebooks(): Promise<NotebookItem[]> {
  try {
    const notebooks = await prisma.notebook.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { notes: true } } },
    });
    return notebooks.map((nb) => ({
      id: nb.id,
      name: nb.name,
      color: nb.color,
      noteCount: nb._count.notes,
      createdAt: nb.createdAt.toISOString(),
      updatedAt: nb.updatedAt.toISOString(),
    }));
  } catch {
    return inMemoryNotebooks.map((nb) => ({
      id: nb.id,
      name: nb.name,
      color: nb.color,
      noteCount: inMemoryNotes.filter((n) => n.notebookId === nb.id).length,
      createdAt: nb.createdAt.toISOString(),
      updatedAt: nb.updatedAt.toISOString(),
    }));
  }
}

export async function createNotebook(data: { name: string; color?: string }): Promise<NotebookItem> {
  const color = data.color || '#2563eb';
  try {
    const nb = await prisma.notebook.create({
      data: { name: data.name, color },
    });
    return {
      id: nb.id,
      name: nb.name,
      color: nb.color,
      noteCount: 0,
      createdAt: nb.createdAt.toISOString(),
      updatedAt: nb.updatedAt.toISOString(),
    };
  } catch {
    const nb = {
      id: `nb-${Date.now()}`,
      name: data.name,
      color,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryNotebooks.push(nb);
    return {
      id: nb.id,
      name: nb.name,
      color: nb.color,
      noteCount: 0,
      createdAt: nb.createdAt.toISOString(),
      updatedAt: nb.updatedAt.toISOString(),
    };
  }
}

export async function deleteNotebook(id: string): Promise<boolean> {
  try {
    await prisma.notebook.delete({ where: { id } });
    return true;
  } catch {
    const idx = inMemoryNotebooks.findIndex((nb) => nb.id === id);
    if (idx !== -1) {
      inMemoryNotebooks.splice(idx, 1);
      inMemoryNotes.forEach((n) => {
        if (n.notebookId === id) n.notebookId = null;
      });
      return true;
    }
    return false;
  }
}

// ==================== NOTES ====================

export async function getAllNotes(): Promise<NoteSummary[]> {
  try {
    const notes = await prisma.note.findMany({
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      include: { _count: { select: { media: true } } },
    });
    return notes.map((n) => serializeNoteSummary(n, n._count.media));
  } catch (error) {
    console.warn('Prisma fetch notes failed, using fallback store:', error);
    return inMemoryNotes
      .slice()
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      })
      .map((n) =>
        serializeNoteSummary(
          n,
          inMemoryMedia.filter((m) => m.noteId === n.id).length
        )
      );
  }
}

export async function getNoteById(id: string): Promise<NoteDetail | null> {
  try {
    const note = await prisma.note.findUnique({
      where: { id },
      include: { media: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] } },
    });
    if (!note) return null;
    return serializeNoteDetail(note, note.media);
  } catch {
    const note = inMemoryNotes.find((n) => n.id === id);
    if (!note) return null;
    const media = inMemoryMedia
      .filter((m) => m.noteId === id)
      .sort((a, b) => a.order - b.order || a.createdAt.getTime() - b.createdAt.getTime());
    return serializeNoteDetail(note, media);
  }
}

export async function createNote(data: {
  title?: string;
  content?: string;
  paperStyle?: PaperStyle;
  notebookId?: string | null;
}): Promise<NoteDetail> {
  const title = data.title || 'Catatan Baru';
  const content = data.content || '';
  const paperStyle = data.paperStyle || 'lined';
  const notebookId = data.notebookId ?? null;

  try {
    const note = await prisma.note.create({
      data: { title, content, paperStyle, notebookId },
      include: { media: true },
    });
    return serializeNoteDetail(note, note.media);
  } catch (error) {
    console.warn('Prisma create note failed, storing in fallback memory:', error);
    const note = {
      id: `note-${Date.now()}`,
      title,
      content,
      paperStyle,
      isPinned: false,
      isFavorite: false,
      notebookId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryNotes.unshift(note);
    return serializeNoteDetail(note, []);
  }
}

export async function updateNote(
  id: string,
  data: {
    title?: string;
    content?: string;
    paperStyle?: PaperStyle;
    isPinned?: boolean;
    isFavorite?: boolean;
    notebookId?: string | null;
  }
): Promise<NoteDetail | null> {
  try {
    const updated = await prisma.note.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.paperStyle !== undefined && { paperStyle: data.paperStyle }),
        ...(data.isPinned !== undefined && { isPinned: data.isPinned }),
        ...(data.isFavorite !== undefined && { isFavorite: data.isFavorite }),
        ...(data.notebookId !== undefined && { notebookId: data.notebookId }),
      },
      include: { media: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] } },
    });
    return serializeNoteDetail(updated, updated.media);
  } catch {
    const idx = inMemoryNotes.findIndex((n) => n.id === id);
    if (idx !== -1) {
      inMemoryNotes[idx] = {
        ...inMemoryNotes[idx],
        ...data,
        updatedAt: new Date(),
      };
      const media = inMemoryMedia.filter((m) => m.noteId === id);
      return serializeNoteDetail(inMemoryNotes[idx], media);
    }
    return null;
  }
}

export async function deleteNote(id: string): Promise<boolean> {
  try {
    await prisma.note.delete({ where: { id } });
    return true;
  } catch {
    const idx = inMemoryNotes.findIndex((n) => n.id === id);
    if (idx !== -1) {
      inMemoryNotes.splice(idx, 1);
      for (let i = inMemoryMedia.length - 1; i >= 0; i--) {
        if (inMemoryMedia[i].noteId === id) inMemoryMedia.splice(i, 1);
      }
      return true;
    }
    return false;
  }
}

// ==================== NOTE MEDIA (PHOTOS & VIDEOS) ====================

export async function addMediaToNote(data: {
  noteId: string;
  type: MediaType;
  url: string;
  filename?: string | null;
  mimeType?: string | null;
  caption?: string | null;
}): Promise<NoteMediaItem> {
  try {
    const count = await prisma.noteMedia.count({ where: { noteId: data.noteId } });
    const media = await prisma.noteMedia.create({
      data: {
        noteId: data.noteId,
        type: data.type,
        url: data.url,
        filename: data.filename || null,
        mimeType: data.mimeType || null,
        caption: data.caption || null,
        order: count,
      },
    });
    // Also touch note's updatedAt
    await prisma.note.update({
      where: { id: data.noteId },
      data: { updatedAt: new Date() },
    });
    return serializeMedia(media);
  } catch {
    const existing = inMemoryMedia.filter((m) => m.noteId === data.noteId);
    const media = {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      noteId: data.noteId,
      type: data.type,
      url: data.url,
      filename: data.filename || null,
      mimeType: data.mimeType || null,
      caption: data.caption || null,
      order: existing.length,
      createdAt: new Date(),
    };
    inMemoryMedia.push(media);
    const note = inMemoryNotes.find((n) => n.id === data.noteId);
    if (note) note.updatedAt = new Date();
    return serializeMedia(media);
  }
}

export async function updateNoteMedia(
  mediaId: string,
  data: { caption?: string | null; order?: number }
): Promise<NoteMediaItem | null> {
  try {
    const updated = await prisma.noteMedia.update({
      where: { id: mediaId },
      data: {
        ...(data.caption !== undefined && { caption: data.caption }),
        ...(data.order !== undefined && { order: data.order }),
      },
    });
    return serializeMedia(updated);
  } catch {
    const idx = inMemoryMedia.findIndex((m) => m.id === mediaId);
    if (idx !== -1) {
      inMemoryMedia[idx] = { ...inMemoryMedia[idx], ...data };
      return serializeMedia(inMemoryMedia[idx]);
    }
    return null;
  }
}

export async function deleteNoteMedia(mediaId: string): Promise<{ deleted: boolean; url?: string }> {
  try {
    const existing = await prisma.noteMedia.findUnique({ where: { id: mediaId } });
    if (existing) {
      await prisma.noteMedia.delete({ where: { id: mediaId } });
      return { deleted: true, url: existing.url };
    }
  } catch {
    // Fallback to in-memory store below
  }

  const idx = inMemoryMedia.findIndex((m) => m.id === mediaId);
  if (idx !== -1) {
    const removed = inMemoryMedia.splice(idx, 1)[0];
    return { deleted: true, url: removed.url };
  }
  return { deleted: false };
}
