import { ecrireReglage, lireReglage } from './db';
import { cle } from './dates';

export type Horaires = { Fajr: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string };

export const lireVille = () => lireReglage('ville', 'Abidjan');

const court = (h: string) => h.slice(0, 5);
const nomMemoire = (ville: string, date: Date) => `horaires:${ville}:${cle(date)}`;

// Télécharge tout un mois d'un coup, pour que l'app marche ensuite sans connexion.
async function chargerMois(ville: string, date: Date) {
  const url =
    'https://api.aladhan.com/v1/calendarByCity' +
    `?city=${encodeURIComponent(ville)}&country=CI&method=3` +
    `&month=${date.getMonth() + 1}&year=${date.getFullYear()}`;
  const reponse = await fetch(url);
  if (!reponse.ok) return false;
  const jours = (await reponse.json()).data;
  for (const jour of jours) {
    const [j, m, a] = jour.date.gregorian.date.split('-').map(Number);
    const t = jour.timings;
    ecrireReglage(
      nomMemoire(ville, new Date(a, m - 1, j)),
      JSON.stringify({
        Fajr: court(t.Fajr),
        Dhuhr: court(t.Dhuhr),
        Asr: court(t.Asr),
        Maghrib: court(t.Maghrib),
        Isha: court(t.Isha),
      })
    );
  }
  return true;
}

export async function chargerHoraires(date: Date): Promise<Horaires | null> {
  const ville = lireVille();
  const lire = () => lireReglage(nomMemoire(ville, date), '');
  try {
    if (!lire()) await chargerMois(ville, date);
  } catch {
    // Pas de connexion : on se contente de ce qui est déjà enregistré.
  }
  const garde = lire();
  return garde ? JSON.parse(garde) : null;
}

// Garde aussi le mois suivant d'avance.
export async function preparerMoisSuivant() {
  const d = new Date();
  await chargerHoraires(new Date(d.getFullYear(), d.getMonth() + 1, 1));
}
