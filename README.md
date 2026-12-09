# Buku Tulis — Web Notes dengan Foto & Video

Aplikasi catatan digital bergaya **kertas buku tulis** (*ruled notebook*) yang mendukung penulisan catatan serta penyisipan **foto** dan **video**, dibangun menggunakan **pnpm monorepo**, **Next.js 14 App Router**, **Tailwind CSS**, **Prisma ORM**, dan **PostgreSQL**.

## ✨ Fitur Utama

1. **Tampilan Kertas Buku Tulis Otentik:**
   - Pilihan gaya kertas: **Bergaris Klasik** (garis horizontal biru 32px + garis margin merah vertikal + lubang spiral di tepi kiri), **Kotak-Kotak**, dan **Polos**.
   - Garis teks sejajar rapi dengan garis kertas buku tulis.

2. **Catatan + Foto & Video:**
   - **Upload Foto & Video** langsung dari perangkat (`JPG, PNG, GIF, WEBP, MP4, WEBM, MOV, OGG`) atau **Drag & Drop** langsung ke atas kertas catatan.
   - **Tempel Link URL** gambar atau link video (termasuk **YouTube** embed otomatis).
   - Foto tampil dengan efek selotip di atas buku tulis, dapat diperbesar (*lightbox*) dan diberi keterangan (*caption*).
   - Video dilengkapi pemutar HTML5 dengan dukungan *HTTP Range seeking*.

3. **Organisasi Buku Catatan & Auto-Save:**
   - Pengelompokan catatan ke dalam **Buku (`Notebook`)**.
   - Fitur **Pin**, **Favorit**, dan **Pencarian** cepat.
   - **Auto-Save** otomatis saat mengetik judul, isi catatan, atau mengubah lampiran.

4. **Arsitektur Monorepo & Database (PostgreSQL + Prisma):**
   - **Models:** `Notebook`, `Note`, dan `NoteMedia` (relasi 1:N dari `Note` ke `NoteMedia`).
   - **Graceful Fallback:** Dilengkapi *in-memory fallback store* agar tetap dapat berjalan jika server PostgreSQL lokal belum dinyalakan.

---

## 📁 Struktur Monorepo

```
.
├── apps/
│   └── web/
│       └── src/
│           ├── app/
│           │   ├── api/
│           │   │   ├── media/[filename]/     # Serve foto/video upload (support Range video)
│           │   │   ├── notebooks/            # CRUD Buku Catatan
│           │   │   ├── notes/                # CRUD Catatan & Media Lampiran
│           │   │   └── upload/               # Endpoint upload foto & video
│           │   ├── globals.css               # Styling kertas buku tulis & margin merah
│           │   └── page.tsx                  # Workspace utama Buku Tulis
│           ├── components/notes/             # Sidebar, Editor, MediaGallery, AddMediaModal
│           └── lib/                          # Prisma DB helper & types
├── packages/
│   ├── database/                             # Prisma schema (Notebook, Note, NoteMedia) & seed
│   └── shared-types/                         # Shared TypeScript interfaces
├── pnpm-workspace.yaml
└── package.json
```

---

## 🚀 Cara Menjalankan

```bash
# 1. Generate Prisma Client
pnpm db:generate

# 2. (Jika PostgreSQL lokal aktif) Sinkronkan tabel & seed data
pnpm db:push
pnpm db:seed

# 3. Jalankan development server
pnpm dev
```

Buka browser di **[http://localhost:3000](http://localhost:3000)**.
