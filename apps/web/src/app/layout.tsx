import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Buku Tulis — Catatan, Foto & Video',
  description:
    'Aplikasi catatan bergaya buku tulis dengan dukungan foto dan video, dibangun dengan pnpm monorepo, Next.js, Prisma, dan PostgreSQL.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-[#e7dfd1] text-stone-800 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
