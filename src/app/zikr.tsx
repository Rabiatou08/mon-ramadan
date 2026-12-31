import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Anneau, Puce } from '@/lib/composants';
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
    <ScrollView style={{ flex: 1, backgroundColor: C.blanc }} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Zikr</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ZIKRS.map((z) => (
          <Puce key={z.nom} titre={z.nom} choisi={z.nom === choisi.nom} onPress={() => setChoisi(z)} />
        ))}
      </View>

      <Pressable
        onPress={compter}
        accessibilityLabel={`Compter ${choisi.nom}`}
        style={({ pressed }) => ({ alignSelf: 'center', marginTop: 24, opacity: pressed ? 0.6 : 1 })}>
        <Anneau total={choisi.objectif} fait={compte} taille={310}>
          <Text style={{ color: C.bleu, fontSize: 30 }}>{choisi.arabe}</Text>
          <Text style={{ color: C.texte, fontSize: 80, fontWeight: '700' }}>{compte}</Text>
          <Text style={S.texte}>{atteint ? 'Objectif atteint' : `sur ${choisi.objectif}`}</Text>
        </Anneau>
      </Pressable>
      <Text style={[S.texte, { textAlign: 'center', color: C.gris }]}>Touche le cercle pour compter</Text>

      <Pressable onPress={recommencer} style={{ alignSelf: 'center', padding: 12 }}>
        <Text style={[S.texte, { color: C.bleu }]}>Remettre à zéro</Text>
      </Pressable>
    </ScrollView>
  );
}
