import { db, ecrireReglage, lireReglage } from './db';

export type Moment = 'iftar' | 'sahur';
export type Menu = Record<Moment, string[]>;

db.execSync(`
  CREATE TABLE IF NOT EXISTS plat_menu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jour INTEGER NOT NULL, moment TEXT NOT NULL, nom TEXT NOT NULL);
`);

const MENUS: Menu[] = [
  { iftar: ['Dattes et eau', 'Bouillie de mil', 'Attiéké poisson'], sahur: ['Riz sauce feuille', 'Un fruit'] },
  { iftar: ['Dattes et eau', 'Bouillie de riz', 'Alloco et poisson'], sahur: ['Igname et sauce tomate', 'Eau'] },
  { iftar: ['Dattes et eau', 'Soupe de poisson', 'Riz gras au poulet'], sahur: ['Pain, omelette', 'Lait'] },
];

export type Plat = { id: number | null; nom: string };

// Tant que tu n'as rien modifié, on affiche le menu proposé.
const marque = (jour: number, moment: Moment) => `menu:${jour}:${moment}`;

export function lirePlats(jour: number, moment: Moment): Plat[] {
  if (!lireReglage(marque(jour, moment), '')) {
    return MENUS[(jour - 1) % MENUS.length][moment].map((nom) => ({ id: null, nom }));
  }
  return db.getAllSync<{ id: number; nom: string }>(
    'SELECT id, nom FROM plat_menu WHERE jour = ? AND moment = ? ORDER BY id',
    jour, moment
  );
}

// Avant la première modification, on copie le menu proposé dans la base.
function personnaliser(jour: number, moment: Moment): Plat[] {
  if (!lireReglage(marque(jour, moment), '')) {
    for (const p of lirePlats(jour, moment)) {
      db.runSync('INSERT INTO plat_menu (jour, moment, nom) VALUES (?, ?, ?)', jour, moment, p.nom);
    }
    ecrireReglage(marque(jour, moment), 'oui');
  }
  return lirePlats(jour, moment);
}

export function ajouterPlat(jour: number, moment: Moment, nom: string) {
  personnaliser(jour, moment);
  db.runSync('INSERT INTO plat_menu (jour, moment, nom) VALUES (?, ?, ?)', jour, moment, nom);
}

// position = rang du plat dans la liste affichée
export function modifierPlat(jour: number, moment: Moment, position: number, nom: string) {
  const plat = personnaliser(jour, moment)[position];
  db.runSync('UPDATE plat_menu SET nom = ? WHERE id = ?', nom, plat.id);
}

export function supprimerPlat(jour: number, moment: Moment, position: number) {
  const plat = personnaliser(jour, moment)[position];
  db.runSync('DELETE FROM plat_menu WHERE id = ?', plat.id);
}
