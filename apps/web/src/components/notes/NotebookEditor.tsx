'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Image as ImageIcon,
  Video,
  Star,
  Pin,
  Trash2,
  Check,
  Loader2,
  PanelLeftOpen,
  BookOpen,
  AlignJustify,
  Grid,
  File,
  Plus,
} from 'lucide-react';
import { MediaType, NotebookItem, NoteDetail, PaperStyle } from '@/lib/types';
import { MediaGallery } from './MediaGallery';
import { AddMediaModal } from './AddMediaModal';

interface NotebookEditorProps {
  note: NoteDetail | null;
  notebooks: NotebookItem[];
  isSaving: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onUpdateNote: (updates: Partial<NoteDetail>) => void;
  onDeleteNote: (id: string) => void;
  onAddMedia: (payload: {
    type: MediaType;
    url: string;
    filename?: string;
    mimeType?: string;
    caption?: string;
  }) => Promise<void>;
  onUpdateMediaCaption: (mediaId: string, caption: string) => void;
  onDeleteMedia: (mediaId: string) => Promise<void> | void;
  onCreateNote: () => void;
}

export const NotebookEditor: React.FC<NotebookEditorProps> = ({
  note,
  notebooks,
  isSaving,
  isSidebarOpen,
  onToggleSidebar,
  onUpdateNote,
  onDeleteNote,
  onAddMedia,
  onUpdateMediaCaption,
  onDeleteMedia,
  onCreateNote,
}) => {
  const [mediaModalType, setMediaModalType] = useState<MediaType | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isUploadingDrop, setIsUploadingDrop] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea so lined paper grows naturally with text
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 384)}px`;
  }, [note?.content, note?.id]);

  // Hanya terima drop file asli dari perangkat (bukan elemen/gambar dari dalam halaman)
  const hasFiles = (e: React.DragEvent) =>
    Array.from(e.dataTransfer?.types || []).includes('Files');

  const handleDragOver = (e: React.DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDrop = async (e: React.DragEvent) => {
    if (!hasFiles(e)) {
      e.preventDefault();
      setIsDraggingFile(false);
      return;
    }

    e.preventDefault();
    setIsDraggingFile(false);
    if (!note) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    setIsUploadingDrop(true);
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) continue;
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (res.ok) {
          const uploaded = await res.json();
          await onAddMedia({
            type: uploaded.type,
            url: uploaded.url,
            filename: uploaded.filename,
            mimeType: uploaded.mimeType,
          });
        }
      }
    } finally {
      setIsUploadingDrop(false);
    }
  };

  if (!note) {
    return (
      <div className="flex-1 h-full flex flex-col bg-[#e7dfd1]">
        <header className="h-14 px-4 bg-[#f5efe4]/90 backdrop-blur border-b border-stone-300/80 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`p-2 rounded-xl bg-[#2b241f] hover:bg-[#241e19] border border-[#3f352e] text-amber-400 hover:text-amber-300 shadow-sm transition-colors ${
              isSidebarOpen ? 'lg:hidden' : ''
            }`}
            title="Buka Daftar Catatan"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-stone-700">Buku Tulis</span>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md bg-[#fffdf5] border border-stone-300 rounded-2xl p-8 shadow-xl">
            <BookOpen className="w-12 h-12 text-amber-600 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-stone-800 mb-1">Belum Ada Catatan Terpilih</h2>
            <p className="text-xs text-stone-500 mb-5">
              Pilih catatan dari daftar buku atau mulai tulis halaman catatan baru.
            </p>
            <button
              type="button"
              onClick={onCreateNote}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl shadow transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Catatan Baru</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paperClass =
    note.paperStyle === 'grid'
      ? 'paper-grid'
      : note.paperStyle === 'plain'
      ? 'paper-plain'
      : 'paper-lined';

  const formattedDate = new Date(note.updatedAt).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Ring lubang spiral di tepi kiri kertas buku tulis
  const spiralHoles = Array.from({ length: 14 });

  return (
    <div className="flex-1 h-full flex flex-col bg-[#e7dfd1] overflow-hidden">
      {/* Toolbar Atas Meja Tulis */}
      <header className="h-14 px-4 bg-[#f5efe4]/90 backdrop-blur border-b border-stone-300/80 flex items-center justify-between gap-2 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`p-2 rounded-xl bg-[#2b241f] hover:bg-[#241e19] border border-[#3f352e] text-amber-400 hover:text-amber-300 shadow-sm transition-colors ${
              isSidebarOpen ? 'lg:hidden' : ''
            }`}
            title={isSidebarOpen ? 'Tutup Daftar Catatan' : 'Buka Daftar Catatan'}
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>

          {/* Pilih Buku / Kategori */}
          <select
            value={note.notebookId || ''}
            onChange={(e) => onUpdateNote({ notebookId: e.target.value || null })}
            className="px-2.5 py-1.5 bg-white border border-stone-300 rounded-xl text-xs font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value="">Tanpa Buku</option>
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>
                {nb.name}
              </option>
            ))}
          </select>

          {/* Status Auto-Save */}
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-stone-500 ml-1">
            {isSaving || isUploadingDrop ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                <span>{isUploadingDrop ? 'Mengunggah media...' : 'Menyimpan...'}</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tersimpan</span>
              </>
            )}
          </div>
        </div>

        {/* Tombol Sisipkan Foto, Video, Gaya Kertas, Pin, Favorit */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMediaModalType('image')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-50 border border-stone-300 hover:border-amber-400 text-stone-800 rounded-xl text-xs font-medium shadow-sm transition-all"
          >
            <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ Foto</span>
          </button>

          <button
            type="button"
            onClick={() => setMediaModalType('video')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-50 border border-stone-300 hover:border-amber-400 text-stone-800 rounded-xl text-xs font-medium shadow-sm transition-all"
          >
            <Video className="w-3.5 h-3.5 text-rose-600" />
            <span>+ Video</span>
          </button>

          {/* Pemilih Gaya Kertas Buku Tulis */}
          <div className="hidden md:flex items-center bg-white border border-stone-300 rounded-xl p-0.5 ml-1">
            {(
              [
                { id: 'lined', label: 'Bergaris', icon: <AlignJustify className="w-3.5 h-3.5" /> },
                { id: 'grid', label: 'Kotak', icon: <Grid className="w-3.5 h-3.5" /> },
                { id: 'plain', label: 'Polos', icon: <File className="w-3.5 h-3.5" /> },
              ] as Array<{ id: PaperStyle; label: string; icon: React.ReactNode }>
            ).map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdateNote({ paperStyle: style.id })}
                title={`Kertas ${style.label}`}
                className={`p-1.5 rounded-lg transition-colors ${
                  note.paperStyle === style.id
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {style.icon}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onUpdateNote({ isPinned: !note.isPinned })}
            title={note.isPinned ? 'Lepas Sematan' : 'Sematkan Catatan'}
            className={`p-2 rounded-xl border transition-colors ${
              note.isPinned
                ? 'bg-amber-100 border-amber-400 text-amber-700'
                : 'bg-white border-stone-300 text-stone-500 hover:text-stone-800'
            }`}
          >
            <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onUpdateNote({ isFavorite: !note.isFavorite })}
            title={note.isFavorite ? 'Hapus Favorit' : 'Tandai Favorit'}
            className={`p-2 rounded-xl border transition-colors ${
              note.isFavorite
                ? 'bg-amber-100 border-amber-400 text-amber-600'
                : 'bg-white border-stone-300 text-stone-500 hover:text-stone-800'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${note.isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onDeleteNote(note.id)}
            title="Hapus Catatan"
            className="p-2 rounded-xl bg-white border border-stone-300 text-stone-500 hover:text-red-600 hover:border-red-300 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Area Meja & Lembar Buku Tulis */}
      <div
        className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8"
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={handleDrop}
      >
        <div
          className={`relative max-w-4xl mx-auto min-h-[calc(100vh-8rem)] rounded-r-2xl rounded-l-md shadow-[0_14px_40px_rgba(68,51,34,0.16)] border border-stone-300/90 overflow-hidden transition-all ${paperClass} ${
            isDraggingFile ? 'ring-4 ring-amber-400/70' : ''
          }`}
        >
          {/* Garis Margin Merah Vertikal */}
          <div className="notebook-margin-line relative min-h-[calc(100vh-8rem)]">
            {/* Lubang Spiral / Ring Buku Tulis di sisi paling kiri */}
            <div className="hidden sm:flex flex-col justify-between py-8 absolute left-2.5 top-0 bottom-0 pointer-events-none">
              {spiralHoles.map((_, i) => (
                <div
                  key={i}
                  className="w-3.5 h-3.5 rounded-full bg-[#dcd3c4] border border-stone-400/50 shadow-inner"
                />
              ))}
            </div>

            {/* Header Atas Buku Tulis (Tanggal & Judul Halaman) */}
            <div className="pl-12 sm:pl-20 pr-5 sm:pr-10 pt-5 pb-3 border-b-2 border-rose-300/80 bg-[#fffdf5]/70">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 mb-1.5">
                <span className="font-medium text-rose-500/90">Hari / Tanggal: {formattedDate}</span>
                <span className="text-stone-400">Tarik &amp; lepas file foto/video dari folder ke sini</span>
              </div>

              <input
                type="text"
                value={note.title}
                onChange={(e) => onUpdateNote({ title: e.target.value })}
                onDrop={(e) => {
                  if (!hasFiles(e)) e.preventDefault();
                }}
                placeholder="Tulis judul catatan..."
                className="w-full bg-transparent text-xl sm:text-2xl font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
            </div>

            {/* Isi Catatan tepat sejajar dengan garis buku tulis (32px line-height) */}
            <div className="pl-12 sm:pl-20 pr-5 sm:pr-10 pt-0 pb-12">
              <textarea
                ref={textareaRef}
                value={note.content}
                onChange={(e) => onUpdateNote({ content: e.target.value })}
                onDrop={(e) => {
                  if (!hasFiles(e)) e.preventDefault();
                }}
                placeholder="Mulai menulis catatan di sini..."
                className="w-full bg-transparent text-stone-800 text-[15px] leading-[32px] pt-[1px] resize-none focus:outline-none placeholder:text-stone-400/80 min-h-[384px]"
              />

              {/* Galeri Foto & Video yang ditempel di halaman buku tulis */}
              <MediaGallery
                media={note.media || []}
                onDeleteMedia={onDeleteMedia}
                onUpdateCaption={onUpdateMediaCaption}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tambah Foto / Video */}
      <AddMediaModal
        isOpen={mediaModalType !== null}
        initialType={mediaModalType || 'image'}
        onClose={() => setMediaModalType(null)}
        onAddMedia={onAddMedia}
      />
    </div>
  );
};
