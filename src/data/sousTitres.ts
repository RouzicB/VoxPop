// Subtitles and transcripts of the videos, timed by the voice-over (written by scripts/videos/rendu.mjs).
import textes from './videos/textes.json';

export type Ligne = { t: number; texte: string };

/** [start in seconds, subtitle, 1 when a new passage begins] */
type Brut = [number, string, 1?];
const TEXTES = textes as unknown as Record<'decryptages' | 'shorts', Record<string, Brut[]>>;

export const sousTitres = (genre: 'decryptages' | 'shorts', id: string): Ligne[] =>
  (TEXTES[genre][id] ?? []).map(([t, texte]) => ({ t, texte }));

/** Subtitles grouped by passage: one line of the transcript and one chapter mark each. */
export function transcription(genre: 'decryptages' | 'shorts', id: string): Ligne[] {
  const lignes: Ligne[] = [];
  for (const [t, texte, debut] of TEXTES[genre][id] ?? []) {
    if (debut) lignes.push({ t, texte });
    else lignes[lignes.length - 1].texte += ` ${texte}`;
  }
  return lignes;
}
