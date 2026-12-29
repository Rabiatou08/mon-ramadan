import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ajouterJours, cle, DEBUT_RAMADAN, jourDuRamadan } from '@/lib/dates';
import { db } from '@/lib/db';
import { C, S } from '@/lib/theme';

type Ligne = { date: string; statut: 'jeune' | 'non'; motif: string | null; rattrape_le: string | null };

const MOTIFS = ['Maladie', 'Menstrues', 'Voyage', 'Autre'];
const dateDe = (n: number) => cle(ajouterJours(DEBUT_RAMADAN, n - 1));
const lire = () => db.getAllSync<Ligne>('SELECT * FROM jour_jeune ORDER BY date');

export default function Jeune() {
  const insets = useSafeAreaInsets();
  const [lignes, setLignes] = useState(lire);
  const [choisi, setChoisi] = useState(jourDuRamadan() ?? 1);
  useFocusEffect(useCallback(() => setLignes(lire()), []));

  const parDate = new Map(lignes.map((l) => [l.date, l]));
  const jeunes = lignes.filter((l) => l.statut === 'jeune').length;
  const restants = lignes.filter((l) => l.statut === 'non' && !l.rattrape_le).length;

  function noter(statut: 'jeune' | 'non', motif: string | null) {
    db.runSync('INSERT OR REPLACE INTO jour_jeune (date, statut, motif) VALUES (?, ?, ?)', dateDe(choisi), statut, motif);
    setLignes(lire());
  }

  function rattraper() {
    db.runSync(
      "UPDATE jour_jeune SET rattrape_le = ? WHERE date = (SELECT date FROM jour_jeune WHERE statut = 'non' AND rattrape_le IS NULL ORDER BY date LIMIT 1)",
      cle(new Date())
    );
    setLignes(lire());
  }

  return (
    <ScrollView style={S.page} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Pressable onPress={() => router.push('/suivi')}>
        <Text style={[S.texte, { color: C.bleu }]}>← Mon suivi</Text>
      </Pressable>
      <Text style={S.titre}>Mes jours de jeûne</Text>
      <Text style={S.texte}>{jeunes} jeûnés · {restants} à rattraper</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
          const l = parDate.get(dateDe(n));
          const fond = !l ? C.blanc : l.statut === 'jeune' ? C.bleu : C.orangeClair;
          return (
            <View key={n} style={{ width: '16.66%', padding: 3 }}>
              <Pressable
                onPress={() => setChoisi(n)}
                style={{ height: 46, borderRadius: 10, backgroundColor: fond, alignItems: 'center', justifyContent: 'center', borderWidth: n === choisi ? 3 : 1, borderColor: n === choisi ? C.texte : '#C7DDD0' }}>
                <Text style={{ fontWeight: '600', color: l?.statut === 'jeune' ? C.blanc : C.texte }}>
                  {n}{l ? (l.statut === 'jeune' ? ' ✓' : ' ✕') : ''}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <Text style={[S.texte, S.gras]}>
        Jour {choisi}{parDate.get(dateDe(choisi))?.motif ? ` · ${parDate.get(dateDe(choisi))?.motif}` : ''}
      </Text>
      <Pressable style={S.bouton} onPress={() => noter('jeune', null)}>
        <Text style={S.boutonTexte}>J&apos;ai jeûné</Text>
      </Pressable>

      <Text style={S.texte}>Je n&apos;ai pas jeûné :</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {MOTIFS.map((m) => (
          <Pressable key={m} onPress={() => noter('non', m)} style={{ borderWidth: 1, borderColor: C.orangeFonce, borderRadius: 12, padding: 12 }}>
            <Text style={S.texte}>{m}</Text>
          </Pressable>
        ))}
      </View>

      {restants > 0 && (
        <Pressable style={[S.bouton, { backgroundColor: C.orangeFonce }]} onPress={rattraper}>
          <Text style={S.boutonTexte}>J&apos;ai rattrapé un jour</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
