import { db } from './db';

export const MOTIFS = ['Maladie', 'Règles', 'Voyage', 'Autre'];

export type Jour = { date: string; statut: 'jeune' | 'non'; motif: string | null; rattrape_le: string | null };

export const lireJour = (date: string) =>
  db.getFirstSync<Jour>('SELECT * FROM jour_jeune WHERE date = ?', date);

export function noterJour(date: string, statut: 'jeune' | 'non', motif: string | null = null) {
  db.runSync('INSERT OR REPLACE INTO jour_jeune (date, statut, motif) VALUES (?, ?, ?)', date, statut, motif);
}

export function effacerJour(date: string) {
  db.runSync('DELETE FROM jour_jeune WHERE date = ?', date);
}
