import path from 'path';

export function getUploadsDir(): string {
  if (process.env.VERCEL) {
    return path.join('/tmp', 'uploads');
  }
  return path.join(process.cwd(), 'uploads');
}
