// Subtitles of the videos, timed by the voice-over (written by scripts/videos/rendu.mjs).
import textes from './videos/textes.json';

export type Ligne = { t: number; texte: string };

/** [start in seconds, subtitle, 1 when a new passage begins] */
type Brut = [number, string, 1?];
const TEXTES = textes as unknown as Record<'decryptages' | 'shorts', Record<string, Brut[]>>;

export const sousTitres = (genre: 'decryptages' | 'shorts', id: string): Ligne[] =>
  (TEXTES[genre][id] ?? []).map(([t, texte]) => ({ t, texte }));

/** Start of each passage, in seconds: one chapter each. */
export const debuts = (genre: 'decryptages' | 'shorts', id: string): number[] =>
  (TEXTES[genre][id] ?? []).filter(([, , debut]) => debut).map(([t]) => t);
