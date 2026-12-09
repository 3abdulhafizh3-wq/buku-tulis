export type PaperStyle = 'lined' | 'grid' | 'plain';

export type MediaType = 'image' | 'video';

export interface NoteMediaItem {
  id: string;
  type: MediaType;
  url: string;
  filename?: string | null;
  mimeType?: string | null;
  caption?: string | null;
  order: number;
  noteId: string;
  createdAt: string;
}

export interface NotebookItem {
  id: string;
  name: string;
  color: string;
  noteCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface NoteSummary {
  id: string;
  title: string;
  content: string;
  paperStyle: PaperStyle;
  isPinned: boolean;
  isFavorite: boolean;
  notebookId?: string | null;
  mediaCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface NoteDetail extends Omit<NoteSummary, 'mediaCount'> {
  media: NoteMediaItem[];
}
