'use client';

import React, { useState, useRef } from 'react';
import { X, Upload, Link2, Image as ImageIcon, Video, Loader2 } from 'lucide-react';
import { MediaType } from '@/lib/types';

interface AddMediaModalProps {
  isOpen: boolean;
  initialType: MediaType;
  onClose: () => void;
  onAddMedia: (payload: {
    type: MediaType;
    url: string;
    filename?: string;
    mimeType?: string;
    caption?: string;
  }) => Promise<void>;
}

export const AddMediaModal: React.FC<AddMediaModalProps> = ({
  isOpen,
  initialType,
  onClose,
  onAddMedia,
}) => {
  const [tab, setTab] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const acceptAttr = initialType === 'image' ? 'image/*' : 'video/*';
  const titleLabel = initialType === 'image' ? 'Tambah Foto ke Catatan' : 'Tambah Video ke Catatan';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengunggah file');
      }

      await onAddMedia({
        type: data.type,
        url: data.url,
        filename: data.filename,
        mimeType: data.mimeType,
        caption: caption.trim() || undefined,
      });

      setCaption('');
      setUrlInput('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Gagal mengunggah file');
    } finally {
      setUploading(false);
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Masukkan URL foto atau video terlebih dahulu.');
      return;
    }

    setUploading(true);
    try {
      await onAddMedia({
        type: initialType,
        url: trimmed,
        caption: caption.trim() || undefined,
      });
      setCaption('');
      setUrlInput('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Gagal menambahkan media');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#fffdf7] border border-amber-200/80 rounded-2xl shadow-2xl overflow-hidden text-stone-800">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              {initialType === 'image' ? (
                <ImageIcon className="w-4 h-4" />
              ) : (
                <Video className="w-4 h-4" />
              )}
            </div>
            <h3 className="font-semibold text-sm text-stone-900">{titleLabel}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-200/60 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('upload');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              tab === 'upload'
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('url');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              tab === 'url'
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Pakai Link URL</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">
              Keterangan / Caption (Opsional)
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={
                initialType === 'image'
                  ? 'Misal: Catatan papan tulis hari ini...'
                  : 'Misal: Rekaman penjelasan materi...'
              }
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {tab === 'upload' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptAttr}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 px-4 border-2 border-dashed border-stone-300 hover:border-amber-500 bg-amber-50/30 hover:bg-amber-50/70 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all text-center"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-7 h-7 animate-spin text-amber-600" />
                    <span className="text-xs font-medium text-stone-700">
                      Sedang mengunggah {initialType === 'image' ? 'foto' : 'video'}...
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-7 h-7 text-amber-600" />
                    <span className="text-xs font-semibold text-stone-800">
                      Klik untuk memilih {initialType === 'image' ? 'foto' : 'video'} dari komputer
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {initialType === 'image'
                        ? 'Mendukung JPG, PNG, GIF, WEBP (Maks. 100MB)'
                        : 'Mendukung MP4, WEBM, MOV, OGG (Maks. 100MB)'}
                    </span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <form onSubmit={handleUrlSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">
                  {initialType === 'image'
                    ? 'URL Gambar'
                    : 'URL Video (Direct MP4 atau Link YouTube)'}
                </label>
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={
                    initialType === 'image'
                      ? 'https://contoh.com/foto.jpg'
                      : 'https://www.youtube.com/watch?v=...'
                  }
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl shadow transition-colors flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Tempel ke Halaman Catatan</span>
                )}
              </button>
            </form>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
