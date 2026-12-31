import { ecrireReglage, lireReglage } from './db';

// Date prévue du 1er jour. L'annonce de la lune peut la décaler (réglable dans l'app).
const DATE_PREVUE = new Date(2027, 1, 8);

export const lireDecalage = () => Number(lireReglage('decalage', '0'));
export const changerDecalage = (n: number) =>
  ecrireReglage('decalage', String(Math.max(-2, Math.min(2, n))));
export const debutRamadan = () => ajouterJours(DATE_PREVUE, lireDecalage());

const deux = (n: number) => String(n).padStart(2, '0');

export const cle = (d: Date) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;

export function ajouterJours(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

// 1 à 30 pendant le ramadan, sinon null
export function jourDuRamadan(d = new Date()) {
  const jour = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const n = Math.round((jour.getTime() - debutRamadan().getTime()) / 86400000) + 1;
  return n >= 1 && n <= 30 ? n : null;
}

export function aLHeure(d: Date, heure: string) {
  const [h, m] = heure.split(':').map(Number);
  const r = new Date(d);
  r.setHours(h, m, 0, 0);
  return r;
}
