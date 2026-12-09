'use client';

import React, { useState } from 'react';
import { Trash2, Maximize2, X, Image as ImageIcon, Video } from 'lucide-react';
import { NoteMediaItem } from '@/lib/types';

interface MediaGalleryProps {
  media: NoteMediaItem[];
  onDeleteMedia: (mediaId: string) => Promise<void> | void;
  onUpdateCaption: (mediaId: string, caption: string) => void;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  media,
  onDeleteMedia,
  onUpdateCaption,
}) => {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null);
  const [captionDraft, setCaptionDraft] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (media.length === 0) return null;

  const handleDeleteClick = async (e: React.MouseEvent, mediaId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDeletingId(mediaId);
    try {
      await onDeleteMedia(mediaId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div
        className="mt-6 pt-4 border-t border-dashed border-stone-300/80"
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500 mb-4 no-media-drag">
          <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
          <span>Lampiran Foto &amp; Video ({media.length})</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {media.map((item, index) => {
            const ytEmbed = item.type === 'video' ? getYouTubeEmbedUrl(item.url) : null;
            const tiltClass = index % 2 === 0 ? 'md:-rotate-[0.6deg]' : 'md:rotate-[0.6deg]';
            const isDeleting = deletingId === item.id;

            return (
              <div
                key={item.id}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
                className={`group relative bg-white p-3 pb-4 rounded-xl border border-stone-200 shadow-md hover:shadow-lg transition-all no-media-drag ${tiltClass} ${
                  isDeleting ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                {/* Efek selotip di atas foto/video */}
                <div className="washi-tape w-20 h-4 mx-auto -mt-5 mb-2 rounded-sm pointer-events-none" />

                {/* Tombol hapus di pojok kanan atas (selalu mudah diakses di desktop & sentuh) */}
                <button
                  type="button"
                  draggable={false}
                  onClick={(e) => handleDeleteClick(e, item.id)}
                  title="Hapus foto/video"
                  aria-label="Hapus lampiran"
                  className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 px-2 py-1 rounded-lg bg-white/95 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 shadow-sm text-[11px] font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>

                {/* Konten Foto atau Video */}
                {item.type === 'image' ? (
                  <div
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onContextMenu={(e) => e.preventDefault()}
                    className="relative rounded-lg overflow-hidden bg-stone-100 border border-stone-200 no-media-drag"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.caption || item.filename || 'Lampiran foto'}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full max-h-72 object-contain mx-auto cursor-pointer no-media-drag"
                      onClick={() => setLightboxUrl(item.url)}
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(item.url)}
                      title="Perbesar foto"
                      className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-stone-900/75 text-white hover:bg-stone-900 transition-opacity"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    onContextMenu={(e) => e.preventDefault()}
                    className="relative rounded-lg overflow-hidden bg-stone-950 border border-stone-200 no-media-drag"
                  >
                    {ytEmbed ? (
                      <iframe
                        src={ytEmbed}
                        title={item.caption || 'Video'}
                        className="w-full aspect-video"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={item.url}
                        controls
                        controlsList="nodownload"
                        disablePictureInPicture
                        preload="metadata"
                        draggable={false}
                        onDragStart={(e) => e.preventDefault()}
                        onContextMenu={(e) => e.preventDefault()}
                        className="w-full max-h-72 mx-auto no-media-drag"
                      />
                    )}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-stone-900/75 text-white text-[10px] flex items-center gap-1 pointer-events-none">
                      <Video className="w-3 h-3" />
                      <span>Video</span>
                    </div>
                  </div>
                )}

                {/* Caption editable */}
                <div className="mt-2.5 px-1 select-text">
                  {editingCaptionId === item.id ? (
                    <input
                      type="text"
                      autoFocus
                      value={captionDraft}
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      onBlur={() => {
                        onUpdateCaption(item.id, captionDraft);
                        setEditingCaptionId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onUpdateCaption(item.id, captionDraft);
                          setEditingCaptionId(null);
                        }
                        if (e.key === 'Escape') setEditingCaptionId(null);
                      }}
                      placeholder="Tulis keterangan..."
                      className="w-full text-xs text-stone-700 bg-amber-50/70 border border-amber-300 rounded px-2 py-1 focus:outline-none select-text"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCaptionId(item.id);
                        setCaptionDraft(item.caption || '');
                      }}
                      className="w-full text-left text-xs text-stone-600 hover:text-stone-900 italic truncate"
                      title="Klik untuk edit keterangan"
                    >
                      {item.caption || item.filename || 'Klik untuk tambah keterangan...'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox Preview Foto */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-6 no-media-drag"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Preview"
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl object-contain no-media-drag"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};
