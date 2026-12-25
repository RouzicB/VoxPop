// Step 3. One small picture per chapter of each décryptage, taken from the finished video.
// Usage: node scripts/videos/vignettes.mjs <tools folder> [video id, video id…]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const [outils, ...choix] = process.argv.slice(2);
const ffmpeg = createRequire(join(resolve(outils), 'x.js'))('ffmpeg-static');
const lire = (f) => JSON.parse(readFileSync(join(racine, 'src/data/videos', f), 'utf8')).decryptages;
const [textes, durees] = [lire('textes.json'), lire('durees.json')];
const videos = join(racine, 'public/videos/decryptages');
const sortie = join(racine, 'public/videos/chapitres');
mkdirSync(sortie, { recursive: true });

const FIN = 3.4; // the sources scene closes every video: the last picture is taken just before it
const aFaire = Object.keys(textes).filter((id) => !choix.length || choix.includes(id)).flatMap((id) => {
  for (const f of readdirSync(sortie)) if (f.replace(/-\d+\.webp$/, '') === id) rmSync(join(sortie, f));
  const debuts = textes[id].filter(([, , debut]) => debut).map(([t]) => t);
  // The end of the chapter: every element of the scene is on screen
  return debuts.map((_, i) => ({ id, n: i + 1, t: i + 1 < debuts.length ? debuts[i + 1] - 0.7 : durees[id] - FIN }));
});

let poids = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let x = aFaire.shift(); x; x = aFaire.shift()) {
    const { stdout } = await promisify(execFile)(ffmpeg, ['-loglevel', 'error', '-ss', x.t.toFixed(2), '-i', join(videos, `${x.id}.mp4`), '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], { encoding: 'buffer', maxBuffer: 2 ** 25 });
    poids += (await sharp(stdout).resize({ width: 240 }).webp({ quality: 72, effort: 6 }).toFile(join(sortie, `${x.id}-${x.n}.webp`))).size;
  }
}));
console.log('public/videos/chapitres', readdirSync(sortie).length, 'images', Math.round(poids / 1024), 'Ko');
