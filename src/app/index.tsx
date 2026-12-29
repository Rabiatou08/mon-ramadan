import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { aLHeure, ajouterJours, DEBUT_RAMADAN, jourDuRamadan } from '@/lib/dates';
import { chargerHoraires, Horaires, lireVille } from '@/lib/prieres';
import { C, S } from '@/lib/theme';

const NOMS: Record<string, string> = {
  Fajr: 'Fajr (fin du sahur)',
  Maghrib: 'Maghrib (iftar)',
};

function duree(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

export default function Accueil() {
  const insets = useSafeAreaInsets();
  const [maintenant, setMaintenant] = useState(new Date());
  const [ville, setVille] = useState(lireVille());
  const [horaires, setHoraires] = useState<Horaires | null>(null);
  const [demain, setDemain] = useState<Horaires | null>(null);
  const aujourdhui = maintenant.toDateString();

  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const d = new Date(aujourdhui);
      setVille(lireVille());
      chargerHoraires(d).then(setHoraires);
      chargerHoraires(ajouterJours(d, 1)).then(setDemain);
    }, [aujourdhui])
  );

  // Avant l'iftar on compte vers le Maghrib, après vers le Fajr de demain.
  const passe = horaires ? maintenant >= aLHeure(maintenant, horaires.Maghrib) : false;
  let cible: Date | null = null;
  if (horaires && !passe) cible = aLHeure(maintenant, horaires.Maghrib);
  if (horaires && passe && demain) cible = aLHeure(ajouterJours(maintenant, 1), demain.Fajr);
  const jour = jourDuRamadan(maintenant);
  const avant = Math.ceil((DEBUT_RAMADAN.getTime() - maintenant.getTime()) / 86400000);
  const prochaine = horaires
    ? Object.entries(horaires).find(([, heure]) => aLHeure(maintenant, heure) > maintenant)?.[0] ?? 'Fajr'
    : null;

  return (
    <ScrollView style={S.page} contentContainerStyle={{ paddingBottom: 40 }}>
      <View
        style={{
          backgroundColor: C.bleu,
          paddingTop: insets.top + 20,
          paddingHorizontal: 24,
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          gap: 6,
        }}>
        <Text style={{ color: C.blanc }}>
          {ville}
          {jour ? ` · Jour ${jour} du ramadan` : ''}
          {!jour && avant > 0 ? ` · Ramadan dans ${avant} jour${avant > 1 ? 's' : ''}` : ''}
        </Text>
        <Text style={{ color: C.blanc, fontSize: 20, fontWeight: '600' }}>
          {passe ? 'Fin du sahur dans' : 'Iftar dans'}
        </Text>
        <Text style={{ color: C.orangeClair, fontSize: 56, fontWeight: '700' }}>
          {cible ? duree(cible.getTime() - maintenant.getTime()) : '--:--:--'}
        </Text>
        <Image
          source={require('@/assets/images/mosquee.png')}
          style={{ width: '100%', height: undefined, aspectRatio: 1200 / 420 }}
        />
      </View>

      <View style={[S.contenu, { paddingTop: 20 }]}>
        <Text style={S.sousTitre}>Prières du jour</Text>
        {horaires ? (
          <View style={S.carte}>
            {Object.entries(horaires).map(([nom, heure]) => (
              <View
                key={nom}
                style={[
                  S.ligne,
                  { paddingHorizontal: 10, borderRadius: 10 },
                  nom === prochaine && { backgroundColor: C.creme },
                ]}>
                <Text style={[S.texte, nom === prochaine && S.gras]}>{NOMS[nom] ?? nom}</Text>
                <Text style={[S.texte, S.gras, nom === prochaine && { color: C.orangeFonce }]}>{heure}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={S.texte}>Chargement des horaires. Vérifie ta connexion.</Text>
        )}
      </View>
    </ScrollView>
  );
}
