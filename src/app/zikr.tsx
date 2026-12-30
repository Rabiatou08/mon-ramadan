import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cle } from '@/lib/dates';
import { db } from '@/lib/db';
import { C, S } from '@/lib/theme';

db.execSync(`
  CREATE TABLE IF NOT EXISTS zikr (
    date TEXT NOT NULL, nom TEXT NOT NULL, total INTEGER NOT NULL, PRIMARY KEY (date, nom));
`);

const ZIKRS = [
  { nom: 'SubhanAllah', arabe: 'سبحان الله', objectif: 33 },
  { nom: 'Alhamdulillah', arabe: 'الحمد لله', objectif: 33 },
  { nom: 'Allahu akbar', arabe: 'الله أكبر', objectif: 34 },
];

function lire(): Record<string, number> {
  const lignes = db.getAllSync<{ nom: string; total: number }>(
    'SELECT nom, total FROM zikr WHERE date = ?', cle(new Date())
  );
  return Object.fromEntries(lignes.map((l) => [l.nom, l.total]));
}

export default function Zikr() {
  const insets = useSafeAreaInsets();
  const [totaux, setTotaux] = useState(lire);
  const [choisi, setChoisi] = useState(ZIKRS[0]);
  useFocusEffect(useCallback(() => setTotaux(lire()), []));

  const compte = totaux[choisi.nom] ?? 0;
  const atteint = compte >= choisi.objectif;

  function compter() {
    db.runSync(
      'INSERT INTO zikr (date, nom, total) VALUES (?, ?, 1) ON CONFLICT(date, nom) DO UPDATE SET total = total + 1',
      cle(new Date()), choisi.nom
    );
    // Vibration plus marquée quand l'objectif est atteint.
    if (compte + 1 === choisi.objectif) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTotaux(lire());
  }

  function recommencer() {
    db.runSync('DELETE FROM zikr WHERE date = ? AND nom = ?', cle(new Date()), choisi.nom);
    setTotaux(lire());
  }

  return (
    <ScrollView style={S.page} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Zikr</Text>
      {ZIKRS.map((z) => (
        <Pressable
          key={z.nom}
          onPress={() => setChoisi(z)}
          style={[S.carte, S.ligne, { borderWidth: 2, borderColor: z.nom === choisi.nom ? C.bleu : C.blanc }]}>
          <Text style={[S.texte, S.gras]}>{z.nom}</Text>
          <Text style={S.texte}>{totaux[z.nom] ?? 0} / {z.objectif}</Text>
        </Pressable>
      ))}

      <Pressable
        onPress={compter}
        accessibilityLabel={`Compter ${choisi.nom}`}
        style={({ pressed }) => ({
          alignSelf: 'center', width: 230, height: 230, borderRadius: 115, marginTop: 8,
          alignItems: 'center', justifyContent: 'center', gap: 4,
          backgroundColor: atteint ? C.orangeFonce : C.bleu, opacity: pressed ? 0.8 : 1,
        })}>
        <Text style={{ color: C.blanc, fontSize: 28 }}>{choisi.arabe}</Text>
        <Text style={{ color: C.blanc, fontSize: 64, fontWeight: '700' }}>{compte}</Text>
      </Pressable>

      <Pressable onPress={recommencer} style={{ alignSelf: 'center', padding: 12 }}>
        <Text style={[S.texte, { color: C.bleu }]}>Remettre à zéro</Text>
      </Pressable>
    </ScrollView>
  );
}
