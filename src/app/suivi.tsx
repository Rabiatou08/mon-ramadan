import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cle } from '@/lib/dates';
import { db } from '@/lib/db';
import { C, S } from '@/lib/theme';

const PRIERES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Tarawih'];
const TOTAL_PAGES = 604;

function lire() {
  const date = cle(new Date());
  const faites = db
    .getAllSync<{ nom: string }>('SELECT nom FROM priere WHERE date = ? AND faite = 1', date)
    .map((r) => r.nom);
  const pages = db.getFirstSync<{ n: number }>('SELECT COALESCE(SUM(pages_lues), 0) AS n FROM lecture_coran')!.n;
  const jeunes = db.getFirstSync<{ n: number }>("SELECT COUNT(*) AS n FROM jour_jeune WHERE statut = 'jeune'")!.n;
  return { faites, pages, jeunes };
}

export default function Suivi() {
  const insets = useSafeAreaInsets();
  const [etat, setEtat] = useState(lire);
  useFocusEffect(useCallback(() => setEtat(lire()), []));

  function cocher(nom: string, faite: boolean) {
    db.runSync('INSERT OR REPLACE INTO priere (date, nom, faite) VALUES (?, ?, ?)', cle(new Date()), nom, faite ? 1 : 0);
    setEtat(lire());
  }

  // Le total reste entre 0 et 604.
  function ajouterPages(n: number) {
    const date = cle(new Date());
    const delta = Math.min(Math.max(n, -etat.pages), TOTAL_PAGES - etat.pages);
    db.runSync(
      'INSERT INTO lecture_coran (date, pages_lues) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET pages_lues = pages_lues + ?',
      date, delta, delta
    );
    setEtat(lire());
  }

  return (
    <ScrollView style={S.page} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Mon suivi</Text>

      <Pressable style={[S.carte, { backgroundColor: C.bleu }]} onPress={() => router.push('/jeune')}>
        <Text style={[S.boutonTexte, { fontSize: 22 }]}>{etat.jeunes} / 30 jours jeûnés</Text>
        <Text style={{ color: C.blanc, textDecorationLine: 'underline' }}>Voir mon calendrier</Text>
      </Pressable>

      <Pressable style={[S.bouton, { backgroundColor: C.orangeFonce }]} onPress={() => router.push('/bilan')}>
        <Text style={S.boutonTexte}>Voir mon bilan</Text>
      </Pressable>

      <View style={S.carte}>
        <Text style={[S.texte, S.gras]}>Coran : {etat.pages} / {TOTAL_PAGES} pages</Text>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: '#E0EFE6' }}>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: C.orange, width: `${(etat.pages / TOTAL_PAGES) * 100}%` }} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[-1, 1, 5].map((n) => (
            <Pressable key={n} style={[S.bouton, { flex: 1 }]} onPress={() => ajouterPages(n)}>
              <Text style={S.boutonTexte}>{n > 0 ? `+${n}` : n}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={S.sousTitre}>Prières d&apos;aujourd&apos;hui</Text>
      <View style={S.carte}>
        {PRIERES.map((nom) => (
          <View key={nom} style={S.ligne}>
            <Text style={S.texte}>{nom}</Text>
            <Switch value={etat.faites.includes(nom)} onValueChange={(v) => cocher(nom, v)} trackColor={{ true: C.bleu }} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
