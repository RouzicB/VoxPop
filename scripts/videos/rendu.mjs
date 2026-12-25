// Step 2. Draws every frame of scene.html in Chrome, encodes with ffmpeg, writes public/videos and src/data/videos.
// Usage: node scripts/videos/rendu.mjs <tools folder> <voice folder> [--part=0/6] [--seulement=shorts/bourses] [--images=<folder>] [--manifeste]
//   --images     only saves one still per scene, to check the layout quickly
//   --manifeste  only rewrites src/data/videos/*.json
import { createRequire, registerHooks } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DECRYPTAGES, SHORTS } from './scripts.mjs';

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const [outils, voix] = process.argv.slice(2, 4).map((p) => resolve(p));
const option = (n) => process.argv.find((a) => a.startsWith(`--${n}`))?.split('=')[1] ?? (process.argv.includes(`--${n}`) || undefined);
const require = createRequire(join(outils, 'x.js'));

// The site's own data files: images are replaced by their path, extensions are added.
const SRC = pathToFileURL(join(racine, 'src')).href;
registerHooks({
  resolve(s, c, suite) {
    if (s.endsWith('/durees.json')) return { url: 'voxpop:/durees.json', format: 'module', shortCircuit: true };
    if (s.startsWith('.') && !extname(s) && c.parentURL?.startsWith(SRC)) return suite(`${s}.ts`, c);
    return suite(s, c);
  },
  load(url, c, suite) {
    // Written by this script: not needed to draw
    if (url.endsWith('/durees.json')) return { format: 'module', shortCircuit: true, source: 'export default { decryptages: {}, shorts: {} }' };
    if (/\.(webp|svg|png)$/.test(url)) return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify({ src: url.split('/src/')[1] })}` };
    return suite(url, c);
  },
});
const { VIDEOS, SHORTS: FICHES } = await import(pathToFileURL(join(racine, 'src/data/comprendre.ts')));

// Title photo when the one on the site's card is about something else
const PHOTO = {
  'comparer-sans-piege': 'debat-emploi', 'union-europeenne': 'debat-logement', sondages: 'chapitre-questions',
  'lire-les-resultats': 'second-tour', 'conseil-constitutionnel': 'second-tour', 'financement-medias': 'debat-emploi',
  'fausse-info': 'procuration-en-ligne', 'verifier-image': 'procuration-en-ligne', 'naissance-loi': 'depute-senateur',
};
/** No line starts with a punctuation mark; web addresses may break after a dot. */
const propre = (x) =>
  typeof x === 'string' ? x.replace(/ ([!?:;%÷=])/g, '\u00a0$1').replace(/([a-z])\.(?=[a-z]{2,}\.)/g, '$1.\u200b')
    : Array.isArray(x) ? x.map(propre) : x;
const graine = (id) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);

const films = [
  ...VIDEOS.map((f) => ({ genre: 'decryptages', fiche: f, script: DECRYPTAGES[f.id] })),
  ...FICHES.map((f) => ({ genre: 'shorts', fiche: f, script: SHORTS[f.id] })),
].map(({ genre, fiche, script }) => {
  const fichier = join(voix, genre, `${fiche.id}.json`);
  if (!script || !existsSync(fichier)) throw new Error(`Script ou voix absent : ${genre}/${fiche.id}`);
  const temps = JSON.parse(readFileSync(fichier, 'utf8'));
  const visuels = [{ v: 'titre' }, ...script.slice(1).map(([, x]) => x), { v: 'fin' }];
  return {
    cle: `${genre}/${fiche.id}`, genre, id: fiche.id, temps,
    format: genre === 'shorts' ? 'portrait' : 'paysage',
    titre: propre(fiche.titre), tag: fiche.tag, sources: fiche.sources, duree: temps.duree, graine: graine(fiche.id),
    photo: `/src/${PHOTO[fiche.id] ? `assets/img/${PHOTO[fiche.id]}.webp` : fiche.image}`,
    scenes: visuels.map((x, i) => ({ ...x, t: propre(x.t), l: propre(x.l), a: propre(x.a), b: propre(x.b), debut: temps.scenes[i], src: x.p && `/src/assets/img/${x.p}.webp` })),
  };
});

/** Subtitles of two lines at most: long sentences are cut at a comma or a space, the time follows the length. */
const MAX = 74;
function decouper({ t, fin, texte }) {
  const parties = Math.ceil(texte.length / MAX);
  const mots = texte.split(' ');
  const bouts = [''];
  for (const m of mots) {
    const b = bouts[bouts.length - 1];
    const plein = `${b} ${m}`.trim().length > MAX;
    const virgule = parties > 1 && /[,:]$/.test(b) && b.length > texte.length / parties - 22;
    if (b && (plein || virgule)) bouts.push(m);
    else bouts[bouts.length - 1] = `${b} ${m}`.trim();
  }
  // No orphan word at the end
  if (bouts.length > 1 && bouts.at(-1).length < 14) {
    const dernier = bouts.pop();
    const tous = `${bouts.pop()} ${dernier}`.split(' ');
    const milieu = Math.ceil(tous.length / 2);
    bouts.push(tous.slice(0, milieu).join(' '), tous.slice(milieu).join(' '));
  }
  let vus = 0;
  return bouts.map((x) => {
    const debut = t + ((fin - t) * vus) / texte.length;
    vus += x.length + 1;
    return [+debut.toFixed(1), x];
  });
}

if (option('manifeste')) {
  const durees = { decryptages: {}, shorts: {} };
  const textes = { decryptages: {}, shorts: {} };
  for (const f of films) {
    durees[f.genre][f.id] = Math.round(f.duree);
    let scene = -1;
    textes[f.genre][f.id] = f.temps.lignes.flatMap((l) => {
      const nouvelle = f.temps.scenes.findLastIndex((s) => s <= l.t) !== scene;
      if (nouvelle) scene = f.temps.scenes.findLastIndex((s) => s <= l.t);
      return decouper(l).map((x, i) => (nouvelle && !i ? [...x, 1] : x));
    });
  }
  const dossier = join(racine, 'src/data/videos');
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, 'durees.json'), `${JSON.stringify(durees, null, 2)}\n`);
  writeFileSync(join(dossier, 'textes.json'), `${JSON.stringify(textes)}\n`);
  console.log('src/data/videos', films.length, 'vidéos', Object.values(durees).flatMap(Object.values).reduce((a, b) => a + b), 's');
  process.exit(0);
}

const [part, parts] = (option('part') ?? '0/1').split('/').map(Number);
const choix = option('seulement')?.split(',');
const aFaire = films.filter((f) => !choix || choix.includes(f.cle)).filter((_, i) => i % parts === part);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const serveur = createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  if (p.endsWith('/icones.js')) {
    // iconData.ts without its types
    const ts = require('node:module').stripTypeScriptTypes(readFileSync(join(racine, 'src/components/icons/iconData.ts'), 'utf8'));
    r.setHeader('content-type', TYPES['.js']);
    return r.end(ts);
  }
  const f = join(racine, p);
  if (!f.startsWith(racine) || !existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', TYPES[extname(f)] ?? 'application/octet-stream');
  r.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));

const ffmpeg = require('ffmpeg-static');
const lancer = (args, entree) => {
  const p = spawn(ffmpeg, ['-y', '-loglevel', 'error', ...args], { stdio: [entree ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  return { p, fini: new Promise((ok, ko) => p.on('close', (c) => (c ? ko(new Error(`ffmpeg ${c}`)) : ok()))) };
};

const IPS = 24;
const navigateur = await require('playwright-core').chromium.launch({ channel: 'chrome' });
for (const f of aFaire) {
  const debut = Date.now();
  const [w, h] = f.format === 'portrait' ? [720, 1280] : [1280, 720];
  const page = await navigateur.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.log('ERREUR', f.cle, e.message));
  await page.goto(`http://127.0.0.1:${serveur.address().port}/scripts/videos/scene.html`);
  await page.waitForFunction('window.pret');
  const soucis = await page.evaluate((d) => window.preparer(d), { ...f, temps: undefined });
  for (const s of soucis) console.log('DÉBORDE', f.cle, s);

  const dossier = option('images');
  if (dossier) {
    mkdirSync(join(dossier, f.genre), { recursive: true });
    for (let i = 0; i < f.scenes.length; i++) {
      const fin = f.scenes[i + 1]?.debut ?? f.duree;
      await page.evaluate((t) => window.dessiner(t), fin - 0.1);
      await page.screenshot({ path: join(dossier, f.genre, `${f.id}-${i}.jpg`), type: 'jpeg', quality: 80 });
    }
    await page.close();
    continue;
  }

  const sortie = join(racine, 'public/videos', f.genre);
  mkdirSync(sortie, { recursive: true });
  const son = join(voix, f.genre, `${f.id}.wav`);
  const base = join(sortie, f.id);
  const [pw, ph] = f.format === 'portrait' ? [480, 854] : [854, 480];
  const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-tune', 'animation', '-g', String(IPS * 4), '-movflags', '+faststart'];
  const voixAac = ['-ar', '44100', '-ac', '1', '-c:a', 'aac'];
  const { p, fini } = lancer([
    '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-', '-i', son,
    '-filter_complex', `[0:v]scale=in_range=pc:out_range=tv,split[a][b];[b]scale=${pw}:${ph}:flags=lanczos[c]`,
    '-map', '[a]', '-map', '1:a', ...x264, '-crf', '28', ...voixAac, '-b:a', '72k', '-shortest', `${base}.mp4`,
    '-map', '[c]', '-map', '1:a', ...x264, '-crf', '30', ...voixAac, '-b:a', '48k', '-shortest', `${base}-480.mp4`,
    '-map', '1:a', ...voixAac, '-b:a', '48k', '-movflags', '+faststart', `${base}.m4a`,
  ], true);
  const cdp = await page.context().newCDPSession(page);
  const total = Math.round(f.duree * IPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.dessiner(t), i / IPS);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, optimizeForSpeed: true });
    if (!p.stdin.write(Buffer.from(data, 'base64'))) await new Promise((ok) => p.stdin.once('drain', ok));
  }
  p.stdin.end();
  await fini;
  await page.close();
  console.log(f.cle, `${f.duree.toFixed(0)} s`, `rendu en ${((Date.now() - debut) / 1000).toFixed(0)} s`);
}
await navigateur.close();
serveur.close();
