'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Star,
  Pin,
  Trash2,
  FolderPlus,
  Image as ImageIcon,
  FileText,
  PanelLeftClose,
} from 'lucide-react';
import { NotebookItem, NoteSummary } from '@/lib/types';

interface NotebookSidebarProps {
  notebooks: NotebookItem[];
  notes: NoteSummary[];
  activeNoteId: string | null;
  selectedNotebookId: string | null;
  onlyFavorites: boolean;
  searchQuery: string;
  onSelectNote: (id: string) => void;
  onSelectNotebook: (id: string | null) => void;
  onToggleFavoritesFilter: () => void;
  onSearchChange: (q: string) => void;
  onCreateNote: () => void;
  onDeleteNote: (id: string) => void;
  onCreateNotebook: (name: string) => Promise<void>;
  onDeleteNotebook: (id: string) => Promise<void>;
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseDesktop: () => void;
  onCloseMobile: () => void;
}

export const NotebookSidebar: React.FC<NotebookSidebarProps> = ({
  notebooks,
  notes,
  activeNoteId,
  selectedNotebookId,
  onlyFavorites,
  searchQuery,
  onSelectNote,
  onSelectNotebook,
  onToggleFavoritesFilter,
  onSearchChange,
  onCreateNote,
  onDeleteNote,
  onCreateNotebook,
  onDeleteNotebook,
  isDesktopOpen,
  isMobileOpen,
  onCloseDesktop,
  onCloseMobile,
}) => {
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');

  const handleAddNotebook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotebookName.trim()) return;
    await onCreateNotebook(newNotebookName.trim());
    setNewNotebookName('');
    setShowNewNotebook(false);
  };

  const renderSidebarContent = (handleClose: () => void, closeAfterSelect: boolean) => (
    <aside className="w-72 sm:w-80 h-full bg-[#2b241f] text-stone-200 flex flex-col border-r border-stone-800/80 select-none shadow-2xl">
      {/* Header Sampul Buku */}
      <div className="px-4 py-4 border-b border-stone-700/60 flex items-center justify-between bg-[#241e19]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base text-amber-50 leading-tight">Buku Tulis</h1>
            <p className="text-[11px] text-stone-400">Catatan, Foto &amp; Video</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          title="Tutup Sidebar"
          aria-label="Tutup Sidebar"
          className="p-1.5 text-stone-400 hover:text-white hover:bg-stone-700/60 rounded-lg transition-colors"
        >
          <PanelLeftClose className="w-5 h-5" />
        </button>
      </div>

      {/* Tombol Catatan Baru + Cari */}
      <div className="p-3 flex flex-col gap-2.5 border-b border-stone-700/50">
        <button
          type="button"
          onClick={onCreateNote}
          className="w-full py-2.5 px-3 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-stone-950 font-semibold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Catatan Baru</span>
        </button>

        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari catatan..."
              className="w-full pl-8 pr-3 py-1.5 bg-stone-900/70 border border-stone-700 rounded-xl text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
          <button
            type="button"
            onClick={onToggleFavoritesFilter}
            title="Filter Favorit"
            className={`p-2 rounded-xl border transition-colors ${
              onlyFavorites
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-stone-900/60 border-stone-700 text-stone-400 hover:text-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Daftar Buku / Folder */}
      <div className="px-3 py-2.5 border-b border-stone-700/50">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5 px-1">
          <span>Buku Catatan</span>
          <button
            type="button"
            onClick={() => setShowNewNotebook(!showNewNotebook)}
            title="Tambah Buku Baru"
            className="p-1 hover:bg-stone-700/60 rounded text-stone-300 hover:text-amber-300"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {showNewNotebook && (
          <form onSubmit={handleAddNotebook} className="mb-2 flex gap-1">
            <input
              type="text"
              autoFocus
              value={newNotebookName}
              onChange={(e) => setNewNotebookName(e.target.value)}
              placeholder="Nama buku..."
              className="flex-1 px-2.5 py-1 bg-stone-900 border border-stone-600 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-2.5 py-1 bg-amber-500 text-stone-950 font-semibold rounded-lg text-xs"
            >
              OK
            </button>
          </form>
        )}

        <div className="flex flex-col gap-0.5 max-h-36 overflow-y-auto">
          <button
            type="button"
            onClick={() => onSelectNotebook(null)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
              selectedNotebookId === null
                ? 'bg-amber-500/15 text-amber-300 font-medium'
                : 'text-stone-300 hover:bg-stone-800/70'
            }`}
          >
            <span>Semua Catatan</span>
            <span className="text-[10px] text-stone-500">{notes.length}</span>
          </button>

          {notebooks.map((nb) => (
            <div
              key={nb.id}
              className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                selectedNotebookId === nb.id
                  ? 'bg-amber-500/15 text-amber-300 font-medium'
                  : 'text-stone-300 hover:bg-stone-800/70'
              }`}
              onClick={() => onSelectNotebook(nb.id)}
            >
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: nb.color }}
                />
                <span className="truncate">{nb.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-stone-500">{nb.noteCount ?? 0}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNotebook(nb.id);
                  }}
                  title="Hapus buku"
                  className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-500 hover:text-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daftar Halaman Catatan */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {notes.length === 0 ? (
          <div className="text-center py-10 text-stone-500 text-xs flex flex-col items-center gap-2">
            <FileText className="w-7 h-7 opacity-40" />
            <span>Belum ada catatan di sini.</span>
          </div>
        ) : (
          notes.map((note) => {
            const isActive = note.id === activeNoteId;
            return (
              <div
                key={note.id}
                onClick={() => {
                  onSelectNote(note.id);
                  if (closeAfterSelect) {
                    handleClose();
                  }
                }}
                className={`group relative p-3 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#fffdf5] text-stone-900 border-amber-400 shadow-lg'
                    : 'bg-stone-800/50 hover:bg-stone-800 text-stone-200 border-stone-700/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3
                    className={`font-semibold text-xs line-clamp-1 ${
                      isActive ? 'text-stone-900' : 'text-stone-100'
                    }`}
                  >
                    {note.title || 'Tanpa Judul'}
                  </h3>
                  <div className="flex items-center gap-1 shrink-0">
                    {note.isPinned && (
                      <Pin className="w-3 h-3 text-amber-500 fill-current" />
                    )}
                    {note.isFavorite && (
                      <Star className="w-3 h-3 text-amber-400 fill-current" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      title="Hapus catatan"
                      className={`opacity-0 group-hover:opacity-100 p-0.5 rounded transition-opacity ${
                        isActive
                          ? 'text-stone-400 hover:text-red-600'
                          : 'text-stone-400 hover:text-red-400'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p
                  className={`text-[11px] line-clamp-2 leading-relaxed ${
                    isActive ? 'text-stone-600' : 'text-stone-400'
                  }`}
                >
                  {note.content || 'Halaman masih kosong...'}
                </p>

                <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
                  <span>
                    {new Date(note.updatedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                  {note.mediaCount > 0 && (
                    <span className="flex items-center gap-1 font-medium text-amber-600">
                      <ImageIcon className="w-3 h-3" />
                      <span>{note.mediaCount}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      {isDesktopOpen && (
        <div className="hidden lg:block h-full shrink-0">
          {renderSidebarContent(onCloseDesktop, false)}
        </div>
      )}

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">
            {renderSidebarContent(onCloseMobile, true)}
          </div>
        </div>
      )}
    </>
  );
};
