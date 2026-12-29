import { ecrireReglage, lireReglage } from './db';
import { cle } from './dates';

export type Horaires = { Fajr: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string };

export const lireVille = () => lireReglage('ville', 'Abidjan');

// Demande les horaires à l'API Aladhan et les garde pour le mode hors ligne.
export async function chargerHoraires(date: Date): Promise<Horaires | null> {
  const ville = lireVille();
  const memoire = `horaires:${ville}:${cle(date)}`;
  const garde = lireReglage(memoire, '');
  if (garde) return JSON.parse(garde);

  try {
    const [a, m, j] = cle(date).split('-');
    const url =
      `https://api.aladhan.com/v1/timingsByCity/${j}-${m}-${a}` +
      `?city=${encodeURIComponent(ville)}&country=CI&method=3`;
    const reponse = await fetch(url);
    if (!reponse.ok) return null;
    const t = (await reponse.json()).data.timings;
    const court = (h: string) => h.slice(0, 5);
    const horaires = {
      Fajr: court(t.Fajr),
      Dhuhr: court(t.Dhuhr),
      Asr: court(t.Asr),
      Maghrib: court(t.Maghrib),
      Isha: court(t.Isha),
    };
    ecrireReglage(memoire, JSON.stringify(horaires));
    return horaires;
  } catch {
    return null;
  }
}
