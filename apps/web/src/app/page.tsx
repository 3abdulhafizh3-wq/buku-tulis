'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  MediaType,
  NotebookItem,
  NoteDetail,
  NoteSummary,
} from '@/lib/types';
import { NotebookSidebar } from '@/components/notes/NotebookSidebar';
import { NotebookEditor } from '@/components/notes/NotebookEditor';
import { Loader2 } from 'lucide-react';

export default function NotesWorkspacePage() {
  const [notebooks, setNotebooks] = useState<NotebookItem[]>([]);
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [activeNote, setActiveNote] = useState<NoteDetail | null>(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdatesRef = useRef<Partial<NoteDetail>>({});

  // Load notebooks & notes on startup
  const fetchNoteDetail = useCallback(async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}`);
    if (res.ok) {
      const data = await res.json();
      setActiveNote(data.note);
    }
  }, []);

  const loadWorkspace = useCallback(async () => {
    try {
      const [nbRes, notesRes] = await Promise.all([
        fetch('/api/notebooks'),
        fetch('/api/notes'),
      ]);

      if (nbRes.ok) {
        const nbData = await nbRes.json();
        setNotebooks(nbData.notebooks || []);
      }

      if (notesRes.ok) {
        const notesData = await notesRes.json();
        const list: NoteSummary[] = notesData.notes || [];
        setNotes(list);
        if (list.length > 0) {
          await fetchNoteDetail(list[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load workspace:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchNoteDetail]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleSelectNote = async (id: string) => {
    // Flush any pending save before switching
    if (saveTimeoutRef.current && activeNote) {
      clearTimeout(saveTimeoutRef.current);
      const payload = { ...pendingUpdatesRef.current };
      pendingUpdatesRef.current = {};
      if (Object.keys(payload).length > 0) {
        await fetch(`/api/notes/${activeNote.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
    }
    await fetchNoteDetail(id);
  };

  // Auto-save note updates with debounce
  const handleUpdateNote = useCallback(
    (updates: Partial<NoteDetail>) => {
      if (!activeNote) return;

      const updatedActive = { ...activeNote, ...updates };
      setActiveNote(updatedActive);

      // Update sidebar summary immediately
      setNotes((prev: NoteSummary[]) =>
        prev.map((n: NoteSummary) =>
          n.id === activeNote.id
            ? {
                ...n,
                ...(updates.title !== undefined && { title: updates.title }),
                ...(updates.content !== undefined && { content: updates.content }),
                ...(updates.paperStyle !== undefined && { paperStyle: updates.paperStyle }),
                ...(updates.isPinned !== undefined && { isPinned: updates.isPinned }),
                ...(updates.isFavorite !== undefined && { isFavorite: updates.isFavorite }),
                ...(updates.notebookId !== undefined && { notebookId: updates.notebookId }),
                updatedAt: new Date().toISOString(),
              }
            : n
        )
      );

      setIsSaving(true);
      pendingUpdatesRef.current = { ...pendingUpdatesRef.current, ...updates };

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

      const targetId = activeNote.id;
      saveTimeoutRef.current = setTimeout(async () => {
        const payload = { ...pendingUpdatesRef.current };
        pendingUpdatesRef.current = {};
        try {
          await fetch(`/api/notes/${targetId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          console.error('Auto-save failed:', err);
        } finally {
          setIsSaving(false);
        }
      }, 600);
    },
    [activeNote]
  );

  // Create new note
  const handleCreateNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Catatan Baru',
          content: '',
          paperStyle: 'lined',
          notebookId: selectedNotebookId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const created: NoteDetail = data.note;
        const summary: NoteSummary = {
          id: created.id,
          title: created.title,
          content: created.content,
          paperStyle: created.paperStyle,
          isPinned: created.isPinned,
          isFavorite: created.isFavorite,
          notebookId: created.notebookId,
          mediaCount: created.media.length,
          createdAt: created.createdAt,
          updatedAt: created.updatedAt,
        };
        setNotes((prev: NoteSummary[]) => [summary, ...prev]);
        setActiveNote(created);
        // Refresh notebook counts
        const nbRes = await fetch('/api/notebooks');
        if (nbRes.ok) {
          const nbData = await nbRes.json();
          setNotebooks(nbData.notebooks || []);
        }
      }
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  // Delete note
  const handleDeleteNote = async (id: string) => {
    if (!confirm('Hapus catatan ini?')) return;
    try {
      const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        const remaining = notes.filter((n) => n.id !== id);
        setNotes(remaining);
        if (activeNote?.id === id) {
          if (remaining.length > 0) {
            await fetchNoteDetail(remaining[0].id);
          } else {
            setActiveNote(null);
          }
        }
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  // Notebooks CRUD
  const handleCreateNotebook = async (name: string) => {
    const res = await fetch('/api/notebooks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      const data = await res.json();
      setNotebooks((prev: NotebookItem[]) => [...prev, data.notebook]);
    }
  };

  const handleDeleteNotebook = async (id: string) => {
    if (!confirm('Hapus buku catatan ini? Catatan di dalamnya tetap tersimpan.')) return;
    const res = await fetch(`/api/notebooks/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setNotebooks((prev: NotebookItem[]) => prev.filter((nb: NotebookItem) => nb.id !== id));
      if (selectedNotebookId === id) setSelectedNotebookId(null);
      setNotes((prev: NoteSummary[]) =>
        prev.map((n: NoteSummary) => (n.notebookId === id ? { ...n, notebookId: null } : n))
      );
      if (activeNote?.notebookId === id) {
        setActiveNote({ ...activeNote, notebookId: null });
      }
    }
  };

  // Attach photo or video to active note
  const handleAddMedia = async (payload: {
    type: MediaType;
    url: string;
    filename?: string;
    mimeType?: string;
    caption?: string;
  }) => {
    if (!activeNote) return;
    const res = await fetch(`/api/notes/${activeNote.id}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Gagal menambahkan media');
    }
    const data = await res.json();
    setActiveNote((prev: NoteDetail | null) =>
      prev ? { ...prev, media: [...prev.media, data.media] } : prev
    );
    setNotes((prev: NoteSummary[]) =>
      prev.map((n: NoteSummary) =>
        n.id === activeNote.id ? { ...n, mediaCount: n.mediaCount + 1 } : n
      )
    );
  };

  // Update caption
  const handleUpdateMediaCaption = async (mediaId: string, caption: string) => {
    if (!activeNote) return;
    setActiveNote((prev: NoteDetail | null) =>
      prev
        ? {
            ...prev,
            media: prev.media.map((m) => (m.id === mediaId ? { ...m, caption } : m)),
          }
        : prev
    );
    await fetch(`/api/notes/${activeNote.id}/media/${mediaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caption }),
    });
  };

  // Delete media
  const handleDeleteMedia = async (mediaId: string) => {
    if (!activeNote) return;
    const targetNoteId = activeNote.id;
    const res = await fetch(`/api/notes/${targetNoteId}/media/${mediaId}`, {
      method: 'DELETE',
    });

    if (res.ok || res.status === 404) {
      setActiveNote((prev: NoteDetail | null) =>
        prev && prev.id === targetNoteId
          ? { ...prev, media: prev.media.filter((m) => m.id !== mediaId) }
          : prev
      );
      setNotes((prev: NoteSummary[]) =>
        prev.map((n: NoteSummary) =>
          n.id === targetNoteId
            ? { ...n, mediaCount: Math.max(0, n.mediaCount - 1) }
            : n
        )
      );
    } else {
      console.error('Failed to delete media:', res.status);
    }
  };

  // Filter notes for sidebar
  const filteredNotes = notes.filter((n) => {
    const matchNb =
      selectedNotebookId === null ? true : n.notebookId === selectedNotebookId;
    const matchFav = onlyFavorites ? n.isFavorite : true;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q);
    return matchNb && matchFav && matchSearch;
  });

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#e7dfd1] text-stone-700">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600 mb-3" />
        <p className="text-sm font-medium">Membuka buku catatan...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#e7dfd1]">
      <NotebookSidebar
        notebooks={notebooks}
        notes={filteredNotes}
        activeNoteId={activeNote?.id || null}
        selectedNotebookId={selectedNotebookId}
        onlyFavorites={onlyFavorites}
        searchQuery={searchQuery}
        onSelectNote={handleSelectNote}
        onSelectNotebook={setSelectedNotebookId}
        onToggleFavoritesFilter={() => setOnlyFavorites(!onlyFavorites)}
        onSearchChange={setSearchQuery}
        onCreateNote={handleCreateNote}
        onDeleteNote={handleDeleteNote}
        onCreateNotebook={handleCreateNotebook}
        onDeleteNotebook={handleDeleteNotebook}
        isDesktopOpen={isDesktopSidebarOpen}
        isMobileOpen={isMobileSidebarOpen}
        onCloseDesktop={() => setIsDesktopSidebarOpen(false)}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <NotebookEditor
        note={activeNote}
        notebooks={notebooks}
        isSaving={isSaving}
        isSidebarOpen={isDesktopSidebarOpen}
        onToggleSidebar={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
            setIsDesktopSidebarOpen((prev) => !prev);
          } else {
            setIsMobileSidebarOpen((prev) => !prev);
          }
        }}
        onUpdateNote={handleUpdateNote}
        onDeleteNote={handleDeleteNote}
        onAddMedia={handleAddMedia}
        onUpdateMediaCaption={handleUpdateMediaCaption}
        onDeleteMedia={handleDeleteMedia}
        onCreateNote={handleCreateNote}
      />
    </div>
  );
}
