// Converts a source image to an optimized WebP (eco-design: WebP, size served per use).
// Usage: node scripts/optimize-image.mjs <source> <dest.webp> <maxWidth> [quality=70]
import sharp from 'sharp';
import { basename } from 'node:path';

const [src, dest, maxWidth, quality = '70'] = process.argv.slice(2);
if (!src || !dest || !maxWidth) {
  console.error('Usage: node scripts/optimize-image.mjs <source> <dest.webp> <maxWidth> [quality]');
  process.exit(1);
}

const info = await sharp(src)
  .resize({ width: Number(maxWidth), withoutEnlargement: true })
  .webp({ quality: Number(quality), effort: 6 })
  .toFile(dest);

console.log(`${basename(dest)} ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
