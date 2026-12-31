import * as Notifications from 'expo-notifications';
import { db } from './db';
import { ajouterJours, aLHeure } from './dates';
import { chargerHoraires } from './prieres';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type Type = 'sahur' | 'iftar' | 'coran';

export function estActif(type: Type) {
  const r = db.getFirstSync<{ actif: number }>('SELECT actif FROM rappel WHERE type = ?', type);
  return r?.actif === 1;
}

export function changerRappel(type: Type, actif: boolean) {
  db.runSync('INSERT OR REPLACE INTO rappel (type, actif) VALUES (?, ?)', type, actif ? 1 : 0);
}

async function programmer(date: Date, titre: string, corps: string) {
  if (date <= new Date()) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: titre, body: corps, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
}

// Appelé à l'ouverture de l'app : les rappels se renouvellent tout seuls.
export async function renouvelerRappels() {
  if (estActif('sahur') || estActif('iftar') || estActif('coran')) await planifierRappels();
}

// Reprogramme les 20 prochains jours (iOS garde 64 notifications au maximum).
export async function planifierRappels() {
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return 'Autorise les notifications dans les réglages du téléphone.';

  await Notifications.cancelAllScheduledNotificationsAsync();
  let manquants = false;
  for (let i = 0; i < 20; i++) {
    const jour = ajouterJours(new Date(), i);
    if (estActif('coran')) {
      await programmer(aLHeure(jour, '14:00'), 'Lecture du Coran', "C'est l'heure de ta lecture.");
    }
    const h = await chargerHoraires(jour);
    if (!h) {
      manquants = true;
      continue;
    }
    if (estActif('sahur')) {
      const avant = new Date(aLHeure(jour, h.Fajr).getTime() - 45 * 60000);
      await programmer(avant, 'Sahur', `Le Fajr est à ${h.Fajr}.`);
    }
    if (estActif('iftar')) {
      await programmer(aLHeure(jour, h.Maghrib), 'Iftar', "C'est l'heure de rompre le jeûne.");
    }
  }
  return manquants
    ? 'Certains horaires manquent. Ouvre l\'app avec une connexion internet.'
    : 'Rappels à jour.';
}
