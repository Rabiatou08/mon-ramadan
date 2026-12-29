import * as SQLite from 'expo-sqlite';

// Tout reste sur le téléphone, y compris les motifs.
export const db = SQLite.openDatabaseSync('ramadan.db');

db.execSync(`
  CREATE TABLE IF NOT EXISTS jour_jeune (
    date TEXT PRIMARY KEY, statut TEXT NOT NULL, motif TEXT, rattrape_le TEXT);
  CREATE TABLE IF NOT EXISTS priere (
    date TEXT NOT NULL, nom TEXT NOT NULL, faite INTEGER NOT NULL, PRIMARY KEY (date, nom));
  CREATE TABLE IF NOT EXISTS lecture_coran (date TEXT PRIMARY KEY, pages_lues INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS rappel (type TEXT PRIMARY KEY, actif INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS reglage (cle TEXT PRIMARY KEY, valeur TEXT NOT NULL);
`);

export function lireReglage(cle: string, defaut: string) {
  const r = db.getFirstSync<{ valeur: string }>('SELECT valeur FROM reglage WHERE cle = ?', cle);
  return r ? r.valeur : defaut;
}

export function ecrireReglage(cle: string, valeur: string) {
  db.runSync('INSERT OR REPLACE INTO reglage (cle, valeur) VALUES (?, ?)', cle, valeur);
}
